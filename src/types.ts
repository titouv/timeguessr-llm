import type { LanguageModelV2 } from "@ai-sdk/provider";
import type { LanguageModel } from "ai";

export interface Location {
  lat: number;
  lng: number;
}

export interface TimeGuessrImage {
  URL: string;
  Year: string;
  Location: Location;
  Description: string;
  License?: string;
  Country: string;
}

export interface ScrapedData {
  source: string;
  fetchedAt: string;
  arrayLength: number;
  playArray: TimeGuessrImage[];
}

export interface LLMPrediction {
  year: number;
  location: Location;
  confidence?: number;
  reasoning?: string;
  generationTimeMs?: number;
}

export interface BenchmarkResult {
  imageUrl: string;
  actualYear: number;
  actualLocation: Location;
  actualCountry: string;
  description: string;
  predictions: Record<string, LLMPrediction>;
  scores: Record<
    string,
    {
      yearScore: number;
      locationScore: number;
      totalScore: number;
      yearDiff: number;
      distanceKm: number;
    }
  >;
}

export interface ModelConfig {
  name: string;
  llm: LanguageModelV2;
}

export interface BenchmarkConfig {
  models: ModelConfig[];
  maxImages?: number;
  concurrency?: number;
  skipErrors?: boolean;
  outputFile?: string;
  // Optional deterministic seed for image selection
  seed?: string;
  // Optional explicit list of image URLs to run
  imageUrls?: string[];
}
