"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MapPin,
  Calendar,
  Target,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Navigation } from "@/components/navigation";

// Mock data for image comparisons
const sampleImages = [
  {
    id: 1,
    url: "/placeholder.svg?height=400&width=600",
    groundTruth: {
      location: { country: "France", city: "Paris", lat: 48.8566, lng: 2.3522 },
      year: 1952,
      decade: "1950s",
    },
    predictions: [
      {
        model: "Claude 3.5 Sonnet",
        location: {
          country: "France",
          city: "Paris",
          lat: 48.85,
          lng: 2.34,
          confidence: 9,
        },
        year: {
          predicted: 1955,
          confidence: 8,
          reasoning: "Architecture style and car models suggest mid-1950s",
        },
      },
      {
        model: "GPT-4V",
        location: {
          country: "France",
          city: "Lyon",
          lat: 48.82,
          lng: 2.38,
          confidence: 7,
        },
        year: {
          predicted: 1948,
          confidence: 7,
          reasoning: "Post-war European architecture, estimated late 1940s",
        },
      },
      {
        model: "Gemini Pro Vision",
        location: {
          country: "Belgium",
          city: "Brussels",
          lat: 50.8503,
          lng: 4.3517,
          confidence: 6,
        },
        year: {
          predicted: 1960,
          confidence: 6,
          reasoning:
            "European city center, likely early 1960s based on vehicles",
        },
      },
    ],
  },
  {
    id: 2,
    url: "/placeholder.svg?height=400&width=600",
    groundTruth: {
      location: {
        country: "United States",
        city: "Chicago",
        lat: 41.8781,
        lng: -87.6298,
      },
      year: 1983,
      decade: "1980s",
    },
    predictions: [
      {
        model: "Claude 3.5 Sonnet",
        location: {
          country: "United States",
          city: "Chicago",
          lat: 41.88,
          lng: -87.62,
          confidence: 9,
        },
        year: {
          predicted: 1985,
          confidence: 9,
          reasoning: "Classic American diner with 1980s neon signage and decor",
        },
      },
      {
        model: "GPT-4V",
        location: {
          country: "United States",
          city: "Detroit",
          lat: 42.3314,
          lng: -83.0458,
          confidence: 8,
        },
        year: {
          predicted: 1982,
          confidence: 8,
          reasoning:
            "Midwest American diner, early 1980s based on interior design",
        },
      },
      {
        model: "Gemini Pro Vision",
        location: {
          country: "United States",
          city: "Milwaukee",
          lat: 43.0389,
          lng: -87.9065,
          confidence: 7,
        },
        year: {
          predicted: 1987,
          confidence: 7,
          reasoning: "American diner scene, late 1980s aesthetic",
        },
      },
    ],
  },
  {
    id: 3,
    url: "/placeholder.svg?height=400&width=600",
    groundTruth: {
      location: {
        country: "Japan",
        city: "Tokyo",
        lat: 35.6762,
        lng: 139.6503,
      },
      year: 2012,
      decade: "2010s",
    },
    predictions: [
      {
        model: "Claude 3.5 Sonnet",
        location: {
          country: "Japan",
          city: "Tokyo",
          lat: 35.68,
          lng: 139.66,
          confidence: 10,
        },
        year: {
          predicted: 2011,
          confidence: 9,
          reasoning: "Modern Japanese urban scene with contemporary technology",
        },
      },
      {
        model: "GPT-4V",
        location: {
          country: "Japan",
          city: "Osaka",
          lat: 34.6937,
          lng: 135.5023,
          confidence: 8,
        },
        year: {
          predicted: 2014,
          confidence: 8,
          reasoning: "Japanese city with modern digital displays, early 2010s",
        },
      },
      {
        model: "Gemini Pro Vision",
        location: {
          country: "South Korea",
          city: "Seoul",
          lat: 37.5665,
          lng: 126.978,
          confidence: 6,
        },
        year: {
          predicted: 2010,
          confidence: 7,
          reasoning: "East Asian urban environment, circa 2010",
        },
      },
    ],
  },
];

export default function ComparePage() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedModel, setSelectedModel] = useState("Claude 3.5 Sonnet"); // Updated default value
  const [yearRange, setYearRange] = useState([1900, 2024]);

  const currentImage = sampleImages[currentImageIndex];
  const allModels = ["Claude 3.5 Sonnet", "GPT-4V", "Gemini Pro Vision"];

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % sampleImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex(
      (prev) => (prev - 1 + sampleImages.length) % sampleImages.length
    );
  };

  const getAccuracyColor = (isCorrect: boolean, confidence: number) => {
    if (isCorrect) return confidence >= 8 ? "text-green-600" : "text-green-500";
    return confidence >= 8 ? "text-red-600" : "text-red-500";
  };

  const calculateDistance = (
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ) => {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage="Compare Models" />

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Badge variant="secondary" className="mb-4">
            Interactive Comparison
          </Badge>
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Model Comparison Tool
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Compare AI model predictions on individual images with interactive
            maps and temporal analysis.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8">
          <Card className="border-border flex-1">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button variant="outline" size="sm" onClick={prevImage}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Image {currentImageIndex + 1} of {sampleImages.length}
                  </span>
                  <Button variant="outline" size="sm" onClick={nextImage}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center space-x-4">
                  <Select
                    value={selectedModel}
                    onValueChange={setSelectedModel}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by model" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All Models">All Models</SelectItem>
                      {allModels.map((model) => (
                        <SelectItem key={model} value={model}>
                          {model}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Image and Ground Truth */}
          <div className="xl:col-span-1">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Test Image</CardTitle>
                <CardDescription>
                  Ground truth: {currentImage.groundTruth.location.city},{" "}
                  {currentImage.groundTruth.location.country} (
                  {currentImage.groundTruth.year})
                </CardDescription>
              </CardHeader>
              <CardContent>
                <img
                  src={currentImage.url || "/placeholder.svg"}
                  alt="Test image"
                  className="w-full h-64 object-cover rounded-lg mb-4"
                />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Location:
                    </span>
                    <span className="text-sm font-medium">
                      {currentImage.groundTruth.location.city},{" "}
                      {currentImage.groundTruth.location.country}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Coordinates:
                    </span>
                    <span className="text-sm font-medium">
                      {currentImage.groundTruth.location.lat.toFixed(4)},{" "}
                      {currentImage.groundTruth.location.lng.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Year:</span>
                    <span className="text-sm font-medium">
                      {currentImage.groundTruth.year}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Decade:
                    </span>
                    <span className="text-sm font-medium">
                      {currentImage.groundTruth.decade}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Year Slider */}
            <Card className="border-border mt-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Temporal Filter</span>
                </CardTitle>
                <CardDescription>
                  Filter predictions by year range
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Slider
                    value={yearRange}
                    onValueChange={setYearRange}
                    min={1900}
                    max={2024}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{yearRange[0]}</span>
                    <span>{yearRange[1]}</span>
                  </div>
                  <div className="text-center">
                    <Badge variant="outline">
                      Range: {yearRange[1] - yearRange[0]} years
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Model Predictions */}
          <div className="xl:col-span-2">
            <div className="space-y-6">
              {/* Geographic Predictions Map */}
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5" />
                    <span>Geographic Predictions</span>
                  </CardTitle>
                  <CardDescription>
                    Model predictions vs ground truth location
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative bg-muted/20 rounded-lg p-6 h-64 overflow-hidden">
                    {/* Simple coordinate visualization */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="relative w-full h-full">
                        {/* Ground truth marker */}
                        <div
                          className="absolute w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-lg"
                          style={{
                            left: `${50 + (currentImage.groundTruth.location.lng / 180) * 40}%`,
                            top: `${50 - (currentImage.groundTruth.location.lat / 90) * 40}%`,
                          }}
                          title="Ground Truth"
                        />

                        {/* Model predictions */}
                        {currentImage.predictions.map((prediction, index) => {
                          const colors = [
                            "bg-blue-500",
                            "bg-red-500",
                            "bg-purple-500",
                          ];
                          return (
                            <div
                              key={prediction.model}
                              className={`absolute w-3 h-3 ${colors[index]} rounded-full border-2 border-white shadow-lg`}
                              style={{
                                left: `${50 + (prediction.location.lng / 180) * 40}%`,
                                top: `${50 - (prediction.location.lat / 90) * 40}%`,
                              }}
                              title={prediction.model}
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* Legend */}
                    <div className="absolute bottom-2 left-2 bg-background/90 rounded p-2 text-xs">
                      <div className="flex items-center space-x-1 mb-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Ground Truth</span>
                      </div>
                      {currentImage.predictions.map((prediction, index) => {
                        const colors = [
                          "bg-blue-500",
                          "bg-red-500",
                          "bg-purple-500",
                        ];
                        return (
                          <div
                            key={prediction.model}
                            className="flex items-center space-x-1"
                          >
                            <div
                              className={`w-2 h-2 ${colors[index]} rounded-full`}
                            ></div>
                            <span>{prediction.model}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Model Comparison Cards */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">
                  Model Predictions
                </h3>
                {currentImage.predictions
                  .filter(
                    (prediction) =>
                      selectedModel === "All Models" ||
                      prediction.model === selectedModel
                  )
                  .map((prediction, index) => {
                    const locationCorrect =
                      prediction.location.country ===
                      currentImage.groundTruth.location.country;
                    const yearError = Math.abs(
                      prediction.year.predicted - currentImage.groundTruth.year
                    );
                    const decadeCorrect =
                      Math.floor(prediction.year.predicted / 10) ===
                      Math.floor(currentImage.groundTruth.year / 10);
                    const distance = calculateDistance(
                      prediction.location.lat,
                      prediction.location.lng,
                      currentImage.groundTruth.location.lat,
                      currentImage.groundTruth.location.lng
                    );

                    return (
                      <Card key={prediction.model} className="border-border">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">
                              {prediction.model}
                            </CardTitle>
                            <div className="flex space-x-2">
                              <Badge
                                variant={
                                  locationCorrect ? "default" : "destructive"
                                }
                              >
                                {locationCorrect ? "Location ✓" : "Location ✗"}
                              </Badge>
                              <Badge
                                variant={
                                  decadeCorrect ? "default" : "destructive"
                                }
                              >
                                {decadeCorrect ? "Decade ✓" : "Decade ✗"}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Geographic Prediction */}
                            <div>
                              <h4 className="font-semibold text-foreground mb-3 flex items-center space-x-2">
                                <MapPin className="h-4 w-4" />
                                <span>Geographic Prediction</span>
                              </h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">
                                    Predicted:
                                  </span>
                                  <span
                                    className={getAccuracyColor(
                                      locationCorrect,
                                      prediction.location.confidence
                                    )}
                                  >
                                    {prediction.location.city},{" "}
                                    {prediction.location.country}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">
                                    Distance Error:
                                  </span>
                                  <span className="font-medium">
                                    {distance} km
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">
                                    Confidence:
                                  </span>
                                  <span className="font-medium">
                                    {prediction.location.confidence}/10
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Temporal Prediction */}
                            <div>
                              <h4 className="font-semibold text-foreground mb-3 flex items-center space-x-2">
                                <Calendar className="h-4 w-4" />
                                <span>Temporal Prediction</span>
                              </h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">
                                    Predicted Year:
                                  </span>
                                  <span
                                    className={getAccuracyColor(
                                      decadeCorrect,
                                      prediction.year.confidence
                                    )}
                                  >
                                    {prediction.year.predicted}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">
                                    Year Error:
                                  </span>
                                  <span className="font-medium">
                                    {yearError} years
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">
                                    Confidence:
                                  </span>
                                  <span className="font-medium">
                                    {prediction.year.confidence}/10
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Reasoning */}
                          <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                            <h5 className="font-medium text-foreground mb-2">
                              Model Reasoning:
                            </h5>
                            <p className="text-sm text-muted-foreground italic">
                              "{prediction.year.reasoning}"
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>

        {/* Performance Summary */}
        <Card className="border-border mt-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>Performance Summary</span>
            </CardTitle>
            <CardDescription>Accuracy metrics for this image</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {currentImage.predictions.map((prediction) => {
                const locationCorrect =
                  prediction.location.country ===
                  currentImage.groundTruth.location.country;
                const decadeCorrect =
                  Math.floor(prediction.year.predicted / 10) ===
                  Math.floor(currentImage.groundTruth.year / 10);
                const yearError = Math.abs(
                  prediction.year.predicted - currentImage.groundTruth.year
                );

                return (
                  <div
                    key={prediction.model}
                    className="text-center p-4 bg-muted/20 rounded-lg"
                  >
                    <h4 className="font-semibold text-foreground mb-3">
                      {prediction.model}
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Location:</span>
                        <span
                          className={
                            locationCorrect ? "text-green-600" : "text-red-600"
                          }
                        >
                          {locationCorrect ? "Correct" : "Incorrect"}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Decade:</span>
                        <span
                          className={
                            decadeCorrect ? "text-green-600" : "text-red-600"
                          }
                        >
                          {decadeCorrect ? "Correct" : "Incorrect"}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Year Error:
                        </span>
                        <span className="font-medium">{yearError}y</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
