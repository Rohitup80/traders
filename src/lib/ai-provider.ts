import { prisma } from "@/lib/prisma";

export type AIProvider = "openai" | "gemini" | "claude";

interface AIConfig {
  provider: AIProvider;
  apiKey: string;
  model: string;
}

async function getAIConfig(): Promise<AIConfig> {
  const settings = await prisma.setting.findMany({
    where: { key: { in: ["AI_PROVIDER", "AI_API_KEY", "AI_MODEL"] } },
  });

  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));

  if (!map.AI_PROVIDER || !map.AI_API_KEY) {
    throw new Error("AI is not configured. Go to Admin → Settings to set up an AI provider.");
  }

  return {
    provider: map.AI_PROVIDER as AIProvider,
    apiKey: map.AI_API_KEY,
    model: map.AI_MODEL || getDefaultModel(map.AI_PROVIDER as AIProvider),
  };
}

function getDefaultModel(provider: AIProvider): string {
  switch (provider) {
    case "openai": return "gpt-4o";
    case "gemini": return "gemini-2.0-flash";
    case "claude": return "claude-sonnet-4-20250514";
    default: return "";
  }
}

async function callOpenAI(apiKey: string, model: string, prompt: string): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(`OpenAI error: ${err.error?.message || res.statusText}`);
  }
  const data = await res.json();
  return data.choices[0].message.content;
}

async function callGemini(apiKey: string, model: string, prompt: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 2000 },
    }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Gemini error: ${err.error?.message || res.statusText}`);
  }
  const data = await res.json();
  return data.candidates[0].content.parts[0].text;
}

async function callClaude(apiKey: string, model: string, prompt: string): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Claude error: ${err.error?.message || res.statusText}`);
  }
  const data = await res.json();
  return data.content[0].text;
}

export async function generateContent(prompt: string): Promise<string> {
  const config = await getAIConfig();

  switch (config.provider) {
    case "openai":
      return callOpenAI(config.apiKey, config.model, prompt);
    case "gemini":
      return callGemini(config.apiKey, config.model, prompt);
    case "claude":
      return callClaude(config.apiKey, config.model, prompt);
    default:
      throw new Error(`Unknown AI provider: ${config.provider}`);
  }
}
