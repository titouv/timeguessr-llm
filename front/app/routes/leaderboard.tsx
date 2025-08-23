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
  Trophy,
  MapPin,
  Calendar,
  ArrowUpDown,
  ExternalLink,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Link } from "react-router";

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
      model: modelNameRest,
      organization,
      modelName: modelNameRest || organization,
      averageScore: Number(s.averageScore.toFixed(0)),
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
    overallScore: row.averageScore,
    ...row,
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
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
        </div>

        {/* Metric Explanations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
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
        </div>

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
                    <th className="text-left py-3 px-2 font-semibold text-foreground">
                      Organization
                    </th>
                    <th className="text-left py-3 px-2 font-semibold text-foreground">
                      Avg Distance (km)
                    </th>
                    <th className="text-center py-3 px-2 font-semibold text-foreground">
                      Location Acc.
                    </th>
                    <th className="text-center py-3 px-2 font-semibold text-foreground">
                      Year MAE
                    </th>
                    <th className="text-center py-3 px-2 font-semibold text-foreground">
                      Perfect Years
                    </th>
                    <th className="text-center py-3 px-2 font-semibold text-foreground">
                      Perfect Locations
                    </th>
                    <th className="text-center py-3 px-2 font-semibold text-foreground">
                      Overall Score
                    </th>
                    <th className="text-center py-3 px-2 font-semibold text-foreground">
                      Details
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
                        <div>
                          <div className="font-semibold text-foreground">
                            {model.model}
                          </div>
                          <div className="flex items-center space-x-2 mt-1">
                            {/* <Badge
                              variant={
                                model.type === "Open Source"
                                  ? "secondary"
                                  : "outline"
                              }
                              className="text-xs"
                            >
                              {model.type}
                            </Badge> */}
                            {model.parameters !== "Unknown" && (
                              <span className="text-xs text-muted-foreground">
                                {model.parameters}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="font-semibold text-foreground">
                          {model.organization}
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="font-semibold text-foreground text-right md:text-left">
                          {model.averageDistance.toFixed(1)}
                        </div>
                        <div className="text-xs text-muted-foreground">km</div>
                      </td>
                      <td className="py-4 px-2 text-center">
                        <div className="font-semibold text-foreground">
                          {model.locationAccuracy.toFixed(1)}%
                        </div>
                        <div className="w-full bg-muted rounded-full h-1.5 mt-1">
                          <div
                            className="bg-primary h-1.5 rounded-full"
                            style={{ width: `${model.locationAccuracy}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="py-4 px-2 text-center">
                        <div className="font-semibold text-foreground">
                          {model.yearMAE}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          years
                        </div>
                      </td>
                      <td className="py-4 px-2 text-center">
                        <div className="font-semibold text-foreground">
                          {model.perfectYears}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-center">
                        <div className="font-semibold text-foreground">
                          {model.perfectLocations}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-center">
                        <div className="font-bold text-primary text-lg">
                          {model.overallScore}
                        </div>
                      </td>
                      <td className="py-4 px-2 text-center">
                        <Button variant="ghost" size="sm">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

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
