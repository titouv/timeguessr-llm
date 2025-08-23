export interface Location {
  lat: number;
  lng: number;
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

export interface ModelSummary {
  averageScore: number;
  medianScore: number;
  averageYearDiff: number;
  medianYearDiff: number;
  averageDistance: number;
  medianDistance: number;
  perfectYears: number;
  perfectLocations: number;
  totalResults: number;
  averageGenerationTimeMs: number;
  medianGenerationTimeMs: number;
  totalGenerationTimeMs: number;
}

export interface BenchmarkData {
  timestamp: string;
  config: {
    models: Array<{
      name: string;
      llm: any;
    }>;
  };
  totalImages: number;
  results: BenchmarkResult[];
  summary: Record<string, ModelSummary>;
}
