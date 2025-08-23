"use client";

import { useState, useEffect } from "react";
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
import type { Route } from "./+types/compare";
import type {
  BenchmarkData,
  BenchmarkResult,
  LLMPrediction,
} from "../../src/types";

import benchmarkData from "../../../benchmark-results.json";

export const links: Route.LinksFunction = () => [
  {
    rel: "stylesheet",
    href: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  },
];

// Dynamic import for map components to avoid SSR issues
const LazyMap = ({
  currentImage,
  calculateDistance,
}: {
  currentImage: BenchmarkResult;
  calculateDistance: Function;
}) => {
  const [mapComponents, setMapComponents] = useState<any>(null);
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    // Dynamic import to avoid SSR issues
    Promise.all([import("react-leaflet"), import("leaflet")]).then(
      ([reactLeaflet, leaflet]) => {
        setMapComponents(reactLeaflet);
        setL(leaflet.default);

        // Fix for default markers in react-leaflet
        delete (leaflet.default.Icon.Default.prototype as any)._getIconUrl;
        leaflet.default.Icon.Default.mergeOptions({
          iconRetinaUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
          iconUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
          shadowUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
        });
      }
    );
  }, []);

  if (!mapComponents || !L) {
    return (
      <div className="h-80 w-full rounded-lg overflow-hidden border bg-muted/20 flex items-center justify-center">
        <div className="text-muted-foreground">Loading map...</div>
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Popup, Polyline } = mapComponents;

  // Create custom icons
  const groundTruthIcon = new L.Icon({
    iconUrl:
      "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
    iconRetinaUrl:
      "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
    shadowUrl:
      "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });

  const modelIcons = [
    new L.Icon({
      iconUrl:
        "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png",
      iconRetinaUrl:
        "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
      shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      iconSize: [20, 33],
      iconAnchor: [10, 33],
      popupAnchor: [1, -28],
    }),
    new L.Icon({
      iconUrl:
        "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
      iconRetinaUrl:
        "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
      shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      iconSize: [20, 33],
      iconAnchor: [10, 33],
      popupAnchor: [1, -28],
    }),
    new L.Icon({
      iconUrl:
        "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-violet.png",
      iconRetinaUrl:
        "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png",
      shadowUrl:
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      iconSize: [20, 33],
      iconAnchor: [10, 33],
      popupAnchor: [1, -28],
    }),
  ];

  // Calculate map center and zoom based on all prediction points
  const calculateMapSettings = () => {
    const allPoints: [number, number][] = [];
    allPoints.push([
      currentImage.actualLocation.lat,
      currentImage.actualLocation.lng,
    ]);

    Object.values(currentImage.predictions).forEach((prediction) => {
      allPoints.push([prediction.location.lat, prediction.location.lng]);
    });

    // Calculate center point
    const centerLat =
      allPoints.reduce((sum, point) => sum + point[0], 0) / allPoints.length;
    const centerLng =
      allPoints.reduce((sum, point) => sum + point[1], 0) / allPoints.length;

    // Calculate bounds to fit all points
    const lats = allPoints.map((point) => point[0]);
    const lngs = allPoints.map((point) => point[1]);
    const latRange = Math.max(...lats) - Math.min(...lats);
    const lngRange = Math.max(...lngs) - Math.min(...lngs);
    const maxRange = Math.max(latRange, lngRange);

    // Determine zoom level based on the spread of points
    let zoom = 2;
    if (maxRange < 0.1) zoom = 12;
    else if (maxRange < 1) zoom = 8;
    else if (maxRange < 10) zoom = 5;
    else if (maxRange < 50) zoom = 3;

    return { center: [centerLat, centerLng] as [number, number], zoom };
  };

  const mapSettings = calculateMapSettings();

  return (
    <div className="h-80 w-full rounded-lg overflow-hidden border">
      <MapContainer
        center={mapSettings.center}
        zoom={mapSettings.zoom}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {/* Ground truth marker */}
        <Marker
          position={[
            currentImage.actualLocation.lat,
            currentImage.actualLocation.lng,
          ]}
          icon={groundTruthIcon}
        >
          <Popup>
            <div className="max-w-sm">
              <div className="space-y-1">
                <div className="font-semibold text-green-600">Ground Truth</div>
                <div className="text-sm">
                  <strong>Location:</strong> {currentImage.actualCountry}
                </div>
                <div className="text-sm">
                  <strong>Year:</strong> {currentImage.actualYear}
                </div>
                <div className="text-xs text-gray-600">
                  {currentImage.actualLocation.lat.toFixed(4)},{" "}
                  {currentImage.actualLocation.lng.toFixed(4)}
                </div>
              </div>
            </div>
          </Popup>
        </Marker>

        {/* Model prediction markers and lines */}
        {Object.entries(currentImage.predictions).map(
          ([modelName, prediction], index) => {
            const distance = calculateDistance(
              prediction.location.lat,
              prediction.location.lng,
              currentImage.actualLocation.lat,
              currentImage.actualLocation.lng
            );

            const colors = [
              "#2A81CB",
              "#CB2B3E",
              "#9C2BCB",
              "#CB9C2B",
              "#2BCB9C",
              "#9C2BCB",
            ];

            return (
              <div key={modelName}>
                {/* Line from ground truth to prediction */}
                <Polyline
                  positions={[
                    [
                      currentImage.actualLocation.lat,
                      currentImage.actualLocation.lng,
                    ],
                    [prediction.location.lat, prediction.location.lng],
                  ]}
                  color={colors[index % colors.length]}
                  weight={2}
                  opacity={0.7}
                  dashArray="5, 5"
                />

                {/* Prediction marker */}
                <Marker
                  position={[prediction.location.lat, prediction.location.lng]}
                  icon={modelIcons[index % modelIcons.length]}
                >
                  <Popup>
                    <div className="max-w-sm">
                      <div className="space-y-2">
                        <div
                          className="font-semibold"
                          style={{ color: colors[index % colors.length] }}
                        >
                          {modelName}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <strong>Predicted Year:</strong> {prediction.year}
                          </div>
                          <div>
                            <strong>Actual Year:</strong>{" "}
                            {currentImage.actualYear}
                          </div>
                          <div>
                            <strong>Distance Error:</strong> {distance} km
                          </div>
                          <div>
                            <strong>Confidence:</strong>{" "}
                            {prediction.confidence
                              ? Math.round(prediction.confidence * 10)
                              : "N/A"}
                            /10
                          </div>
                        </div>
                        <div className="text-xs text-gray-600">
                          {prediction.location.lat.toFixed(4)},{" "}
                          {prediction.location.lng.toFixed(4)}
                        </div>
                        {prediction.reasoning && (
                          <div className="bg-blue-50 p-2 rounded text-sm">
                            <strong>Reasoning:</strong>
                            <div className="text-xs text-gray-700 italic mt-1">
                              "{prediction.reasoning}"
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              </div>
            );
          }
        )}
      </MapContainer>
    </div>
  );
};

export default function ComparePage() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedModel, setSelectedModel] = useState("All Models");
  const [yearRange, setYearRange] = useState([1900, 2024]);

  if (!benchmarkData) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation currentPage="Compare Models" />
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-xl">Loading benchmark data...</div>
          </div>
        </div>
      </div>
    );
  }

  const currentImage = benchmarkData.results[currentImageIndex];
  const allModels = Object.keys(benchmarkData.summary);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % benchmarkData.results.length);
  };

  const prevImage = () => {
    setCurrentImageIndex(
      (prev) =>
        (prev - 1 + benchmarkData.results.length) % benchmarkData.results.length
    );
  };

  const getAccuracyColor = (isCorrect: boolean, confidence?: number) => {
    if (isCorrect)
      return confidence && confidence >= 0.8
        ? "text-green-600"
        : "text-green-500";
    return confidence && confidence >= 0.8 ? "text-red-600" : "text-red-500";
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
                    Image {currentImageIndex + 1} of{" "}
                    {benchmarkData.results.length}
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
                  Ground truth: {currentImage.actualCountry} (
                  {currentImage.actualYear})
                </CardDescription>
              </CardHeader>
              <CardContent>
                <img
                  src={currentImage.imageUrl}
                  alt="Test image"
                  className="w-full h-64 object-cover rounded-lg mb-4"
                />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Location:
                    </span>
                    <span className="text-sm font-medium">
                      {currentImage.actualCountry}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Coordinates:
                    </span>
                    <span className="text-sm font-medium">
                      {currentImage.actualLocation.lat.toFixed(4)},{" "}
                      {currentImage.actualLocation.lng.toFixed(4)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Year:</span>
                    <span className="text-sm font-medium">
                      {currentImage.actualYear}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      Decade:
                    </span>
                    <span className="text-sm font-medium">
                      {Math.floor(currentImage.actualYear / 10) * 10}s
                    </span>
                  </div>
                </div>
                {currentImage.description && (
                  <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                    <h5 className="font-medium text-foreground mb-2">
                      Description:
                    </h5>
                    <p className="text-sm text-muted-foreground">
                      {currentImage.description}
                    </p>
                  </div>
                )}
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
                  <LazyMap
                    currentImage={currentImage}
                    calculateDistance={calculateDistance}
                  />

                  {/* Map Legend */}
                  <div className="mt-4 bg-muted/20 p-3 rounded-lg">
                    <div className="text-sm font-semibold mb-2">Map Legend</div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span>Ground Truth</span>
                      </div>
                      {Object.entries(currentImage.predictions).map(
                        ([modelName, prediction], index) => {
                          const colors = [
                            "bg-blue-500",
                            "bg-red-500",
                            "bg-purple-500",
                            "bg-yellow-500",
                            "bg-green-500",
                            "bg-pink-500",
                          ];
                          return (
                            <div
                              key={modelName}
                              className="flex items-center space-x-2"
                            >
                              <div
                                className={`w-3 h-3 ${colors[index % colors.length]} rounded-full`}
                              ></div>
                              <span className="truncate">{modelName}</span>
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Model Comparison Cards */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">
                  Model Predictions
                </h3>
                {Object.entries(currentImage.predictions)
                  .filter(
                    ([modelName]) =>
                      selectedModel === "All Models" ||
                      modelName === selectedModel
                  )
                  .map(([modelName, prediction], index) => {
                    const yearError = Math.abs(
                      prediction.year - currentImage.actualYear
                    );
                    const decadeCorrect =
                      Math.floor(prediction.year / 10) ===
                      Math.floor(currentImage.actualYear / 10);
                    const distance = calculateDistance(
                      prediction.location.lat,
                      prediction.location.lng,
                      currentImage.actualLocation.lat,
                      currentImage.actualLocation.lng
                    );

                    return (
                      <Card key={modelName} className="border-border">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">
                              {modelName}
                            </CardTitle>
                            <div className="flex space-x-2">
                              <Badge
                                variant={
                                  distance < 50 ? "default" : "destructive"
                                }
                              >
                                {distance < 50 ? "Location ✓" : "Location ✗"}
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
                                    {prediction.confidence
                                      ? Math.round(prediction.confidence * 10)
                                      : "N/A"}
                                    /10
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-muted-foreground">
                                    Coordinates:
                                  </span>
                                  <span className="font-medium text-xs">
                                    {prediction.location.lat.toFixed(4)},{" "}
                                    {prediction.location.lng.toFixed(4)}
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
                                      prediction.confidence
                                    )}
                                  >
                                    {prediction.year}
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
                                    {prediction.confidence
                                      ? Math.round(prediction.confidence * 10)
                                      : "N/A"}
                                    /10
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Reasoning */}
                          {prediction.reasoning && (
                            <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                              <h5 className="font-medium text-foreground mb-2">
                                Model Reasoning:
                              </h5>
                              <p className="text-sm text-muted-foreground italic">
                                "{prediction.reasoning}"
                              </p>
                            </div>
                          )}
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
              {Object.entries(currentImage.predictions).map(
                ([modelName, prediction]) => {
                  const decadeCorrect =
                    Math.floor(prediction.year / 10) ===
                    Math.floor(currentImage.actualYear / 10);
                  const yearError = Math.abs(
                    prediction.year - currentImage.actualYear
                  );
                  const distance = calculateDistance(
                    prediction.location.lat,
                    prediction.location.lng,
                    currentImage.actualLocation.lat,
                    currentImage.actualLocation.lng
                  );

                  return (
                    <div
                      key={modelName}
                      className="text-center p-4 bg-muted/20 rounded-lg"
                    >
                      <h4 className="font-semibold text-foreground mb-3">
                        {modelName}
                      </h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            Location:
                          </span>
                          <span
                            className={
                              distance < 50 ? "text-green-600" : "text-red-600"
                            }
                          >
                            {distance < 50 ? "Close" : "Far"}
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
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            Distance:
                          </span>
                          <span className="font-medium">{distance}km</span>
                        </div>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
