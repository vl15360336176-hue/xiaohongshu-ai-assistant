"use client";

import { format } from "date-fns";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Copy,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Lightbulb,
  Loader2,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2
} from "lucide-react";
import { useEffect, useMemo, useState, type FocusEvent } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { generateContent, generateTopics, inspectContent } from "@/lib/ai";
import { loadAIConfig, loadContents, saveAIConfig, saveContents } from "@/lib/storage";
import {
  AIConfig,
  ContentItem,
  ContentStatus,
  GeneratedContent,
  Metrics,
  PageKey,
  QualityReport,
  TopicBrief
} from "@/lib/types";

const navItems: Array<{ key: PageKey; label: string; icon: typeof Lightbulb }> = [
  { key: "topics", label: "选题生成", icon: Lightbulb },
  { key: "generate", label: "内容生成", icon: Sparkles },
  { key: "quality", label: "内容质检", icon: ShieldCheck },
  { key: "library", label: "内容库", icon: Database },
  { key: "review", label: "数据复盘", icon: BarChart3 }
];

const emptyBrief: TopicBrief = {
  product: "",
  audience: "",
  sellingPoint: "",
  goal: ""
};

const emptyMetrics: Metrics = {
  impressions: 0,
  reads: 0,
  likes: 0,
  favorites: 0,
  comments: 0,
  shares: 0
};

const providerLabels: Record<AIConfig["provider"], string> = {
  mock: "Mock 演示",
  openai: "OpenAI",
  deepseek: "DeepSeek",
  qwen: "通义千问"
};

export default function Home() {
  const [active, setActive] = useState<PageKey>("topics");
  const [topics, setTopics] = useState<string[]>([]);
  const [selectedTopic, setSelectedTopic] = useState("");
  const [draft, setDraft] = useState<GeneratedContent | null>(null);
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [selectedContentId, setSelectedContentId] = useState("");
  const [report, setReport] = useState<QualityReport | null>(null);
  const [config, setConfig] = useState<AIConfig>({
    provider: "mock",
    apiKey: "",
    model: "",
    baseUrl: ""
  });
  const [lastAISource, setLastAISource] = useState<"idle" | "deepseek" | "mock">("idle");
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const loadedContents = loadContents();
    setContents(loadedContents);
    setConfig(loadAIConfig());
    if (loadedContents[0]) setSelectedContentId(loadedContents[0].id);
  }, []);

  useEffect(() => {
    saveContents(contents);
  }, [contents]);

  useEffect(() => {
    function handleAISource(event: Event) {
      const source = (event as CustomEvent<"deepseek" | "mock">).detail;
      setLastAISource(source);
    }

    window.addEventListener("redlab-ai-source", handleAISource);
    return () => window.removeEventListener("redlab-ai-source", handleAISource);
  }, []);

  const selectedContent = useMemo(
    () => contents.find((item) => item.id === selectedContentId) ?? contents[0],
    [contents, selectedContentId]
  );

  const providerHint =
    lastAISource === "deepseek"
      ? "DeepSeek 真实调用成功"
      : lastAISource === "mock"
        ? "本次使用 Mock 数据"
        : config.provider === "deepseek"
          ? "DeepSeek 已选择，等待调用"
          : `当前使用 ${providerLabels[config.provider]}`;

  function persistConfig(nextConfig: AIConfig) {
    setConfig(nextConfig);
    saveAIConfig(nextConfig);
  }

  function saveDraft(item: GeneratedContent) {
    const content: ContentItem = {
      ...item,
      id: `XHS-${Date.now().toString(36).toUpperCase()}`,
      status: "草稿",
      createdAt: new Date().toISOString(),
      publishAt: "",
      note: ""
    };
    setContents((prev) => [content, ...prev]);
    setSelectedContentId(content.id);
    setActive("library");
  }

  function updateContent(id: string, patch: Partial<ContentItem>) {
    setContents((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  function removeContent(id: string) {
    setContents((prev) => prev.filter((item) => item.id !== id));
    if (selectedContentId === id) setSelectedContentId("");
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto flex max-w-[1440px] gap-5 px-4 py-4 md:px-6">
        <aside className="panel sticky top-4 hidden h-[calc(100vh-32px)] w-64 shrink-0 flex-col overflow-hidden lg:flex">
          <div className="border-b border-black/5 px-5 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center bg-coral text-white" style={{ borderRadius: 8 }}>
                <BookOpen size={20} aria-hidden="true" />
              </div>
              <div>
                <p className="text-base font-bold tracking-normal">REDLAB</p>
                <p className="text-xs text-graphite">内容运营 AI 助手</p>
              </div>
            </div>
          </div>
          <nav className="flex-1 space-y-1 p-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.key;
              return (
                <button
                  key={item.key}
                  className={`flex h-11 w-full items-center justify-between px-3 text-sm font-semibold ${
                    isActive ? "bg-coral text-white" : "text-graphite hover:bg-mist"
                  }`}
                  style={{ borderRadius: 6 }}
                  onClick={() => setActive(item.key)}
                >
                  <span className="flex items-center gap-2">
                    <Icon size={17} aria-hidden="true" />
                    {item.label}
                  </span>
                  {isActive && <ChevronRight size={16} aria-hidden="true" />}
                </button>
              );
            })}
          </nav>
          <div className="border-t border-black/5 p-4 text-xs text-graphite">
            <p className="font-semibold text-ink">本地 Demo</p>
            <p className="mt-1 leading-5">数据保存在浏览器 localStorage，不连接真实小红书接口。</p>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <Header
            active={active}
            providerHint={providerHint}
            onOpenSettings={() => setShowSettings(true)}
            onChangePage={setActive}
          />
          {active === "topics" && (
            <TopicPage
              config={config}
              topics={topics}
              onTopics={setTopics}
              onSelectTopic={(topic) => {
                setSelectedTopic(topic);
                setActive("generate");
              }}
            />
          )}
          {active === "generate" && (
            <GeneratePage
              config={config}
              topics={topics}
              selectedTopic={selectedTopic}
              draft={draft}
              onTopicChange={setSelectedTopic}
              onDraft={setDraft}
              onSave={saveDraft}
            />
          )}
          {active === "quality" && (
            <QualityPage
              config={config}
              draft={draft}
              selectedContent={selectedContent}
              report={report}
              onReport={setReport}
            />
          )}
          {active === "library" && (
            <LibraryPage
              contents={contents}
              selectedId={selectedContentId}
              onSelect={setSelectedContentId}
              onUpdate={updateContent}
              onDelete={removeContent}
            />
          )}
          {active === "review" && (
            <ReviewPage
              contents={contents}
              selectedId={selectedContentId}
              onSelect={setSelectedContentId}
              onUpdate={updateContent}
            />
          )}
        </section>
      </div>
      {showSettings && (
        <SettingsPanel config={config} onClose={() => setShowSettings(false)} onSave={persistConfig} />
      )}
    </main>
  );
}

function Header({
  active,
  providerHint,
  onOpenSettings,
  onChangePage
}: {
  active: PageKey;
  providerHint: string;
  onOpenSettings: () => void;
  onChangePage: (page: PageKey) => void;
}) {
  const current = navItems.find((item) => item.key === active);
  return (
    <header className="mb-5">
      <div className="panel flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap gap-2 lg:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  className={`icon-button ${active === item.key ? "bg-coral text-white hover:bg-coral" : ""}`}
                  onClick={() => onChangePage(item.key)}
                  title={item.label}
                  aria-label={item.label}
                >
                  <Icon size={16} aria-hidden="true" />
                </button>
              );
            })}
          </div>
          <p className="text-xs font-semibold text-coral">小红书内容运营 AI 助手</p>
          <h1 className="mt-1 text-2xl font-bold tracking-normal text-ink md:text-3xl">{current?.label}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center border border-coral/15 bg-mist px-3 text-xs font-semibold text-graphite" style={{ borderRadius: 6 }}>
            {providerHint}
          </span>
          <button className="secondary-button" onClick={onOpenSettings}>
            <Settings size={16} aria-hidden="true" />
            AI 设置
          </button>
        </div>
      </div>
    </header>
  );
}

function TopicPage({
  config,
  topics,
  onTopics,
  onSelectTopic
}: {
  config: AIConfig;
  topics: string[];
  onTopics: (topics: string[]) => void;
  onSelectTopic: (topic: string) => void;
}) {
  const [brief, setBrief] = useState<TopicBrief>(emptyBrief);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    setLoading(true);
    setError("");
    try {
      onTopics(await generateTopics(brief, config));
    } catch (event) {
      console.error(event);
      setError("生成选题时发生异常，已阻止页面报错。请检查终端里的 AI 调用日志。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <section className="panel p-5">
        <SectionTitle icon={Lightbulb} title="选题 Brief" subtitle="输入产品、人群、卖点和内容目标，一次生成 10 个可执行选题。" />
        <div className="mt-5 space-y-4">
          <TextField label="产品名称" value={brief.product} onChange={(value) => setBrief({ ...brief, product: value })} placeholder="例：低糖蛋白棒" />
          <TextField label="目标人群" value={brief.audience} onChange={(value) => setBrief({ ...brief, audience: value })} placeholder="例：上班族、健身新手" />
          <TextArea label="核心卖点" value={brief.sellingPoint} onChange={(value) => setBrief({ ...brief, sellingPoint: value })} placeholder="例：低糖、高蛋白、饱腹感强" />
          <TextField label="内容目标" value={brief.goal} onChange={(value) => setBrief({ ...brief, goal: value })} placeholder="例：种草转化、提升收藏" />
          <button className="primary-button w-full" onClick={handleGenerate} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
            生成 10 个选题
          </button>
          {error && <InlineError text={error} />}
        </div>
      </section>

      <section className="panel p-5">
        <SectionTitle icon={FileText} title="选题结果" subtitle="点击任意选题可直接进入内容生成页。" />
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {(topics.length ? topics : sampleTopics).map((topic, index) => (
            <button
              key={`${topic}-${index}`}
              className="group flex min-h-[98px] flex-col justify-between border border-black/10 bg-white p-4 text-left hover:border-coral hover:bg-coral/5"
              style={{ borderRadius: 8 }}
              onClick={() => onSelectTopic(topic)}
            >
              <span className="text-xs font-bold text-coral">选题 {String(index + 1).padStart(2, "0")}</span>
              <span className="mt-2 text-sm font-semibold leading-6 text-ink">{topic}</span>
              <span className="mt-3 flex items-center gap-1 text-xs font-semibold text-graphite group-hover:text-coral">
                生成内容 <ChevronRight size={14} aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function GeneratePage({
  config,
  topics,
  selectedTopic,
  draft,
  onTopicChange,
  onDraft,
  onSave
}: {
  config: AIConfig;
  topics: string[];
  selectedTopic: string;
  draft: GeneratedContent | null;
  onTopicChange: (topic: string) => void;
  onDraft: (draft: GeneratedContent) => void;
  onSave: (draft: GeneratedContent) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [customTopic, setCustomTopic] = useState(selectedTopic);
  const [error, setError] = useState("");

  useEffect(() => {
    setCustomTopic(selectedTopic);
  }, [selectedTopic]);

  async function handleGenerate() {
    const topic = customTopic || topics[0] || sampleTopics[0];
    onTopicChange(topic);
    setLoading(true);
    setError("");
    try {
      onDraft(await generateContent(topic, config));
    } catch (event) {
      console.error(event);
      setError("生成内容时发生异常，已阻止页面报错。请检查终端里的 AI 调用日志。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[390px_1fr]">
      <section className="panel p-5">
        <SectionTitle icon={Sparkles} title="内容生成" subtitle="从选题生成标题、封面文案、正文、标签和 CTA。" />
        <div className="mt-5 space-y-4">
          <label>
            <span className="label">选择选题</span>
            <select className="field" value={customTopic} onChange={(event) => setCustomTopic(event.target.value)}>
              <option value="">手动输入或选择选题</option>
              {[...topics, ...sampleTopics].slice(0, 14).map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </label>
          <TextArea label="当前选题" value={customTopic} onChange={setCustomTopic} placeholder="也可以直接输入一个选题" />
          <button className="primary-button w-full" onClick={handleGenerate} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
            生成小红书内容
          </button>
          {error && <InlineError text={error} />}
          {draft && (
            <button className="secondary-button w-full" onClick={() => onSave(draft)}>
              <Save size={16} aria-hidden="true" />
              保存到内容库
            </button>
          )}
        </div>
      </section>

      <ContentPreview draft={draft} />
    </div>
  );
}

function ContentPreview({ draft }: { draft: GeneratedContent | null }) {
  if (!draft) {
    return (
      <section className="panel flex min-h-[520px] items-center justify-center p-8 text-center">
        <div>
          <div className="mx-auto flex h-14 w-14 items-center justify-center bg-coral/10 text-coral" style={{ borderRadius: 8 }}>
            <FileText size={24} aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold">等待生成内容</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-graphite">生成结果会展示标题、封面文案、正文、标签和 CTA，并可一键保存到内容库。</p>
        </div>
      </section>
    );
  }

  return (
    <section className="panel p-5">
      <SectionTitle icon={FileText} title="生成结果" subtitle={draft.topic} />
      <div className="mt-5 grid gap-4 lg:grid-cols-[260px_1fr]">
        <div className="flex aspect-[3/4] flex-col justify-between bg-ink p-5 text-white ring-4 ring-coral/10" style={{ borderRadius: 8 }}>
          <p className="text-xs font-semibold text-coral">COVER</p>
          <p className="whitespace-pre-line text-3xl font-bold leading-tight">{draft.cover}</p>
          <p className="text-xs text-white/70">REDLAB Demo</p>
        </div>
        <div className="space-y-4">
          <ReadOnlyBlock title="标题" content={draft.title} />
          <ReadOnlyBlock title="正文" content={draft.body} tall />
          <div>
            <p className="label">标签</p>
            <div className="flex flex-wrap gap-2">
              {draft.tags.map((tag) => (
                <span key={tag} className="border border-coral/25 bg-coral/10 px-2.5 py-1 text-xs font-semibold text-coral" style={{ borderRadius: 6 }}>
                  #{tag}
                </span>
              ))}
            </div>
          </div>
          <ReadOnlyBlock title="CTA" content={draft.cta} />
        </div>
      </div>
    </section>
  );
}

function QualityPage({
  config,
  draft,
  selectedContent,
  report,
  onReport
}: {
  config: AIConfig;
  draft: GeneratedContent | null;
  selectedContent?: ContentItem;
  report: QualityReport | null;
  onReport: (report: QualityReport) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const target = draft ?? selectedContent ?? null;

  async function handleInspect() {
    if (!target) return;
    setLoading(true);
    setError("");
    try {
      onReport(await inspectContent(target, config));
    } catch (event) {
      console.error(event);
      setError("内容质检时发生异常，已阻止页面报错。请检查终端里的 AI 调用日志。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[420px_1fr]">
      <section className="panel p-5">
        <SectionTitle icon={ShieldCheck} title="质检对象" subtitle="优先检查当前生成草稿；没有草稿时检查内容库中选中的内容。" />
        {target ? (
          <div className="mt-5 space-y-4">
            <ReadOnlyBlock title="选题" content={target.topic} />
            <ReadOnlyBlock title="标题" content={target.title} />
            <ReadOnlyBlock title="正文" content={target.body} tall />
            <button className="primary-button w-full" onClick={handleInspect} disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={16} /> : <ShieldCheck size={16} />}
              开始内容质检
            </button>
            {error && <InlineError text={error} />}
          </div>
        ) : (
          <EmptyState title="暂无可质检内容" text="先在内容生成页生成一篇内容，或在内容库中保存一条内容。" icon={ShieldCheck} />
        )}
      </section>

      <section className="panel p-5">
        <SectionTitle icon={CheckCircle2} title="质检报告" subtitle="覆盖夸大宣传、营销感、AI 味、痛点和标题具体度。" />
        {report ? (
          <div className="mt-5 space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              <MetricCard label="风险等级" value={report.level} />
              <MetricCard label="内容得分" value={`${report.score}`} />
              <MetricCard label="检查维度" value={`${report.issues.length}`} />
            </div>
            <div className="border border-black/10 bg-mist p-4 text-sm leading-6 text-graphite" style={{ borderRadius: 8 }}>
              {report.summary}
            </div>
            <div className="space-y-3">
              {report.issues.map((issue) => (
                <div key={issue.dimension} className="border border-black/10 p-4" style={{ borderRadius: 8 }}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-ink">{issue.dimension}</p>
                    <RiskBadge status={issue.status} />
                  </div>
                  <p className="mt-3 text-sm leading-6 text-graphite">{issue.detail}</p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-moss">建议：{issue.suggestion}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <EmptyState title="还没有报告" text="点击左侧按钮后会生成结构化质检结果。" icon={CheckCircle2} />
        )}
      </section>
    </div>
  );
}

function LibraryPage({
  contents,
  selectedId,
  onSelect,
  onUpdate,
  onDelete
}: {
  contents: ContentItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: Partial<ContentItem>) => void;
  onDelete: (id: string) => void;
}) {
  const selected = contents.find((item) => item.id === selectedId) ?? contents[0];

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <section className="panel overflow-hidden">
        <div className="border-b border-black/5 p-5">
          <SectionTitle icon={Database} title="内容库" subtitle="保存内容 ID、选题、标题、正文、标签、状态、发布时间和备注。" />
        </div>
        {contents.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead className="bg-mist text-xs font-bold text-graphite">
                <tr>
                  <th className="px-4 py-3">内容 ID</th>
                  <th className="px-4 py-3">选题</th>
                  <th className="px-4 py-3">标题</th>
                  <th className="px-4 py-3">状态</th>
                  <th className="px-4 py-3">创建时间</th>
                  <th className="px-4 py-3">发布时间</th>
                  <th className="px-4 py-3">操作</th>
                </tr>
              </thead>
              <tbody>
                {contents.map((item) => (
                  <tr key={item.id} className={`border-t border-black/5 ${selected?.id === item.id ? "bg-coral/5" : ""}`}>
                    <td className="px-4 py-3 font-semibold text-ink">{item.id}</td>
                    <td className="max-w-[220px] px-4 py-3 text-graphite">{item.topic}</td>
                    <td className="max-w-[220px] px-4 py-3 font-semibold text-ink">{item.title}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-graphite">{formatDate(item.createdAt)}</td>
                    <td className="px-4 py-3 text-graphite">{item.publishAt || "未设置"}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button className="icon-button" onClick={() => onSelect(item.id)} title="查看" aria-label="查看">
                          <Copy size={15} aria-hidden="true" />
                        </button>
                        <button className="icon-button" onClick={() => onDelete(item.id)} title="删除" aria-label="删除">
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8">
            <EmptyState title="内容库为空" text="在内容生成页保存一条内容后，这里会出现完整记录。" icon={Database} />
          </div>
        )}
      </section>

      <section className="panel p-5">
        <SectionTitle icon={FileText} title="内容详情" subtitle="可维护状态、发布时间和备注。" />
        {selected ? (
          <div className="mt-5 space-y-4">
            <ReadOnlyBlock title="正文" content={selected.body} tall />
            <label>
              <span className="label">状态</span>
              <select className="field" value={selected.status} onChange={(event) => onUpdate(selected.id, { status: event.target.value as ContentStatus })}>
                <option value="草稿">草稿</option>
                <option value="待发布">待发布</option>
                <option value="已发布">已发布</option>
              </select>
            </label>
            <TextField label="发布时间" type="datetime-local" value={selected.publishAt} onChange={(value) => onUpdate(selected.id, { publishAt: value })} />
            <TextArea label="备注" value={selected.note} onChange={(value) => onUpdate(selected.id, { note: value })} placeholder="记录素材来源、修改方向或发布反馈" />
            <div>
              <p className="label">标签</p>
              <div className="flex flex-wrap gap-2">
                {selected.tags.map((tag) => (
                  <span key={tag} className="border border-black/10 bg-mist px-2.5 py-1 text-xs font-semibold text-graphite" style={{ borderRadius: 6 }}>
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <EmptyState title="请选择内容" text="左侧表格中选中一条内容后可查看详情。" icon={FileText} />
        )}
      </section>
    </div>
  );
}

function ReviewPage({
  contents,
  selectedId,
  onSelect,
  onUpdate
}: {
  contents: ContentItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: Partial<ContentItem>) => void;
}) {
  const selected = contents.find((item) => item.id === selectedId) ?? contents[0];
  const [metrics, setMetrics] = useState<Metrics>(selected?.metrics ?? emptyMetrics);

  useEffect(() => {
    setMetrics(selected?.metrics ?? emptyMetrics);
  }, [selected?.id, selected?.metrics]);

  const rates = calculateRates(metrics);
  const chartData = [
    { name: "曝光", value: metrics.impressions },
    { name: "阅读", value: metrics.reads },
    { name: "点赞", value: metrics.likes },
    { name: "收藏", value: metrics.favorites },
    { name: "评论", value: metrics.comments },
    { name: "转发", value: metrics.shares }
  ];

  function updateMetric(key: keyof Metrics, value: string) {
    setMetrics((prev) => ({ ...prev, [key]: Number(value) || 0 }));
  }

  function saveMetrics() {
    if (selected) onUpdate(selected.id, { metrics });
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[390px_1fr]">
      <section className="panel p-5">
        <SectionTitle icon={BarChart3} title="数据录入" subtitle="手动输入发布后的曝光、阅读与互动数据。" />
        {contents.length ? (
          <div className="mt-5 space-y-4">
            <label>
              <span className="label">选择内容</span>
              <select className="field" value={selected?.id ?? ""} onChange={(event) => onSelect(event.target.value)}>
                {contents.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {metricFields.map((field) => (
                <NumberField
                  key={field.key}
                  label={field.label}
                  value={metrics[field.key]}
                  onChange={(value) => updateMetric(field.key, value)}
                />
              ))}
            </div>
            <button className="primary-button w-full" onClick={saveMetrics}>
              <Save size={16} aria-hidden="true" />
              保存复盘数据
            </button>
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState title="暂无内容可复盘" text="先保存内容，再录入发布后的数据表现。" icon={BarChart3} />
          </div>
        )}
      </section>

      <section className="panel p-5">
        <SectionTitle icon={BarChart3} title="复盘结果" subtitle="自动计算互动率、收藏率和评论率，并给出运营建议。" />
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <MetricCard label="互动率" value={`${rates.engagementRate}%`} />
          <MetricCard label="收藏率" value={`${rates.favoriteRate}%`} />
          <MetricCard label="评论率" value={`${rates.commentRate}%`} />
        </div>
        <div className="mt-5 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e6eb" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#ff2442" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-5 border border-black/10 bg-mist p-4" style={{ borderRadius: 8 }}>
          <p className="text-sm font-bold text-ink">复盘建议</p>
          <p className="mt-2 text-sm leading-6 text-graphite">{makeReviewSuggestion(metrics, rates)}</p>
        </div>
      </section>
    </div>
  );
}

function SettingsPanel({
  config,
  onClose,
  onSave
}: {
  config: AIConfig;
  onClose: () => void;
  onSave: (config: AIConfig) => void;
}) {
  const [draft, setDraft] = useState(config);
  const [showApiKey, setShowApiKey] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4">
      <div className="panel w-full max-w-xl p-5">
        <div className="flex items-center justify-between gap-4">
          <SectionTitle icon={Settings} title="AI 接口配置" subtitle="当前 Demo 不直接请求真实模型，预留后续接入 OpenAI / DeepSeek / 通义。" />
          <button className="icon-button" onClick={onClose} aria-label="关闭设置">
            ×
          </button>
        </div>
        <div className="mt-5 space-y-4">
          <label>
            <span className="label">Provider</span>
            <select className="field" value={draft.provider} onChange={(event) => setDraft({ ...draft, provider: event.target.value as AIConfig["provider"] })}>
              <option value="mock">Mock 演示</option>
              <option value="openai">OpenAI</option>
              <option value="deepseek">DeepSeek</option>
              <option value="qwen">通义千问</option>
            </select>
          </label>
          <label>
            <span className="label">API Key</span>
            <div className="relative">
              <input
                className="field pr-12"
                type={showApiKey ? "text" : "password"}
                value={draft.apiKey}
                onChange={(event) => setDraft({ ...draft, apiKey: event.target.value })}
                placeholder="未填写时自动使用 mock 数据"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-graphite hover:bg-mist"
                style={{ borderRadius: 6 }}
                type="button"
                onClick={() => setShowApiKey((value) => !value)}
                title={showApiKey ? "隐藏 API Key" : "显示 API Key"}
                aria-label={showApiKey ? "隐藏 API Key" : "显示 API Key"}
              >
                {showApiKey ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-5 text-graphite">
              输入内容默认会被隐藏。正式接入时建议改用服务端环境变量，不要把密钥暴露在浏览器。
            </p>
          </label>
          <TextField label="模型名称" value={draft.model} onChange={(value) => setDraft({ ...draft, model: value })} placeholder="例：gpt-4.1-mini / deepseek-v4-flash / qwen-plus" />
          <TextField label="Base URL" value={draft.baseUrl} onChange={(value) => setDraft({ ...draft, baseUrl: value })} placeholder="后续接入服务端代理时使用" />
          <button
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-coral hover:text-ink"
            type="button"
            onClick={() => setShowGuide((value) => !value)}
          >
            如何接入真实模型？
            <ExternalLink size={14} aria-hidden="true" />
          </button>
          {showGuide && (
            <div className="border border-black/10 bg-mist p-4 text-sm leading-6 text-graphite" style={{ borderRadius: 8 }}>
              <p className="font-bold text-ink">推荐接入方式</p>
              <p className="mt-2">1. 在项目根目录创建 `.env.local`，把 API Key 写成环境变量。</p>
              <p>2. 新增 Next.js API Route，在服务端读取环境变量并调用模型。</p>
              <p>3. 前端只请求自己的 API Route，不直接把 Key 放进浏览器。</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {modelDocs.map((doc) => (
                  <a
                    key={doc.href}
                    className="inline-flex items-center gap-1 border border-black/10 bg-white px-2.5 py-1 text-xs font-bold text-ink hover:border-coral hover:text-coral"
                    style={{ borderRadius: 6 }}
                    href={doc.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {doc.label}
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button className="secondary-button" onClick={onClose}>
            取消
          </button>
          <button
            className="primary-button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
          >
            <Save size={16} aria-hidden="true" />
            保存设置
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ icon: Icon, title, subtitle }: { icon: typeof Lightbulb; title: string; subtitle: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-coral/10 text-coral" style={{ borderRadius: 8 }}>
        <Icon size={18} aria-hidden="true" />
      </div>
      <div>
        <h2 className="text-base font-bold text-ink">{title}</h2>
        <p className="mt-1 text-sm leading-5 text-graphite">{subtitle}</p>
      </div>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text"
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label>
      <span className="label">{label}</span>
      <input className="field" type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: string) => void }) {
  const [draftValue, setDraftValue] = useState(value === 0 ? "" : String(value));

  useEffect(() => {
    setDraftValue(value === 0 ? "" : String(value));
  }, [value]);

  function commit(nextValue: string) {
    onChange(nextValue === "" ? "0" : nextValue);
  }

  function handleChange(nextValue: string) {
    const digitsOnly = nextValue.replace(/\D/g, "");
    const normalized = digitsOnly.replace(/^0+(?=\d)/, "");
    setDraftValue(normalized);
    commit(normalized);
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    commit(event.target.value);
  }

  return (
    <label>
      <span className="label">{label}</span>
      <input
        className="field"
        inputMode="numeric"
        pattern="[0-9]*"
        type="text"
        value={draftValue}
        onBlur={handleBlur}
        onChange={(event) => handleChange(event.target.value)}
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label>
      <span className="label">{label}</span>
      <textarea className="field min-h-28 resize-y" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  );
}

function ReadOnlyBlock({ title, content, tall = false }: { title: string; content: string; tall?: boolean }) {
  return (
    <div>
      <p className="label">{title}</p>
      <div className={`overflow-auto whitespace-pre-line border border-black/10 bg-mist p-3 text-sm leading-6 text-graphite ${tall ? "max-h-64" : ""}`} style={{ borderRadius: 8 }}>
        {content}
      </div>
    </div>
  );
}

function EmptyState({ title, text, icon: Icon }: { title: string; text: string; icon: typeof Lightbulb }) {
  return (
    <div className="text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center bg-mist text-graphite" style={{ borderRadius: 8 }}>
        <Icon size={22} aria-hidden="true" />
      </div>
      <p className="mt-4 font-bold text-ink">{title}</p>
      <p className="mt-2 text-sm leading-6 text-graphite">{text}</p>
    </div>
  );
}

function InlineError({ text }: { text: string }) {
  return (
    <div className="border border-red-200 bg-red-50 px-3 py-2 text-sm leading-6 text-red-700" style={{ borderRadius: 6 }}>
      {text}
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-black/10 bg-white p-4" style={{ borderRadius: 8 }}>
      <p className="text-xs font-semibold text-graphite">{label}</p>
      <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}

function RiskBadge({ status }: { status: "通过" | "注意" | "风险" }) {
  const className =
    status === "通过"
      ? "bg-moss/10 text-moss border-moss/20"
      : status === "注意"
        ? "bg-coral/10 text-coral border-coral/20"
        : "bg-red-100 text-red-700 border-red-200";
  return (
    <span className={`border px-2.5 py-1 text-xs font-bold ${className}`} style={{ borderRadius: 6 }}>
      {status}
    </span>
  );
}

function StatusBadge({ status }: { status: ContentStatus }) {
  const className =
    status === "已发布"
      ? "bg-moss/10 text-moss"
      : status === "待发布"
        ? "bg-coral/10 text-coral"
        : "bg-black/5 text-graphite";
  return (
    <span className={`px-2.5 py-1 text-xs font-bold ${className}`} style={{ borderRadius: 6 }}>
      {status}
    </span>
  );
}

function formatDate(value: string) {
  if (!value) return "";
  return format(new Date(value), "yyyy-MM-dd HH:mm");
}

function calculateRates(metrics: Metrics) {
  const base = metrics.reads || metrics.impressions || 1;
  const interactions = metrics.likes + metrics.favorites + metrics.comments + metrics.shares;
  return {
    engagementRate: percent(interactions, base),
    favoriteRate: percent(metrics.favorites, base),
    commentRate: percent(metrics.comments, base)
  };
}

function percent(value: number, base: number) {
  return Number(((value / base) * 100).toFixed(2));
}

function makeReviewSuggestion(metrics: Metrics, rates: ReturnType<typeof calculateRates>) {
  if (!metrics.impressions && !metrics.reads) return "录入数据后会基于阅读转化和互动结构生成复盘建议。";
  if (metrics.impressions > 0 && metrics.reads / metrics.impressions < 0.18) {
    return "曝光到阅读转化偏低，优先优化标题和封面文案，把人群、场景和结果说得更具体。";
  }
  if (rates.favoriteRate >= 8) {
    return "收藏率表现突出，说明内容有工具性价值。建议把该选题扩展成系列，并在评论区补充清单类资料。";
  }
  if (rates.commentRate < 1) {
    return "评论率偏低，可以在结尾增加更具体的提问，例如让用户选择场景、预算或使用阶段。";
  }
  if (rates.engagementRate >= 10) {
    return "整体互动率不错，适合作为后续复投或二创模板。建议保留结构，替换人群和场景继续测试。";
  }
  return "数据处于可优化区间，建议复盘封面关键词、正文前三行和 CTA 的具体程度。";
}

const metricFields: Array<{ key: keyof Metrics; label: string }> = [
  { key: "impressions", label: "曝光量" },
  { key: "reads", label: "阅读量" },
  { key: "likes", label: "点赞" },
  { key: "favorites", label: "收藏" },
  { key: "comments", label: "评论" },
  { key: "shares", label: "转发" }
];

const modelDocs = [
  { label: "OpenAI Quickstart", href: "https://platform.openai.com/docs/quickstart" },
  { label: "DeepSeek API Docs", href: "https://api-docs.deepseek.com/" },
  { label: "通义 Qwen API", href: "https://docs.qwencloud.com/developer-guides/getting-started/first-api-call" }
];

const sampleTopics = [
  "上班族低成本提升早餐质量的 7 天实测",
  "健身新手买蛋白棒前最容易忽略的 5 个细节",
  "低糖零食到底怎么选？一篇讲清配料表",
  "嘴馋又怕热量超标，我会这样安排下午加餐",
  "从便利店到办公室：适合忙碌人群的轻负担补给"
];
