import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SummaryCard({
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
