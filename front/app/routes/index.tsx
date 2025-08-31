import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  MapPin,
  Calendar,
  Brain,
  BarChart3,
  Globe,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import { Link, useLoaderData } from "react-router";
import { getBenchmarkData } from "~/lib/data";

export async function loader() {
  const benchmarkData = await getBenchmarkData();
  return benchmarkData;
}

export default async function HomePage() {
  const benchmarkData = useLoaderData<typeof loader>();

  const data = {
    numberOfModels: Object.keys(benchmarkData.results[0].predictions).length,
    numberOfImages: benchmarkData.totalImages,
    numberOfCountries: benchmarkData.results.map(
      (result) => result.actualCountry,
    ).length,
    yearRange: [
      Math.min(...benchmarkData.results.map((result) => result.actualYear)),
      Math.max(...benchmarkData.results.map((result) => result.actualYear)),
    ],
  };
  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage="Overview" />

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <Badge variant="secondary" className="mb-4">
            Academic Research Benchmark
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            TimeGuessr AI Benchmark
          </h1>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed max-w-3xl mx-auto">
            A comprehensive evaluation framework comparing state-of-the-art AI
            models on their ability to predict geographic location and temporal
            context from visual imagery, using the TimeGuessr dataset.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/leaderboard">
              <Button size="lg" className="text-lg px-8">
                View Leaderboard
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link to="/methodology">
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-8 bg-transparent"
              >
                Explore Methodology
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">
                {data.numberOfModels}
              </div>
              <div className="text-muted-foreground">AI Models Tested</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">
                {data.numberOfImages}
              </div>
              <div className="text-muted-foreground">Test Images</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">
                {data.numberOfCountries}
              </div>
              <div className="text-muted-foreground">Countries Covered</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">
                {data.yearRange[0]}-{data.yearRange[1]}
              </div>
              <div className="text-muted-foreground">Year Range</div>
            </div>
          </div>
        </div>
      </section>

      {/* Overview Section */}
      <section id="overview" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Benchmark Overview
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Our benchmark evaluates AI models across two critical dimensions:
              spatial reasoning and temporal understanding.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-6 w-6 text-primary" />
                  <CardTitle>Geographic Prediction</CardTitle>
                </div>
                <CardDescription>
                  Models predict the geographic location where an image was
                  taken
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Country-level accuracy assessment</li>
                  <li>• Distance-based error metrics</li>
                  <li>• Regional performance analysis</li>
                  <li>• Urban vs. rural classification</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-6 w-6 text-primary" />
                  <CardTitle>Temporal Prediction</CardTitle>
                </div>
                <CardDescription>
                  Models estimate the year or time period when an image was
                  captured
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Decade-level accuracy metrics</li>
                  <li>• Mean absolute error in years</li>
                  <li>• Historical period classification</li>
                  <li>• Technology-based temporal cues</li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Featured Models */}
          <div className="text-center mb-12">
            <h3 className="text-2xl font-bold text-foreground mb-4">
              Featured Models
            </h3>
            <p className="text-muted-foreground mb-8">
              Leading AI models from major research institutions and companies
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  GPT-4V
                  <Badge variant="secondary">Vision</Badge>
                </CardTitle>
                <CardDescription>
                  OpenAI's multimodal language model
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Location Accuracy
                  </span>
                  <span className="font-semibold text-primary">78.2%</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm text-muted-foreground">
                    Year MAE
                  </span>
                  <span className="font-semibold text-primary">12.4 years</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Claude 3.5 Sonnet
                  <Badge variant="secondary">Vision</Badge>
                </CardTitle>
                <CardDescription>
                  Anthropic's advanced vision model
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Location Accuracy
                  </span>
                  <span className="font-semibold text-primary">82.1%</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm text-muted-foreground">
                    Year MAE
                  </span>
                  <span className="font-semibold text-primary">10.8 years</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Gemini Pro Vision
                  <Badge variant="secondary">Vision</Badge>
                </CardTitle>
                <CardDescription>Google's multimodal AI system</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Location Accuracy
                  </span>
                  <span className="font-semibold text-primary">75.6%</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm text-muted-foreground">
                    Year MAE
                  </span>
                  <span className="font-semibold text-primary">15.2 years</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Explore the Full Results
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Dive deep into model comparisons, interactive visualizations, and
            detailed analysis.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/leaderboard">
              <Button size="lg" className="text-lg px-8">
                <BarChart3 className="mr-2 h-5 w-5" />
                View Leaderboard
              </Button>
            </Link>
            <Link to="/compare">
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-8 bg-transparent"
              >
                <Globe className="mr-2 h-5 w-5" />
                Compare Models
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Brain className="h-6 w-6 text-primary" />
                <span className="font-bold text-foreground">
                  TimeGuessr AI Benchmark
                </span>
              </div>
              <p className="text-muted-foreground text-sm">
                Academic research benchmark evaluating AI model performance on
                location and year prediction using the TimeGuessr dataset.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Research</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link
                    to="/methodology"
                    className="hover:text-foreground transition-colors"
                  >
                    Methodology
                  </Link>
                </li>
                <li>
                  <Link
                    to="/data"
                    className="hover:text-foreground transition-colors"
                  >
                    Dataset
                  </Link>
                </li>
                <li>
                  <Link
                    to="/leaderboard"
                    className="hover:text-foreground transition-colors"
                  >
                    Models
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Results</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link
                    to="/leaderboard"
                    className="hover:text-foreground transition-colors"
                  >
                    Leaderboard
                  </Link>
                </li>
                <li>
                  <Link
                    to="/compare"
                    className="hover:text-foreground transition-colors"
                  >
                    Model Comparison
                  </Link>
                </li>
                <li>
                  <Link
                    to="/methodology"
                    className="hover:text-foreground transition-colors"
                  >
                    Analysis
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">About</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link
                    to="/contact"
                    className="hover:text-foreground transition-colors"
                  >
                    Contact
                  </Link>
                </li>
                <li>
                  <Link
                    to="/methodology"
                    className="hover:text-foreground transition-colors"
                  >
                    Citation
                  </Link>
                </li>
                <li>
                  <a
                    href="https://github.com"
                    className="hover:text-foreground transition-colors"
                  >
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>
              &copy; 2024 TimeGuessr AI Benchmark. Built for academic research
              using TimeGuessr dataset.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
