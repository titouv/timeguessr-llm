// #!/usr/bin/env bun
import React, { useState, useEffect } from "react";
import { render } from "ink";
import { Command } from "commander";
import chalk from "chalk";
import { resolve } from "path";
import type { BenchmarkConfig, ModelConfig } from "./src/types.js";
import { BenchmarkRunner, type BenchmarkProgress } from "./src/benchmark.js";
import { BenchmarkCLI } from "./src/cli.js";
import { DataLoader } from "./src/data.js";
import { google } from "@ai-sdk/google";

const program = new Command();

import {
  createOpenRouter,
  type LanguageModelV2,
} from "@openrouter/ai-sdk-provider";
import { wrapLanguageModel } from "ai";
import { cacheMiddleware } from "./src/cache-middleware.js";
import { gateway as vercel } from "@ai-sdk/gateway";

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

// Default model configurations
export const DEFAULT_MODELS: ModelConfig[] = [
  /* Proprietary models */
  // Gemini models
  {
    name: "google/gemini-2.5-pro",
    llm: google("gemini-2.5-pro"),
  },
  {
    name: "google/gemini-2.0-flash-001",
    llm: google("gemini-2.0-flash-001"),
  },
  {
    name: "google/gemini-2.5-flash-lite",
    llm: google("gemini-2.5-flash-lite"),
  },
  // OpenAI models
  {
    name: "openai/gpt-5-nano",
    llm: vercel("openai/gpt-5-nano"),
  },
  {
    name: "openai/gpt-5-mini",
    llm: vercel("openai/gpt-5-mini"),
  },
  {
    name: "openai/gpt-5",
    llm: vercel("openai/gpt-5"),
  },
  // {
  //   name: "openai/gpt-5-chat",
  //   llm: openrouter.chat("openai/gpt-5-chat"),
  // },
  {
    name: "openai/gpt-4o",
    llm: openrouter.chat("openai/gpt-4o"),
  },
  // Anthropic models
  {
    name: "anthropic/claude-sonnet-4",
    llm: vercel("anthropic/claude-sonnet-4"),
  },
  {
    name: "anthropic/claude-opus-4",
    llm: openrouter("anthropic/claude-opus-4"),
  },
  // Mistral models
  {
    name: "mistralai/mistral-medium-3.1",
    llm: openrouter.chat("mistralai/mistral-medium-3.1"),
  },

  /* Non-proprietary models */
  // Gemma models
  {
    name: "google/gemma-3-27b-it",
    llm: google("gemma-3-27b-it"),
  },
  {
    name: "meta-llama/llama-4-maverick",
    llm: openrouter.chat("meta-llama/llama-4-maverick"),
  },
  // Mistral models
  {
    name: "mistral/mistral-small",
    llm: vercel("mistral/mistral-small"),
  },

  // Qwen models
  {
    name: "qwen/qwen2.5-vl-72b-instruct",
    llm: openrouter.chat("qwen/qwen2.5-vl-72b-instruct"),
  },
] as const;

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
    return (
      <div>
        <div style={{ color: "red" }}>❌ Error: {state.error}</div>
      </div>
    );
  }

  return (
    <BenchmarkCLI
      progress={state.progress}
      models={config.models}
      isComplete={state.isComplete}
    />
  );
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
    DEFAULT_MODELS.map((m) => m.name).join(",")
  )
  .option("--skip-errors", "Skip images that cause errors", false)
  .option("--seed <seed>", "Deterministic seed for image selection")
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
      const wrappedModels = wrapModelsWithCache(selectedModels);

      const config: BenchmarkConfig = {
        models: wrappedModels,
        maxImages: parseInt(options.maxImages),
        concurrency: parseInt(options.concurrency),
        skipErrors: options.skipErrors,
        outputFile: options.output,
        seed: options.seed,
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
      render(<BenchmarkApp config={config} dataPath={dataPath} />);
    } catch (error) {
      console.error(chalk.red("❌ Failed to start benchmark:"), error);
      process.exit(1);
    }
  });

// Rerun command removed per request; use --seed for reproducibility.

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

      // Get counts for each country and sort by count descending
      const countryCounts = stats.countries
        .map((country) => ({
          country,
          count: dataLoader.getImagesByCountry(country).length,
        }))
        .sort((a, b) => b.count - a.count);

      countryCounts.forEach(({ country, count }) => {
        console.log(chalk.white(`  ${country}: ${chalk.yellow(count)} images`));
      });
    } catch (error) {
      console.error(chalk.red("❌ Failed to load dataset:"), error);
      process.exit(1);
    }
  });

function wrapModelsWithCache(models: ModelConfig[]): ModelConfig[] {
  return models.map((model) => ({
    ...model,
    llm: wrapLanguageModel({
      model: model.llm,
      middleware: cacheMiddleware,
    }),
  }));
}

function parseModelSelection(modelsStr: string): ModelConfig[] {
  const modelMap = DEFAULT_MODELS.reduce((acc, model) => {
    acc[model.name] = model;
    return acc;
  }, {} as Record<string, ModelConfig>);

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

if (import.meta.main) {
  program.parse();
}
