import { getBenchmarkData } from "@/lib/data";
import { BenchmarkData } from "@/lib/types";
import { LeaderboardEntry } from "./leaderboard-columns";
import LeaderboardPage from "./leaderboard";

// Open source models list
const openSourceModels = [
  "llama-4-maverick",
  "mistral-small",
  "qwen2.5-vl-72b-instruct",
  "gemma-3-27b-it",
];

async function loader() {
  const benchmarkData = await getBenchmarkData();

  const data: BenchmarkData = benchmarkData;

  const leaderboardData: LeaderboardEntry[] = Object.entries(data.summary)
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

export default async function Page() {
  const { leaderboardData, data } = await loader();

  return <LeaderboardPage leaderboardData={leaderboardData} data={data} />;
}
