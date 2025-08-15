import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IndividualResultMap } from "@/components/IndividualResultMap";

export function ResultCard({ result }: { result: any }) {
  return (
    <Card className="w-full mb-6">
      <CardHeader>
        <CardTitle className="text-xl">Image Result</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Image and Actual Data */}
          <div className="space-y-4">
            <img
              src={result.imageUrl}
              alt="Timeguessr image"
              className="w-full h-64 object-cover rounded-lg"
            />
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Actual Data</h4>
              <p className="text-sm mb-2">{result.description}</p>
              <div className="text-sm space-y-1">
                <div>
                  <strong>Year:</strong> {result.actualYear}
                </div>
                <div>
                  <strong>Country:</strong> {result.actualCountry}
                </div>
                <div>
                  <strong>Location:</strong>{" "}
                  {result.actualLocation.lat.toFixed(4)},{" "}
                  {result.actualLocation.lng.toFixed(4)}
                </div>
              </div>
            </div>
          </div>

          {/* Individual Map */}
          <div className="space-y-4">
            <h4 className="font-semibold">Geographic Predictions</h4>
            <IndividualResultMap result={result} />
          </div>

          {/* Model Predictions */}
          <div className="space-y-4">
            <h4 className="font-semibold">Model Predictions</h4>
            {Object.entries(result.predictions).map(
              ([modelName, prediction]: [string, any]) => {
                const score = result.scores[modelName];
                return (
                  <div key={modelName} className="border p-4 rounded-lg">
                    <h5 className="font-medium text-sm text-blue-600 mb-2">
                      {modelName}
                    </h5>
                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <strong>Predicted Year:</strong> {prediction.year}
                      </div>
                      <div>
                        <strong>Year Diff:</strong> {score.yearDiff} years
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
                      <strong>
                        Total Score: {score.totalScore.toFixed(0)}
                      </strong>
                      <div className="text-xs text-gray-600">
                        Year: {score.yearScore} + Location:{" "}
                        {score.locationScore.toFixed(0)}
                      </div>
                    </div>
                    <details className="mt-3">
                      <summary className="cursor-pointer text-sm font-medium">
                        Show Reasoning
                      </summary>
                      <p className="text-xs mt-2 text-gray-700">
                        {prediction.reasoning}
                      </p>
                    </details>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
