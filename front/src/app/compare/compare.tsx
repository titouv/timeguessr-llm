"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  MapPin,
  Target,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Globe,
  Grid3X3,
  X,
  Expand,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { Navigation } from "@/components/navigation";
import type { BenchmarkData } from "@/lib/types";
import type { BenchmarkResult, LLMPrediction } from "../../ai/types";
import { getBenchmarkData } from "@/lib/data";

// Dynamic import for map components to avoid SSR issues
const LazyMap = ({
  currentImage,
  sortedPredictions,
  calculateDistance,
  imageIndex,
}: {
  currentImage: BenchmarkResult;
  sortedPredictions: [string, any][];
  calculateDistance: Function;
  imageIndex: number;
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
      "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-grey.png",
    iconRetinaUrl:
      "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png",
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

    sortedPredictions.forEach(([, prediction]) => {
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
    <div className="h-80 w-full rounded-lg overflow-hidden border relative z-0">
      <MapContainer
        key={imageIndex}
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
                <div className="font-semibold text-gray-600">Ground Truth</div>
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
        {sortedPredictions.map(([modelName, prediction], index) => {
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
                    </div>
                  </div>
                </Popup>
              </Marker>
            </div>
          );
        })}
      </MapContainer>
    </div>
  );
};

export function ComparePage({
  benchmarkData,
}: {
  benchmarkData: Awaited<ReturnType<typeof getBenchmarkData>>;
}) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Timeline zoom state
  const [zoomLevel, setZoomLevel] = useState(1); // 1 = full timeline, higher = more zoomed in
  const [zoomCenter, setZoomCenter] = useState(1975); // Center year for zoom
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(0);

  // Hover state for model tooltips
  const [hoveredModel, setHoveredModel] = useState<string | null>(null);

  // Gallery view state - show by default
  const [showGallery, setShowGallery] = useState(true);

  // Full screen image modal state
  const [showFullScreenImage, setShowFullScreenImage] = useState(false);

  // Calculate average scores for difficulty analysis
  const calculateAverageScores = () => {
    if (!benchmarkData) return [];

    return benchmarkData.results.map((result, index) => {
      const modelScores = Object.values(result.scores);
      const averageScore =
        modelScores.reduce((sum, score) => sum + score.totalScore, 0) /
        modelScores.length;
      return { index, averageScore, result };
    });
  };

  const averageScores = calculateAverageScores();
  const sortedByDifficulty = averageScores.sort(
    (a, b) => a.averageScore - b.averageScore
  );
  const mostDifficultImage = sortedByDifficulty[0];
  const easiestImage = sortedByDifficulty[sortedByDifficulty.length - 1];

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

  // Calculate average score for current image
  const currentImageAvgScore = averageScores.find(
    (item) => item.index === currentImageIndex
  )?.averageScore;

  // Sort predictions by score (highest first)
  const sortedPredictions = Object.entries(currentImage.predictions).sort(
    ([modelA], [modelB]) => {
      const scoreA = currentImage.scores[modelA]?.totalScore || 0;
      const scoreB = currentImage.scores[modelB]?.totalScore || 0;
      return scoreB - scoreA;
    }
  );

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % benchmarkData.results.length);
  };

  const prevImage = () => {
    setCurrentImageIndex(
      (prev) =>
        (prev - 1 + benchmarkData.results.length) % benchmarkData.results.length
    );
  };

  const goToRandomImage = () => {
    const randomIndex = Math.floor(
      Math.random() * benchmarkData.results.length
    );
    setCurrentImageIndex(randomIndex);
  };

  const goToMostDifficultImage = () => {
    if (mostDifficultImage) {
      setCurrentImageIndex(mostDifficultImage.index);
    }
  };

  const goToEasiestImage = () => {
    if (easiestImage) {
      setCurrentImageIndex(easiestImage.index);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Only handle if no input/textarea is focused
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          prevImage();
          break;
        case "ArrowRight":
        case " ":
          e.preventDefault();
          nextImage();
          break;
        case "Home":
          e.preventDefault();
          setCurrentImageIndex(0);
          break;
        case "End":
          e.preventDefault();
          setCurrentImageIndex(benchmarkData.results.length - 1);
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [benchmarkData.results.length]);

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

  // Timeline zoom functions
  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.5, 5));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 0.5, 1));
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
    setZoomCenter(1975);
  };

  const handleZoomChange = (value: number[]) => {
    setZoomLevel(value[0]);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart(e.clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomLevel > 1) {
      const delta = (e.clientX - dragStart) * (zoomLevel * 2);
      setZoomCenter((prev) => Math.max(1900, Math.min(2025, prev - delta)));
      setDragStart(e.clientX);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Calculate visible timeline range based on zoom
  const getVisibleRange = () => {
    const baseRange = 2025 - 1900; // 125 years
    const zoomedRange = baseRange / zoomLevel;
    const startYear = Math.max(1900, zoomCenter - zoomedRange / 2);
    const endYear = Math.min(2025, zoomCenter + zoomedRange / 2);

    return { startYear, endYear };
  };

  // Convert year to percentage within visible range
  const yearToPercentage = (year: number) => {
    const { startYear, endYear } = getVisibleRange();
    const range = endYear - startYear;
    return ((year - startYear) / range) * 100;
  };

  // Mini-map component for overview
  const MiniMap = () => {
    const [miniMapComponents, setMiniMapComponents] = useState<any>(null);
    const [L, setL] = useState<any>(null);

    useEffect(() => {
      Promise.all([import("react-leaflet"), import("leaflet")]).then(
        ([reactLeaflet, leaflet]) => {
          setMiniMapComponents(reactLeaflet);
          setL(leaflet.default);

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

    if (!miniMapComponents || !L) {
      return (
        <div className="h-32 w-full rounded-lg border bg-muted/20 flex items-center justify-center">
          <div className="text-xs text-muted-foreground">
            Loading overview...
          </div>
        </div>
      );
    }

    const { MapContainer, TileLayer, CircleMarker, Popup } = miniMapComponents;

    // Calculate bounds for all images
    const allPoints = benchmarkData.results.map(
      (result) =>
        [result.actualLocation.lat, result.actualLocation.lng] as [
          number,
          number
        ]
    );
    const bounds = L.latLngBounds(allPoints);

    return (
      <div className="h-32 w-full rounded-lg overflow-hidden border relative z-0">
        <MapContainer
          bounds={bounds}
          zoom={2}
          style={{ height: "100%", width: "100%" }}
          zoomControl={false}
          scrollWheelZoom={false}
          doubleClickZoom={false}
          dragging={false}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          {/* Show all image locations */}
          {benchmarkData.results.map((result, index) => (
            <CircleMarker
              key={index}
              center={[result.actualLocation.lat, result.actualLocation.lng]}
              radius={currentImageIndex === index ? 6 : 3}
              fillColor={currentImageIndex === index ? "#3b82f6" : "#6b7280"}
              color={currentImageIndex === index ? "#1e40af" : "#374151"}
              weight={currentImageIndex === index ? 2 : 1}
              fillOpacity={currentImageIndex === index ? 0.8 : 0.4}
              eventHandlers={{
                click: () => setCurrentImageIndex(index),
              }}
            >
              <Popup>
                <div className="text-sm">
                  <div className="font-semibold">Image {index + 1}</div>
                  <div>
                    {result.actualCountry} ({result.actualYear})
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    Click to view
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    );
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

        {/* Enhanced Navigation Controls */}
        <div className="space-y-4 mb-8">
          {/* Main Navigation */}
          <Card className="border-border">
            <CardContent className="space-y-3">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" onClick={prevImage}>
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground px-4">
                    Image {currentImageIndex + 1} of{" "}
                    {benchmarkData.results.length}
                  </span>
                  <Button variant="outline" size="sm" onClick={nextImage}>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground/50 text-center">
                  Use arrow keys or space to navigate
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={goToRandomImage}
                    className="whitespace-nowrap"
                  >
                    🎲 Random
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={goToMostDifficultImage}
                    className="whitespace-nowrap"
                  >
                    <TrendingDown className="h-4 w-4 mr-1" />
                    Hardest
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={goToEasiestImage}
                    className="whitespace-nowrap"
                  >
                    <TrendingUp className="h-4 w-4 mr-1" />
                    Easiest
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentImageIndex(0)}
                    className="whitespace-nowrap"
                  >
                    First
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentImageIndex(benchmarkData.results.length - 1)
                    }
                    className="whitespace-nowrap"
                  >
                    Last
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Combined Image Overview and Gallery */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <CardTitle className="text-lg flex items-center space-x-2">
                    <Globe className="h-5 w-5" />
                    <span>Image Overview & Gallery</span>
                  </CardTitle>
                  <CardDescription>
                    Overview map and thumbnail gallery - click to navigate
                  </CardDescription>
                </div>
                {showGallery && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowGallery(false)}
                    className="self-start sm:self-center"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Hide Gallery
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Mini Map Overview */}
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm font-medium text-muted-foreground">
                    <Globe className="h-4 w-4" />
                    <span>Geographic Overview</span>
                  </div>
                  <MiniMap />
                </div>

                {/* Image Gallery */}
                {showGallery && (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-sm font-medium text-muted-foreground">
                      <Grid3X3 className="h-4 w-4" />
                      <span>Image Gallery</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-96 overflow-y-auto">
                      {benchmarkData.results.map((result, index) => (
                        <div
                          key={index}
                          className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                            currentImageIndex === index
                              ? "border-blue-500 shadow-lg"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                          onClick={() => setCurrentImageIndex(index)}
                        >
                          <img
                            src={result.imageUrl}
                            alt={`Image ${index + 1}`}
                            className="w-full h-16 object-cover relative z-10"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-all duration-200 flex items-center justify-center z-20">
                            {currentImageIndex === index && (
                              <div className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full shadow-lg z-30">
                                Current
                              </div>
                            )}
                          </div>
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent text-white text-xs p-2 z-20">
                            <div className="truncate font-medium">
                              {result.actualCountry}
                            </div>
                            <div className="text-xs opacity-90">
                              {result.actualYear}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Show toggle button when gallery is hidden */}
                {!showGallery && (
                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowGallery(true)}
                      className="w-full"
                    >
                      <Grid3X3 className="h-4 w-4 mr-2" />
                      Show Image Gallery
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Image and Ground Truth (sticky on wide screens) */}
          <div className="xl:col-span-1 xl:sticky xl:top-24 self-start">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Test Image</CardTitle>
                <CardDescription>
                  Ground truth: {currentImage.actualCountry} (
                  {currentImage.actualYear})
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative mb-4">
                  <img
                    src={currentImage.imageUrl}
                    alt="Test image"
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    className="absolute top-2 right-2 opacity-70 hover:opacity-100 transition-opacity"
                    onClick={() => setShowFullScreenImage(true)}
                    title="View full screen"
                  >
                    <Expand className="h-4 w-4" />
                  </Button>
                </div>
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
          </div>

          {/* Model Predictions */}
          <div className="xl:col-span-2">
            <div className="space-y-6">
              {/* Geographic & Temporal Predictions */}
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5" />
                    <span>Geographic & Temporal Predictions</span>
                  </CardTitle>
                  <CardDescription>
                    Model predictions vs ground truth location and timeline
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-6">
                    {/* Map Section */}
                    <div>
                      <h4 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                        <MapPin className="h-4 w-4" />
                        <span>Geographic Predictions</span>
                      </h4>
                      <LazyMap
                        currentImage={currentImage}
                        sortedPredictions={sortedPredictions}
                        calculateDistance={calculateDistance}
                        imageIndex={currentImageIndex}
                      />
                    </div>

                    {/* Timeline Section */}
                    <div>
                      <h4 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                        <Target className="h-4 w-4" />
                        <span>Temporal Predictions Timeline</span>
                      </h4>

                      {/* Zoom Controls */}
                      <div className="flex items-center gap-4 mb-6">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleZoomOut}
                            disabled={zoomLevel <= 1}
                          >
                            <ZoomOut className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleResetZoom}
                            title="Reset zoom"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleZoomIn}
                            disabled={zoomLevel >= 5}
                          >
                            <ZoomIn className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex-1">
                          <Slider
                            value={[zoomLevel]}
                            onValueChange={handleZoomChange}
                            min={1}
                            max={5}
                            step={0.5}
                            className="w-full"
                          />
                        </div>
                        <div className="text-sm text-muted-foreground whitespace-nowrap">
                          Zoom: {zoomLevel.toFixed(1)}x
                        </div>
                      </div>

                      {/* Timeline container */}
                      <div
                        className={`relative h-32 mb-8 ${
                          zoomLevel > 1
                            ? "cursor-grab active:cursor-grabbing"
                            : ""
                        }`}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                      >
                        {/* Timeline line */}
                        <div className="absolute top-16 left-0 right-0 h-0.5 bg-gray-300"></div>

                        {/* 5-Year Interval Bars */}
                        <div className="absolute top-8 left-0 right-0 h-8">
                          {(() => {
                            const { startYear, endYear } = getVisibleRange();
                            const range = endYear - startYear;
                            const bars = [] as any[];
                            for (
                              let year = Math.ceil(startYear / 5) * 5;
                              year <= Math.floor(endYear / 5) * 5;
                              year += 5
                            ) {
                              const percentage =
                                ((year - startYear) / range) * 100;
                              bars.push(
                                <div
                                  key={year}
                                  className="absolute w-px bg-gray-300 opacity-30 h-8"
                                  style={{ left: `${percentage}%` }}
                                  title={`${year}`}
                                />
                              );
                            }
                            return bars;
                          })()}
                        </div>

                        {/* Dynamic Year markers */}
                        <div className="absolute top-20 left-0 right-0 flex justify-between text-xs text-gray-500">
                          {Array.from({ length: 6 }, (_, i) => {
                            const { startYear, endYear } = getVisibleRange();
                            const year = Math.round(
                              startYear + (endYear - startYear) * (i / 5)
                            );
                            return <span key={i}>{year}</span>;
                          })}
                        </div>

                        {/* Ground truth marker */}
                        {currentImage.actualYear >=
                          getVisibleRange().startYear &&
                          currentImage.actualYear <=
                            getVisibleRange().endYear && (
                            <div
                              className="absolute top-2 transform -translate-x-1/2 z-10"
                              style={{
                                left: `${yearToPercentage(
                                  currentImage.actualYear
                                )}%`,
                              }}
                            >
                              <div className="flex flex-col items-center">
                                <div className="bg-gray-500 text-white text-xs px-2 py-1 rounded shadow-sm mb-1 whitespace-nowrap">
                                  Ground Truth: {currentImage.actualYear}
                                </div>
                                <div className="w-0 h-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent border-t-gray-500"></div>
                              </div>
                            </div>
                          )}

                        {/* Model prediction markers */}
                        {sortedPredictions.map(
                          ([modelName, prediction], index) => {
                            if (
                              prediction.year < getVisibleRange().startYear ||
                              prediction.year > getVisibleRange().endYear
                            ) {
                              return null;
                            }
                            const colors = [
                              "bg-blue-500",
                              "bg-red-500",
                              "bg-purple-500",
                              "bg-yellow-500",
                              "bg-pink-500",
                              "bg-indigo-500",
                            ];
                            const colorClass = colors[index % colors.length];
                            const yearError = Math.abs(
                              prediction.year - currentImage.actualYear
                            );
                            return (
                              <div
                                key={modelName}
                                className="absolute top-12 transform -translate-x-1/2"
                                style={{
                                  left: `${yearToPercentage(prediction.year)}%`,
                                }}
                                onMouseEnter={() => setHoveredModel(modelName)}
                                onMouseLeave={() => setHoveredModel(null)}
                              >
                                <div className="flex flex-col items-center">
                                  <div
                                    className={`w-3 h-3 ${colorClass} rounded-full border border-white shadow-sm hover:scale-125 transition-transform cursor-pointer`}
                                  ></div>
                                  {hoveredModel === modelName && (
                                    <div className="bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg mt-1 whitespace-nowrap z-20">
                                      <div className="font-semibold">
                                        {modelName}
                                      </div>
                                      <div className="text-center">
                                        {prediction.year}{" "}
                                        <span
                                          className={
                                            yearError <= 10
                                              ? "text-green-400"
                                              : yearError <= 25
                                              ? "text-yellow-400"
                                              : "text-red-400"
                                          }
                                        >
                                          ±{yearError}y
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="bg-muted/20 p-3 rounded-lg">
                    <div className="text-sm font-semibold mb-2">
                      Legend (Map & Timeline)
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                        <span>Ground Truth</span>
                      </div>
                      {sortedPredictions.map(
                        ([modelName, prediction], index) => {
                          const colors = [
                            "bg-blue-500",
                            "bg-red-500",
                            "bg-purple-500",
                            "bg-yellow-500",
                            "bg-pink-500",
                            "bg-indigo-500",
                          ];
                          return (
                            <div
                              key={modelName}
                              className="flex items-center space-x-2"
                            >
                              <div
                                className={`w-3 h-3 ${
                                  colors[index % colors.length]
                                } rounded-full`}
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
                {sortedPredictions.map(([modelName, prediction], index) => {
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
                          <CardTitle className="text-lg">{modelName}</CardTitle>
                          <div className="flex items-center space-x-3">
                            <div className="flex space-x-2">
                              <Badge
                                className={
                                  distance < 50
                                    ? "bg-green-100 text-green-800 border-green-200 hover:bg-green-200"
                                    : "bg-red-100 text-red-800 border-red-200 hover:bg-red-200"
                                }
                              >
                                {distance < 50 ? "Location ✓" : "Location ✗"}
                              </Badge>
                              <Badge
                                className={
                                  decadeCorrect
                                    ? "bg-green-100 text-green-800 border-green-200 hover:bg-green-200"
                                    : "bg-red-100 text-red-800 border-red-200 hover:bg-red-200"
                                }
                              >
                                {decadeCorrect ? "Decade ✓" : "Decade ✗"}
                              </Badge>
                            </div>
                            <div className="text-lg font-bold text-primary">
                              {currentImage.scores[
                                modelName
                              ]?.totalScore.toFixed(0)}
                              <span className="text-sm font-normal text-muted-foreground">
                                /10000
                              </span>
                            </div>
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
                            <h4 className="font-semibold text-foreground mb-3">
                              Temporal Prediction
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
                            <div className="text-sm text-muted-foreground prose prose-sm max-w-none prose-neutral dark:prose-invert">
                              <ReactMarkdown>
                                {prediction.reasoning}
                              </ReactMarkdown>
                            </div>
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
            {/* Overall Average Score */}
            <div className="mb-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-foreground">
                    Overall AI Performance
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Average score across all models
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">
                    {currentImageAvgScore
                      ? currentImageAvgScore.toFixed(0)
                      : "N/A"}
                    <span className="text-sm font-normal text-muted-foreground">
                      /10000
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {sortedPredictions.map(([modelName, prediction]) => {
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
                      <div className="flex justify-center mb-2">
                        <div className="text-xl font-bold text-primary">
                          {currentImage.scores[modelName]?.totalScore.toFixed(
                            0
                          )}
                          <span className="text-sm font-normal text-muted-foreground">
                            /10000
                          </span>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Location:</span>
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
                        <span className="text-muted-foreground">Distance:</span>
                        <span className="font-medium">{distance}km</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Full Screen Image Modal */}
      <Dialog open={showFullScreenImage} onOpenChange={setShowFullScreenImage}>
        <DialogContent className="p-0 sm:max-w-3xl">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="text-center">
              {currentImage.actualCountry} ({currentImage.actualYear})
            </DialogTitle>
          </DialogHeader>
          <div className="p-6 pt-4">
            <div className="relative max-h-[80vh] flex items-center justify-center bg-black/5 rounded-lg overflow-hidden">
              <img
                src={currentImage.imageUrl}
                alt="Full screen test image"
                className="w-full h-full object-contain"
                style={{ imageRendering: "auto" }}
              />
            </div>
            {currentImage.description && (
              <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                <h5 className="font-medium text-foreground mb-2">
                  Description:
                </h5>
                <p className="text-sm text-muted-foreground">
                  {currentImage.description}
                </p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
