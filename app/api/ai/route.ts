import { NextResponse } from "next/server";
import { mockGenerateContent, mockGenerateTopics, mockInspectContent } from "@/lib/mock-ai";
import { AIConfig, GeneratedContent, QualityReport, TopicBrief } from "@/lib/types";

type RequestBody =
  | { action: "topics"; brief: TopicBrief; config?: AIConfig }
  | { action: "content"; topic: string; config?: AIConfig }
  | { action: "quality"; content: GeneratedContent; config?: AIConfig };

const DEEPSEEK_BASE_URL = "https://api.deepseek.com";

export async function POST(request: Request) {
  const body = (await request.json()) as RequestBody;
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    console.warn("[AI] 未读取到 DEEPSEEK_API_KEY，本次使用 Mock。");
    return NextResponse.json({ data: await fallback(body), source: "mock" });
  }

  try {
    const data = await callDeepSeek(body, apiKey);
    console.log(`[AI] DeepSeek 真实调用成功：${body.action}`);
    return NextResponse.json({ data, source: "deepseek" });
  } catch (error) {
    console.error("[AI] DeepSeek 调用失败，本次回退 Mock：", error);
    return NextResponse.json({ data: await fallback(body), source: "mock" });
  }
}

async function callDeepSeek(body: RequestBody, apiKey: string) {
  const model = body.config?.model || "deepseek-v4-flash";
  const response = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      temperature: body.action === "quality" ? 0.2 : 0.8,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "你是小红书内容运营助手。只输出合法 JSON，不要输出 Markdown，不要添加解释。内容要自然、具体、克制，避免绝对化宣传。"
        },
        {
          role: "user",
          content: buildPrompt(body)
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`DeepSeek HTTP ${response.status}`);
  }

  const completion = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = completion.choices?.[0]?.message?.content;
  if (!content) throw new Error("DeepSeek returned empty content");

  const parsed = JSON.parse(content) as { data?: unknown };
  if (!parsed.data) throw new Error("DeepSeek JSON missing data field");
  return normalizeAIData(body, parsed.data);
}

function buildPrompt(body: RequestBody) {
  if (body.action === "topics") {
    return JSON.stringify({
      task: "根据 brief 生成 10 个小红书选题",
      brief: body.brief,
      output_schema: {
        data: ["选题1", "选题2"]
      }
    });
  }

  if (body.action === "content") {
    return JSON.stringify({
      task: "根据选题生成一篇小红书内容",
      topic: body.topic,
      output_schema: {
        data: {
          topic: "string",
          title: "string",
          cover: "string",
          body: "string",
          tags: ["string"],
          cta: "string"
        }
      }
    });
  }

  return JSON.stringify({
    task: "检查小红书内容风险，维度包括夸大宣传、过度营销、AI味过重、缺少用户痛点、标题不够具体",
    content: body.content,
    output_schema: {
      data: {
        level: "低风险 | 中风险 | 高风险",
        score: 88,
        summary: "string",
        issues: [
          {
            dimension: "string",
            status: "通过 | 注意 | 风险",
            detail: "string",
            suggestion: "string"
          }
        ]
      }
    }
  });
}

async function fallback(body: RequestBody) {
  if (body.action === "topics") return mockGenerateTopics(body.brief);
  if (body.action === "content") return mockGenerateContent(body.topic);
  return mockInspectContent(body.content);
}

function normalizeAIData(body: RequestBody, data: unknown) {
  if (body.action === "topics") {
    if (!Array.isArray(data)) throw new Error("Topics response is not an array");
    return data.map((item) => String(item)).filter(Boolean).slice(0, 10);
  }

  if (body.action === "content") {
    const item = asRecord(data);
    const tagsValue = item.tags;
    const tags = Array.isArray(tagsValue)
      ? tagsValue.map((tag) => String(tag).replace(/^#/, "")).filter(Boolean)
      : String(tagsValue ?? "")
          .split(/[#,，、\s]+/)
          .map((tag) => tag.trim())
          .filter(Boolean);

    return {
      topic: String(item.topic || body.topic),
      title: String(item.title || body.topic),
      cover: String(item.cover || item.coverText || "值得收藏的实用方法"),
      body: String(item.body || item.content || ""),
      tags: tags.length ? tags.slice(0, 8) : ["小红书运营", "实用分享"],
      cta: String(item.cta || "你怎么看？欢迎在评论区聊聊。")
    } satisfies GeneratedContent;
  }

  const report = asRecord(data);
  const rawIssues = Array.isArray(report.issues) ? report.issues : [];
  return {
    level: normalizeLevel(report.level),
    score: Number(report.score) || 80,
    summary: String(report.summary || "已完成内容质检。"),
    issues: rawIssues.map((issue) => {
      const item = asRecord(issue);
      return {
        dimension: String(item.dimension || "内容检查"),
        status: normalizeStatus(item.status),
        detail: String(item.detail || "未发现明显问题。"),
        suggestion: String(item.suggestion || "保持表达具体、克制、自然。")
      };
    })
  } satisfies QualityReport;
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  throw new Error("AI response item is not an object");
}

function normalizeLevel(value: unknown): QualityReport["level"] {
  if (value === "高风险" || value === "中风险" || value === "低风险") return value;
  return "中风险";
}

function normalizeStatus(value: unknown): QualityReport["issues"][number]["status"] {
  if (value === "通过" || value === "注意" || value === "风险") return value;
  return "注意";
}
