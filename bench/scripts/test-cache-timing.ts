/*
 Test that LLMProvider.predict(...) reports the same generationTimeMs
 across cache miss and cache hit using the real
 google/gemini-2.0-flash-001 model from DEFAULT_MODELS (no mocks).
 Requirements:
 - Set env var GOOGLE_GENERATIVE_AI_API_KEY
 - Have network access enabled
 Run:
   bun run scripts/test-cache-timing.ts
*/

import { wrapLanguageModel } from "ai";
import { cacheMiddleware } from "../src/cache-middleware.js";
import { LLMProvider } from "../src/llm.js";
import type { ModelConfig } from "../src/types.js";
import { DEFAULT_MODELS } from "../index.js";

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function predictTwice(): Promise<void> {
  const uniqueKey = Math.random().toString(36).slice(2);
  const model = DEFAULT_MODELS.find(
    (m) => m.name === "google/gemini-2.0-flash-001"
  );
  if (!model) {
    throw new Error("Model google/gemini-2.0-flash-001 not found in DEFAULT_MODELS");
  }
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    throw new Error(
      "Missing GOOGLE_GENERATIVE_AI_API_KEY. Set it to your Google Generative AI key."
    );
  }
  const wrapped = wrapLanguageModel({ model: model.llm, middleware: cacheMiddleware });
  const config: ModelConfig = { name: model.name, llm: wrapped } as any;
  const provider = new LLMProvider(config);

  const baseImage =
    process.env.TEST_IMAGE_URL ||
    "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Example.jpg/640px-Example.jpg";
  const imageUrl = `${baseImage}${baseImage.includes("?") ? "&" : "?"}u=${uniqueKey}`;

  const t0 = Date.now();
  const first = await provider.predict(imageUrl);
  const t1 = Date.now();

  const t2 = Date.now();
  const second = await provider.predict(imageUrl);
  const t3 = Date.now();

  const firstExternal = t1 - t0;
  const secondExternal = t3 - t2;

  console.log("First call:", first);
  console.log("Second call:", second);
  console.log("External durations:", { firstExternal, secondExternal });

  if (
    typeof first.generationTimeMs !== "number" ||
    typeof second.generationTimeMs !== "number"
  ) {
    throw new Error("generationTimeMs missing on predictions");
  }

  if (first.generationTimeMs !== second.generationTimeMs) {
    throw new Error(
      `Mismatch generationTimeMs: first=${first.generationTimeMs}, second=${second.generationTimeMs}`
    );
  }

  console.log(
    "✅ generationTimeMs stable across miss/hit:",
    first.generationTimeMs
  );
}

predictTwice().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
