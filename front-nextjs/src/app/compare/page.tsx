import { getBenchmarkData } from "@/lib/data";
import { ComparePage } from "./wrapped";

export default async function Page() {
  const benchmarkData = await getBenchmarkData();

  return <ComparePage benchmarkData={benchmarkData} />;
}
