// import benchmarkData from "../../../bench/benchmark-results.json";
//
const urlFileBenchmarkResults =
  "https://raw.githubusercontent.com/titouv/timeguessr-llm/refs/heads/main/bench/benchmark-results.json?token=GHSAT0AAAAAADIXQOAOFT4VXIRCDEDP7UJE2FUNFKA";

// const MODE = process.env.NODE_ENV;
const MODE = "production";

console.log("MODE", MODE);

const benchmarkData =
  MODE === "production"
    ? await fetch(urlFileBenchmarkResults).then((res) => res.json())
    : await import("../../../bench/benchmark-results.json");

export { benchmarkData };
