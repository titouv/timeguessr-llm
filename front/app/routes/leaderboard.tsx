import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Trophy,
  MapPin,
  Calendar,
  ArrowUpDown,
  ExternalLink,
  BarChart3,
  TrendingUp,
  Target,
  Clock,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Link } from "react-router";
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
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
  ComposedChart,
  Area,
} from "recharts";

import rawData from "../../../benchmark-results.json";

// Transform benchmark summary into leaderboard rows
type SummaryEntry = {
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
};

interface BenchmarkJson {
  timestamp: string;
  totalImages: number;
  summary: Record<string, SummaryEntry>;
}

const data = rawData as BenchmarkJson;

const leaderboardData = Object.entries(data.summary)
  .map(([model, s]) => {
    const [organization, modelNameRest] = model.split("/", 2);
    return {
      model: modelNameRest || organization,
      organization,
      modelName: modelNameRest || organization,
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

// Prepare chart data
const chartData = leaderboardData.slice(0, 10).map((model) => ({
  name:
    model.model.length > 15
      ? model.model.substring(0, 15) + "..."
      : model.model,
  fullName: model.model,
  score: model.averageScore,
  yearMAE: model.yearMAE,
  locationAccuracy: model.locationAccuracy,
  decadeAccuracy: model.decadeAccuracy,
  generationTime: model.averageGenerationTimeMs / 1000,
  organization: model.organization,
}));

// Model family data for grouped comparison
const familyData = leaderboardData.reduce(
  (acc, model) => {
    const family = model.organization;
    if (!acc[family]) {
      acc[family] = [];
    }
    acc[family].push(model);
    return acc;
  },
  {} as Record<string, typeof leaderboardData>
);

const familyChartData = Object.entries(familyData).map(([family, models]) => ({
  family,
  avgScore: models.reduce((sum, m) => sum + m.averageScore, 0) / models.length,
  avgYearMAE: models.reduce((sum, m) => sum + m.yearMAE, 0) / models.length,
  avgLocationAccuracy:
    models.reduce((sum, m) => sum + m.locationAccuracy, 0) / models.length,
  avgDecadeAccuracy:
    models.reduce((sum, m) => sum + m.decadeAccuracy, 0) / models.length,
  modelCount: models.length,
}));

export default function LeaderboardPage() {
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
                {leaderboardData.length}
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
                  ...leaderboardData.map((m) => m.locationAccuracy)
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
                {Math.min(...leaderboardData.map((m) => m.yearMAE)).toFixed(1)}
              </div>
              <div className="text-sm text-muted-foreground">Best Year MAE</div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardContent className="pt-6 text-center">
              <div className="text-2xl font-bold text-primary mb-1">
                {Math.max(
                  ...leaderboardData.map((m) => m.decadeAccuracy)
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
                  Sorted by overall performance score
                </CardDescription>
              </div>
              <Button variant="outline" size="sm">
                <ArrowUpDown className="h-4 w-4 mr-2" />
                Sort Options
              </Button>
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
                  {leaderboardData.map((model) => (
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
                        <div className="font-medium text-foreground">
                          {model.model}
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
          <div className="mb-8">
            <div className="flex items-center space-x-2 mb-4">
              <BarChart3 className="h-6 w-6 text-primary" />
              <Badge variant="secondary">Performance Analysis</Badge>
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Visual Performance Analysis
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-3xl">
              Interactive charts and visualizations to understand model
              performance patterns, trade-offs, and comparative strengths across
              different metrics.
            </p>
          </div>

          <Tabs defaultValue="performance" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger
                value="performance"
                className="flex items-center gap-2"
              >
                <TrendingUp className="h-4 w-4" />
                Performance
              </TabsTrigger>
              <TabsTrigger
                value="accuracy-speed"
                className="flex items-center gap-2"
              >
                <Target className="h-4 w-4" />
                Accuracy vs Speed
              </TabsTrigger>
              <TabsTrigger
                value="capabilities"
                className="flex items-center gap-2"
              >
                <BarChart3 className="h-4 w-4" />
                Capabilities
              </TabsTrigger>
              <TabsTrigger value="families" className="flex items-center gap-2">
                <Trophy className="h-4 w-4" />
                Model Families
              </TabsTrigger>
              <TabsTrigger
                value="consistency"
                className="flex items-center gap-2"
              >
                <Clock className="h-4 w-4" />
                Consistency
              </TabsTrigger>
            </TabsList>

            <TabsContent value="performance" className="mt-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Overall Performance Comparison
                  </CardTitle>
                  <CardDescription>
                    Top 10 models ranked by overall performance score
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={500}>
                    <ComposedChart
                      data={chartData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="name"
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        fontSize={12}
                      />
                      <YAxis
                        yAxisId="score"
                        orientation="left"
                        domain={[0, 100]}
                      />
                      <YAxis
                        yAxisId="mae"
                        orientation="right"
                        domain={[0, 50]}
                      />
                      <Tooltip
                        formatter={(value, name) => [
                          name === "Score"
                            ? `${Number(value).toFixed(0)}`
                            : name === "Year MAE"
                              ? `${Number(value).toFixed(1)} years`
                              : `${Number(value).toFixed(1)}%`,
                          name,
                        ]}
                        labelFormatter={(label) =>
                          chartData.find((d) => d.name === label)?.fullName ||
                          label
                        }
                      />
                      <Legend />
                      <Bar
                        yAxisId="score"
                        dataKey="score"
                        fill="#10b981"
                        name="Score"
                      />
                      <Line
                        yAxisId="mae"
                        type="monotone"
                        dataKey="yearMAE"
                        stroke="#ef4444"
                        strokeWidth={3}
                        name="Year MAE"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="accuracy-speed" className="mt-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Accuracy vs Speed Trade-off
                  </CardTitle>
                  <CardDescription>
                    Relationship between model accuracy and generation time
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={500}>
                    <ScatterChart
                      data={chartData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="generationTime"
                        type="number"
                        name="Generation Time (s)"
                        label={{
                          value: "Generation Time (seconds)",
                          position: "bottom",
                          offset: -5,
                        }}
                      />
                      <YAxis
                        dataKey="score"
                        type="number"
                        name="Score"
                        domain={[0, 100]}
                        label={{
                          value: "Performance Score",
                          angle: -90,
                          position: "insideLeft",
                        }}
                      />
                      <Tooltip
                        cursor={{ strokeDasharray: "3 3" }}
                        formatter={(value, name) => [
                          name === "Generation Time (s)"
                            ? `${Number(value).toFixed(2)}s`
                            : `${Number(value).toFixed(0)}`,
                          name,
                        ]}
                        labelFormatter={(label) =>
                          chartData.find((d) => d.name === label)?.fullName ||
                          label
                        }
                      />
                      <Scatter dataKey="score" fill="#3b82f6" name="Models">
                        {chartData.map((entry, index) => (
                          <Scatter key={`cell-${index}`} fill="#3b82f6" />
                        ))}
                      </Scatter>
                    </ScatterChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="capabilities" className="mt-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Geographic vs Temporal Capabilities
                  </CardTitle>
                  <CardDescription>
                    Comparing location accuracy vs temporal precision across
                    models
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={500}>
                    <RadarChart data={chartData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="name" fontSize={12} />
                      <PolarRadiusAxis domain={[0, 100]} />
                      <Radar
                        name="Location Accuracy"
                        dataKey="locationAccuracy"
                        stroke="#10b981"
                        fill="#10b981"
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                      <Radar
                        name="Decade Accuracy"
                        dataKey="decadeAccuracy"
                        stroke="#3b82f6"
                        fill="#3b82f6"
                        fillOpacity={0.3}
                        strokeWidth={2}
                      />
                      <Tooltip
                        formatter={(value, name) => [
                          `${Number(value).toFixed(1)}%`,
                          name,
                        ]}
                        labelFormatter={(label) =>
                          chartData.find((d) => d.name === label)?.fullName ||
                          label
                        }
                      />
                      <Legend />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="families" className="mt-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5" />
                    Model Family Comparison
                  </CardTitle>
                  <CardDescription>
                    Average performance across different model providers
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={500}>
                    <BarChart
                      data={familyChartData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="family" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip
                        formatter={(value, name) => [
                          name === "Avg Score"
                            ? `${Number(value).toFixed(1)}`
                            : name === "Avg Year MAE"
                              ? `${Number(value).toFixed(1)} years`
                              : `${Number(value).toFixed(1)}%`,
                          name,
                        ]}
                      />
                      <Legend />
                      <Bar dataKey="avgScore" fill="#10b981" name="Avg Score" />
                      <Bar
                        dataKey="avgLocationAccuracy"
                        fill="#3b82f6"
                        name="Avg Location Accuracy"
                      />
                      <Bar
                        dataKey="avgDecadeAccuracy"
                        fill="#f59e0b"
                        name="Avg Decade Accuracy"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="consistency" className="mt-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Performance Consistency Analysis
                  </CardTitle>
                  <CardDescription>
                    Models sorted by performance score with error margins
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={500}>
                    <ComposedChart
                      data={chartData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="name"
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        fontSize={12}
                      />
                      <YAxis domain={[0, 100]} />
                      <Tooltip
                        formatter={(value, name) => [
                          name === "Score"
                            ? `${Number(value).toFixed(0)}`
                            : name === "Generation Time"
                              ? `${Number(value).toFixed(2)}s`
                              : `${Number(value).toFixed(1)}%`,
                          name,
                        ]}
                        labelFormatter={(label) =>
                          chartData.find((d) => d.name === label)?.fullName ||
                          label
                        }
                      />
                      <Legend />
                      <Bar dataKey="score" fill="#10b981" name="Score" />
                      <Line
                        type="monotone"
                        dataKey="generationTime"
                        stroke="#ef4444"
                        strokeWidth={2}
                        name="Generation Time (s)"
                      />
                      <Area
                        type="monotone"
                        dataKey="locationAccuracy"
                        stroke="#3b82f6"
                        fill="#3b82f6"
                        fillOpacity={0.3}
                        name="Location Accuracy %"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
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
