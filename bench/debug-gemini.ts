import { DEFAULT_MODELS } from ".";
import { LLMManager } from "./src/llm";

const modelSelected = "google/gemini-2.5-pro";

const imageUrl =
  // "https://images.timeguessr.com/1764c696-76af-4dde-95c0-fdbf75c942e0.jpeg";
  "https://images.timeguessr.com/87942ee6-8d74-4ab4-a2d6-4c8bfeedee9d.jpeg";

const model = DEFAULT_MODELS.find((m) => m.name === modelSelected);

if (!model) {
  throw new Error(`Model ${modelSelected} not found`);
}

const lm = new LLMManager([model]);

const object = await lm.predictAll(imageUrl);

console.log(object);
