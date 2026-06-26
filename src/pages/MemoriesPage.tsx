import { useMemo, useState } from "react";
import { CalendarHeart, Download, FileText, ImageDown, Search, Sparkles } from "lucide-react";
import { SectionHeader } from "../components/SectionHeader";
import { Tag } from "../components/Tag";
import { downloadMemoryMarkdown, exportMemoryImageCollection } from "../lib/memoryExporter";
import type { DayMemory, RecordType } from "../types";

interface MemoriesPageProps {
  activeDate: string;
  memories: DayMemory[];
  onDateSelect: (date: string) => void;
}

type TopicFilter = "all" | "食物" | "风景" | "idea" | "drama" | "小确幸";
type TypeFilter = "all" | RecordType;

const topicOptions: Array<{ id: TopicFilter; label: string }> = [
  { id: "all", label: "全部" },
  { id: "食物", label: "美食" },
  { id: "风景", label: "风景" },
  { id: "idea", label: "idea" },
  { id: "drama", label: "drama" },
  { id: "小确幸", label: "小确幸" },
];

const typeOptions: Array<{ id: TypeFilter; label: string }> = [
  { id: "all", label: "全部类型" },
  { id: "text", label: "文字" },
  { id: "voice", label: "语音" },
  { id: "image", label: "图片" },
  { id: "mixed", label: "混合" },
];

const recordTypeLabel: Record<RecordType, string> = {
  text: "文字",
  voice: "语音",
  image: "图片",
  mixed: "混合",
};

const toneForMemory = (memory: DayMemory) => {
  if (!memory.fragments.length) return "ink";
  if (memory.topics.includes("食物")) return "coral";
  if (memory.topics.includes("idea")) return "lilac";
  if (memory.topics.includes("风景")) return "sky";
  return "leaf";
};

const selectedDiaryFor = (memory: DayMemory) =>
  memory.diaryVersions.find((diary) => diary.id === memory.selectedDiaryId) ?? memory.diaryVersions[0];

const searchableTextFor = (memory: DayMemory) =>
  [
    memory.date,
    memory.displayDate,
    memory.dayTitle,
    memory.dayMood,
    ...memory.topics,
    ...memory.fragments.flatMap((fragment) => [
      fragment.text,
      fragment.transcript ?? "",
      fragment.scene,
      fragment.mood,
      fragment.aiSummary,
      fragment.type,
      ...fragment.tags,
    ]),
    ...memory.diaryVersions.flatMap((diary) => [
      diary.title,
      diary.tone,
      diary.body,
      diary.quote,
      diary.emotionTail,
      ...diary.summary,
    ]),
  ]
    .join(" ")
    .toLowerCase();

const topicMatches = (memory: DayMemory, topic: TopicFilter) => {
  if (topic === "all") return true;
  const lowerTopic = topic.toLowerCase();
  return (
    memory.topics.some((item) => item.toLowerCase().includes(lowerTopic)) ||
    memory.fragments.some((fragment) =>
      [fragment.text, fragment.scene, fragment.mood, fragment.aiSummary, ...fragment.tags]
        .join(" ")
        .toLowerCase()
        .includes(lowerTopic),
    )
  );
};

const typeMatches = (memory: DayMemory, type: TypeFilter) =>
  type === "all" || memory.fragments.some((fragment) => fragment.type === type);

const currentShanghaiMonthDay = () => {
  const parts = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const month = parts.find((part) => part.type === "month")?.value ?? "06";
  const day = parts.find((part) => part.type === "day")?.value ?? "24";
  return `${month}-${day}`;
};

const displayMonthDay = (date: string) => date.slice(5).replace("-", "/");

export function MemoriesPage({ activeDate, memories, onDateSelect }: MemoriesPageProps) {
  const [query, setQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState<TopicFilter>("all");
  const [activeType, setActiveType] = useState<TypeFilter>("all");
  const [exportingDate, setExportingDate] = useState<string>("");

  const recordedCount = memories.filter((memory) => memory.fragments.length > 0).length;
  const selectedMemory = memories.find((memory) => memory.date === activeDate) ?? memories[0];
  const selectedDiary = selectedMemory ? selectedDiaryFor(selectedMemory) : undefined;
  const todayMonthDay = currentShanghaiMonthDay();
  const onThisDayMemory = memories.find(
    (memory) => memory.date.slice(5) === todayMonthDay && memory.date !== activeDate,
  );

  const filteredMemories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return memories.filter((memory) => {
      const matchesQuery = !normalizedQuery || searchableTextFor(memory).includes(normalizedQuery);
      return matchesQuery && topicMatches(memory, activeTopic) && typeMatches(memory, activeType);
    });
  }, [activeTopic, activeType, memories, query]);

  const handleImageExport = async (memory: DayMemory) => {
    setExportingDate(memory.date);
    try {
      await exportMemoryImageCollection(memory);
    } finally {
      setExportingDate("");
    }
  };

  return (
    <div className="page memories-page">
      <section className="page-heading">
        <span className="section-kicker">回忆</span>
        <h1>翻回某一天的小漫画</h1>
        <p>按关键词、主题和记录类型把那些零散片段找回来，再把整天导成 Markdown 或图片合集。</p>
      </section>

      <section className="memory-filter-panel" aria-label="回忆筛选">
        <label className="search-box">
          <Search size={18} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索贝果、idea、drama、路上..."
          />
        </label>

        <div className="memory-filter-grid">
          <div className="filter-group">
            <span>专题</span>
            <div className="topic-tabs" role="list" aria-label="专题集合">
              {topicOptions.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  className={`chip-button ${topic.id === activeTopic ? "is-selected" : ""}`}
                  onClick={() => setActiveTopic(topic.id)}
                >
                  {topic.label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <span>类型</span>
            <div className="type-filter" role="list" aria-label="记录类型筛选">
              {typeOptions.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  className={`chip-button ${type.id === activeType ? "is-selected" : ""}`}
                  onClick={() => setActiveType(type.id)}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section>
        <SectionHeader title="日历热区" aside={`${recordedCount} 天有记录`} />
        <div className="heat-calendar" aria-label="按记录密度选择日期">
          {memories.map((memory) => {
            const heat = Math.min(memory.fragments.length, 3);
            return (
              <button
                key={memory.date}
                type="button"
                className={`heat-day heat-${heat} ${memory.date === activeDate ? "is-selected" : ""}`}
                aria-pressed={memory.date === activeDate}
                onClick={() => onDateSelect(memory.date)}
              >
                <span>{displayMonthDay(memory.date)}</span>
                <strong>{memory.fragments.length}</strong>
              </button>
            );
          })}
        </div>
      </section>

      {onThisDayMemory && (
        <button
          type="button"
          className={`this-day-card memory-${toneForMemory(onThisDayMemory)}`}
          onClick={() => onDateSelect(onThisDayMemory.date)}
        >
          <CalendarHeart size={22} aria-hidden="true" />
          <span>那年今日</span>
          <strong>{onThisDayMemory.dayTitle}</strong>
          <p>
            {onThisDayMemory.displayDate} · {onThisDayMemory.fragments[0]?.aiSummary ?? onThisDayMemory.dayMood}
          </p>
        </button>
      )}

      {selectedMemory && (
        <section className={`memory-detail-card memory-${toneForMemory(selectedMemory)}`}>
          <div>
            <span className="section-kicker">当前日记页</span>
            <h2>{selectedMemory.dayTitle}</h2>
            <p>{selectedMemory.dayMood}</p>
          </div>
          <div className="memory-detail-grid">
            <div>
              <strong>片段</strong>
              <p>{selectedMemory.fragments.length ? `${selectedMemory.fragments.length} 个生活分镜` : "还没有片段"}</p>
            </div>
            <div>
              <strong>AI 日记</strong>
              <p>{selectedDiary ? selectedDiary.title : "还未生成"}</p>
            </div>
            <div>
              <strong>Plog</strong>
              <p>{selectedMemory.plogOutputs.length ? `${selectedMemory.plogOutputs.length} 张已保存` : "还没做图"}</p>
            </div>
          </div>
          {selectedDiary?.quote && <blockquote>{selectedDiary.quote}</blockquote>}
        </section>
      )}

      <section>
        <SectionHeader title="找到的日子" aside={`${filteredMemories.length} 天`} />
        {filteredMemories.length ? (
          <div className="memory-list">
            {filteredMemories.map((memory) => {
              const tone = toneForMemory(memory);
              return (
                <article
                  className={`memory-row memory-row-rich memory-${tone} ${memory.date === activeDate ? "is-selected" : ""}`}
                  key={memory.date}
                >
                  <button className="memory-open-area" type="button" onClick={() => onDateSelect(memory.date)}>
                    <div className="memory-row-copy">
                      <span>{memory.displayDate}</span>
                      <h2>{memory.dayTitle}</h2>
                      <p>{memory.dayMood}</p>
                      <div className="tag-row">
                        {(memory.topics.length ? memory.topics : ["空白"]).slice(0, 4).map((topic) => (
                          <Tag key={topic} tone={tone}>
                            {topic}
                          </Tag>
                        ))}
                      </div>
                    </div>

                    <div className="memory-storyboard" aria-hidden="true">
                      {memory.fragments.length ? (
                        memory.fragments.slice(0, 3).map((fragment) => (
                          <div className="memory-thumb" key={fragment.id}>
                            {fragment.media?.[0] ? (
                              <img src={fragment.media[0].url} alt="" />
                            ) : (
                              <strong>{recordTypeLabel[fragment.type]}</strong>
                            )}
                            <span>{fragment.createdAt}</span>
                          </div>
                        ))
                      ) : (
                        <div className="memory-thumb memory-thumb-empty">
                          <Sparkles size={22} aria-hidden="true" />
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="memory-actions" aria-label={`${memory.displayDate} 导出`}>
                    <button
                      className="icon-button"
                      type="button"
                      title="导出 Markdown"
                      aria-label="导出 Markdown"
                      onClick={() => downloadMemoryMarkdown(memory)}
                    >
                      <FileText size={18} aria-hidden="true" />
                    </button>
                    <button
                      className="icon-button"
                      type="button"
                      title="导出图片合集"
                      aria-label="导出图片合集"
                      disabled={exportingDate === memory.date}
                      onClick={() => void handleImageExport(memory)}
                    >
                      {exportingDate === memory.date ? <Download size={18} aria-hidden="true" /> : <ImageDown size={18} aria-hidden="true" />}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="memory-empty">
            <Search size={22} aria-hidden="true" />
            <strong>这组条件下还没有记忆浮上来</strong>
            <p>换一个关键词，或者把专题和类型放宽一点。</p>
          </div>
        )}
      </section>
    </div>
  );
}
