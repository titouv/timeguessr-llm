import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Target, BarChart3 } from "lucide-react";
import { Navigation } from "@/components/navigation";

export default function MethodologyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage="Methodology" />

      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <Badge variant="secondary" className="mb-4">
            Research Methodology
          </Badge>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            TimeGuessr AI Benchmark Methodology
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            A comprehensive benchmark tool for evaluating vision-capable LLMs on
            historical image analysis, testing their ability to infer geographic
            location and temporal context from TimeGuessr dataset imagery.
          </p>
        </div>

        {/* Overview */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Benchmark Overview
          </h2>
          <div className="prose prose-gray max-w-none">
            <p className="text-muted-foreground leading-relaxed mb-4">
              The TimeGuessr AI Benchmark evaluates vision-capable large
              language models on historical image analysis using the TimeGuessr
              dataset. Models are tasked with predicting both the year and
              geographic location where historical photographs were captured,
              requiring integration of visual, cultural, and historical
              knowledge.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The benchmark uses the official TimeGuessr scoring algorithm with
              a maximum of 10,000 points per image (5,000 for location accuracy,
              5,000 for temporal accuracy). This dual-task evaluation provides
              insights into models' spatial reasoning, cultural understanding,
              and temporal inference capabilities.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Built with the Vercel AI SDK, the benchmark tool supports parallel
              model evaluation with real-time progress tracking through a live
              CLI interface, enabling comprehensive comparison of multiple LLMs
              simultaneously.
            </p>
          </div>
        </section>

        {/* Task Definitions */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Task Definitions
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-6 w-6 text-primary" />
                  <CardTitle>Geographic Localization</CardTitle>
                </div>
                <CardDescription>
                  Predicting the geographic location where an image was captured
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Task Formulation
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Given a historical image I, predict the geographic
                    coordinates (latitude, longitude) where the image was
                    captured. Models receive no contextual information beyond
                    the visual content.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Visual Cues
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Architectural styles and building materials</li>
                    <li>• Vegetation and landscape features</li>
                    <li>• License plates and signage</li>
                    <li>• Cultural and social indicators</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Calendar className="h-6 w-6 text-primary" />
                  <CardTitle>Temporal Estimation</CardTitle>
                </div>
                <CardDescription>
                  Estimating the year or time period when an image was captured
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Task Formulation
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Given a historical image I, predict the year Y when the
                    image was captured (range: 1800-2024). Models analyze visual
                    temporal indicators without additional metadata.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Temporal Indicators
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Technology and device appearances</li>
                    <li>• Fashion and clothing styles</li>
                    <li>• Vehicle models and designs</li>
                    <li>• Image quality and color characteristics</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Evaluation Metrics */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Official TimeGuessr Scoring System
          </h2>
          <p className="text-muted-foreground mb-6 leading-relaxed">
            The benchmark uses the exact scoring algorithm from the original
            TimeGuessr game to ensure compatibility and meaningful comparison
            with human performance. This scoring system rewards both temporal
            and spatial accuracy with a maximum of 10,000 points per image.
          </p>

          <div className="space-y-8">
            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Target className="h-6 w-6 text-primary" />
                  <CardTitle>Location Scoring (Maximum 5,000 Points)</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground mb-3">
                    Location accuracy is scored using distance-based thresholds
                    with the Haversine formula:
                  </p>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>≤50m:</strong> 5,000 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>50m-1km:</strong> 5,000 - (distance × 0.02)
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>1km-5km:</strong> 4,980 - (distance × 0.016)
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>5km-100km:</strong> 4,900 - (distance × 0.004)
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>100km-1000km:</strong> 4,500 - (distance × 0.001)
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>1000km-2000km:</strong> 3,500 - (distance ×
                      0.0005)
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>2000km-3000km:</strong> 2,500 - (distance ×
                      0.00033333)
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>3000km-6000km:</strong> 1,500 - (distance ×
                      0.0002)
                    </div>
                    <div className="bg-muted/30 p-2 rounded col-span-2">
                      <strong>6000km:</strong> 12 points (minimum score)
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-6 w-6 text-primary" />
                  <CardTitle>Temporal Scoring (Maximum 5,000 Points)</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground mb-3">
                    Year predictions are scored based on absolute difference
                    from actual year:
                  </p>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>Exact year:</strong> 5,000 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>1 year off:</strong> 4,950 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>2 years off:</strong> 4,800 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>3 years off:</strong> 4,600 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>4 years off:</strong> 4,300 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>5 years off:</strong> 3,900 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>6-7 years off:</strong> 3,400 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>8-10 years off:</strong> 2,500 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>11-15 years off:</strong> 2,000 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded">
                      <strong>16-20 years off:</strong> 1,000 points
                    </div>
                    <div className="bg-muted/30 p-2 rounded col-span-2">
                      <strong>20 years off:</strong> 0 points
                    </div>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-primary/10 rounded-lg">
                  <p className="text-sm text-foreground font-semibold">
                    Total Score = Location Score + Year Score (Maximum: 10,000
                    points)
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Model Evaluation Protocol */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Model Evaluation Protocol
          </h2>

          <div className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Standardized Prompting System</CardTitle>
                <CardDescription>
                  Consistent prompt engineering across all evaluated models
                  using structured JSON responses
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      System Prompt
                    </h4>
                    <div className="bg-muted/30 p-4 rounded-lg">
                      <code className="text-sm text-muted-foreground">
                        "You are an expert historian and geographer analyzing
                        historical photographs. Your task is to predict the year
                        and location where each photograph was taken based on
                        visual clues including clothing styles, architecture,
                        vehicles, technology, street furniture, signage, and
                        cultural indicators."
                      </code>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      User Prompt Template
                    </h4>
                    <div className="bg-muted/30 p-4 rounded-lg">
                      <code className="text-sm text-muted-foreground">
                        "Analyze this historical photograph and predict: 1) The
                        year it was taken (as precisely as possible), 2) The
                        geographic location where it was taken (latitude and
                        longitude). Look carefully at all visual clues including
                        clothing, architecture, vehicles, technology, signs, and
                        other temporal or geographical indicators."
                      </code>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Response Schema (JSON)
                    </h4>
                    <div className="bg-muted/30 p-4 rounded-lg">
                      <pre className="text-sm text-muted-foreground">
                        {`{
  "year": number (1800-2024),
  "location": {
    "lat": number (-90 to 90),
    "lng": number (-180 to 180)
  },
  "confidence": number (0-1),
  "reasoning": "Detailed explanation of visual clues"
}`}
                      </pre>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle>Technical Implementation</CardTitle>
                <CardDescription>
                  Built with Vercel AI SDK for consistent model interaction and
                  parallel processing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Parallel Model Evaluation
                    </h4>
                    <ul className="space-y-2 text-muted-foreground text-sm">
                      <li>• Concurrent API calls to multiple LLM providers</li>
                      <li>
                        • Real-time progress tracking with live CLI interface
                      </li>
                      <li>• Individual model completion callbacks</li>
                      <li>
                        • Configurable concurrency limits for rate limiting
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Response Processing & Validation
                    </h4>
                    <ul className="space-y-2 text-muted-foreground text-sm">
                      <li>
                        • Zod schema validation for structured JSON responses
                      </li>
                      <li>
                        • Automatic text repair for malformed JSON outputs
                      </li>
                      <li>• Geographic coordinate boundary validation</li>
                      <li>• Temporal prediction bounds checking (1800-2024)</li>
                      <li>
                        • Generation time measurement for performance analysis
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Error Handling & Reliability
                    </h4>
                    <ul className="space-y-2 text-muted-foreground text-sm">
                      <li>• Optional skip-errors mode for unattended runs</li>
                      <li>• Individual model failure isolation</li>
                      <li>• Comprehensive error logging and reporting</li>
                      <li>• Partial result preservation on failures</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Statistical Analysis */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Performance Analytics & Metrics
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Aggregate Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Comprehensive performance metrics generated for each model:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Average and median TimeGuessr scores</li>
                  <li>• Mean absolute error (MAE) for year predictions</li>
                  <li>• Average and median distance error (km)</li>
                  <li>
                    • Perfect predictions count (exact year, ≤50m location)
                  </li>
                  <li>• Generation time analysis (mean, median, total)</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle>Dataset Integration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Direct integration with TimeGuessr scraped dataset:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>
                    • Historical images with verified year and location metadata
                  </li>
                  <li>
                    • Country and description information for context analysis
                  </li>
                  <li>
                    • Configurable sample sizes for different evaluation scales
                  </li>
                  <li>• Random sampling to ensure representative testing</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-border lg:col-span-2">
              <CardHeader>
                <CardTitle>Benchmark Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      CLI Interface Features
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>
                        • Real-time progress visualization with Ink library
                      </li>
                      <li>• Live model completion status tracking</li>
                      <li>• Configurable concurrency for API rate limiting</li>
                      <li>• Error handling with optional skip-errors mode</li>
                      <li>• JSON export for detailed result analysis</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Supported Models
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• OpenAI GPT-4 Vision variants</li>
                      <li>• Google Gemini Pro and Flash models</li>
                      <li>• Anthropic Claude with vision capabilities</li>
                      <li>• Extensible model configuration system</li>
                      <li>• Provider-agnostic evaluation framework</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Reproducibility */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Implementation & Reproducibility
          </h2>

          <Card className="border-border">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold text-foreground mb-3">
                    Open Source Components
                  </h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Complete benchmark implementation source code</li>
                    <li>• CLI tool with Vercel AI SDK integration</li>
                    <li>• TimeGuessr scoring algorithm implementation</li>
                    <li>• Model configuration and prompt templates</li>
                    <li>• Real-time progress tracking interface</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-3">
                    Data & Results
                  </h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Structured JSON output with complete predictions</li>
                    <li>• Performance summaries and aggregate statistics</li>
                    <li>• Individual model scores and reasoning</li>
                    <li>• Generation time and error analysis</li>
                    <li>• Compatible with TimeGuessr dataset format</li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 p-4 bg-primary/10 rounded-lg">
                <h4 className="font-semibold text-foreground mb-2">
                  Benchmark Usage Example
                </h4>
                <div className="bg-muted/50 p-3 rounded font-mono text-sm">
                  <div className="text-muted-foreground">
                    # Run benchmark with 50 images across multiple models
                    <br />
                    bun run benchmark run --max-images 50 --models
                    gpt4v,claude3,gemini --concurrency 3 --output results.json
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
