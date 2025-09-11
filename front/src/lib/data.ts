// import benchmarkData from "../../../bench/benchmark-results.json";

import type { BenchmarkData } from "./types";

//
const urlFileBenchmarkResults =
  "https://assets.titouan.verhille.me/benchmark-results.json";

const MODE = process.env.NODE_ENV;

let cachedBenchmarkData: null | BenchmarkData = null;

const filePath =
  "/Users/titouanverhille/Developer/timeguessr-ai/timeguessr-llm/bench/benchmark-results.json";
import fs from "fs/promises";

async function getBenchmarkData() {
  if (cachedBenchmarkData) return cachedBenchmarkData;

  const benchmarkData =
    MODE === "production"
      ? await fetch(urlFileBenchmarkResults).then((res) => res.json())
      : await fs.readFile(filePath, "utf8").then((res) => JSON.parse(res));
  // : await import("../../../bench/benchmark-results.json");

  cachedBenchmarkData = benchmarkData;

  return benchmarkData as BenchmarkData;
}

export { getBenchmarkData };
