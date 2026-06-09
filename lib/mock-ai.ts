import { GeneratedContent, QualityReport, TopicBrief } from "./types";

const wait = (ms = 650) => new Promise((resolve) => setTimeout(resolve, ms));

const angles = [
  "避坑清单",
  "一周实测",
  "新手入门",
  "低成本方案",
  "真实体验",
  "对比测评",
  "懒人攻略",
  "场景化指南",
  "常见误区",
  "进阶技巧"
];

export async function mockGenerateTopics(brief: TopicBrief) {
  await wait();
  const audience = brief.audience || "目标用户";
  const product = brief.product || "这款产品";
  const point = brief.sellingPoint || "核心优势";
  return angles.map((angle, index) => {
    const templates = [
      `${audience}别急着买！${product}的${angle}一次讲清`,
      `把${point}用明白：${audience}都能上手的${angle}`,
      `用了${product}第 ${index + 1} 天，我最想分享的${angle}`,
      `${brief.goal || "种草"}怎么做？围绕${product}的${angle}`
    ];
    return templates[index % templates.length];
  });
}

export async function mockGenerateContent(topic: string): Promise<GeneratedContent> {
  await wait();
  const cleanTopic = topic || "新手也能照着做的实用攻略";
  return {
    topic: cleanTopic,
    title: cleanTopic.length > 24 ? `${cleanTopic.slice(0, 22)}...` : cleanTopic,
    cover: "亲测有效的方法\n新手少走弯路",
    body: `最近收到不少朋友问我：这件事到底应该从哪里开始？\n\n我把自己的实际体验整理成了一份简单攻略。最重要的不是一次做得多完美，而是先找到适合自己的节奏。\n\n01｜先明确真实需求\n不要被复杂参数带着走，先写下你最在意的 3 个使用场景。\n\n02｜从最小方案开始\n先完成一个可以持续的小步骤，再根据结果调整。这样成本更低，也更容易判断什么真正有效。\n\n03｜记录前后变化\n建议连续记录 7 天，把体验、时间投入和结果放在一起看，会比单次感受更客观。\n\n以上是我的真实使用思路。每个人情况不同，适合自己的方法才值得长期坚持。`,
    tags: ["新手攻略", "真实体验", "实用分享", "少走弯路", "生活方式"],
    cta: "你最关心哪个使用场景？评论区告诉我，我来继续整理。"
  };
}

export async function mockInspectContent(content: GeneratedContent): Promise<QualityReport> {
  await wait();
  const hasSpecificTitle = /\d|天|周|清单|攻略|测评/.test(content.title);
  const hasPainPoint = /困扰|问题|需求|弯路|成本|开始/.test(content.body);
  const marketingWords = /最强|第一|绝对|保证|百分百|闭眼入/.test(`${content.title}${content.body}`);

  const issues: QualityReport["issues"] = [
    {
      dimension: "夸大宣传",
      status: marketingWords ? "风险" : "通过",
      detail: marketingWords ? "检测到绝对化或保证性表达。" : "未发现明显绝对化承诺。",
      suggestion: marketingWords ? "改为个人体验、适用条件或可验证的数据描述。" : "继续保留克制、可验证的表达。"
    },
    {
      dimension: "过度营销",
      status: "注意",
      detail: "CTA 较明确，但正文的产品价值支撑还可以更自然。",
      suggestion: "增加一个真实使用场景，把行动引导放在体验结论之后。"
    },
    {
      dimension: "AI 味过重",
      status: "注意",
      detail: "正文结构整齐，部分句式较模板化。",
      suggestion: "补充个人细节、具体时间和一句自然口语，让叙述更像真人分享。"
    },
    {
      dimension: "用户痛点",
      status: hasPainPoint ? "通过" : "注意",
      detail: hasPainPoint ? "已描述开始困难和试错成本。" : "用户为什么需要这篇内容还不够清楚。",
      suggestion: hasPainPoint ? "可以再加入一个典型用户场景。" : "开头直接点出目标用户正在经历的具体困扰。"
    },
    {
      dimension: "标题具体度",
      status: hasSpecificTitle ? "通过" : "注意",
      detail: hasSpecificTitle ? "标题包含具体场景或信息类型。" : "标题利益点偏泛，缺少可感知的细节。",
      suggestion: hasSpecificTitle ? "保持标题与正文承诺一致。" : "加入时间、数量、目标人群或明确场景。"
    }
  ];

  const riskCount = issues.filter((item) => item.status === "风险").length;
  const warningCount = issues.filter((item) => item.status === "注意").length;
  const level = riskCount > 0 ? "高风险" : warningCount >= 3 ? "中风险" : "低风险";
  return {
    level,
    score: Math.max(55, 96 - riskCount * 22 - warningCount * 7),
    summary: riskCount ? "存在需要优先修改的合规表达。" : "整体可用，建议增加真人细节并弱化模板感。",
    issues
  };
}
