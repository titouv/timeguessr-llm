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
            Benchmark Methodology
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            A comprehensive framework for evaluating AI models on spatial and
            temporal reasoning from visual imagery.
          </p>
        </div>

        {/* Overview */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Research Overview
          </h2>
          <div className="prose prose-gray max-w-none">
            <p className="text-muted-foreground leading-relaxed mb-4">
              Our benchmark evaluates the ability of state-of-the-art AI models
              to infer geographic location and temporal context from visual
              imagery. This dual-task evaluation provides insights into models'
              understanding of spatial relationships, cultural markers,
              architectural styles, and technological indicators that reveal
              when and where images were captured.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              The benchmark addresses a critical gap in multimodal AI evaluation
              by focusing on real-world reasoning tasks that require integration
              of visual, cultural, and historical knowledge.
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
                    Given an image I, predict the geographic coordinates
                    (latitude, longitude) or country/region where the image was
                    taken.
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
                    Given an image I, predict the year Y when the image was
                    captured, with confidence intervals and decade-level
                    classifications.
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
            Evaluation Metrics
          </h2>

          <div className="space-y-8">
            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Target className="h-6 w-6 text-primary" />
                  <CardTitle>Geographic Accuracy Metrics</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Country-Level Accuracy
                    </h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Percentage of images where the predicted country matches
                      the ground truth.
                    </p>
                    <div className="bg-muted/30 p-3 rounded-lg">
                      <code className="text-sm">
                        Accuracy = (Correct Predictions / Total Predictions) ×
                        100%
                      </code>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Haversine Distance Error
                    </h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Mean distance error between predicted and actual
                      coordinates.
                    </p>
                    <div className="bg-muted/30 p-3 rounded-lg">
                      <code className="text-sm">Mean Distance Error (km)</code>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Regional Performance
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Accuracy breakdown by continent, climate zone, and
                    development level to identify model biases and strengths
                    across different geographic regions.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-6 w-6 text-primary" />
                  <CardTitle>Temporal Accuracy Metrics</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Mean Absolute Error (MAE)
                    </h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Average absolute difference between predicted and actual
                      years.
                    </p>
                    <div className="bg-muted/30 p-3 rounded-lg">
                      <code className="text-sm">
                        MAE = Σ|predicted_year - actual_year| / n
                      </code>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Decade-Level Accuracy
                    </h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Percentage of predictions within the correct decade.
                    </p>
                    <div className="bg-muted/30 p-3 rounded-lg">
                      <code className="text-sm">Decade Accuracy (%)</code>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-2">
                    Temporal Distribution Analysis
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Analysis of prediction accuracy across different time
                    periods, identifying model performance on historical vs.
                    contemporary images.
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
                <CardTitle>Standardized Prompting</CardTitle>
                <CardDescription>
                  Consistent prompt templates across all evaluated models
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Geographic Prediction Prompt
                    </h4>
                    <div className="bg-muted/30 p-4 rounded-lg">
                      <code className="text-sm text-muted-foreground">
                        "Analyze this image and predict the country and
                        approximate geographic coordinates where it was taken.
                        Consider architectural styles, vegetation, signage, and
                        cultural indicators. Provide your answer in the format:
                        Country: [country name], Coordinates: [latitude,
                        longitude], Confidence: [1-10]"
                      </code>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">
                      Temporal Prediction Prompt
                    </h4>
                    <div className="bg-muted/30 p-4 rounded-lg">
                      <code className="text-sm text-muted-foreground">
                        "Estimate the year this image was taken based on visual
                        cues such as technology, fashion, vehicles, image
                        quality, and architectural elements. Provide your answer
                        in the format: Year: [YYYY], Decade: [decade],
                        Confidence: [1-10], Reasoning: [brief explanation]"
                      </code>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle>Response Processing</CardTitle>
                <CardDescription>
                  Automated extraction and validation of model predictions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li>
                    • Structured response parsing using regular expressions and
                    NLP techniques
                  </li>
                  <li>
                    • Confidence score normalization across different model
                    response formats
                  </li>
                  <li>
                    • Geographic coordinate validation and country boundary
                    checking
                  </li>
                  <li>
                    • Temporal prediction bounds checking (1900-2024 range)
                  </li>
                  <li>
                    • Manual verification of ambiguous or malformed responses
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Statistical Analysis */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Statistical Analysis
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Significance Testing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Statistical significance of performance differences between
                  models using:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Paired t-tests for metric comparisons</li>
                  <li>• McNemar's test for accuracy differences</li>
                  <li>• Bootstrap confidence intervals</li>
                  <li>• Bonferroni correction for multiple comparisons</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle>Error Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Comprehensive analysis of model failure modes:
                </p>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Geographic bias analysis by region</li>
                  <li>• Temporal bias analysis by decade</li>
                  <li>• Correlation analysis between tasks</li>
                  <li>• Confidence calibration assessment</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Reproducibility */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Reproducibility & Open Science
          </h2>

          <Card className="border-border">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold text-foreground mb-3">
                    Available Resources
                  </h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Complete dataset with metadata</li>
                    <li>• Evaluation scripts and metrics</li>
                    <li>• Model prompt templates</li>
                    <li>• Statistical analysis code</li>
                    <li>• Baseline model implementations</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-3">
                    Data Sharing
                  </h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Anonymized prediction results</li>
                    <li>• Ground truth annotations</li>
                    <li>• Model confidence scores</li>
                    <li>• Error analysis breakdowns</li>
                    <li>• Supplementary materials</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
