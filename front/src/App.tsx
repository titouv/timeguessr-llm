import { useState } from "react";
import "./index.css";
import { OverviewTab } from "./components/dashboard/OverviewTab";
import { RankingsTab } from "./components/dashboard/RankingsTab";
import { TabNavigation } from "./components/dashboard/TabNavigation";

import benchmarkData from "../../benchmark-results.json";
import { type BenchmarkData } from "./types";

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
        <OverviewTab benchmarkData={benchmarkData as BenchmarkData} />
      )}
      {activeTab === "rankings" && (
        <RankingsTab benchmarkData={benchmarkData as BenchmarkData} />
      )}
    </div>
  );
}

export default App;
