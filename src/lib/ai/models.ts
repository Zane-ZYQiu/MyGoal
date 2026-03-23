/**
 * Client-safe model definitions — no Node.js dependencies.
 * Import this from client components.
 */
export const AI_MODELS = [
  {
    id: "anthropic/claude-sonnet-4.6",
    label: "Claude Sonnet 4.6",
    provider: "Anthropic",
  },
  {
    id: "anthropic/claude-opus-4.6",
    label: "Claude Opus 4.6",
    provider: "Anthropic",
  },
  {
    id: "openai/gpt-5.4",
    label: "GPT-5.4",
    provider: "OpenAI",
  },
  {
    id: "google/gemini-3.1-pro-preview",
    label: "Gemini 3.1 Pro",
    provider: "Google",
  },
  {
    id: "moonshotai/kimi-k2.5",
    label: "Kimi K2.5",
    provider: "Moonshot",
  },
  {
    id: "xiaomi/mimo-v2-pro",
    label: "MiMo V2 Pro",
    provider: "Xiaomi",
  },
  {
    id: "z-ai/glm-5",
    label: "GLM-5",
    provider: "Z-AI",
  },
] as const;

/** Now a plain string alias so custom model names are accepted. */
export type ModelId = string;
