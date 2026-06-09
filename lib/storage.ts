import { AIConfig, ContentItem } from "./types";

const CONTENT_KEY = "redlab-content-library";
const CONFIG_KEY = "redlab-ai-config";

const defaultConfig: AIConfig = {
  provider: "mock",
  apiKey: "",
  model: "",
  baseUrl: ""
};

function canUseStorage() {
  return typeof window !== "undefined";
}

export function loadContents(): ContentItem[] {
  if (!canUseStorage()) return [];
  try {
    return JSON.parse(localStorage.getItem(CONTENT_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveContents(items: ContentItem[]) {
  if (canUseStorage()) localStorage.setItem(CONTENT_KEY, JSON.stringify(items));
}

export function loadAIConfig(): AIConfig {
  if (!canUseStorage()) return defaultConfig;
  try {
    return { ...defaultConfig, ...JSON.parse(localStorage.getItem(CONFIG_KEY) ?? "{}") };
  } catch {
    return defaultConfig;
  }
}

export function saveAIConfig(config: AIConfig) {
  if (!canUseStorage()) return;
  const safeConfig: AIConfig = {
    provider: config.provider,
    apiKey: "",
    model: config.model,
    baseUrl: config.baseUrl
  };
  localStorage.setItem(CONFIG_KEY, JSON.stringify(safeConfig));
}
