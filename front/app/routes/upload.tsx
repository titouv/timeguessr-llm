"use client";

import {
  useState,
  useRef,
  useEffect,
  type DragEvent,
  type ChangeEvent,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navigation } from "@/components/navigation";
import {
  Upload,
  Image as ImageIcon,
  MapPin,
  Calendar,
  Clock,
  Brain,
  AlertCircle,
  Globe,
  CheckCircle,
  XCircle,
  Target,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import exifr from "exifr";

// Add Leaflet CSS for the map
export const links: any = () => [
  {
    rel: "stylesheet",
    href: "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  },
];

interface GroundTruth {
  year?: number;
  location?: {
    lat: number;
    lng: number;
  };
  dateTime?: Date;
  make?: string;
  model?: string;
}

interface PredictionResult {
  year: number;
  location: {
    lat: number;
    lng: number;
  };
  confidence: number;
  reasoning: string;
  generationTimeMs: number;
  groundTruth?: GroundTruth;
  accuracy?: {
    yearError?: number;
    yearAccuracy?: "exact" | "within-decade" | "within-century" | "incorrect";
    locationError?: number; // in kilometers
    locationAccuracy?: "exact" | "very-close" | "close" | "far" | "very-far";
  };
}

// Utility functions for EXIF extraction and accuracy calculation
const extractExifData = async (file: File): Promise<GroundTruth | null> => {
  try {
    const exifData = await exifr.parse(file, {
      pick: [
        "DateTimeOriginal",
        "GPSLatitude",
        "GPSLongitude",
        "Make",
        "Model",
      ],
    });

    if (!exifData) return null;

    const groundTruth: GroundTruth = {};

    // Extract date and convert to year
    if (exifData.DateTimeOriginal) {
      groundTruth.dateTime = new Date(exifData.DateTimeOriginal);
      const year = groundTruth.dateTime.getFullYear();
      if (!isNaN(year)) {
        groundTruth.year = year;
      }
    }

    // Extract GPS coordinates
    if (
      exifData.GPSLatitude !== undefined &&
      exifData.GPSLongitude !== undefined
    ) {
      const lat = Number(exifData.GPSLatitude);
      const lng = Number(exifData.GPSLongitude);

      if (!isNaN(lat) && !isNaN(lng)) {
        groundTruth.location = {
          lat: lat,
          lng: lng,
        };
      }
    }

    // Extract camera info
    if (exifData.Make) groundTruth.make = exifData.Make;
    if (exifData.Model) groundTruth.model = exifData.Model;

    return Object.keys(groundTruth).length > 0 ? groundTruth : null;
  } catch (error) {
    console.warn("Failed to extract EXIF data:", error);
    return null;
  }
};

const calculateDistance = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number => {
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
  return Math.round(R * c * 100) / 100; // Round to 2 decimal places
};

const calculateAccuracy = (
  prediction: PredictionResult,
  groundTruth: GroundTruth
) => {
  const accuracy: PredictionResult["accuracy"] = {};

  // Calculate year accuracy
  if (groundTruth.year) {
    accuracy.yearError = Math.abs(prediction.year - groundTruth.year);

    if (accuracy.yearError === 0) {
      accuracy.yearAccuracy = "exact";
    } else if (accuracy.yearError <= 10) {
      accuracy.yearAccuracy = "within-decade";
    } else if (accuracy.yearError <= 100) {
      accuracy.yearAccuracy = "within-century";
    } else {
      accuracy.yearAccuracy = "incorrect";
    }
  }

  // Calculate location accuracy
  if (groundTruth.location) {
    accuracy.locationError = calculateDistance(
      prediction.location.lat,
      prediction.location.lng,
      groundTruth.location.lat,
      groundTruth.location.lng
    );

    if (accuracy.locationError <= 1) {
      accuracy.locationAccuracy = "exact";
    } else if (accuracy.locationError <= 10) {
      accuracy.locationAccuracy = "very-close";
    } else if (accuracy.locationError <= 100) {
      accuracy.locationAccuracy = "close";
    } else if (accuracy.locationError <= 1000) {
      accuracy.locationAccuracy = "far";
    } else {
      accuracy.locationAccuracy = "very-far";
    }
  }

  return accuracy;
};

// Dynamic import for map components to avoid SSR issues
const LazyMap = ({ prediction }: { prediction: PredictionResult }) => {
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
  const predictionIcon = new L.Icon({
    iconUrl:
      "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png",
    iconRetinaUrl:
      "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
    shadowUrl:
      "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });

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

  // Calculate map center and zoom based on both points if ground truth exists
  const getMapCenterAndZoom = () => {
    if (prediction.groundTruth?.location) {
      // Center between AI prediction and ground truth
      const centerLat =
        (prediction.location.lat + prediction.groundTruth.location.lat) / 2;
      const centerLng =
        (prediction.location.lng + prediction.groundTruth.location.lng) / 2;

      // Calculate zoom based on distance
      const distance = calculateDistance(
        prediction.location.lat,
        prediction.location.lng,
        prediction.groundTruth.location.lat,
        prediction.groundTruth.location.lng
      );

      let zoom = 8;
      if (distance < 1) zoom = 12;
      else if (distance < 10) zoom = 10;
      else if (distance < 100) zoom = 8;
      else if (distance < 1000) zoom = 6;
      else zoom = 4;

      return { center: [centerLat, centerLng] as [number, number], zoom };
    } else {
      return {
        center: [prediction.location.lat, prediction.location.lng] as [
          number,
          number,
        ],
        zoom: 8,
      };
    }
  };

  const mapSettings = getMapCenterAndZoom();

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
        {prediction.groundTruth?.location && (
          <Marker
            position={[
              prediction.groundTruth.location.lat,
              prediction.groundTruth.location.lng,
            ]}
            icon={groundTruthIcon}
          >
            <Popup>
              <div className="max-w-sm">
                <div className="space-y-2">
                  <div className="font-semibold text-green-600">
                    Ground Truth
                  </div>
                  <div className="grid grid-cols-1 gap-2 text-sm">
                    {prediction.groundTruth.year && (
                      <div>
                        <strong>Actual Year:</strong>{" "}
                        {prediction.groundTruth.year}
                      </div>
                    )}
                    <div className="text-xs text-gray-600 mt-2">
                      Coordinates:{" "}
                      {typeof prediction.groundTruth.location.lat === "number"
                        ? prediction.groundTruth.location.lat.toFixed(4)
                        : prediction.groundTruth.location.lat}
                      ,{" "}
                      {typeof prediction.groundTruth.location.lng === "number"
                        ? prediction.groundTruth.location.lng.toFixed(4)
                        : prediction.groundTruth.location.lng}
                    </div>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* AI Prediction marker */}
        <Marker
          position={[prediction.location.lat, prediction.location.lng]}
          icon={predictionIcon}
        >
          <Popup>
            <div className="max-w-sm">
              <div className="space-y-2">
                <div className="font-semibold text-blue-600">AI Prediction</div>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div>
                    <strong>Predicted Year:</strong> {prediction.year}
                  </div>
                  <div>
                    <strong>Confidence:</strong>{" "}
                    {Math.round(prediction.confidence * 100)}%
                  </div>
                  <div className="text-xs text-gray-600 mt-2">
                    Coordinates:{" "}
                    {typeof prediction.location.lat === "number"
                      ? prediction.location.lat.toFixed(4)
                      : prediction.location.lat}
                    ,{" "}
                    {typeof prediction.location.lng === "number"
                      ? prediction.location.lng.toFixed(4)
                      : prediction.location.lng}
                  </div>
                </div>
              </div>
            </div>
          </Popup>
        </Marker>

        {/* Connection line between prediction and ground truth */}
        {prediction.groundTruth?.location && (
          <Polyline
            positions={[
              [
                prediction.groundTruth.location.lat,
                prediction.groundTruth.location.lng,
              ],
              [prediction.location.lat, prediction.location.lng],
            ]}
            color={
              prediction.accuracy?.locationAccuracy === "exact" ||
              prediction.accuracy?.locationAccuracy === "very-close"
                ? "#10b981"
                : prediction.accuracy?.locationAccuracy === "close"
                  ? "#f59e0b"
                  : "#ef4444"
            }
            weight={3}
            opacity={0.8}
            dashArray="5, 5"
          />
        )}
      </MapContainer>
    </div>
  );
};

export default function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [groundTruth, setGroundTruth] = useState<GroundTruth | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      setPrediction(null);
      setError(null);

      // Create preview URL
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);

      // Extract EXIF metadata
      try {
        const exifData = await extractExifData(file);
        setGroundTruth(exifData);
      } catch (error) {
        console.warn("Failed to extract EXIF data:", error);
        setGroundTruth(null);
      }
    } else {
      setError("Please select a valid image file");
      setGroundTruth(null);
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", selectedFile);

      const response = await fetch("/api/predict", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const aiPrediction = await response.json();

      // Add ground truth and accuracy if available
      let enhancedPrediction: PredictionResult = { ...aiPrediction };

      if (groundTruth) {
        enhancedPrediction.groundTruth = groundTruth;
        enhancedPrediction.accuracy = calculateAccuracy(
          enhancedPrediction,
          groundTruth
        );
      }

      setPrediction(enhancedPrediction);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred during prediction"
      );
      console.error("Upload error:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const formatLocation = (lat: number, lng: number) => {
    const latDir = lat >= 0 ? "N" : "S";
    const lngDir = lng >= 0 ? "E" : "W";
    return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "bg-green-500";
    if (confidence >= 0.6) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage="Upload Image" />

      <div className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">
              AI Prediction Tool
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Upload Your Image
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Upload any historical or contemporary image and let our AI predict
              when and where it was taken. Powered by Google Gemini 2.5 Pro with
              intelligent caching.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Upload Section */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Upload className="h-5 w-5" />
                  <span>Image Upload</span>
                </CardTitle>
                <CardDescription>
                  Drag and drop an image or click to browse
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Drop Zone */}
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                    selectedFile
                      ? "border-primary bg-primary/5"
                      : "border-muted-foreground/25 hover:border-primary/50"
                  }`}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {previewUrl ? (
                    <div className="space-y-4">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="max-w-full h-48 object-contain mx-auto rounded-lg"
                      />
                      <p className="text-sm text-muted-foreground">
                        {selectedFile?.name} (
                        {(selectedFile?.size || 0 / 1024 / 1024).toFixed(2)} MB)
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto" />
                      <p className="text-muted-foreground">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PNG, JPG, JPEG, GIF up to 10MB
                      </p>
                    </div>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                />

                {/* Metadata Info */}
                {groundTruth && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="text-sm font-medium text-blue-800 mb-2">
                      📷 Metadata Found
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      {groundTruth.year && (
                        <div>
                          <span className="text-blue-600">Year:</span>{" "}
                          <span className="font-medium">
                            {groundTruth.year}
                          </span>
                        </div>
                      )}
                      {groundTruth.location && (
                        <div>
                          <span className="text-blue-600">GPS:</span>{" "}
                          <span className="font-mono text-xs">
                            {typeof groundTruth.location.lat === "number"
                              ? groundTruth.location.lat.toFixed(4)
                              : groundTruth.location.lat}
                            ,{" "}
                            {typeof groundTruth.location.lng === "number"
                              ? groundTruth.location.lng.toFixed(4)
                              : groundTruth.location.lng}
                          </span>
                        </div>
                      )}
                      {groundTruth.dateTime && (
                        <div>
                          <span className="text-blue-600">Date:</span>{" "}
                          <span className="font-medium">
                            {groundTruth.dateTime.toLocaleDateString()}
                          </span>
                        </div>
                      )}
                      {(groundTruth.make || groundTruth.model) && (
                        <div>
                          <span className="text-blue-600">Camera:</span>{" "}
                          <span className="font-medium">
                            {[groundTruth.make, groundTruth.model]
                              .filter(Boolean)
                              .join(" ")}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Upload Button */}
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || isUploading}
                  className="w-full"
                  size="lg"
                >
                  {isUploading ? (
                    <>
                      <Brain className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing Image...
                    </>
                  ) : (
                    <>
                      <Brain className="mr-2 h-4 w-4" />
                      Get AI Prediction
                    </>
                  )}
                </Button>

                {/* Error Alert */}
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Results Section */}
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Brain className="h-5 w-5" />
                  <span>AI Prediction</span>
                </CardTitle>
                <CardDescription>
                  Analysis results from Gemini 2.5 Pro
                </CardDescription>
              </CardHeader>
              <CardContent>
                {prediction ? (
                  <div className="space-y-6">
                    {/* Year Prediction */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-5 w-5 text-primary" />
                        <span className="font-medium">Predicted Year</span>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">
                          {prediction.year}
                        </div>
                        <div
                          className={`inline-flex items-center space-x-1 text-xs px-2 py-1 rounded-full text-white ${getConfidenceColor(prediction.confidence)}`}
                        >
                          <span>
                            {(prediction.confidence * 100).toFixed(0)}%
                            confidence
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Location Prediction */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-5 w-5 text-primary" />
                        <span className="font-medium">Predicted Location</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-mono text-primary">
                          {formatLocation(
                            prediction.location.lat,
                            prediction.location.lng
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Processing Time */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium text-muted-foreground">
                          Processing Time
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">
                          {prediction.generationTimeMs}ms
                        </div>
                      </div>
                    </div>

                    {/* Ground Truth & Accuracy Section */}
                    {prediction.groundTruth && (
                      <div className="mt-6 pt-4 border-t border-border">
                        <h4 className="font-medium mb-4 flex items-center space-x-2">
                          <Target className="h-4 w-4" />
                          <span>Ground Truth vs AI Prediction</span>
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Year Comparison */}
                          {prediction.groundTruth.year && (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                  Year Accuracy:
                                </span>
                                <div className="flex items-center space-x-2">
                                  {prediction.accuracy?.yearAccuracy ===
                                  "exact" ? (
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                  ) : prediction.accuracy?.yearAccuracy ===
                                    "within-decade" ? (
                                    <CheckCircle className="h-4 w-4 text-yellow-500" />
                                  ) : (
                                    <XCircle className="h-4 w-4 text-red-500" />
                                  )}
                                  <Badge
                                    variant={
                                      prediction.accuracy?.yearAccuracy ===
                                      "exact"
                                        ? "default"
                                        : prediction.accuracy?.yearAccuracy ===
                                            "within-decade"
                                          ? "secondary"
                                          : "destructive"
                                    }
                                  >
                                    {prediction.accuracy?.yearAccuracy ===
                                    "exact"
                                      ? "Exact"
                                      : prediction.accuracy?.yearAccuracy ===
                                          "within-decade"
                                        ? "Within Decade"
                                        : prediction.accuracy?.yearAccuracy ===
                                            "within-century"
                                          ? "Within Century"
                                          : "Incorrect"}
                                  </Badge>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2 text-sm">
                                <div className="bg-muted/30 p-2 rounded">
                                  <div className="text-muted-foreground">
                                    Ground Truth
                                  </div>
                                  <div className="font-semibold">
                                    {prediction.groundTruth.year}
                                  </div>
                                </div>
                                <div className="bg-muted/30 p-2 rounded">
                                  <div className="text-muted-foreground">
                                    AI Prediction
                                  </div>
                                  <div className="font-semibold">
                                    {prediction.year}
                                  </div>
                                </div>
                              </div>

                              {prediction.accuracy?.yearError !== undefined && (
                                <div className="text-xs text-muted-foreground text-center">
                                  Error: ±{prediction.accuracy.yearError} years
                                </div>
                              )}
                            </div>
                          )}

                          {/* Location Comparison */}
                          {prediction.groundTruth.location && (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-muted-foreground">
                                  Location Accuracy:
                                </span>
                                <div className="flex items-center space-x-2">
                                  {prediction.accuracy?.locationAccuracy ===
                                    "exact" ||
                                  prediction.accuracy?.locationAccuracy ===
                                    "very-close" ? (
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                  ) : prediction.accuracy?.locationAccuracy ===
                                    "close" ? (
                                    <CheckCircle className="h-4 w-4 text-yellow-500" />
                                  ) : (
                                    <XCircle className="h-4 w-4 text-red-500" />
                                  )}
                                  <Badge
                                    variant={
                                      prediction.accuracy?.locationAccuracy ===
                                        "exact" ||
                                      prediction.accuracy?.locationAccuracy ===
                                        "very-close"
                                        ? "default"
                                        : prediction.accuracy
                                              ?.locationAccuracy === "close"
                                          ? "secondary"
                                          : "destructive"
                                    }
                                  >
                                    {prediction.accuracy?.locationAccuracy ===
                                    "exact"
                                      ? "Exact"
                                      : prediction.accuracy
                                            ?.locationAccuracy === "very-close"
                                        ? "Very Close"
                                        : prediction.accuracy
                                              ?.locationAccuracy === "close"
                                          ? "Close"
                                          : prediction.accuracy
                                                ?.locationAccuracy === "far"
                                            ? "Far"
                                            : "Very Far"}
                                  </Badge>
                                </div>
                              </div>

                              <div className="space-y-2 text-sm">
                                <div className="grid grid-cols-1 gap-2">
                                  <div className="bg-muted/30 p-2 rounded">
                                    <div className="text-muted-foreground">
                                      Ground Truth
                                    </div>
                                    <div className="font-mono text-xs">
                                      {typeof prediction.groundTruth.location
                                        .lat === "number"
                                        ? prediction.groundTruth.location.lat.toFixed(
                                            4
                                          )
                                        : prediction.groundTruth.location.lat}
                                      ,{" "}
                                      {typeof prediction.groundTruth.location
                                        .lng === "number"
                                        ? prediction.groundTruth.location.lng.toFixed(
                                            4
                                          )
                                        : prediction.groundTruth.location.lng}
                                    </div>
                                  </div>
                                  <div className="bg-muted/30 p-2 rounded">
                                    <div className="text-muted-foreground">
                                      AI Prediction
                                    </div>
                                    <div className="font-mono text-xs">
                                      {typeof prediction.location.lat ===
                                      "number"
                                        ? prediction.location.lat.toFixed(4)
                                        : prediction.location.lat}
                                      ,{" "}
                                      {typeof prediction.location.lng ===
                                      "number"
                                        ? prediction.location.lng.toFixed(4)
                                        : prediction.location.lng}
                                    </div>
                                  </div>
                                </div>

                                {prediction.accuracy?.locationError !==
                                  undefined && (
                                  <div className="text-xs text-muted-foreground text-center">
                                    Distance Error:{" "}
                                    {prediction.accuracy.locationError} km
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Camera Info */}
                        {(prediction.groundTruth.make ||
                          prediction.groundTruth.model) && (
                          <div className="mt-4 p-3 bg-muted/20 rounded-lg">
                            <div className="text-sm text-muted-foreground">
                              Camera Info:
                            </div>
                            <div className="text-sm font-medium">
                              {[
                                prediction.groundTruth.make,
                                prediction.groundTruth.model,
                              ]
                                .filter(Boolean)
                                .join(" ")}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Map Section */}
                    <div className="mt-6 pt-4 border-t border-border">
                      <h4 className="font-medium mb-4 flex items-center space-x-2">
                        <Globe className="h-4 w-4" />
                        <span>Predicted Location on Map</span>
                      </h4>
                      <LazyMap prediction={prediction} />
                    </div>

                    {/* Reasoning */}
                    <div className="mt-4 pt-4 border-t border-border">
                      <h4 className="font-medium mb-2">AI Reasoning</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {prediction.reasoning}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Upload an image to see the AI prediction
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Features Section */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg">Advanced AI Model</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Powered by Google Gemini 2.5 Pro, one of the most advanced
                  multimodal AI models available.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg">Smart Caching</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Intelligent caching system ensures fast predictions for
                  similar images and reduces API costs.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg">Global Coverage</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Analyzes images from around the world, from historical
                  photographs to modern scenes.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
