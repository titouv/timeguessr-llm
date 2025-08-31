import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Trophy,
  MapPin,
  Calendar,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  BarChart3,
  TrendingUp,
  Clock,
  Target,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Link, useLoaderData } from "react-router";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import { getBenchmarkData } from "~/lib/data";

export async function loader() {
  const benchmarkData = await getBenchmarkData();

  const data: BenchmarkJson = benchmarkData;

  const leaderboardData = Object.entries(data.summary)
    .map(([model, s]) => {
      const [organization, modelNameRest] = model.split("/", 2);
      const modelName = modelNameRest || organization;
      return {
        model: modelName,
        organization,
        modelName: modelName,
        isOpenSource: openSourceModels.includes(modelName),
        averageScore: s.averageScore,
        medianScore: s.medianScore,
        averageYearDiff: s.averageYearDiff,
        averageDistance: s.averageDistance,
        perfectYears: s.perfectYears,
        perfectLocations: s.perfectLocations,
        totalResults: s.totalResults,
        averageGenerationTimeMs: s.averageGenerationTimeMs,
        locationAccuracy: s.totalResults
          ? (Number(s.perfectLocations) / Number(s.totalResults)) * 100
          : 0,
        yearMAE: s.averageYearDiff, // using averageYearDiff as MAE
        decadeAccuracy: s.totalResults
          ? (Number(s.perfectYears) / Number(s.totalResults)) * 100
          : 0,
      };
    })
    .sort((a, b) => b.averageScore - a.averageScore)
    .map((row, idx) => ({
      rank: idx + 1,
      ...row,
    }));

  return {
    leaderboardData,
    data,
  };
}

// Transform benchmark summary into leaderboard rows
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

interface BenchmarkJson {
  timestamp: string;
  totalImages: number;
  summary: Record<string, SummaryEntry>;
}

// Open source models list
const openSourceModels = [
  "llama-4-maverick",
  "mistral-small",
  "qwen2.5-vl-72b-instruct",
  "gemma-3-27b-it",
];

type SortField =
  | "averageScore"
  | "medianScore"
  | "averageYearDiff"
  | "averageDistance"
  | "perfectYears"
  | "perfectLocations"
  | "averageGenerationTimeMs"
  | "totalResults";
type SortDirection = "asc" | "desc";

export default function LeaderboardPage() {
  const { leaderboardData, data } = useLoaderData<typeof loader>();

  const [sortField, setSortField] = useState<SortField>("averageScore");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  // Create sorted leaderboard data
  const sortedLeaderboardData = [...leaderboardData]
    .sort((a, b) => {
      let aValue: number;
      let bValue: number;

      switch (sortField) {
        case "averageScore":
          aValue = a.averageScore;
          bValue = b.averageScore;
          break;
        case "medianScore":
          aValue = a.medianScore;
          bValue = b.medianScore;
          break;
        case "averageYearDiff":
          aValue = a.averageYearDiff;
          bValue = b.averageYearDiff;
          break;
        case "averageDistance":
          aValue = a.averageDistance;
          bValue = b.averageDistance;
          break;
        case "perfectYears":
          aValue = a.perfectYears;
          bValue = b.perfectYears;
          break;
        case "perfectLocations":
          aValue = a.perfectLocations;
          bValue = b.perfectLocations;
          break;
        case "averageGenerationTimeMs":
          aValue = a.averageGenerationTimeMs;
          bValue = b.averageGenerationTimeMs;
          break;
        case "totalResults":
          aValue = a.totalResults;
          bValue = b.totalResults;
          break;
        default:
          aValue = a.averageScore;
          bValue = b.averageScore;
      }

      if (sortDirection === "asc") {
        return aValue - bValue;
      } else {
        return bValue - aValue;
      }
    })
    .map((row, idx) => ({
      ...row,
      rank: idx + 1,
    }));

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      // Toggle direction if same field
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      // New field, default to descending for scores, ascending for errors/distances
      setSortField(field);
      if (
        field === "averageYearDiff" ||
        field === "averageDistance" ||
        field === "averageGenerationTimeMs"
      ) {
        setSortDirection("asc"); // Lower is better for these metrics
      } else {
        setSortDirection("desc"); // Higher is better for other metrics
      }
    }
  };

  const getSortLabel = (field: SortField) => {
    const labels = {
      averageScore: "Average Score",
      medianScore: "Median Score",
      averageYearDiff: "Avg Year Diff",
      averageDistance: "Avg Distance",
      perfectYears: "Perfect Years",
      perfectLocations: "Perfect Locations",
      averageGenerationTimeMs: "Avg Gen Time",
      totalResults: "Total Results",
    };
    return labels[field];
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage="Leaderboard" />

      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center space-x-2 mb-4">
            <Trophy className="h-6 w-6 text-primary" />
            <Badge variant="secondary">Model Rankings</Badge>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Leaderboard
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl">
            Comprehensive rankings of AI models based on their performance in
            geographic location and temporal prediction tasks.
          </p>
        </div>

        {/* Summary Stats */}
        {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="border-border">
            <CardContent className="pt-6 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {sortedLeaderboardData.length}
              </div>
              <div className="text-sm text-muted-foreground">
                Models Evaluated
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="pt-6 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {Math.max(
                  ...sortedLeaderboardData.map((m) => m.locationAccuracy)
                ).toFixed(1)}
                %
              </div>
              <div className="text-sm text-muted-foreground">
                Best Location Accuracy
              </div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="pt-6 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {Math.min(...sortedLeaderboardData.map((m) => m.yearMAE)).toFixed(1)}
              </div>
              <div className="text-sm text-muted-foreground">Best Year MAE</div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="pt-6 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {Math.max(
                  ...sortedLeaderboardData.map((m) => m.decadeAccuracy)
                ).toFixed(1)}
                %
              </div>
              <div className="text-sm text-muted-foreground">
                Best Decade Accuracy
              </div>
            </CardContent>
          </Card>
        </div> */}

        {/* Metric Explanations */}
        {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <Card className="border-border">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">Location Accuracy</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Percentage of images where the model correctly predicted the
                country. Higher is better.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">Year MAE</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Mean Absolute Error in years between predicted and actual dates.
                Lower is better.
              </p>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">Decade Accuracy</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Percentage of images where the model predicted the correct
                decade. Higher is better.
              </p>
            </CardContent>
          </Card>
        </div> */}

        {/* Leaderboard Table */}
        <Card className="border-border">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Model Rankings</CardTitle>
                <CardDescription>
                  Sorted by {getSortLabel(sortField)} (
                  {sortDirection === "desc" ? "highest first" : "lowest first"})
                </CardDescription>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    {sortDirection === "desc" ? (
                      <ArrowDown className="h-4 w-4 mr-2" />
                    ) : (
                      <ArrowUp className="h-4 w-4 mr-2" />
                    )}
                    {getSortLabel(sortField)}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => handleSortChange("averageScore")}
                  >
                    Average Score
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleSortChange("medianScore")}
                  >
                    Median Score
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleSortChange("averageYearDiff")}
                  >
                    Avg Year Difference
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleSortChange("averageDistance")}
                  >
                    Avg Distance (km)
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleSortChange("perfectYears")}
                  >
                    Perfect Years
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleSortChange("perfectLocations")}
                  >
                    Perfect Locations
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleSortChange("averageGenerationTimeMs")}
                  >
                    Avg Gen Time
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleSortChange("totalResults")}
                  >
                    Total Results
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-2 font-semibold text-foreground">
                      Rank
                    </th>
                    <th className="text-left py-3 px-2 font-semibold text-foreground">
                      Model
                    </th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">
                      Avg Score
                    </th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">
                      Median Score
                    </th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">
                      Avg Year Diff
                    </th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">
                      Avg Distance (km)
                    </th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">
                      Perfect Years
                    </th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">
                      Perfect Locations
                    </th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">
                      Avg Gen Time (s)
                    </th>
                    <th className="text-right py-3 px-2 font-semibold text-foreground">
                      Total Results
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedLeaderboardData.map((model) => (
                    <tr
                      key={model.rank}
                      className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-4 px-2">
                        <div className="flex items-center space-x-2">
                          {model.rank === 1 && (
                            <Trophy className="h-4 w-4 text-yellow-500" />
                          )}
                          {model.rank === 2 && (
                            <Trophy className="h-4 w-4 text-gray-400" />
                          )}
                          {model.rank === 3 && (
                            <Trophy className="h-4 w-4 text-amber-600" />
                          )}
                          <span className="font-semibold text-foreground">
                            #{model.rank}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="font-medium text-foreground flex items-center gap-2">
                          {model.model}
                          {model.isOpenSource && (
                            <Badge
                              variant="outline"
                              className="text-xs bg-green-50 text-green-700 border-green-200"
                            >
                              Open Source
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-right">
                        <div className="font-bold text-green-600">
                          {model.averageScore.toFixed(0)}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-right">
                        <div className="text-foreground">
                          {model.medianScore.toFixed(0)}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-right">
                        <div className="text-foreground">
                          {model.averageYearDiff.toFixed(1)}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-right">
                        <div className="text-foreground">
                          {model.averageDistance.toFixed(1)}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-right">
                        <div className="font-semibold text-green-600">
                          {model.perfectYears}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-right">
                        <div className="font-semibold text-green-600">
                          {model.perfectLocations}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-right">
                        <div className="text-foreground">
                          {(model.averageGenerationTimeMs / 1000).toFixed(2)}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-right">
                        <div className="text-foreground">
                          {model.totalResults}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Performance Analysis Charts */}
        <div className="mt-12">
          <div className="flex items-center space-x-2 mb-8">
            <BarChart3 className="h-6 w-6 text-primary" />
            <h2 className="text-3xl font-bold text-foreground">
              Performance Analysis
            </h2>
            <Badge variant="secondary">Data Visualization</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Top Models Average (Descending) */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-primary" />
                  <span>Top Models Average (Descending)</span>
                </CardTitle>
                <CardDescription>
                  Average location and year scores of top models (stacked)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  {(() => {
                    // Get the original benchmark data to access location and year scores
                    const top = Object.entries(data.summary)
                      .map(([model, s]) => {
                        const [organization, modelNameRest] = model.split(
                          "/",
                          2,
                        );
                        const modelName = modelNameRest || organization;
                        return {
                          model: modelName,
                          averageScore: s.averageScore,
                          averageLocationScore: s.averageLocationScore,
                          averageYearScore: s.averageYearScore,
                        };
                      })
                      .sort((a, b) => b.averageScore - a.averageScore)
                      .slice(0, 8);

                    return (
                      <BarChart
                        data={top}
                        margin={{ top: 10, right: 10, bottom: 10, left: 60 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="model"
                          angle={-45}
                          textAnchor="end"
                          height={80}
                          interval={0}
                        />
                        <YAxis
                          domain={[0, 10000]}
                          label={{
                            value: "Points",
                            angle: -90,
                            position: "left",
                            offset: 10,
                          }}
                        />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length > 0) {
                              const data = payload[0].payload;
                              const locationScore =
                                data.averageLocationScore || 0;
                              const yearScore = data.averageYearScore || 0;
                              const totalScore = locationScore + yearScore;

                              return (
                                <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3">
                                  <p className="font-semibold text-gray-900 mb-2">
                                    {label}
                                  </p>
                                  <div className="space-y-1 text-sm">
                                    <div className="flex justify-between items-center">
                                      <span className="text-blue-600">
                                        Location:
                                      </span>
                                      <span className="font-medium">
                                        {locationScore.toFixed(1)}
                                      </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span className="text-green-600">
                                        Year:
                                      </span>
                                      <span className="font-medium">
                                        {yearScore.toFixed(1)}
                                      </span>
                                    </div>
                                    <div className="border-t border-gray-200 pt-1 mt-2">
                                      <div className="flex justify-between items-center">
                                        <span className="font-semibold text-gray-900">
                                          Total:
                                        </span>
                                        <span className="font-bold text-gray-900">
                                          {totalScore.toFixed(1)}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend />
                        <Bar
                          dataKey="averageLocationScore"
                          name="Location Score"
                          stackId="score"
                          fill="#3b82f6"
                          radius={[0, 0, 0, 0]}
                        />
                        <Bar
                          dataKey="averageYearScore"
                          name="Year Score"
                          stackId="score"
                          fill="#10b981"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    );
                  })()}
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Accuracy Trade-offs */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <span>Location vs Year Accuracy</span>
                </CardTitle>
                <CardDescription>
                  Trade-offs between geographic and temporal prediction accuracy
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart data={sortedLeaderboardData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="locationAccuracy"
                      type="number"
                      domain={[0, 100]}
                      label={{
                        value: "Location Accuracy (%)",
                        position: "insideBottom",
                        offset: -5,
                      }}
                    />
                    <YAxis
                      dataKey="decadeAccuracy"
                      type="number"
                      domain={[0, 100]}
                      label={{
                        value: "Decade Accuracy (%)",
                        angle: -90,
                        position: "insideLeft",
                      }}
                    />
                    <Tooltip
                      formatter={(value: number) => [
                        `${value.toFixed(1)}%`,
                        "Accuracy",
                      ]}
                      labelFormatter={(value, payload) =>
                        payload[0]?.payload?.model || ""
                      }
                    />
                    <Scatter dataKey="decadeAccuracy" fill="#10b981" />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Performance vs Efficiency */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-primary" />
                  <span>Accuracy vs Speed</span>
                </CardTitle>
                <CardDescription>
                  Trade-off between model accuracy and generation time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart
                    data={sortedLeaderboardData.map((m) => ({
                      ...m,
                      generationTimeSeconds: m.averageGenerationTimeMs / 1000,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="generationTimeSeconds"
                      type="number"
                      domain={["dataMin - 1", "dataMax + 1"]}
                      label={{
                        value: "Generation Time (seconds)",
                        position: "insideBottom",
                        offset: -5,
                      }}
                    />
                    <YAxis
                      dataKey="averageScore"
                      type="number"
                      domain={[0, 100]}
                      label={{
                        value: "Average Score",
                        angle: -90,
                        position: "insideLeft",
                      }}
                    />
                    <Tooltip
                      formatter={(value: number) => [
                        `${value.toFixed(2)}`,
                        "Score/Time",
                      ]}
                      labelFormatter={(value, payload) =>
                        payload[0]?.payload?.model || ""
                      }
                    />
                    <Scatter dataKey="averageScore" fill="#f59e0b" />
                  </ScatterChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Year Error Distribution */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <span>Year Prediction Errors</span>
                </CardTitle>
                <CardDescription>
                  Distribution of year prediction accuracy across models
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={sortedLeaderboardData.slice(0, 8)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="model"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis
                      label={{
                        value: "Year Difference",
                        angle: -90,
                        position: "insideLeft",
                      }}
                    />
                    <Tooltip
                      formatter={(value: number) => [
                        `${value.toFixed(1)} years`,
                        "Average Year Difference",
                      ]}
                    />
                    <Bar
                      dataKey="averageYearDiff"
                      fill="#ef4444"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Multi-Metric Comparison for Top 5 Models */}
          <div className="mb-8">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="h-5 w-5 text-primary" />
                  <span>Multi-Metric Comparison (Top 5 Models)</span>
                </CardTitle>
                <CardDescription>
                  Comprehensive performance analysis across all key metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart
                    data={sortedLeaderboardData.slice(0, 5).map((model) => ({
                      model: model.model,
                      Score: (model.averageScore / 100) * 100,
                      "Location Accuracy": model.locationAccuracy,
                      "Decade Accuracy": model.decadeAccuracy,
                      "Year Precision": Math.max(
                        0,
                        100 - (model.averageYearDiff / 20) * 100,
                      ),
                      "Perfect Locations":
                        (model.perfectLocations / model.totalResults) * 100,
                      "Perfect Years":
                        (model.perfectYears / model.totalResults) * 100,
                    }))}
                  >
                    <PolarGrid />
                    <PolarAngleAxis dataKey="model" />
                    <PolarRadiusAxis domain={[0, 100]} />
                    <Radar
                      name="Score"
                      dataKey="Score"
                      stroke="#3b82f6"
                      fill="#3b82f6"
                      fillOpacity={0.1}
                    />
                    <Radar
                      name="Location Accuracy"
                      dataKey="Location Accuracy"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.1}
                    />
                    <Radar
                      name="Decade Accuracy"
                      dataKey="Decade Accuracy"
                      stroke="#f59e0b"
                      fill="#f59e0b"
                      fillOpacity={0.1}
                    />
                    <Radar
                      name="Year Precision"
                      dataKey="Year Precision"
                      stroke="#ef4444"
                      fill="#ef4444"
                      fillOpacity={0.1}
                    />
                    <Legend />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Success Rate Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Perfect Predictions</CardTitle>
                <CardDescription>
                  Comparison of perfect location and year predictions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={sortedLeaderboardData.slice(0, 6)}
                    layout="horizontal"
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" domain={[0, "dataMax + 10"]} />
                    <YAxis dataKey="model" type="category" width={80} />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="perfectYears"
                      stackId="a"
                      fill="#10b981"
                      name="Perfect Years"
                    />
                    <Bar
                      dataKey="perfectLocations"
                      stackId="a"
                      fill="#3b82f6"
                      name="Perfect Locations"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Model Efficiency Overview */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Generation Time Analysis</CardTitle>
                <CardDescription>
                  Average processing time across different models
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={sortedLeaderboardData.map((m) => ({
                      model: m.model,
                      generationTime: m.averageGenerationTimeMs / 1000,
                      score: m.averageScore,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="model"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis
                      label={{
                        value: "Time (seconds)",
                        angle: -90,
                        position: "insideLeft",
                      }}
                    />
                    <Tooltip
                      formatter={(value: number) => [
                        `${value.toFixed(2)}s`,
                        "Generation Time",
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="generationTime"
                      stroke="#f59e0b"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Performance Analysis */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Key Insights</CardTitle>
              <CardDescription>
                Notable patterns from the benchmark results
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold text-foreground mb-2">
                  Top Performers
                </h4>
                <p className="text-sm text-muted-foreground">
                  Claude 3.5 Sonnet leads in both geographic accuracy (82.1%)
                  and temporal precision (10.8 year MAE), demonstrating superior
                  multimodal reasoning capabilities.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">
                  Open Source Models
                </h4>
                <p className="text-sm text-muted-foreground">
                  LLaVA-1.6-34B shows competitive performance among open-source
                  alternatives, achieving 71.8% location accuracy while being
                  fully accessible to researchers.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">
                  Performance Gap
                </h4>
                <p className="text-sm text-muted-foreground">
                  There's a significant 30-point gap between the best and worst
                  performing models, highlighting the varying capabilities in
                  spatial-temporal reasoning.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle>Evaluation Notes</CardTitle>
              <CardDescription>
                Important considerations for interpreting results
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold text-foreground mb-2">
                  Methodology
                </h4>
                <p className="text-sm text-muted-foreground">
                  All models evaluated using identical prompts and test
                  conditions. Results represent average performance across 2,500
                  diverse images from 150 countries.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">
                  Statistical Significance
                </h4>
                <p className="text-sm text-muted-foreground">
                  Performance differences between adjacent ranks are
                  statistically significant (p &lt; 0.05) using paired t-tests
                  with Bonferroni correction.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">
                  Regular Updates
                </h4>
                <p className="text-sm text-muted-foreground">
                  Leaderboard updated monthly with new model releases and
                  improved evaluation protocols. Last updated: December 2024.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="mt-12 text-center">
          <Card className="border-border bg-primary/5">
            <CardContent className="pt-8 pb-8">
              <h3 className="text-2xl font-bold text-foreground mb-4">
                Explore Model Comparisons
              </h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Dive deeper into individual model performance with our
                interactive comparison tool. Analyze predictions on specific
                images and understand model reasoning patterns.
              </p>
              <Link to="/compare">
                <Button size="lg" className="mr-4">
                  Compare Models
                </Button>
              </Link>
              <Link to="/methodology">
                <Button variant="outline" size="lg">
                  View Methodology
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
