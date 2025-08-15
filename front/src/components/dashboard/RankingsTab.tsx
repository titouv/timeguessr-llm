import { type BenchmarkData } from "@/types";
import { PerformanceCharts } from "./PerformanceCharts";
import { RankingsTable } from "./RankingsTable";

export function RankingsTab({
  benchmarkData,
}: {
  benchmarkData: BenchmarkData;
}) {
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
