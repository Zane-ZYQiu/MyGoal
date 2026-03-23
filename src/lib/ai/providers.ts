/**
 * Server-only OpenRouter client — reads config from DB settings with env fallback.
 * Only import this from server actions / route handlers.
 */
import "server-only";

import { createOpenAI } from "@ai-sdk/openai";
import { ProxyAgent, fetch as undiciFetch } from "undici";
import type { RequestInfo, RequestInit, Response } from "undici";
import { db } from "@/db";
import { settings } from "@/db/schema";

function buildFetch(proxyUrl: string | undefined) {
  if (!proxyUrl) return undefined;
  return (input: RequestInfo, init?: RequestInit): Promise<Response> => {
    const agent = new ProxyAgent(proxyUrl);
    return undiciFetch(input, { ...init, dispatcher: agent } as RequestInit);
  };
}

/**
 * Create an AI model instance using DB settings with env fallback.
 * Called per-request so settings changes take effect immediately.
 */
export async function getConfiguredModel(modelId: string) {
  // Read settings from DB
  const rows = await db.select().from(settings);
  const cfg: Record<string, string> = {};
  for (const row of rows) cfg[row.key] = row.value;

  const apiKey = cfg.apiKey || process.env.OPENROUTER_API_KEY || "";
  const baseURL = cfg.apiEndpoint || process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";
  const proxyUrl = cfg.proxyUrl || process.env.PROXY_URL || undefined;

  const customFetch = buildFetch(proxyUrl);

  const client = createOpenAI({
    apiKey,
    baseURL,
    compatibility: "compatible",
    ...(customFetch
      ? { fetch: customFetch as unknown as typeof globalThis.fetch }
      : {}),
  });

  return client.chat(modelId);
}

/**
 * Test an API connection with given credentials.
 */
export async function testConnection(
  apiEndpoint: string,
  apiKey: string,
  proxyUrl: string
): Promise<boolean> {
  const endpoint = apiEndpoint || "https://openrouter.ai/api/v1";
  const key = apiKey || process.env.OPENROUTER_API_KEY || "";
  const proxy = proxyUrl || process.env.PROXY_URL || undefined;

  const customFetch = buildFetch(proxy);
  const fetchFn = customFetch
    ? (customFetch as unknown as typeof globalThis.fetch)
    : globalThis.fetch;

  const res = await fetchFn(`${endpoint}/models`, {
    headers: { Authorization: `Bearer ${key}` },
  });

  return res.ok;
}
