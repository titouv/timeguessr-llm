import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type BenchmarkData } from "~/lib/types";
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
} from "recharts";

export function PerformanceCharts({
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

  const allScores = chartData.flatMap((d) => [d.averageScore, d.medianScore]);
  const minScore = Math.min(...allScores);
  const maxScore = Math.max(...allScores);
  const scoreRange = maxScore - minScore;
  const scorePadding = Math.max(scoreRange * 0.15, 100);
  const scoreYDomain = [
    Math.max(0, Math.floor((minScore - scorePadding) / 100) * 100),
    Math.ceil((maxScore + scorePadding) / 100) * 100,
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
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
