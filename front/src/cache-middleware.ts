import {
  type LanguageModelV2,
  type LanguageModelV2Middleware,
  type LanguageModelV2StreamPart,
} from "@ai-sdk/provider";
import { simulateReadableStream } from "ai";
import { createHash } from "crypto";

import { createStorage } from "unstorage";
import fsDriver from "unstorage/drivers/fs";

const storage = createStorage({
  driver: fsDriver({ base: "./tmp" }),
});

const getCacheKey = (params: any): string => {
  const hash = createHash("sha256");
  hash.update(JSON.stringify(params));
  return hash.digest("hex");
};

export const cacheMiddleware: LanguageModelV2Middleware = {
  wrapGenerate: async ({ doGenerate, params, model }) => {
    const cacheKey = getCacheKey({ params, model });
    console.log("cacheKey for generation of model", model, cacheKey);

    await new Promise((resolve) => setTimeout(resolve, 10_000));

    const cached = (await storage.getItem(cacheKey)) as Awaited<
      ReturnType<LanguageModelV2["doGenerate"]>
    > | null;

    if (cached !== null) {
      return {
        ...cached,
        response: {
          ...cached.response,
          timestamp: cached?.response?.timestamp
            ? new Date(cached?.response?.timestamp)
            : undefined,
        },
      };
    }

    // Measure generation time and persist it in the cached response metadata
    const start = Date.now();
    const result = await doGenerate();
    const end = Date.now();
    const generationTimeMs = end - start;

    const resultWithTiming = {
      ...result,
      response: {
        ...result.response,
        // Store timing under metadata to avoid colliding with provider fields
        metadata: {
          ...(result as any).response?.metadata,
          generationTimeMs,
        },
      },
      providerMetadata: {
        ...(result as any).providerMetadata,
        timeguessr: {
          ...(result as any).providerMetadata?.timeguessr,
          generationTimeMs,
        },
      },
    } as typeof result;

    await storage.setItem(cacheKey, resultWithTiming);

    return resultWithTiming;
  },
  wrapStream: async ({ doStream, params, model }) => {
    const cacheKey = getCacheKey({ params, model });

    // Check if the result is in the cache
    const cached = await storage.getItem(cacheKey);

    // If cached, return a simulated ReadableStream that yields the cached result
    if (cached !== null) {
      // Format the timestamps in the cached response
      const formattedChunks = (cached as LanguageModelV2StreamPart[]).map(
        (p) => {
          if (p.type === "response-metadata" && p.timestamp) {
            return { ...p, timestamp: new Date(p.timestamp) };
          } else return p;
        }
      );
      return {
        stream: simulateReadableStream({
          initialDelayInMs: 0,
          chunkDelayInMs: 10,
          chunks: formattedChunks,
        }),
      };
    }

    // If not cached, proceed with streaming
    const start = Date.now();
    const { stream, ...rest } = await doStream();

    const fullResponse: LanguageModelV2StreamPart[] = [];

    const transformStream = new TransformStream<
      LanguageModelV2StreamPart,
      LanguageModelV2StreamPart
    >({
      transform(chunk, controller) {
        fullResponse.push(chunk);
        controller.enqueue(chunk);
      },
      async flush() {
        const end = Date.now();
        const generationTimeMs = end - start;
        // Store the full response in the cache after streaming is complete
        // Add a trailing raw chunk with timing metadata so we can preserve it on cache hits
        fullResponse.push({
          type: "raw",
          rawValue: { __cache: { generationTimeMs } },
        } as LanguageModelV2StreamPart);
        await storage.setItem(cacheKey, fullResponse);
      },
    });

    return {
      stream: stream.pipeThrough(transformStream),
      ...rest,
    };
  },
};
