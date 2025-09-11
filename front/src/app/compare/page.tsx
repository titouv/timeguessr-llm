import { getBenchmarkData } from "@/lib/data";
import { ComparePage } from "./compare";

export default async function Page() {
  const benchmarkData = await getBenchmarkData();

  return <ComparePage benchmarkData={benchmarkData} />;
}
