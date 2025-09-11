import { google } from "@ai-sdk/google";
import { LLMProvider } from "../../../ai/llm";
import { type ModelConfig } from "../../../ai/types";
import { cacheMiddleware } from "../../../ai/cache-middleware";
import { wrapLanguageModel } from "ai";

// Configure Gemini 2.5 Pro model (without caching for browser compatibility)
const geminiModel: ModelConfig = {
  name: "google/gemini-2.5-pro",
  llm:
    process.env.NODE_ENV === "production"
      ? google("gemini-2.5-pro")
      : wrapLanguageModel({
          model: google("gemini-2.5-pro"),
          middleware: cacheMiddleware,
        }),
};

const llmProvider = new LLMProvider(geminiModel);

export async function POST(request: Request) {
  try {
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    const formData = await request.formData();
    const imageFile = formData.get("image") as File;

    if (!imageFile) {
      return new Response("No image file provided", { status: 400 });
    }

    // Validate file type
    if (!imageFile.type.startsWith("image/")) {
      return new Response("Invalid file type. Please upload an image.", {
        status: 400,
      });
    }

    // Validate file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (imageFile.size > maxSize) {
      return new Response("File too large. Maximum size is 10MB.", {
        status: 400,
      });
    }

    // Convert file to base64 for the API
    const arrayBuffer = await imageFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Image = `data:${imageFile.type};base64,${buffer.toString(
      "base64"
    )}`;

    // Get prediction from Gemini 2.5 Pro
    const prediction = await llmProvider.predict(base64Image);

    return new Response(JSON.stringify(prediction), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Prediction error:", error);

    return new Response(
      JSON.stringify({
        error:
          error instanceof Error
            ? error.message
            : "An error occurred during prediction",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
}
