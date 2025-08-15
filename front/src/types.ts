export interface BenchmarkData {
  timestamp: string;
  config: {
    models: Array<{
      name: string;
      llm: any;
    }>;
    maxImages: number;
    concurrency: number;
    skipErrors: boolean;
    outputFile: string;
  };
  totalImages: number;
  results: Array<{
    imageUrl: string;
    actualYear: number;
    actualLocation: {
      lat: number;
      lng: number;
    };
    actualCountry: string;
    description: string;
    predictions: Record<
      string,
      {
        year: number;
        location: {
          lat: number;
          lng: number;
        };
        confidence: number;
        reasoning: string;
        generationTimeMs?: number;
      }
    >;
    scores: Record<
      string,
      {
        yearScore: number;
        locationScore: number;
        totalScore: number;
        yearDiff: number;
        distanceKm: number;
        distanceText: string;
      }
    >;
  }>;
  summary: Record<
    string,
    {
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
  >;
}