import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Globe, Calendar, ImageIcon, BarChart3 } from "lucide-react";
import { Navigation } from "@/components/navigation";
import Link from "next/link";

async function loadDatasetInfo() {
  // const datasetFilename =
  //   "/Users/titouanverhille/Developer/timeguessr-ai/timeguessr-scraper/dataset.jsonl";
  // const dataset = fs.readFileSync(datasetFilename, "utf8");
  const datasetUrl =
    "https://huggingface.co/datasets/titouv/timeguessr/raw/main/dataset.jsonl";

  const dataset = await fetch(datasetUrl).then((res) => res.text());

  type ImageRow = {
    URL: string;
    Year: string;
    Location: {
      lat: number;
      lng: number;
    };
    Description: string;
    License: string;
    Country: string;
  };
  const data: ImageRow[] = [];

  for (const line of dataset.split("\n")) {
    // console.log("line", line);
    if (line) {
      const json = JSON.parse(line);
      data.push(json as ImageRow);
    }
  }

  const allImages = data;
  const uniqueImages = [...new Set(allImages.map((image) => image?.URL))];
  const uniqueCountries = [
    ...new Set(allImages.map((image) => image?.Country)),
  ];
  const uniqueYears = [
    ...new Set(allImages.map((image) => parseInt(image?.Year))),
  ].filter((year) => !isNaN(year));

  const maxYear = Math.max(...uniqueYears);
  const minYear = Math.min(...uniqueYears);

  return {
    totalNumberOfImages: uniqueImages.length,
    totalNumberOfCountries: uniqueCountries.length,
    maxYear,
    minYear,
  };
}

export default async function DataPage() {
  const datasetInfo = await loadDatasetInfo();

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage="Dataset" />

      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <Badge variant="secondary" className="mb-4">
            Dataset Description
          </Badge>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            TimeGuessr Benchmark Dataset
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            A carefully curated collection of {datasetInfo.totalNumberOfImages}{" "}
            images scraped from the original TimeGuessr game (
            <a
              href="https://timeguessr.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              https://timeguessr.com/
            </a>
            ) spanning {datasetInfo.totalNumberOfCountries} countries and{" "}
            {datasetInfo.maxYear - datasetInfo.minYear + 1} years of history.
          </p>
        </div>

        {/* Dataset Overview */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Dataset Overview
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="border-border text-center">
              <CardContent className="pt-6">
                <ImageIcon className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">
                  {datasetInfo.totalNumberOfImages}
                </div>
                <div className="text-sm text-muted-foreground">
                  Total Images
                </div>
              </CardContent>
            </Card>
            <Card className="border-border text-center">
              <CardContent className="pt-6">
                <Globe className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">
                  {datasetInfo.totalNumberOfCountries}
                </div>
                <div className="text-sm text-muted-foreground">Countries</div>
              </CardContent>
            </Card>
            <Card className="border-border text-center">
              <CardContent className="pt-6">
                <Calendar className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">
                  {datasetInfo.maxYear - datasetInfo.minYear + 1}
                </div>
                <div className="text-sm text-muted-foreground">
                  Years ({datasetInfo.minYear}-{datasetInfo.maxYear})
                </div>
              </CardContent>
            </Card>
            <Card className="border-border text-center">
              <CardContent className="pt-6">
                <BarChart3 className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-foreground">12</div>
                <div className="text-sm text-muted-foreground">AI Models</div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-border">
            <CardHeader>
              <CardTitle>Dataset Composition</CardTitle>
              <CardDescription>
                Balanced representation across geographic regions and time
                periods
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                Our dataset is directly scraped from the original TimeGuessr
                game platform (
                <a
                  href="https://timeguessr.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  https://timeguessr.com/
                </a>
                ), providing comprehensive coverage of global geography and
                historical periods. Images are sourced from TimeGuessr's
                extensive collection of public archives, historical collections,
                and contemporary photography, ensuring diverse representation of
                architectural styles, cultural contexts, and technological eras.
                Each image is manually verified for accuracy and annotated with
                precise geographic coordinates and temporal metadata.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Call to Action */}
        <section className="mb-16">
          <Card className="border-border bg-primary/5">
            <CardContent className="">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    Ready to Explore the Dataset?
                  </h3>
                  <p className="text-muted-foreground">
                    Dive into interactive maps, charts, and tables to explore
                    the geographic and temporal distribution of images.
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <Button asChild size="lg">
                    <Link href="/explore">
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Explore Dataset
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <iframe
          src="https://huggingface.co/datasets/titouv/timeguessr/embed/viewer/default/train"
          frameBorder="0"
          style={{ border: "0px", boxShadow: "inset 0px 0px 0px 10px #f00" }}
          className="shadow-sm mb-8 -mt-4 rounded-xl"
          width="100%"
          height="560px"
        ></iframe>

        {/* Dataset Citation */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Dataset Citation
          </h2>

          <Card className="border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-2">
                  <CardTitle className="flex items-center justify-between">
                    <span>Cite This Dataset</span>
                  </CardTitle>
                  <CardDescription>
                    Please cite this dataset in your research and publications
                  </CardDescription>
                </div>
                <img
                  src="https://huggingface.co/datasets/huggingface/brand-assets/resolve/main/hf-logo.png"
                  alt="Hugging Face"
                  className="h-12 w-12"
                />
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/30 p-6 rounded-lg mb-4">
                <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-mono">
                  {`@misc{titouan_v_2025,
	author       = { Titouan V },
	title        = { timeguessr (Revision 14734a5) },
	year         = 2025,
	url          = { https://huggingface.co/datasets/titouv/timeguessr },
	doi          = { 10.57967/hf/6436 },
	publisher    = { Hugging Face }
}`}
                </pre>
              </div>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  <strong>Dataset URL:</strong>{" "}
                  <a
                    href="https://huggingface.co/datasets/titouv/timeguessr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    https://huggingface.co/datasets/titouv/timeguessr
                  </a>
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>DOI:</strong>{" "}
                  <a
                    href="https://doi.org/10.57967/hf/6436"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    10.57967/hf/6436
                  </a>
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Publisher:</strong> Hugging Face
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Version:</strong> Revision 14734a5 (2025)
                </p>
              </div>
              <div className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
                <p className="text-xs text-muted-foreground">
                  When using this dataset in your research, please cite both the
                  dataset and credit TimeGuessr as the original data source. The
                  dataset is hosted on Hugging Face and maintained by Titouan V.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Geographic Distribution */}
        {/* <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Geographic Distribution
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Continental Coverage</CardTitle>
                <CardDescription>
                  Images distributed across all inhabited continents
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Europe
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-muted rounded-full">
                        <div className="w-4/5 h-2 bg-primary rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium">520 images</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Asia</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-muted rounded-full">
                        <div className="w-3/4 h-2 bg-primary rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium">480 images</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      North America
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-muted rounded-full">
                        <div className="w-3/5 h-2 bg-primary rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium">420 images</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Africa
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-muted rounded-full">
                        <div className="w-2/5 h-2 bg-primary rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium">380 images</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      South America
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-muted rounded-full">
                        <div className="w-1/3 h-2 bg-primary rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium">320 images</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">
                      Oceania
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-muted rounded-full">
                        <div className="w-1/4 h-2 bg-primary rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium">180 images</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle>Development Level Balance</CardTitle>
                <CardDescription>
                  Representation across economic development levels
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-muted-foreground">
                        Developed Countries
                      </span>
                      <span className="text-sm font-medium">
                        60% (1,500 images)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full">
                      <div className="w-3/5 h-2 bg-primary rounded-full"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-muted-foreground">
                        Developing Countries
                      </span>
                      <span className="text-sm font-medium">
                        40% (1,000 images)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full">
                      <div className="w-2/5 h-2 bg-secondary rounded-full"></div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                  <p className="text-xs text-muted-foreground">
                    Classification based on UN Human Development Index to ensure
                    balanced representation of different socioeconomic contexts
                    and infrastructure levels.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section> */}

        {/* Temporal Distribution */}
        {/* <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Temporal Distribution
          </h2>

          <Card className="border-border">
            <CardHeader>
              <CardTitle>Historical Coverage (1900-2024)</CardTitle>
              <CardDescription>
                Balanced representation across different time periods
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-lg font-bold text-foreground">
                    1900-1949
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Early 20th Century
                  </div>
                  <div className="text-sm font-medium text-primary">
                    450 images
                  </div>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-lg font-bold text-foreground">
                    1950-1979
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Mid-Century
                  </div>
                  <div className="text-sm font-medium text-primary">
                    620 images
                  </div>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-lg font-bold text-foreground">
                    1980-1999
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Late 20th Century
                  </div>
                  <div className="text-sm font-medium text-primary">
                    580 images
                  </div>
                </div>
                <div className="text-center p-4 bg-muted/30 rounded-lg">
                  <div className="text-lg font-bold text-foreground">
                    2000-2024
                  </div>
                  <div className="text-sm text-muted-foreground">
                    21st Century
                  </div>
                  <div className="text-sm font-medium text-primary">
                    850 images
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-foreground">
                  Temporal Indicators
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-medium text-foreground mb-2">
                      Technology Markers
                    </h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Vehicle models and designs</li>
                      <li>• Electronic devices and appliances</li>
                      <li>• Communication infrastructure</li>
                      <li>• Digital vs. analog displays</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-medium text-foreground mb-2">
                      Cultural Indicators
                    </h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Fashion and clothing styles</li>
                      <li>• Advertising and signage design</li>
                      <li>• Architectural trends</li>
                      <li>• Social and cultural practices</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section> */}

        {/* Data Quality & Annotation */}
        {/* <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Data Quality & Annotation
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Quality Assurance</CardTitle>
                <CardDescription>
                  Rigorous validation and verification processes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Image Selection Criteria
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Minimum resolution: 512×512 pixels</li>
                    <li>• Clear, unambiguous geographic indicators</li>
                    <li>• Verifiable temporal markers</li>
                    <li>• No privacy-sensitive content</li>
                    <li>• Diverse photographic conditions</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Validation Process
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Expert geographical verification</li>
                    <li>• Historical accuracy confirmation</li>
                    <li>• Cross-reference with multiple sources</li>
                    <li>• Inter-annotator agreement ≥ 95%</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle>Annotation Schema</CardTitle>
                <CardDescription>
                  Comprehensive metadata for each image
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Geographic Annotations
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Precise GPS coordinates (lat/lng)</li>
                    <li>• Country, region, and city labels</li>
                    <li>• Climate zone classification</li>
                    <li>• Urban/rural designation</li>
                    <li>• Landmark identification</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Temporal Annotations
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Exact year (when available)</li>
                    <li>• Decade classification</li>
                    <li>• Historical period tags</li>
                    <li>• Confidence intervals</li>
                    <li>• Dating methodology notes</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </section> */}

        {/* Dataset Access & Licensing */}
        {/* <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Dataset Access & Licensing
          </h2>

          <Card className="border-border">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold text-foreground mb-4">
                    Academic Use
                  </h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    The dataset is freely available for academic research
                    purposes under Creative Commons licensing.
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-2">
                    <li>• Full dataset download available</li>
                    <li>• Standardized train/validation/test splits</li>
                    <li>• Comprehensive documentation</li>
                    <li>• Regular updates and corrections</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-4">
                    Citation Requirements
                  </h4>
                  <div className="bg-muted/30 p-4 rounded-lg mb-4">
                    <code className="text-xs text-muted-foreground">
                      {`@dataset{timeguessr_ai_benchmark_2024,
  title="TimeGuessr AI Benchmark Dataset",
  author="TimeGuessr Research Team",
  year="2024",
  url="https://timeguessr-benchmark.example.com",
  note="Dataset derived from TimeGuessr game platform"
}`}
                    </code>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Please cite this dataset and credit TimeGuessr as the
                    original data source in any publications or research that
                    uses this data.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section> */}
      </div>
    </div>
  );
}
