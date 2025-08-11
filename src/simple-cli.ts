import chalk from "chalk";
import type { BenchmarkProgress, BenchmarkResult } from "../src/types.js";

export class SimpleCLI {
  private lastProgressUpdate = 0;

  public updateProgress(progress: BenchmarkProgress): void {
    // Only update every 500ms to avoid too much output
    const now = Date.now();
    if (now - this.lastProgressUpdate < 500) return;
    this.lastProgressUpdate = now;

    // Clear previous lines
    process.stdout.write("\x1b[2K\r"); // Clear line
    process.stdout.write("\x1b[1A\x1b[2K\r"); // Move up and clear
    process.stdout.write("\x1b[1A\x1b[2K\r"); // Move up and clear

    // Show progress
    const percentage =
      progress.totalImages > 0
        ? ((progress.currentImage / progress.totalImages) * 100).toFixed(1)
        : "0.0";

    console.log(
      chalk.cyan(
        `🎯 Progress: ${progress.currentImage}/${progress.totalImages} (${percentage}%)`
      )
    );

    if (progress.currentImageUrl) {
      const shortUrl = progress.currentImageUrl.split("/").pop() || "unknown";
      console.log(chalk.dim(`📷 Current: ${shortUrl}`));
    }

    // Show model status
    const statusIcons = {
      pending: "⏳",
      running: "⚡",
      completed: "✅",
      error: "❌",
    };

    const statusText = Object.entries(progress.modelProgress)
      .map(([model, status]) => `${statusIcons[status]} ${model}`)
      .join(" | ");

    console.log(chalk.dim(`🤖 Models: ${statusText}`));
  }

  public showResults(results: BenchmarkResult[]): void {
    if (results.length === 0) return;

    console.log("\n" + "=".repeat(80));
    console.log(chalk.bold.green("🏆 BENCHMARK RESULTS"));
    console.log("=".repeat(80));

    // Extract all model names
    const allModels = new Set<string>();
    results.forEach((r) =>
      Object.keys(r.scores).forEach((m) => allModels.add(m))
    );
    const models = Array.from(allModels);

    // Calculate aggregated statistics
    const stats = models.map((model) => {
      const modelResults = results
        .filter((r) => r.scores[model])
        .map((r) => r.scores[model]);

      if (modelResults.length === 0) {
        return {
          model,
          avgScore: 0,
          avgYearDiff: 0,
          avgDistance: 0,
          samples: 0,
        };
      }

      return {
        model,
        avgScore:
          modelResults.reduce((sum, s) => sum + s.totalScore, 0) /
          modelResults.length,
        avgYearDiff:
          modelResults.reduce((sum, s) => sum + s.yearDiff, 0) /
          modelResults.length,
        avgDistance:
          modelResults.reduce((sum, s) => sum + s.distanceKm, 0) /
          modelResults.length,
        samples: modelResults.length,
      };
    });

    // Sort by average score (descending)
    stats.sort((a, b) => b.avgScore - a.avgScore);

    // Display results table
    console.log(
      chalk.bold(
        "Model                     Avg Score    Year Diff    Distance    Samples"
      )
    );
    console.log("─".repeat(75));

    stats.forEach((stat, index) => {
      const isWinner = index === 0;
      const modelName = stat.model.padEnd(25);
      const avgScore = Math.round(stat.avgScore).toString().padStart(9);
      const avgYearDiff = stat.avgYearDiff.toFixed(1).padStart(9);
      const avgDistance = `${stat.avgDistance.toFixed(1)} km`.padStart(11);
      const samples = stat.samples.toString().padStart(7);

      const line = `${modelName} ${avgScore} ${avgYearDiff} ${avgDistance} ${samples}`;

      if (isWinner && stats.length > 1) {
        console.log(chalk.yellow("🥇 ") + chalk.bold.green(line));
      } else {
        console.log("   " + line);
      }
    });

    console.log("─".repeat(75));
    console.log(chalk.dim(`Total images processed: ${results.length}`));

    // Show some interesting stats
    if (results.length > 0) {
      console.log(chalk.bold("\n📊 Interesting Statistics:"));

      // Find best single prediction
      let bestResult: {
        model: string;
        score: number;
        image: BenchmarkResult;
      } | null = null;
      results.forEach((result) => {
        Object.entries(result.scores).forEach(([model, score]) => {
          if (!bestResult || score.totalScore > bestResult.score) {
            bestResult = { model, score: score.totalScore, image: result };
          }
        });
      });

      if (bestResult) {
        console.log(
          chalk.green(
            `🎯 Best single prediction: ${bestResult.model} with ${bestResult.score} points`
          )
        );
        console.log(
          chalk.dim(
            `   Image: ${bestResult.image.description.substring(0, 60)}...`
          )
        );
      }

      // Count perfect predictions
      const perfectYears = results.reduce((count, result) => {
        return (
          count +
          Object.values(result.scores).filter((s) => s.yearDiff === 0).length
        );
      }, 0);

      const perfectLocations = results.reduce((count, result) => {
        return (
          count +
          Object.values(result.scores).filter((s) => s.distanceKm <= 0.05)
            .length
        );
      }, 0);

      if (perfectYears > 0) {
        console.log(
          chalk.green(`📅 Perfect year predictions: ${perfectYears}`)
        );
      }
      if (perfectLocations > 0) {
        console.log(
          chalk.green(
            `📍 Perfect location predictions (≤50m): ${perfectLocations}`
          )
        );
      }
    }

    console.log("");
  }

  public showError(error: string): void {
    console.log(chalk.red.bold("\n❌ Error:"));
    console.log(chalk.red(error));
    console.log("");
  }

  public showCompletion(
    totalImages: number,
    totalModels: number,
    outputFile?: string
  ): void {
    console.log(chalk.green.bold("\n🎉 Benchmark completed successfully!"));
    console.log(
      chalk.cyan(
        `📊 Processed ${totalImages} images with ${totalModels} models`
      )
    );

    if (outputFile) {
      console.log(chalk.cyan(`💾 Results saved to ${outputFile}`));
    }

    console.log("");
  }
}
