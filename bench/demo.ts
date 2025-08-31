#!/usr/bin/env bun
/**
 * Demo script showing how to use the TimeGuessr AI Benchmark
 * Run with: bun demo.ts
 */

import { resolve } from "path";
import { DataLoader } from "./src/data.js";
import { ScoringSystem } from "./src/scoring.js";
import type { LLMPrediction } from "./src/types.js";

console.log("🎯 TimeGuessr AI Benchmark Demo\n");

try {
  // Load sample data
  const dataPath = resolve("../timeguessr-scraper/raw.jsonl");
  const dataLoader = new DataLoader(dataPath);

  // Show dataset stats
  const stats = dataLoader.getStats();
  console.log("📊 Dataset Statistics:");
  console.log(`  Total images: ${stats.totalImages}`);
  console.log(`  Year range: ${stats.yearRange.min} - ${stats.yearRange.max}`);
  console.log(`  Countries: ${stats.countryCount}`);
  console.log("");

  // Get a sample image
  const sampleImages = dataLoader.getRandomImages(1);
  if (sampleImages.length === 0) {
    console.log("❌ No images found in dataset");
    process.exit(1);
  }

  const image = sampleImages[0]!;
  console.log("🖼️  Sample Image:");
  console.log(`  URL: ${image.URL}`);
  console.log(`  Year: ${image.Year}`);
  console.log(`  Country: ${image.Country}`);
  console.log(`  Location: ${image.Location.lat}, ${image.Location.lng}`);
  console.log(`  Description: ${image.Description}`);
  console.log("");

  // Demo scoring system with mock predictions
  console.log("🏆 Scoring System Demo:");

  const mockPredictions: Record<string, LLMPrediction> = {
    "Perfect Model": {
      year: parseInt(image.Year),
      location: image.Location,
      confidence: 1.0,
      reasoning: "Perfect prediction for demo",
    },
    "Good Model": {
      year: parseInt(image.Year) + 3,
      location: {
        lat: image.Location.lat + 0.01, // ~1km off
        lng: image.Location.lng + 0.01,
      },
      confidence: 0.8,
      reasoning: "Slightly off prediction for demo",
    },
    "Poor Model": {
      year: parseInt(image.Year) + 25,
      location: {
        lat: image.Location.lat + 1.0, // ~100km off
        lng: image.Location.lng + 1.0,
      },
      confidence: 0.4,
      reasoning: "Poor prediction for demo",
    },
  };

  const scores = ScoringSystem.calculateScores(
    mockPredictions,
    parseInt(image.Year),
    image.Location
  );

  // Display results in a table-like format
  console.log(
    "Model                Year Score  Location Score  Total Score  Year Diff  Distance"
  );
  console.log("─".repeat(85));

  for (const [modelName, score] of Object.entries(scores)) {
    const yearScore = score.yearScore.toFixed(0).padStart(10);
    const locationScore = score.locationScore.toFixed(0).padStart(14);
    const totalScore = score.totalScore.toFixed(0).padStart(11);
    const yearDiff = score.yearDiff.toString().padStart(9);
    const distance = score.distanceText.padStart(8);

    console.log(
      `${modelName.padEnd(
        20
      )} ${yearScore} ${locationScore} ${totalScore} ${yearDiff} ${distance}`
    );
  }

  console.log("");
  console.log("🚀 To run the full benchmark:");
  console.log(
    '   1. Set your API keys: export OPENAI_API_KEY="..." ANTHROPIC_API_KEY="..."'
  );
  console.log("   2. Run: bun run benchmark run --max-images 5");
  console.log("   3. View dataset stats: bun run benchmark stats");
} catch (error) {
  console.error("❌ Demo failed:", error);
  console.log("\n💡 Make sure the timeguessr-scraper/raw.jsonl file exists");
  process.exit(1);
}
