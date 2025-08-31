// import benchmarkData from "../../../bench/benchmark-results.json";
//
const urlFileBenchmarkResults =
  "https://raw.githubusercontent.com/titouv/timeguessr-llm/refs/heads/main/bench/benchmark-results.json?token=GHSAT0AAAAAADIXQOAOFT4VXIRCDEDP7UJE2FUNFKA";

const MODE = process.env.NODE_ENV;

let cachedBenchmarkData: any = null;

async function getBenchmarkData() {
  if (cachedBenchmarkData) return cachedBenchmarkData;

  const benchmarkData =
    MODE === "production"
      ? await fetch(urlFileBenchmarkResults).then((res) => res.json())
      : await import("../../../bench/benchmark-results.json");

  cachedBenchmarkData = benchmarkData;

  return benchmarkData;
}

export { getBenchmarkData };
