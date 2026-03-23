/**
 * Server-only OpenRouter client — uses undici for proxy support.
 * Only import this from server actions / route handlers.
 */
import "server-only";

import { createOpenAI } from "@ai-sdk/openai";
import { ProxyAgent, fetch as undiciFetch } from "undici";
import type { RequestInfo, RequestInit, Response } from "undici";
import type { ModelId } from "./models";

const proxyUrl = process.env.PROXY_URL; // e.g. "http://127.0.0.1:7890"

const customFetch = proxyUrl
  ? (input: RequestInfo, init?: RequestInit): Promise<Response> => {
      const agent = new ProxyAgent(proxyUrl);
      return undiciFetch(input, { ...init, dispatcher: agent } as RequestInit);
    }
  : undefined;

const openrouter = createOpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  ...(customFetch
    ? { fetch: customFetch as unknown as typeof globalThis.fetch }
    : {}),
});

export function getModel(modelId: ModelId) {
  return openrouter(modelId);
}

// Re-export client-safe types so server actions can import from one place
export { type ModelId } from "./models";
