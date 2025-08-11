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
  provider: "openai" | "anthropic" | "google" | "custom";
  model: string;
  apiKey?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface BenchmarkConfig {
  models: ModelConfig[];
  maxImages?: number;
  concurrency?: number;
  skipErrors?: boolean;
  outputFile?: string;
}
