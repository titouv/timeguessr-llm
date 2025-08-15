import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type BenchmarkData } from "@/types";

export function RankingsTable({
  benchmarkData,
}: {
  benchmarkData: BenchmarkData;
}) {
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
