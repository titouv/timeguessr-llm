import {
  AISDKError,
  generateObject,
  generateText,
  type ModelMessage,
} from "ai";
import { z } from "zod";
import type { ModelConfig, LLMPrediction } from "./types.js";
import { SYSTEM_PROMPT, createPrompt } from "./prompts.js";

// Schema for LLM response validation
// const PredictionSchema = z.object({
//   year: z.number().int().min(1800).max(2024),
//   location: z.object({
//     lat: z.number().min(-90).max(90),
//     lng: z.number().min(-180).max(180),
//   }),
//   confidence: z.number().min(0).max(1).optional(),
//   reasoning: z.string().optional(),
// });
const PredictionSchema = z.object({
  year: z
    .number()
    .int()
    .describe("The year of the image, must be between 1800 and 2024"),
  location: z.object({
    lat: z
      .number()
      .describe("The latitude of the image, must be between -90 and 90"),
    lng: z
      .number()
      .describe("The longitude of the image, must be between -180 and 180"),
  }),
  confidence: z
    .number()
    .describe("The confidence in the prediction, must be between 0 and 1"),
  reasoning: z.string(),
});

export class LLMProvider {
  private config: ModelConfig;

  constructor(config: ModelConfig) {
    this.config = config;
  }

  private getModel() {
    return this.config.llm;
  }

  private async getImage(imageUrl: string) {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return buffer;
  }

  async predict(imageUrl: string): Promise<LLMPrediction> {
    console.log("predict", imageUrl);
    if (!imageUrl) {
      throw new Error("Image URL is required");
    }

    const startTime = performance.now();

    try {
      const model = this.getModel();
      const prompt = createPrompt(imageUrl);
      const messages: ModelMessage[] = [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt,
            },
          ],
        },
        {
          role: "user",
          content: [
            {
              type: "image",
              image: await this.getImage(imageUrl),
            },
          ],
        },
      ];

      if (model.modelId == "gemma-3-27b-it") {
        const result = await generateText({
          model,
          system: SYSTEM_PROMPT,
          messages,
        });

        const json = result.text
          .replaceAll("```json", "")
          .replaceAll("```", "");
        const parsed = JSON.parse(json);

        const endTime = performance.now();
        const measured = endTime - startTime;
        const cachedTiming = (result as any)?.providerMetadata?.timeguessr
          ?.generationTimeMs;
        const generationTimeMs =
          typeof cachedTiming === "number" ? cachedTiming : measured;

        return {
          ...parsed,
          generationTimeMs,
        };
      } else {
        const result = await generateObject({
          model,
          system: SYSTEM_PROMPT,
          schema: PredictionSchema,
          messages,
          experimental_repairText: async ({ text, error }) => {
            return text.replaceAll("```json", "").replaceAll("```", "");
          },
        });

        const endTime = performance.now();
        const measured = endTime - startTime;
        const cachedTiming = (result as any)?.providerMetadata?.timeguessr
          ?.generationTimeMs;
        const generationTimeMs =
          typeof cachedTiming === "number" ? cachedTiming : measured;

        return {
          ...result.object,
          generationTimeMs,
        };
      }
    } catch (error) {
      if (error instanceof AISDKError) {
        console.error(`Error with ${this.config.name}:`, error);
        console.dir(error.response.body, { depth: null });
        console.dir(error.response.headers, { depth: null });
        throw new Error(
          `Failed to get prediction from ${this.config.name}: ${error}`
        );
      }

      console.error(`Error with ${this.config.name}:`, error);
      throw new Error(
        `Failed to get prediction from ${this.config.name}: ${error}`
      );
    }
  }
}

export class LLMManager {
  private providers: Map<string, LLMProvider> = new Map();

  constructor(configs: ModelConfig[]) {
    for (const config of configs) {
      this.providers.set(config.name, new LLMProvider(config));
    }
  }

  async predictAll(imageUrl: string): Promise<Record<string, LLMPrediction>> {
    const predictions: Record<string, LLMPrediction> = {};
    const errors: Record<string, Error> = {};

    // Run all predictions in parallel
    const promises = Array.from(this.providers.entries()).map(
      async ([name, provider]) => {
        try {
          const prediction = await provider.predict(imageUrl);
          predictions[name] = prediction;
        } catch (error) {
          errors[name] = error as Error;
          console.warn(`Failed to get prediction from ${name}:`, error);
        }
      }
    );

    await Promise.allSettled(promises);

    if (Object.keys(predictions).length === 0) {
      throw new Error(
        `All models failed to generate predictions. Errors: ${JSON.stringify(
          errors
        )}`
      );
    }

    return predictions;
  }

  async predictAllWithCallback(
    imageUrl: string,
    onModelComplete: (
      modelName: string,
      prediction?: LLMPrediction,
      error?: Error
    ) => void
  ): Promise<Record<string, LLMPrediction>> {
    const predictions: Record<string, LLMPrediction> = {};
    const errors: Record<string, Error> = {};

    // Run all predictions in parallel but notify as each completes
    const promises = Array.from(this.providers.entries()).map(
      async ([name, provider]) => {
        try {
          const prediction = await provider.predict(imageUrl);
          predictions[name] = prediction;
          onModelComplete(name, prediction);
        } catch (error) {
          const err = error as Error;
          errors[name] = err;
          console.warn(`Failed to get prediction from ${name}:`, error);
          onModelComplete(name, undefined, err);
        }
      }
    );

    await Promise.allSettled(promises);

    if (Object.keys(predictions).length === 0) {
      throw new Error(
        `All models failed to generate predictions. Errors: ${JSON.stringify(
          errors
        )}`
      );
    }

    return predictions;
  }

  getModelNames(): string[] {
    return Array.from(this.providers.keys());
  }
}
