import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import L from "leaflet";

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
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-grey.png",
  iconRetinaUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  className: "actual-location-marker",
});

// Blue	Marker Blue 2x	Marker Blue	#2A81CB	#3274A3
// Gold	Marker Gold 2x	Marker Gold	#FFD326	#C1A32D
// Red	Marker Red 2x	Marker Red	#CB2B3E	#982E40
// Green	Marker Green 2x	Marker Green	#2AAD27	#31882A
// Orange	Marker Orange 2x	Marker Orange	#CB8427	#98652E
// Yellow	Marker Yellow 2x	Marker Yellow	#CAC428	#988F2E
// Violet	Marker Violet 2x	Marker Violet	#9C2BCB	#742E98

const modelColors = [
  "#2A81CB", // Blue
  "#FFD326", // Gold
  "#CB2B3E", // Red
  "#2AAD27", // Green
  "#CB8427", // Orange
  "#CAC428", // Yellow
  "#9C2BCB", // Violet
];

interface IndividualResultMapProps {
  result: {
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
  };
}

export function IndividualResultMap({ result }: IndividualResultMapProps) {
  // Calculate center point and bounds for this specific image
  const allPoints: [number, number][] = [];
  allPoints.push([result.actualLocation.lat, result.actualLocation.lng]);

  Object.values(result.predictions).forEach((prediction) => {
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

  const modelEntries = Object.entries(result.predictions);

  return (
    <div className="space-y-3">
      {/* Legend for this specific image */}
      <div className="bg-gray-50 p-3 rounded-lg">
        <div className="text-sm font-semibold mb-2">Map Legend</div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
            <span>Actual Location</span>
          </div>
          {modelEntries.map(([modelName], index) => (
            <div key={modelName} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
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
      <div className="h-64 w-full rounded-lg overflow-hidden border">
        <MapContainer
          center={[centerLat, centerLng]}
          zoom={zoom}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          {/* Actual location marker */}
          <Marker
            position={[result.actualLocation.lat, result.actualLocation.lng]}
            icon={actualLocationIcon}
          >
            <Popup>
              <div className="max-w-sm">
                <div className="space-y-1">
                  <div className="font-semibold text-gray-600">
                    Actual Location
                  </div>
                  <div className="text-sm">{result.description}</div>
                  <div className="text-sm">
                    <strong>Year:</strong> {result.actualYear}
                  </div>
                  <div className="text-sm">
                    <strong>Country:</strong> {result.actualCountry}
                  </div>
                  <div className="text-xs text-gray-600">
                    {result.actualLocation.lat.toFixed(4)},{" "}
                    {result.actualLocation.lng.toFixed(4)}
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>

          {/* Prediction markers and lines */}
          {modelEntries.map(([modelName, prediction], modelIndex) => {
            const score = result.scores[modelName];
            const color = modelColors[modelIndex % modelColors.length];

            const predictionMarkerIcon = new L.Icon({
              iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${
                ["blue", "gold", "red", "green", "orange", "yellow", "violet"][
                  modelIndex % 7
                ]
              }.png`,
              iconRetinaUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${
                ["blue", "gold", "red", "green", "orange", "yellow", "violet"][
                  modelIndex % 7
                ]
              }.png`,
              shadowUrl:
                "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
              iconSize: [20, 33],
              iconAnchor: [10, 33],
              popupAnchor: [1, -28],
            });

            return (
              <div key={`${modelName}`}>
                {/* Line from actual to predicted location */}
                <Polyline
                  positions={[
                    [result.actualLocation.lat, result.actualLocation.lng],
                    [prediction.location.lat, prediction.location.lng],
                  ]}
                  color={color}
                  weight={2}
                  opacity={0.7}
                  dashArray="5, 5"
                />

                {/* Prediction marker */}
                <Marker
                  position={[prediction.location.lat, prediction.location.lng]}
                  icon={predictionMarkerIcon}
                >
                  <Popup>
                    <div className="max-w-sm">
                      <div className="space-y-2">
                        <div className="font-semibold text-blue-600">
                          {modelName.split("/").pop()}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <strong>Predicted:</strong> {prediction.year}
                          </div>
                          <div>
                            <strong>Actual:</strong> {result.actualYear}
                          </div>
                          <div>
                            <strong>Distance:</strong> {score.distanceText}
                          </div>
                          <div>
                            <strong>Confidence:</strong>{" "}
                            {(prediction.confidence * 100).toFixed(0)}%
                          </div>
                          {prediction.generationTimeMs && (
                            <div>
                              <strong>Generation Time:</strong>{" "}
                              {(prediction.generationTimeMs / 1000).toFixed(2)}s
                            </div>
                          )}
                        </div>
                        <div className="bg-green-50 p-2 rounded text-sm">
                          <strong>Score: {score.totalScore.toFixed(0)}</strong>
                          <div className="text-xs text-gray-600">
                            Year: {score.yearScore} + Location:{" "}
                            {score.locationScore.toFixed(0)}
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

      {/* Quick stats for this image */}
      <div className="bg-gray-50 p-3 rounded-lg">
        <div className="text-sm font-semibold mb-2">Prediction Accuracy</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {modelEntries.map(([modelName, prediction], index) => {
            const score = result.scores[modelName];
            return (
              <div
                key={modelName}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor: modelColors[index % modelColors.length],
                    }}
                  ></div>
                  <span className="truncate">{modelName.split("/").pop()}</span>
                </div>
                <div className="text-right">
                  <div className="font-medium">{score.distanceText}</div>
                  <div className="text-gray-600">{score.yearDiff}y diff</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
