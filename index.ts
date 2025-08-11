#!/usr/bin/env bun
import React, { useState, useEffect } from "react";
import { render } from "ink";
import { Command } from "commander";
import chalk from "chalk";
import { resolve } from "path";
import type { BenchmarkConfig, ModelConfig } from "./src/types.js";
import { BenchmarkRunner, type BenchmarkProgress } from "./src/benchmark.js";
import { BenchmarkCLI } from "./src/cli.js";
import { DataLoader } from "./src/data.js";

const program = new Command();

// Default model configurations
const DEFAULT_MODELS: ModelConfig[] = [
  {
    name: "GPT-4 Vision",
    provider: "openai",
    model: "gpt-4-vision-preview",
    maxTokens: 1000,
    temperature: 0.3,
  },
  {
    name: "Claude 3 Sonnet",
    provider: "anthropic",
    model: "claude-3-sonnet-20240229",
    maxTokens: 1000,
    temperature: 0.3,
  },
];

interface CLIState {
  progress: BenchmarkProgress;
  isComplete: boolean;
  error?: string;
}

const BenchmarkApp: React.FC<{ config: BenchmarkConfig; dataPath: string }> = ({
  config,
  dataPath,
}) => {
  const [state, setState] = useState<CLIState>({
    progress: {
      currentImage: 0,
      totalImages: 0,
      completed: [],
      modelProgress: {},
    },
    isComplete: false,
  });

  useEffect(() => {
    const runBenchmark = async () => {
      try {
        const runner = new BenchmarkRunner(config, dataPath, (progress) =>
          setState((prev) => ({ ...prev, progress }))
        );

        const results = await runner.run();

        setState((prev) => ({
          ...prev,
          isComplete: true,
        }));

        console.log(chalk.green("\n🎉 Benchmark completed successfully!"));
        console.log(chalk.cyan(`📊 Processed ${results.length} images`));
        console.log(chalk.cyan(`🤖 Tested ${config.models.length} models`));

        if (config.outputFile) {
          console.log(chalk.cyan(`💾 Results saved to ${config.outputFile}`));
        }

        process.exit(0);
      } catch (error) {
        setState((prev) => ({
          ...prev,
          error: error instanceof Error ? error.message : String(error),
          isComplete: true,
        }));

        console.error(chalk.red("\n❌ Benchmark failed:"), error);
        process.exit(1);
      }
    };

    runBenchmark();
  }, [config, dataPath]);

  if (state.error) {
    return React.createElement(
      "div",
      null,
      React.createElement(
        "div",
        { style: { color: "red" } },
        `❌ Error: ${state.error}`
      )
    );
  }

  return React.createElement(BenchmarkCLI, {
    progress: state.progress,
    models: config.models,
    isComplete: state.isComplete,
  });
};

program
  .name("timeguessr-benchmark")
  .description("Benchmark LLM vision models on TimeGuessr historical images")
  .version("1.0.0");

program
  .command("run")
  .description("Run the benchmark")
  .option(
    "-d, --data <path>",
    "Path to the raw.jsonl data file",
    "../timeguessr-scraper/raw.jsonl"
  )
  .option("-m, --max-images <number>", "Maximum number of images to test", "10")
  .option("-c, --concurrency <number>", "Number of concurrent requests", "2")
  .option(
    "-o, --output <file>",
    "Output file for results",
    "benchmark-results.json"
  )
  .option(
    "--models <models>",
    "Comma-separated list of models (gpt4v,claude3)",
    "gpt4v,claude3"
  )
  .option("--skip-errors", "Skip images that cause errors", false)
  .action(async (options) => {
    try {
      // Validate data file exists
      const dataPath = resolve(options.data);
      const dataLoader = new DataLoader(dataPath);
      const stats = dataLoader.getStats();

      console.log(chalk.cyan("📊 Dataset Statistics:"));
      console.log(chalk.white(`  Total images: ${stats.totalImages}`));
      console.log(
        chalk.white(
          `  Year range: ${stats.yearRange.min} - ${stats.yearRange.max}`
        )
      );
      console.log(chalk.white(`  Countries: ${stats.countryCount}`));
      console.log("");

      // Parse model selection
      const selectedModels = parseModelSelection(options.models);

      // Validate API keys
      validateAPIKeys(selectedModels);

      const config: BenchmarkConfig = {
        models: selectedModels,
        maxImages: parseInt(options.maxImages),
        concurrency: parseInt(options.concurrency),
        skipErrors: options.skipErrors,
        outputFile: options.output,
      };

      console.log(chalk.cyan("🚀 Starting benchmark..."));
      console.log(chalk.white(`  Testing ${config.maxImages} images`));
      console.log(
        chalk.white(
          `  Using ${config.models.length} models: ${config.models
            .map((m) => m.name)
            .join(", ")}`
        )
      );
      console.log(chalk.white(`  Concurrency: ${config.concurrency}`));
      console.log("");

      // Render the CLI interface
      render(React.createElement(BenchmarkApp, { config, dataPath }));
    } catch (error) {
      console.error(chalk.red("❌ Failed to start benchmark:"), error);
      process.exit(1);
    }
  });

program
  .command("stats")
  .description("Show dataset statistics")
  .option(
    "-d, --data <path>",
    "Path to the raw.jsonl data file",
    "../timeguessr-scraper/raw.jsonl"
  )
  .action((options) => {
    try {
      const dataLoader = new DataLoader(resolve(options.data));
      const stats = dataLoader.getStats();

      console.log(chalk.cyan.bold("📊 TimeGuessr Dataset Statistics\n"));
      console.log(
        chalk.white(`Total Images: ${chalk.yellow(stats.totalImages)}`)
      );
      console.log(
        chalk.white(
          `Year Range: ${chalk.yellow(stats.yearRange.min)} - ${chalk.yellow(
            stats.yearRange.max
          )}`
        )
      );
      console.log(
        chalk.white(`Countries: ${chalk.yellow(stats.countryCount)}`)
      );
      console.log("");
      console.log(chalk.cyan("Countries:"));
      stats.countries.forEach((country) => {
        const count = dataLoader.getImagesByCountry(country).length;
        console.log(chalk.white(`  ${country}: ${chalk.yellow(count)} images`));
      });
    } catch (error) {
      console.error(chalk.red("❌ Failed to load dataset:"), error);
      process.exit(1);
    }
  });

function parseModelSelection(modelsStr: string): ModelConfig[] {
  const modelMap: Record<string, ModelConfig> = {
    gpt4v: DEFAULT_MODELS[0],
    claude3: DEFAULT_MODELS[1],
  };

  const selected = modelsStr.split(",").map((m) => m.trim().toLowerCase());
  const models = selected.map((name) => {
    if (!modelMap[name]) {
      throw new Error(
        `Unknown model: ${name}. Available: ${Object.keys(modelMap).join(", ")}`
      );
    }
    return modelMap[name];
  });

  return models;
}

function validateAPIKeys(models: ModelConfig[]): void {
  for (const model of models) {
    const envVar =
      model.provider === "openai" ? "OPENAI_API_KEY" : "ANTHROPIC_API_KEY";
    if (!process.env[envVar] && !model.apiKey) {
      throw new Error(
        `Missing API key for ${model.name}. Set ${envVar} environment variable.`
      );
    }
  }
}

if (import.meta.main) {
  program.parse();
}
