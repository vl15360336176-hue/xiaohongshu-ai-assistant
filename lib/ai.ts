import { mockGenerateContent, mockGenerateTopics, mockInspectContent } from "./mock-ai";
import { AIConfig, GeneratedContent, QualityReport, TopicBrief } from "./types";

type AIAction = "topics" | "content" | "quality";

export async function generateTopics(brief: TopicBrief, config: AIConfig) {
  if (shouldUseDeepSeek(config)) {
    const result = await requestAI<string[]>("topics", { brief, config });
    if (result) return result;
  }
  reportSource("mock");
  return mockGenerateTopics(brief);
}

export async function generateContent(topic: string, config: AIConfig): Promise<GeneratedContent> {
  if (shouldUseDeepSeek(config)) {
    const result = await requestAI<GeneratedContent>("content", { topic, config });
    if (result) return result;
  }
  reportSource("mock");
  return mockGenerateContent(topic);
}

export async function inspectContent(content: GeneratedContent, config: AIConfig): Promise<QualityReport> {
  if (shouldUseDeepSeek(config)) {
    const result = await requestAI<QualityReport>("quality", { content, config });
    if (result) return result;
  }
  reportSource("mock");
  return mockInspectContent(content);
}

function shouldUseDeepSeek(config: AIConfig) {
  return config.provider === "deepseek";
}

async function requestAI<T>(action: AIAction, payload: Record<string, unknown>): Promise<T | null> {
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ action, ...payload })
    });

    if (!response.ok) {
      console.warn("AI request failed, falling back to mock data.");
      return null;
    }

    const data = (await response.json()) as { data?: T; source?: "deepseek" | "mock" };
    reportSource(data.source ?? "mock");
    return data.data ?? null;
  } catch {
    console.warn("AI request failed, falling back to mock data.");
    reportSource("mock");
    return null;
  }
}

function reportSource(source: "deepseek" | "mock") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("redlab-ai-source", { detail: source }));
  }
}
