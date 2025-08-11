import { generateObject, type ModelMessage } from "ai";
import { z } from "zod";
import type { ModelConfig, LLMPrediction } from "./types.js";
import { SYSTEM_PROMPT, createPrompt } from "./prompts.js";

// Schema for LLM response validation
const PredictionSchema = z.object({
  year: z.number().int().min(1800).max(2024),
  location: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
  confidence: z.number().min(0).max(1).optional(),
  reasoning: z.string().optional(),
});

export class LLMProvider {
  private config: ModelConfig;

  constructor(config: ModelConfig) {
    this.config = config;
  }

  private getModel() {
    return this.config.llm;
  }

  async predict(
    imageUrl: string,
    description?: string
  ): Promise<LLMPrediction> {
    if (!imageUrl) {
      throw new Error(
        "Image URL is required, errors for description: " +
          (description ? description : "no description")
      );
    }

    try {
      const model = this.getModel();
      const prompt = createPrompt(imageUrl, description);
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
              image: imageUrl,
            },
          ],
        },
      ];
      console.dir(messages, { depth: null });

      const result = await generateObject({
        model,
        system: SYSTEM_PROMPT,
        schema: PredictionSchema,
        messages,
      });

      return result.object;
    } catch (error) {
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

  async predictAll(
    imageUrl: string,
    description?: string
  ): Promise<Record<string, LLMPrediction>> {
    const predictions: Record<string, LLMPrediction> = {};
    const errors: Record<string, Error> = {};

    // Run all predictions in parallel
    const promises = Array.from(this.providers.entries()).map(
      async ([name, provider]) => {
        try {
          const prediction = await provider.predict(imageUrl, description);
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

  getModelNames(): string[] {
    return Array.from(this.providers.keys());
  }
}
