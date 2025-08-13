import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { BenchmarkMap } from "./components/BenchmarkMap";
import { IndividualResultMap } from "./components/IndividualResultMap";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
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
          <div>
            <div className="font-semibold">Avg Generation Time</div>
            <div className="text-lg">
              {(summary.averageGenerationTimeMs / 1000).toFixed(1)}s
            </div>
          </div>
          <div>
            <div className="font-semibold">Total Generation Time</div>
            <div className="text-lg">
              {(summary.totalGenerationTimeMs / 1000).toFixed(1)}s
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
                      {prediction.generationTimeMs && (
                        <div>
                          <strong>Generation Time:</strong>{" "}
                          {(prediction.generationTimeMs / 1000).toFixed(2)}s
                        </div>
                      )}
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

// Tab navigation component
function TabNavigation({
  activeTab,
  setActiveTab,
}: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) {
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "rankings", label: "Rankings & Charts" },
  ];

  return (
    <div className="border-b border-gray-200 mb-8">
      <nav className="-mb-px flex space-x-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === tab.id
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

// Rankings table component
function RankingsTable({ benchmarkData }: { benchmarkData: BenchmarkData }) {
  const rankedModels = Object.entries(benchmarkData.summary)
    .map(([modelName, summary]) => ({
      modelName,
      ...summary,
    }))
    .sort((a, b) => b.averageScore - a.averageScore);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Model Rankings</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2 font-semibold">Rank</th>
                <th className="text-left p-2 font-semibold">Model</th>
                <th className="text-right p-2 font-semibold">Avg Score</th>
                <th className="text-right p-2 font-semibold">Median Score</th>
                <th className="text-right p-2 font-semibold">Avg Year Diff</th>
                <th className="text-right p-2 font-semibold">
                  Avg Distance (km)
                </th>
                <th className="text-right p-2 font-semibold">Perfect Years</th>
                <th className="text-right p-2 font-semibold">
                  Perfect Locations
                </th>
                <th className="text-right p-2 font-semibold">
                  Avg Gen Time (s)
                </th>
                <th className="text-right p-2 font-semibold">Total Results</th>
              </tr>
            </thead>
            <tbody>
              {rankedModels.map((model, index) => (
                <tr key={model.modelName} className="border-b hover:bg-gray-50">
                  <td className="p-2 font-bold text-blue-600">#{index + 1}</td>
                  <td className="p-2 font-medium">{model.modelName}</td>
                  <td className="p-2 text-right font-bold text-green-600">
                    {model.averageScore.toFixed(0)}
                  </td>
                  <td className="p-2 text-right">
                    {model.medianScore.toFixed(0)}
                  </td>
                  <td className="p-2 text-right">
                    {model.averageYearDiff.toFixed(1)}
                  </td>
                  <td className="p-2 text-right">
                    {model.averageDistance.toFixed(1)}
                  </td>
                  <td className="p-2 text-right text-green-600">
                    {model.perfectYears}
                  </td>
                  <td className="p-2 text-right text-green-600">
                    {model.perfectLocations}
                  </td>
                  <td className="p-2 text-right">
                    {(model.averageGenerationTimeMs / 1000).toFixed(2)}
                  </td>
                  <td className="p-2 text-right">{model.totalResults}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

// Chart components
function PerformanceCharts({
  benchmarkData,
}: {
  benchmarkData: BenchmarkData;
}) {
  const chartData = Object.entries(benchmarkData.summary)
    .map(([modelName, summary]) => ({
      fullName: modelName,
      averageScore: summary.averageScore,
      medianScore: summary.medianScore,
      averageYearDiff: summary.averageYearDiff,
      averageDistance: summary.averageDistance,
      perfectYears: summary.perfectYears,
      perfectLocations: summary.perfectLocations,
      averageGenerationTimeMs: summary.averageGenerationTimeMs,
    }))
    .sort((a, b) => b.averageScore - a.averageScore);

  const COLORS = [
    "#0088FE",
    "#00C49F",
    "#FFBB28",
    "#FF8042",
    "#8884D8",
    "#82CA9D",
  ];

  // Calculate dynamic Y-axis domain for scores to better show differences
  const allScores = chartData.flatMap((d) => [d.averageScore, d.medianScore]);
  const minScore = Math.min(...allScores);
  const maxScore = Math.max(...allScores);
  const scoreRange = maxScore - minScore;
  const scorePadding = Math.max(scoreRange * 0.15, 100); // Add 15% padding or minimum 100 points
  const scoreYDomain = [
    Math.max(0, Math.floor((minScore - scorePadding) / 100) * 100), // Round down to nearest 100
    Math.ceil((maxScore + scorePadding) / 100) * 100, // Round up to nearest 100
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {/* Average Scores Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Average Scores Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="fullName"
                tickFormatter={(value: string) =>
                  value.length > 15 ? value.substring(0, 12) + "..." : value
                }
              />
              <YAxis domain={scoreYDomain} />
              <Tooltip
                labelFormatter={(label) => String(label)}
                formatter={(value) => `${Math.round(Number(value))}`}
              />
              <Legend />
              <Bar dataKey="averageScore" fill="#8884d8" name="Average Score" />
              <Bar dataKey="medianScore" fill="#82ca9d" name="Median Score" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Year Accuracy Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Year Prediction Accuracy</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="fullName"
                tickFormatter={(value: string) =>
                  value.length > 15 ? value.substring(0, 12) + "..." : value
                }
              />
              <YAxis />
              <Tooltip
                labelFormatter={(label) => String(label)}
                formatter={(value) => `${Number(value).toFixed(1)}`}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="averageYearDiff"
                stroke="#8884d8"
                name="Avg Year Difference"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Distance Accuracy Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Location Prediction Accuracy</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="fullName"
                tickFormatter={(value: string) =>
                  value.length > 15 ? value.substring(0, 12) + "..." : value
                }
              />
              <YAxis />
              <Tooltip
                labelFormatter={(label) => String(label)}
                formatter={(value) => `${Number(value).toFixed(1)}`}
              />
              <Legend />
              <Bar
                dataKey="averageDistance"
                fill="#FF8042"
                name="Avg Distance (km)"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Perfect Predictions Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Perfect Predictions</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="fullName"
                tickFormatter={(value: string) =>
                  value.length > 15 ? value.substring(0, 12) + "..." : value
                }
              />
              <YAxis />
              <Tooltip
                labelFormatter={(label) => String(label)}
                formatter={(value) => `${Math.round(Number(value))}`}
              />
              <Legend />
              <Bar dataKey="perfectYears" fill="#00C49F" name="Perfect Years" />
              <Bar
                dataKey="perfectLocations"
                fill="#FFBB28"
                name="Perfect Locations"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Generation Time Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Generation Time Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="fullName"
                tickFormatter={(value: string) =>
                  value.length > 15 ? value.substring(0, 12) + "..." : value
                }
              />
              <YAxis />
              <Tooltip
                labelFormatter={(label) => String(label)}
                formatter={(value) => `${(Number(value) / 1000).toFixed(2)}s`}
              />
              <Legend />
              <Bar
                dataKey="averageGenerationTimeMs"
                fill="#9333EA"
                name="Avg Generation Time (ms)"
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

// Overview tab content (original content)
function OverviewTab({ benchmarkData }: { benchmarkData: BenchmarkData }) {
  return (
    <>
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
    </>
  );
}

// Rankings tab content
function RankingsTab({ benchmarkData }: { benchmarkData: BenchmarkData }) {
  return (
    <>
      <div className="mb-8">
        <RankingsTable benchmarkData={benchmarkData} />
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Performance Analytics</h2>
        <PerformanceCharts benchmarkData={benchmarkData} />
      </div>
    </>
  );
}

import benchmarkData from "../../benchmark-results.json";

export function App() {
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>("overview");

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

      <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === "overview" && (
        <OverviewTab benchmarkData={benchmarkData} />
      )}
      {activeTab === "rankings" && (
        <RankingsTab benchmarkData={benchmarkData} />
      )}
    </div>
  );
}

export default App;
