import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { BookOpen, CalendarHeart, CheckCircle2, Download, FileText, ImageDown, RotateCcw, Save, Search, Sparkles } from "lucide-react";
import { Button } from "../components/Button";
import { SectionHeader } from "../components/SectionHeader";
import { Tag } from "../components/Tag";
import { generateDiaryWithAI } from "../lib/aiDiary";
import { diaryTones, type DiaryTone } from "../lib/diaryGenerator";
import { downloadMemoryMarkdown, exportMemoryImageCollection } from "../lib/memoryExporter";
import type { DayMemory, RecordType } from "../types";

interface MemoriesPageProps {
  activeDate: string;
  memories: DayMemory[];
  onDateSelect: (date: string) => void;
  onMemoryChange: Dispatch<SetStateAction<DayMemory>>;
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

export function MemoriesPage({ activeDate, memories, onDateSelect, onMemoryChange }: MemoriesPageProps) {
  const [query, setQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState<TopicFilter>("all");
  const [activeType, setActiveType] = useState<TypeFilter>("all");
  const [exportingDate, setExportingDate] = useState<string>("");
  const [diaryTone, setDiaryTone] = useState<DiaryTone>("可爱吐槽");
  const [isGeneratingDiary, setIsGeneratingDiary] = useState(false);
  const [isEditingDiary, setIsEditingDiary] = useState(false);
  const [diaryBodyDraft, setDiaryBodyDraft] = useState("");
  const [diaryFeedback, setDiaryFeedback] = useState("");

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

  useEffect(() => {
    setDiaryTone(selectedDiary?.tone ?? "可爱吐槽");
    setDiaryBodyDraft(selectedDiary?.body ?? "");
    setIsEditingDiary(false);
  }, [activeDate, selectedDiary?.id]);

  useEffect(() => {
    if (!diaryFeedback) return;
    const timer = window.setTimeout(() => setDiaryFeedback(""), 2800);
    return () => window.clearTimeout(timer);
  }, [diaryFeedback]);

  const handleImageExport = async (memory: DayMemory) => {
    setExportingDate(memory.date);
    try {
      await exportMemoryImageCollection(memory);
    } finally {
      setExportingDate("");
    }
  };

  const handleGenerateDiary = async (tone = diaryTone) => {
    if (!selectedMemory?.fragments.length) return;
    setIsGeneratingDiary(true);
    try {
      const result = await generateDiaryWithAI(selectedMemory, tone);
      onMemoryChange((current) => ({
        ...current,
        diaryVersions: [...current.diaryVersions, result.diary].slice(-3),
        selectedDiaryId: result.diary.id,
      }));
      setDiaryBodyDraft(result.diary.body);
      setIsEditingDiary(false);
      setDiaryFeedback(result.message);
    } finally {
      setIsGeneratingDiary(false);
    }
  };

  const handleEditDiary = () => {
    if (!selectedDiary) return;
    setDiaryBodyDraft(selectedDiary.body);
    setIsEditingDiary(true);
  };

  const handleSaveDiary = () => {
    if (!selectedDiary) return;
    onMemoryChange((current) => ({
      ...current,
      diaryVersions: current.diaryVersions.map((item) =>
        item.id === selectedDiary.id ? { ...item, body: diaryBodyDraft.trim() || item.body } : item,
      ),
    }));
    setIsEditingDiary(false);
    setDiaryFeedback("正文保存好了，这一天会按你的版本保留。");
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

      {diaryFeedback && (
        <div className="feedback-toast feedback-generate" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{diaryFeedback}</span>
        </div>
      )}

      {selectedMemory && (
        <section className={`memory-diary-workbench memory-${toneForMemory(selectedMemory)}`}>
          <SectionHeader
            kicker="AI 日记"
            title={selectedDiary?.title ?? `${selectedMemory.displayDate} 的故事草稿`}
            aside={selectedDiary?.tone ?? selectedMemory.displayDate}
          />
          <div className="memory-diary-meta">
            <span>{selectedMemory.fragments.length ? `${selectedMemory.fragments.length} 个生活分镜` : "还没有片段"}</span>
            <span>{selectedMemory.plogOutputs.length ? `${selectedMemory.plogOutputs.length} 张 Plog` : "还没做图"}</span>
            <span>{selectedDiary?.source === "ai" ? "云端 AI" : selectedDiary ? "本地草稿" : "待生成"}</span>
          </div>
          <div className="choice-block" aria-label="日记语气">
            {diaryTones.map((tone) => (
              <button
                key={tone}
                type="button"
                className={`chip-button ${diaryTone === tone ? "is-selected" : ""}`}
                aria-pressed={diaryTone === tone}
                onClick={() => setDiaryTone(tone)}
              >
                {tone}
              </button>
            ))}
          </div>
          <div className="ai-data-note" role="note">
            <Sparkles size={18} aria-hidden="true" />
            <p>日记会读取当前选中日期的文字、语音转写、图片说明和标签；生成后可以继续编辑，保存后会留在这一天的回忆里。</p>
          </div>
          <div className="button-row">
            <Button
              disabled={!selectedMemory.fragments.length || isGeneratingDiary}
              icon={<Sparkles size={16} aria-hidden="true" />}
              onClick={() => handleGenerateDiary(diaryTone)}
            >
              {isGeneratingDiary ? "生成中" : selectedDiary ? "重新生成" : "生成日记"}
            </Button>
            {selectedDiary && (
              isEditingDiary ? (
                <Button icon={<Save size={16} aria-hidden="true" />} onClick={handleSaveDiary}>
                  保存正文
                </Button>
              ) : (
                <Button variant="secondary" icon={<BookOpen size={16} aria-hidden="true" />} onClick={handleEditDiary}>
                  编辑日记
                </Button>
              )
            )}
            {selectedDiary && (
              <Button variant="secondary" icon={<RotateCcw size={16} aria-hidden="true" />} onClick={() => handleGenerateDiary(diaryTone)}>
                再来一版
              </Button>
            )}
          </div>
          {isGeneratingDiary && <div className="diary-loading">正在把这一天的小碎片排成故事...</div>}
          {!isGeneratingDiary && selectedDiary && (
            <article className="diary-paper memory-diary-paper">
              <div className="diary-summary-grid">
                {selectedDiary.summary.map((line, index) => (
                  <p key={`${selectedDiary.id}-${index}`}>
                    <strong>{index + 1}</strong>
                    {line}
                  </p>
                ))}
              </div>
              {isEditingDiary ? (
                <textarea
                  className="diary-editor"
                  aria-label="编辑 AI 日记正文"
                  value={diaryBodyDraft}
                  onChange={(event) => setDiaryBodyDraft(event.target.value)}
                />
              ) : (
                <p className="diary-body">{selectedDiary.body}</p>
              )}
              <blockquote>{selectedDiary.quote}</blockquote>
              <p className="emotion-tail">{selectedDiary.emotionTail}</p>
            </article>
          )}
          {!isGeneratingDiary && !selectedDiary && (
            <div className="empty-panel">
              {selectedMemory.fragments.length ? "点一下生成日记，把这一天整理成以后能一眼想起来的故事。" : "这一天还没有片段，先回到今天页记一格。"}
            </div>
          )}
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
