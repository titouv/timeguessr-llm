const url =
  "https://images.timeguessr.com/814ea769-fdf4-441b-a85e-dce855e42b80.jpg";
const model = "qwen/qwen2.5-vl-72b-instruct";

import { DEFAULT_MODELS } from ".";
import { LLMManager } from "./src/llm";

const selectedModel = DEFAULT_MODELS.find((m) => m.name === model);

if (!selectedModel) {
  throw new Error(`Model ${model} not found`);
}

const lmManager = new LLMManager([selectedModel]);

const guess = await lmManager.predictAll(url);

console.log(guess);
