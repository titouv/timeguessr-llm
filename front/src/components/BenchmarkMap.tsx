import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import L from "leaflet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Create custom icons for different markers
const actualLocationIcon = new L.Icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  className: "actual-location-marker",
});

const predictionIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  iconRetinaUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  className: "prediction-marker",
});

const modelColors = [
  //   Blue	Marker Blue 2x	Marker Blue	#2A81CB	#3274A3
  // Gold	Marker Gold 2x	Marker Gold	#FFD326	#C1A32D
  // Red	Marker Red 2x	Marker Red	#CB2B3E	#982E40
  // Green	Marker Green 2x	Marker Green	#2AAD27	#31882A
  // Orange	Marker Orange 2x	Marker Orange	#CB8427	#98652E
  // Yellow	Marker Yellow 2x	Marker Yellow	#CAC428	#988F2E
  // Violet	Marker Violet 2x	Marker Violet	#9C2BCB	#742E98
  // Grey	Marker Grey 2x	Marker Grey	#7B7B7B	#6B6B6B
  // Black	Marker Black 2x	Marker Black	#3D3D3D	#313131
  "#2A81CB", // blue
  "#FFD326", // gold
  "#CB2B3E", // red
  "#2AAD27", // green
  "#CB8427", // orange
  "#CAC428", // yellow
  "#9C2BCB", // violet
  "#7B7B7B", // grey
  "#3D3D3D", // black
];

interface BenchmarkMapProps {
  results: Array<{
    imageUrl: string;
    actualYear: number;
    actualLocation: {
      lat: number;
      lng: number;
    };
    actualCountry: string;
    description: string;
    predictions: Record<
      string,
      {
        year: number;
        location: {
          lat: number;
          lng: number;
        };
        confidence: number;
        reasoning: string;
        generationTimeMs?: number;
      }
    >;
    scores: Record<
      string,
      {
        yearScore: number;
        locationScore: number;
        totalScore: number;
        yearDiff: number;
        distanceKm: number;
        distanceText: string;
      }
    >;
  }>;
}

export function BenchmarkMap({ results }: BenchmarkMapProps) {
  // Calculate center and bounds for the map
  const allPoints: [number, number][] = [];

  results.forEach((result) => {
    allPoints.push([result.actualLocation.lat, result.actualLocation.lng]);
    Object.values(result.predictions).forEach((prediction) => {
      allPoints.push([prediction.location.lat, prediction.location.lng]);
    });
  });

  // Calculate center point
  const centerLat =
    allPoints.reduce((sum, point) => sum + point[0], 0) / allPoints.length;
  const centerLng =
    allPoints.reduce((sum, point) => sum + point[1], 0) / allPoints.length;

  // Get all unique model names for legend
  const modelNames = Array.from(
    new Set(results.flatMap((result) => Object.keys(result.predictions)))
  );

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl">
          Geographic Accuracy Visualization
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Legend */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Legend</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                <span>Actual Location</span>
              </div>
              {modelNames.map((modelName, index) => (
                <div key={modelName} className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{
                      backgroundColor: modelColors[index % modelColors.length],
                    }}
                  ></div>
                  <span className="truncate">{modelName.split("/").pop()}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Map */}
          <div className="h-96 w-full rounded-lg overflow-hidden border">
            <MapContainer
              center={[centerLat, centerLng]}
              zoom={2}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />

              {results.map((result, resultIndex) => {
                const modelEntries = Object.entries(result.predictions);

                return (
                  <div key={resultIndex}>
                    {/* Actual location marker */}
                    <Marker
                      position={[
                        result.actualLocation.lat,
                        result.actualLocation.lng,
                      ]}
                      icon={actualLocationIcon}
                    >
                      <Popup>
                        <div className="max-w-sm">
                          <img
                            src={result.imageUrl}
                            alt="Timeguessr"
                            className="w-full h-32 object-cover rounded mb-2"
                          />
                          <div className="space-y-1">
                            <div className="font-semibold">Actual Location</div>
                            <div className="text-sm">{result.description}</div>
                            <div className="text-sm">
                              <strong>Year:</strong> {result.actualYear}
                            </div>
                            <div className="text-sm">
                              <strong>Country:</strong> {result.actualCountry}
                            </div>
                          </div>
                        </div>
                      </Popup>
                    </Marker>

                    {/* Prediction markers and lines */}
                    {modelEntries.map(([modelName, prediction], modelIndex) => {
                      const score = result.scores[modelName];
                      const color =
                        modelColors[modelIndex % modelColors.length];

                      const predictionMarkerIcon = new L.Icon({
                        iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${
                          [
                            "blue",
                            "gold",
                            "red",
                            "green",
                            "orange",
                            "yellow",
                            "violet",
                            "grey",
                            "black",
                          ][modelIndex % 6]
                        }.png`,
                        iconRetinaUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${
                          [
                            "blue",
                            "gold",
                            "red",
                            "green",
                            "orange",
                            "yellow",
                            "violet",
                            "grey",
                            "black",
                          ][modelIndex % 6]
                        }.png`,
                        shadowUrl:
                          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
                        iconSize: [20, 33],
                        iconAnchor: [10, 33],
                        popupAnchor: [1, -28],
                      });

                      return (
                        <div key={`${resultIndex}-${modelName}`}>
                          {/* Line from actual to predicted location */}
                          <Polyline
                            positions={[
                              [
                                result.actualLocation.lat,
                                result.actualLocation.lng,
                              ],
                              [
                                prediction.location.lat,
                                prediction.location.lng,
                              ],
                            ]}
                            color={color}
                            weight={2}
                            opacity={0.7}
                            dashArray="5, 5"
                          />

                          {/* Prediction marker */}
                          <Marker
                            position={[
                              prediction.location.lat,
                              prediction.location.lng,
                            ]}
                            icon={predictionMarkerIcon}
                          >
                            <Popup>
                              <div className="max-w-sm">
                                <div className="space-y-2">
                                  <div className="font-semibold text-blue-600">
                                    {modelName}
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div>
                                      <strong>Predicted:</strong>{" "}
                                      {prediction.year}
                                    </div>
                                    <div>
                                      <strong>Actual:</strong>{" "}
                                      {result.actualYear}
                                    </div>
                                    <div>
                                      <strong>Distance:</strong>{" "}
                                      {score.distanceText}
                                    </div>
                                    <div>
                                      <strong>Confidence:</strong>{" "}
                                      {(prediction.confidence * 100).toFixed(0)}
                                      %
                                    </div>
                                    {prediction.generationTimeMs && (
                                      <div>
                                        <strong>Generation Time:</strong>{" "}
                                        {(
                                          prediction.generationTimeMs / 1000
                                        ).toFixed(2)}
                                        s
                                      </div>
                                    )}
                                  </div>
                                  <div className="bg-green-50 p-2 rounded text-sm">
                                    <strong>
                                      Score: {score.totalScore.toFixed(0)}
                                    </strong>
                                  </div>
                                </div>
                              </div>
                            </Popup>
                          </Marker>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </MapContainer>
          </div>

          {/* Distance Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-3">Distance Summary</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
              {modelNames.map((modelName, index) => {
                const avgDistance =
                  results.reduce((sum, result) => {
                    const score = result.scores[modelName];
                    return sum + (score ? score.distanceKm : 0);
                  }, 0) / results.length;

                return (
                  <div key={modelName} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor:
                          modelColors[index % modelColors.length],
                      }}
                    ></div>
                    <div className="flex-1">
                      <div className="font-medium truncate">
                        {modelName.split("/").pop()}
                      </div>
                      <div className="text-gray-600">
                        Avg: {avgDistance.toFixed(1)} km
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
