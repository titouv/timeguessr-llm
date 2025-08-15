import { BenchmarkMap } from "@/components/BenchmarkMap";
import { type BenchmarkData } from "@/types";
import { ResultCard } from "./ResultCard";
import { SummaryCard } from "./SummaryCard";

export function OverviewTab({
  benchmarkData,
}: {
  benchmarkData: BenchmarkData;
}) {
  return (
    <>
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

      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Detailed Results</h2>
        {benchmarkData.results.map((result, index) => (
          <ResultCard key={index} result={result} />
        ))}
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Overall Geographic Overview</h2>
        <BenchmarkMap results={benchmarkData.results} />
      </div>
    </>
  );
}
