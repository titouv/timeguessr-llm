import type { Location, LLMPrediction } from './types.js';

export interface ScoreResult {
  yearScore: number;
  locationScore: number;
  totalScore: number;
  yearDiff: number;
  distanceKm: number;
  distanceText: string;
}

export class ScoringSystem {
  
  /**
   * Calculate distance between two coordinates using Haversine formula
   * Returns distance in meters
   */
  private static calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the Earth in km
    
    function deg2rad(deg: number): number {
      return deg * (Math.PI / 180);
    }
    
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;
    
    return d * 1000; // Convert to meters
  }
  
  /**
   * Calculate location score based on distance from actual location
   * Maximum score: 5000 points
   */
  private static calculateLocationScore(distanceMeters: number): number {
    if (distanceMeters <= 50) {
      return 5000;
    } else if (distanceMeters <= 1000) {
      return 5000 - (distanceMeters * 0.02);
    } else if (distanceMeters <= 5000) {
      return 4980 - (distanceMeters * 0.016);
    } else if (distanceMeters <= 100000) {
      return 4900 - (distanceMeters * 0.004);
    } else if (distanceMeters <= 1000000) {
      return 4500 - (distanceMeters * 0.001);
    } else if (distanceMeters <= 2000000) {
      return 3500 - (distanceMeters * 0.0005);
    } else if (distanceMeters <= 3000000) {
      return 2500 - (distanceMeters * 0.00033333);
    } else if (distanceMeters <= 6000000) {
      return 1500 - (distanceMeters * 0.0002);
    } else {
      return 12;
    }
  }
  
  /**
   * Calculate year score based on absolute difference from actual year
   * Maximum score: 5000 points
   */
  private static calculateYearScore(yearsOff: number): number {
    if (yearsOff === 0) {
      return 5000;
    } else if (yearsOff === 1) {
      return 4950;
    } else if (yearsOff === 2) {
      return 4800;
    } else if (yearsOff === 3) {
      return 4600;
    } else if (yearsOff === 4) {
      return 4300;
    } else if (yearsOff === 5) {
      return 3900;
    } else if (yearsOff === 6 || yearsOff === 7) {
      return 3400;
    } else if (yearsOff >= 8 && yearsOff <= 10) {
      return 2500;
    } else if (yearsOff > 10 && yearsOff < 16) {
      return 2000;
    } else if (yearsOff > 15 && yearsOff < 21) {
      return 1000;
    } else {
      return 0;
    }
  }
  
  /**
   * Format distance for display
   */
  private static formatDistance(distanceMeters: number): string {
    if (distanceMeters < 1000) {
      return `${distanceMeters.toFixed(1)} m`;
    } else {
      return `${(distanceMeters / 1000).toFixed(1)} km`;
    }
  }
  
  /**
   * Calculate the complete score for a prediction
   */
  public static calculateScore(
    prediction: LLMPrediction,
    actualYear: number,
    actualLocation: Location
  ): ScoreResult {
    // Calculate year difference
    const yearDiff = Math.abs(prediction.year - actualYear);
    
    // Calculate distance
    const distanceMeters = this.calculateDistance(
      prediction.location.lat,
      prediction.location.lng,
      actualLocation.lat,
      actualLocation.lng
    );
    
    // Calculate scores
    const yearScore = this.calculateYearScore(yearDiff);
    const locationScore = this.calculateLocationScore(distanceMeters);
    const totalScore = yearScore + locationScore;
    
    return {
      yearScore,
      locationScore,
      totalScore,
      yearDiff,
      distanceKm: distanceMeters / 1000,
      distanceText: this.formatDistance(distanceMeters)
    };
  }
  
  /**
   * Calculate scores for multiple predictions
   */
  public static calculateScores(
    predictions: Record<string, LLMPrediction>,
    actualYear: number,
    actualLocation: Location
  ): Record<string, ScoreResult> {
    const scores: Record<string, ScoreResult> = {};
    
    for (const [modelName, prediction] of Object.entries(predictions)) {
      scores[modelName] = this.calculateScore(prediction, actualYear, actualLocation);
    }
    
    return scores;
  }
}
