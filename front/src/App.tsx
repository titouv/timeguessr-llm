import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { BenchmarkMap } from "./components/BenchmarkMap";
import { IndividualResultMap } from "./components/IndividualResultMap";
import "./index.css";

interface BenchmarkData {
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
    }
  >;
}

function SummaryCard({
  modelName,
  summary,
}: {
  modelName: string;
  summary: any;
}) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">{modelName}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-semibold">Average Score</div>
            <div className="text-2xl font-bold text-green-600">
              {summary.averageScore.toFixed(0)}
            </div>
          </div>
          <div>
            <div className="font-semibold">Total Results</div>
            <div className="text-2xl font-bold">{summary.totalResults}</div>
          </div>
          <div>
            <div className="font-semibold">Avg Year Diff</div>
            <div className="text-lg">
              {summary.averageYearDiff.toFixed(1)} years
            </div>
          </div>
          <div>
            <div className="font-semibold">Avg Distance</div>
            <div className="text-lg">
              {summary.averageDistance.toFixed(1)} km
            </div>
          </div>
          <div>
            <div className="font-semibold">Perfect Years</div>
            <div className="text-lg text-green-600">{summary.perfectYears}</div>
          </div>
          <div>
            <div className="font-semibold">Perfect Locations</div>
            <div className="text-lg text-green-600">
              {summary.perfectLocations}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ResultCard({ result }: { result: any }) {
  return (
    <Card className="w-full mb-6">
      <CardHeader>
        <CardTitle className="text-xl">Image Result</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Image and Actual Data */}
          <div className="space-y-4">
            <img
              src={result.imageUrl}
              alt="Timeguessr image"
              className="w-full h-64 object-cover rounded-lg"
            />
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Actual Data</h4>
              <p className="text-sm mb-2">{result.description}</p>
              <div className="text-sm space-y-1">
                <div>
                  <strong>Year:</strong> {result.actualYear}
                </div>
                <div>
                  <strong>Country:</strong> {result.actualCountry}
                </div>
                <div>
                  <strong>Location:</strong>{" "}
                  {result.actualLocation.lat.toFixed(4)},{" "}
                  {result.actualLocation.lng.toFixed(4)}
                </div>
              </div>
            </div>
          </div>

          {/* Individual Map */}
          <div className="space-y-4">
            <h4 className="font-semibold">Geographic Predictions</h4>
            <IndividualResultMap result={result} />
          </div>

          {/* Model Predictions */}
          <div className="space-y-4">
            <h4 className="font-semibold">Model Predictions</h4>
            {Object.entries(result.predictions).map(
              ([modelName, prediction]: [string, any]) => {
                const score = result.scores[modelName];
                return (
                  <div key={modelName} className="border p-4 rounded-lg">
                    <h5 className="font-medium text-sm text-blue-600 mb-2">
                      {modelName}
                    </h5>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <strong>Predicted Year:</strong> {prediction.year}
                      </div>
                      <div>
                        <strong>Year Diff:</strong> {score.yearDiff} years
                      </div>
                      <div>
                        <strong>Distance:</strong> {score.distanceText}
                      </div>
                      <div>
                        <strong>Confidence:</strong>{" "}
                        {(prediction.confidence * 100).toFixed(0)}%
                      </div>
                    </div>
                    <div className="bg-green-50 p-2 rounded text-sm">
                      <strong>
                        Total Score: {score.totalScore.toFixed(0)}
                      </strong>
                      <div className="text-xs text-gray-600">
                        Year: {score.yearScore} + Location:{" "}
                        {score.locationScore.toFixed(0)}
                      </div>
                    </div>
                    <details className="mt-3">
                      <summary className="cursor-pointer text-sm font-medium">
                        Show Reasoning
                      </summary>
                      <p className="text-xs mt-2 text-gray-700">
                        {prediction.reasoning}
                      </p>
                    </details>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

import benchmarkData from "../../benchmark-results.json";

export function App() {
  const [error, setError] = useState<string | null>(null);

  if (error) {
    return (
      <div className="container mx-auto p-8 text-center">
        <div className="text-xl text-red-600">Error: {error}</div>
      </div>
    );
  }

  if (!benchmarkData) {
    return (
      <div className="container mx-auto p-8 text-center">
        <div className="text-xl">No benchmark data available</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-4">
          Timeguessr AI Benchmark Results
        </h1>
        <p className="text-gray-600">
          Benchmark run on {new Date(benchmarkData.timestamp).toLocaleString()}{" "}
          •{benchmarkData.totalImages} images tested
        </p>
      </div>

      {/* Model Performance Summary */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Model Performance Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(benchmarkData.summary).map(([modelName, summary]) => (
            <SummaryCard
              key={modelName}
              modelName={modelName}
              summary={summary}
            />
          ))}
        </div>
      </div>

      {/* Individual Results */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Detailed Results</h2>
        {benchmarkData.results.map((result, index) => (
          <ResultCard key={index} result={result} />
        ))}
      </div>

      {/* Overall Geographic Overview */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Overall Geographic Overview</h2>
        <BenchmarkMap results={benchmarkData.results} />
      </div>
    </div>
  );
}

export default App;
