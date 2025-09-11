export interface BenchmarkData {
  timestamp: string;
  config: Config;
  totalImages: number;
  results: Result[];
  summary: { [key: string]: SummaryEntry };
}

type SummaryEntry = {
  averageScore: number;
  medianScore: number;
  averageLocationScore: number;
  medianLocationScore: number;
  averageYearScore: number;
  medianYearScore: number;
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
};

interface Config {
  models: Model[];
  maxImages: number;
  concurrency: number;
  skipErrors: boolean;
  outputFile: string;
  seed: string;
  imageUrls: string[];
}

interface Model {
  name: string;
}

interface Result {
  imageUrl: string;
  actualYear: number;
  actualLocation: Location;
  actualCountry: string;
  description: string;
  predictions: { [key: string]: Prediction };
  scores: { [key: string]: Score };
}

interface Location {
  lat: number;
  lng: number;
}

interface Prediction {
  year: number;
  location: Location;
  confidence: number;
  reasoning: string;
  generationTimeMs: number;
}

interface Score {
  yearScore: number;
  locationScore: number;
  totalScore: number;
  yearDiff: number;
  distanceKm: number;
  distanceText: string;
}
