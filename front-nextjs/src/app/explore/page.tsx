import ExplorePage from "./explore";

async function loadDatasetInfo() {
  // const datasetFilename =
  //   "/Users/titouanverhille/Developer/timeguessr-ai/timeguessr-scraper/dataset.jsonl";
  // const dataset = fs.readFileSync(datasetFilename, "utf8");

  const datasetUrl =
    "https://huggingface.co/datasets/titouv/timeguessr/raw/main/dataset.jsonl";

  const dataset = await fetch(datasetUrl).then((res) => res.text());

  const data: ImageRow[] = [];

  for (const line of dataset.split("\n")) {
    if (line) {
      const json = JSON.parse(line);
      data.push(json as ImageRow);
    }
  }

  const allImages = data;
  return allImages;
}

export type ImageRow = {
  source: string;
  fetchedAt: string;
  arrayLength: number;
  playArray: {
    URL: string;
    Year: string;
    Location: {
      lat: number;
      lng: number;
    };
    Description: string;
    License: string;
    Country: string;
  }[];
};

export default async function Page() {
  const images = await loadDatasetInfo();

  return <ExplorePage images={images} />;
}
