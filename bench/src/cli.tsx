import React, { useState, useEffect } from "react";
import { Box, Text, Newline } from "ink";
import Spinner from "ink-spinner";
import Table from "ink-table";
import chalk from "chalk";
import type { BenchmarkResult, ModelConfig } from "./types.js";

interface BenchmarkProgress {
  currentImage: number;
  totalImages: number;
  completed: BenchmarkResult[];
  currentImageUrl?: string;
  modelProgress: Record<string, "pending" | "running" | "completed" | "error">;
  // Partial results for the current image as models complete
  currentImagePartialResults: Record<
    string,
    {
      prediction?: any;
      score?: any;
      error?: string;
    }
  >;
}

interface CLIProps {
  progress: BenchmarkProgress;
  models: ModelConfig[];
  isComplete: boolean;
  onComplete?: () => void;
}

const CustomProgressBar: React.FC<{
  value: number;
  width: number;
}> = ({ value, width }) => {
  const filledWidth = Math.round(value * width);
  const emptyWidth = width - filledWidth;

  return (
    <Text>
      {filledWidth > 0 ? "█".repeat(filledWidth) : ""}
      {emptyWidth > 0 ? "░".repeat(emptyWidth) : ""}
    </Text>
  );
};

export const BenchmarkCLI: React.FC<CLIProps> = ({
  progress,
  models,
  isComplete,
  onComplete,
}) => {
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  useEffect(() => {
    setLastUpdate(Date.now());
    if (isComplete && onComplete) {
      onComplete();
    }
  }, [progress, isComplete]);

  const completionRate =
    progress.totalImages > 0 ? progress.currentImage / progress.totalImages : 0;

  // Calculate aggregate statistics
  const aggregateStats = calculateAggregateStats(
    progress.completed,
    models,
    progress.currentImagePartialResults,
    isComplete
  );

  return (
    <Box flexDirection="column" padding={1}>
      {/* Header */}
      <Box marginBottom={1}>
        <Text bold color="cyan">
          🎯 TimeGuessr AI Benchmark
        </Text>
      </Box>

      {/* Progress Overview */}
      <Box flexDirection="column" marginBottom={1}>
        <Text>
          Progress: {progress.currentImage}/{progress.totalImages} images
        </Text>
        <Box marginTop={1}>
          <CustomProgressBar value={completionRate} width={50} />
          <Text> {(completionRate * 100).toFixed(1)}%</Text>
        </Box>
      </Box>

      {/* Current Image Status */}
      {!isComplete && (
        <Box flexDirection="column" marginBottom={1}>
          <Text bold>Current Image:</Text>
          {progress.currentImageUrl && (
            <Text dimColor>{progress.currentImageUrl}</Text>
          )}

          {/* Model Status */}
          <Box flexDirection="column" marginTop={1}>
            {models.map((model) => (
              <Box key={model.name} flexDirection="row">
                <Box width={30}>
                  <Text>{model.name}:</Text>
                </Box>
                <ModelStatus
                  status={progress.modelProgress[model.name] || "pending"}
                />
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {/* Results Summary */}
      <Box flexDirection="column" marginBottom={1}>
        <Text bold color="green">
          Results Summary:
        </Text>
        <ResultsTable stats={aggregateStats} />
      </Box>

      {/* Completion Message */}
      {isComplete && (
        <Box marginTop={1}>
          <Text bold color="green">
            ✅ Benchmark completed! Processed {progress.totalImages} images.
          </Text>
        </Box>
      )}
    </Box>
  );
};

const ModelStatus: React.FC<{ status: string }> = ({ status }) => {
  switch (status) {
    case "pending":
      return <Text dimColor>⏳ Pending</Text>;
    case "running":
      return (
        <Text color="yellow">
          <Spinner type="dots" /> Running
        </Text>
      );
    case "completed":
      return <Text color="green">✅ Completed</Text>;
    case "error":
      return <Text color="red">❌ Error</Text>;
    default:
      return <Text dimColor>❓ Unknown</Text>;
  }
};

const ResultsTable: React.FC<{ stats: any[] }> = ({ stats }) => {
  return <Table data={stats} />;
};

function calculateAggregateStats(
  results: BenchmarkResult[],
  models: ModelConfig[],
  currentImagePartialResults?: Record<
    string,
    {
      prediction?: any;
      score?: any;
      error?: string;
    }
  >,
  isComplete?: boolean
) {
  const stats = models.map((model) => {
    const modelResults = results
      .filter((r) => r.scores[model.name])
      .map((r) => r.scores[model.name])
      .filter((score) => score !== undefined);

    // Include current partial result if available and benchmark is not complete
    const currentResult = currentImagePartialResults?.[model.name];
    const allResults = [...modelResults];
    if (currentResult?.score && !isComplete) {
      allResults.push(currentResult.score);
    }

    if (allResults.length === 0) {
      return {
        Model: model.name,
        "Avg Score": "-",
        "Avg Year Diff": "-",
        "Avg Distance": "-",
        Samples: 0,
        Status: currentResult?.error
          ? "Error"
          : !isComplete && currentImagePartialResults?.[model.name]
          ? "Running"
          : "-",
      };
    }

    const avgTotalScore =
      allResults.reduce((sum, s) => sum + s!.totalScore, 0) / allResults.length;
    const avgYearDiff =
      allResults.reduce((sum, s) => sum + s!.yearDiff, 0) / allResults.length;
    const avgDistance =
      allResults.reduce((sum, s) => sum + s!.distanceKm, 0) / allResults.length;

    const status = currentResult?.error
      ? "Error"
      : currentResult?.score && !isComplete
      ? "Done"
      : !isComplete && currentImagePartialResults?.[model.name] !== undefined
      ? "Running"
      : "Done";

    return {
      Model: model.name,
      "Avg Score": Math.round(avgTotalScore),
      "Avg Year Diff": avgYearDiff.toFixed(1),
      "Avg Distance": `${avgDistance.toFixed(1)} km`,
      Samples: allResults.length,
      Status: status,
    };
  });

  return stats.sort((a, b) => {
    const scoreA = typeof a["Avg Score"] === "number" ? a["Avg Score"] : 0;
    const scoreB = typeof b["Avg Score"] === "number" ? b["Avg Score"] : 0;
    return scoreB - scoreA;
  });
}
