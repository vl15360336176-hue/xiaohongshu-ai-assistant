export type PageKey = "topics" | "generate" | "quality" | "library" | "review";

export type TopicBrief = {
  product: string;
  audience: string;
  sellingPoint: string;
  goal: string;
};

export type GeneratedContent = {
  topic: string;
  title: string;
  cover: string;
  body: string;
  tags: string[];
  cta: string;
};

export type QualityIssue = {
  dimension: string;
  status: "通过" | "注意" | "风险";
  detail: string;
  suggestion: string;
};

export type QualityReport = {
  level: "低风险" | "中风险" | "高风险";
  score: number;
  summary: string;
  issues: QualityIssue[];
};

export type ContentStatus = "草稿" | "待发布" | "已发布";

export type ContentItem = GeneratedContent & {
  id: string;
  status: ContentStatus;
  createdAt: string;
  publishAt: string;
  note: string;
  metrics?: Metrics;
};

export type Metrics = {
  impressions: number;
  reads: number;
  likes: number;
  favorites: number;
  comments: number;
  shares: number;
};

export type ProviderName = "mock" | "openai" | "deepseek" | "qwen";

export type AIConfig = {
  provider: ProviderName;
  apiKey: string;
  model: string;
  baseUrl: string;
};
