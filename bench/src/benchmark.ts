import pLimit from "p-limit";
import { writeFileSync } from "fs";
import type {
  BenchmarkConfig,
  BenchmarkResult,
  TimeGuessrImage,
  ModelConfig,
} from "./types.js";
import { DataLoader } from "./data.js";
import { LLMManager } from "./llm.js";
import { ScoringSystem } from "./scoring.js";

export interface BenchmarkProgress {
  currentImage: number;
  totalImages: number;
  completed: BenchmarkResult[];
  currentImageUrl?: string;
  modelProgress: Record<string, "pending" | "running" | "completed" | "error">;
  // Partial results for the current image as models complete
  currentImagePartialResults: Record<
    string,
    {
      prediction?: any;
      score?: any;
      error?: string;
    }
  >;
}

export class BenchmarkRunner {
  private dataLoader: DataLoader;
  private llmManager: LLMManager;
  private config: BenchmarkConfig;
  private progressCallback?: (progress: BenchmarkProgress) => void;

  constructor(
    config: BenchmarkConfig,
    dataPath: string,
    progressCallback?: (progress: BenchmarkProgress) => void
  ) {
    this.config = config;
    this.dataLoader = new DataLoader(dataPath);
    this.llmManager = new LLMManager(config.models);
    this.progressCallback = progressCallback;
  }

  async run(): Promise<BenchmarkResult[]> {
    let images: TimeGuessrImage[];
    if (this.config.imageUrls && this.config.imageUrls.length > 0) {
      images = this.dataLoader.getImagesByUrls(this.config.imageUrls);
    } else if (this.config.maxImages) {
      images = this.config.seed
        ? this.dataLoader.getRandomImagesDeterministic(
            this.config.maxImages,
            this.config.seed
          )
        : this.dataLoader.getRandomImages(this.config.maxImages);
    } else {
      images = this.dataLoader.getAllImages();
    }

    // Persist the exact image list into the config for reproducibility
    this.config.imageUrls = images.map((img) => img.URL);

    console.log(
      `Starting benchmark with ${images.length} images and ${this.config.models.length} models`
    );

    const results: BenchmarkResult[] = [];
    const limit = pLimit(this.config.concurrency || 3);

    // Initialize progress
    const progress: BenchmarkProgress = {
      currentImage: 0,
      totalImages: images.length,
      completed: [],
      modelProgress: {},
      currentImagePartialResults: {},
    };

    // Process images sequentially to maintain order and provide clear progress
    for (let i = 0; i < images.length; i++) {
      const image = images[i];
      if (!image) {
        throw new Error("No image found");
      }

      // Update progress
      progress.currentImage = i + 1;
      progress.currentImageUrl = image.URL;
      progress.modelProgress = this.config.models.reduce((acc, model) => {
        acc[model.name] = "pending";
        return acc;
      }, {} as Record<string, "pending" | "running" | "completed" | "error">);
      progress.currentImagePartialResults = {};

      this.progressCallback?.(progress);

      try {
        const result = await this.processImage(image, progress);
        results.push(result);
        progress.completed.push(result);

        // Mark all models as completed for this image
        for (const model of this.config.models) {
          progress.modelProgress[model.name] = "completed";
        }

        this.progressCallback?.(progress);
      } catch (error) {
        console.error(`Failed to process image ${image.URL}:`, error);

        if (!this.config.skipErrors) {
          throw error;
        }

        // Mark all models as error for this image
        for (const model of this.config.models) {
          progress.modelProgress[model.name] = "error";
        }

        this.progressCallback?.(progress);
      }
    }

    // Save results if output file specified
    if (this.config.outputFile) {
      this.saveResults(results);
    }

    return results;
  }

  private async processImage(
    image: TimeGuessrImage,
    progress: BenchmarkProgress
  ): Promise<BenchmarkResult> {
    const actualYear = parseInt(image.Year);
    const actualLocation = image.Location;

    // Update progress to show models are running
    for (const model of this.config.models) {
      progress.modelProgress[model.name] = "running";
    }
    this.progressCallback?.(progress);

    // Get predictions from all models with individual completion callbacks
    const predictions = await this.llmManager.predictAllWithCallback(
      image.URL,
      (modelName: string, prediction?, error?) => {
        if (error) {
          progress.modelProgress[modelName] = "error";
          progress.currentImagePartialResults[modelName] = {
            error: error.message,
          };
        } else if (prediction) {
          progress.modelProgress[modelName] = "completed";

          // Calculate score for this individual model
          const modelPredictions = { [modelName]: prediction };
          const modelScores = ScoringSystem.calculateScores(
            modelPredictions,
            actualYear,
            actualLocation
          );

          progress.currentImagePartialResults[modelName] = {
            prediction,
            score: modelScores[modelName],
          };
        }

        // Update the CLI immediately when each model completes
        this.progressCallback?.(progress);
      }
    );

    // Calculate final scores for all completed models
    const scores = ScoringSystem.calculateScores(
      predictions,
      actualYear,
      actualLocation
    );

    return {
      imageUrl: image.URL,
      actualYear,
      actualLocation,
      actualCountry: image.Country,
      description: image.Description,
      predictions,
      scores,
    };
  }

  private saveResults(results: BenchmarkResult[]): void {
    const sanitizedConfig = {
      ...this.config,
      // Persist only model names for portability
      models: this.config.models.map((m) => ({ name: m.name })),
      // Persist explicit image URL list to enable exact reruns
      imageUrls:
        this.config.imageUrls && this.config.imageUrls.length > 0
          ? this.config.imageUrls
          : undefined,
    } as any;

    const output = {
      timestamp: new Date().toISOString(),
      config: sanitizedConfig,
      totalImages: results.length,
      results,
      summary: this.generateSummary(results),
    };

    writeFileSync(this.config.outputFile!, JSON.stringify(output, null, 2));
    console.log(`Results saved to ${this.config.outputFile}`);
  }

  private generateSummary(results: BenchmarkResult[]) {
    const models = this.config.models;
    const summary: Record<string, any> = {};

    for (const model of models) {
      const modelResults = results
        .filter((r) => r.scores[model.name])
        .map((r) => r.scores[model.name]);

      const modelPredictions = results
        .filter((r) => r.predictions[model.name])
        .map((r) => r.predictions[model.name]);

      if (modelResults.length === 0) {
        summary[model.name] = { error: "No valid results" };
        continue;
      }

      const scores = modelResults.map((r) => r!.totalScore);
      const yearDiffs = modelResults.map((r) => r!.yearDiff);
      const distances = modelResults.map((r) => r!.distanceKm);
      const generationTimes = modelPredictions
        .map((p) => p!.generationTimeMs)
        .filter((t): t is number => t !== undefined);

      // Extract location and year scores from individual results
      const locationScores = modelResults.map((r) => r!.locationScore);
      const yearScores = modelResults.map((r) => r!.yearScore);

      summary[model.name] = {
        averageScore: scores.reduce((a, b) => a + b, 0) / scores.length,
        medianScore: median(scores),
        averageLocationScore:
          locationScores.reduce((a, b) => a + b, 0) / locationScores.length,
        medianLocationScore: median(locationScores),
        averageYearScore:
          yearScores.reduce((a, b) => a + b, 0) / yearScores.length,
        medianYearScore: median(yearScores),
        averageYearDiff:
          yearDiffs.reduce((a, b) => a + b, 0) / yearDiffs.length,
        medianYearDiff: median(yearDiffs),
        averageDistance:
          distances.reduce((a, b) => a + b, 0) / distances.length,
        medianDistance: median(distances),
        perfectYears: yearDiffs.filter((d) => d === 0).length,
        perfectLocations: distances.filter((d) => d <= 0.05).length, // 50m or less
        totalResults: modelResults.length,
        averageGenerationTimeMs:
          generationTimes.length > 0
            ? generationTimes.reduce((a, b) => a + b, 0) /
              generationTimes.length
            : 0,
        medianGenerationTimeMs:
          generationTimes.length > 0 ? median(generationTimes) : 0,
        totalGenerationTimeMs: generationTimes.reduce((a, b) => a + b, 0),
      };
    }

    return summary;
  }
}

function median(arr: number[]): number {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]!
    : (sorted[mid - 1]! + sorted[mid]!) / 2;
}
