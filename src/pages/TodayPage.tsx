import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import {
  BookOpen,
  Camera,
  CheckCircle2,
  Clock3,
  Image,
  MessageCircle,
  Mic,
  Moon,
  PenLine,
  RotateCcw,
  Save,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";
import { Button } from "../components/Button";
import { ComicPanel } from "../components/ComicPanel";
import { GenerateCard } from "../components/GenerateCard";
import { IconButton } from "../components/IconButton";
import { SectionHeader } from "../components/SectionHeader";
import { Tag } from "../components/Tag";
import { generateDiaryWithAI } from "../lib/aiDiary";
import { removeRecordAndGeneratedContent } from "../lib/dataControls";
import { diaryTones, type DiaryTone } from "../lib/diaryGenerator";
import { getFollowUpQuestions, getGentleNudge, getHabitStats } from "../lib/habit";
import type { DayMemory, MediaAsset, Mood, RecordFragment, RecordType } from "../types";

interface TodayPageProps {
  activeDate: string;
  memories: DayMemory[];
  memory: DayMemory;
  onDateChange: (date: string) => void;
  onMemoryChange: Dispatch<SetStateAction<DayMemory>>;
}

type VoiceState = "idle" | "listening" | "captured";
type FeedbackTone = "save" | "delete" | "generate";

interface FeedbackState {
  message: string;
  tone: FeedbackTone;
}

interface DeletedRecordSnapshot {
  fragment: RecordFragment;
  index: number;
  diaryVersions: DayMemory["diaryVersions"];
  selectedDiaryId: string;
  plogOutputs: DayMemory["plogOutputs"];
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

const tagOptions = ["食物", "风景", "idea", "小确幸", "drama", "其他"];
const moodOptions: Mood[] = ["开心", "灵感", "好吃", "吐槽", "路过", "安静"];

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `fragment-${Date.now()}`;
};

const formatTime = () =>
  new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());

const inferType = (text: string, media?: MediaAsset, captureType?: RecordType): RecordType => {
  if (captureType === "voice" && !media) return "voice";
  if (media && text.trim()) return "mixed";
  if (media) return "image";
  return "text";
};

const createSummary = (text: string, tags: string[]) => {
  const cleanText = text.trim();
  if (!cleanText) return `${tags[0] ?? "今天"}留下了一张图片。`;
  return cleanText.length > 24 ? `${cleanText.slice(0, 24)}...` : cleanText;
};

export function TodayPage({ activeDate, memories, memory, onDateChange, onMemoryChange }: TodayPageProps) {
  const diary = memory.diaryVersions.find((item) => item.id === memory.selectedDiaryId);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);
  const captureRef = useRef<HTMLElement | null>(null);
  const diarySectionRef = useRef<HTMLElement | null>(null);
  const [draftText, setDraftText] = useState("");
  const [draftMood, setDraftMood] = useState<Mood>("开心");
  const [draftTags, setDraftTags] = useState<string[]>(["小确幸"]);
  const [draftMedia, setDraftMedia] = useState<MediaAsset | undefined>();
  const [captureType, setCaptureType] = useState<RecordType>("text");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleted, setDeleted] = useState<DeletedRecordSnapshot | null>(null);
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [diaryTone, setDiaryTone] = useState<DiaryTone>("可爱吐槽");
  const [isGeneratingDiary, setIsGeneratingDiary] = useState(false);
  const [isEditingDiary, setIsEditingDiary] = useState(false);
  const [diaryBodyDraft, setDiaryBodyDraft] = useState("");
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [recentFragmentId, setRecentFragmentId] = useState<string | null>(null);
  const habitStats = useMemo(() => getHabitStats(memories), [memories]);
  const gentleNudge = getGentleNudge(memory, Boolean(diary));
  const followUpQuestions = getFollowUpQuestions(memory);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 2600);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (!recentFragmentId) return;
    const timer = window.setTimeout(() => setRecentFragmentId(null), 1800);
    return () => window.clearTimeout(timer);
  }, [recentFragmentId]);

  const resetDraft = () => {
    setDraftText("");
    setDraftMood("开心");
    setDraftTags(["小确幸"]);
    setDraftMedia(undefined);
    setCaptureType("text");
    setEditingId(null);
    setVoiceState("idle");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const toggleTag = (tag: string) => {
    setDraftTags((current) => {
      if (current.includes(tag)) {
        const next = current.filter((item) => item !== tag);
        return next.length ? next : ["小确幸"];
      }
      return [...current, tag].slice(-3);
    });
  };

  const handleImageFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDraftMedia({
        id: createId(),
        alt: file.name || "用户上传的生活照片",
        url: String(reader.result),
        palette: "sky",
      });
      setCaptureType((type) => (type === "voice" ? "mixed" : "image"));
    };
    reader.readAsDataURL(file);
  };

  const handleVoice = () => {
    const recognitionWindow = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Recognition = recognitionWindow.SpeechRecognition ?? recognitionWindow.webkitSpeechRecognition;
    setCaptureType("voice");

    if (!Recognition) {
      setVoiceState("captured");
      setDraftText((current) => current || "语音转写：刚刚想到一个值得记下来的小片段。");
      return;
    }

    const recognition = new Recognition();
    const fallbackTimer = window.setTimeout(() => {
      setDraftText((current) => current || "语音转写：刚刚想到一个值得记下来的小片段。");
      setVoiceState("captured");
    }, 1500);
    recognition.lang = "zh-CN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      window.clearTimeout(fallbackTimer);
      setDraftText(event.results[0][0].transcript);
      setVoiceState("captured");
    };
    recognition.onerror = () => {
      window.clearTimeout(fallbackTimer);
      setVoiceState("captured");
      setDraftText((current) => current || "语音转写：这段话先用文字留住。");
    };
    recognition.onend = () => {
      setVoiceState((state) => (state === "listening" ? "idle" : state));
    };
    setVoiceState("listening");
    try {
      recognition.start();
    } catch {
      window.clearTimeout(fallbackTimer);
      setVoiceState("captured");
      setDraftText((current) => current || "语音转写：这段话先用文字留住。");
    }
  };

  const handleSave = () => {
    const text = draftText.trim();
    if (!text && !draftMedia) return;

    if (editingId) {
      onMemoryChange((current) => ({
        ...current,
        fragments: current.fragments.map((fragment) =>
          fragment.id === editingId
            ? {
                ...fragment,
                text,
                type: inferType(text, draftMedia, captureType),
                mood: draftMood,
                scene: draftTags[0] ?? fragment.scene,
                tags: draftTags,
                media: draftMedia ? [draftMedia] : undefined,
                aiSummary: createSummary(text, draftTags),
              }
            : fragment,
        ),
      }));
      setFeedback({ message: "改好了，这一格更贴近当时的感觉。", tone: "save" });
      resetDraft();
      return;
    }

    const newFragment: RecordFragment = {
      id: createId(),
      createdAt: formatTime(),
      type: inferType(text, draftMedia, captureType),
      text,
      transcript: captureType === "voice" ? text : undefined,
      media: draftMedia ? [draftMedia] : undefined,
      mood: draftMood,
      scene: draftTags[0] ?? "随手",
      tags: draftTags,
      aiSummary: createSummary(text, draftTags),
    };

    onMemoryChange((current) => ({
      ...current,
      fragments: [...current.fragments, newFragment],
      topics: Array.from(new Set([...current.topics, ...draftTags])).slice(0, 6),
    }));
    setRecentFragmentId(newFragment.id);
    setFeedback({ message: "收好，今天的小格子多了一块。", tone: "save" });
    resetDraft();
  };

  const handleEdit = (fragment: RecordFragment) => {
    setEditingId(fragment.id);
    setDraftText(fragment.text);
    setDraftMood(fragment.mood);
    setDraftTags(fragment.tags.length ? fragment.tags : ["小确幸"]);
    setDraftMedia(fragment.media?.[0]);
    setCaptureType(fragment.type);
    setVoiceState(fragment.type === "voice" ? "captured" : "idle");
  };

  const handleDelete = (id: string) => {
    const index = memory.fragments.findIndex((fragment) => fragment.id === id);
    if (index < 0) return;
    const fragment = memory.fragments[index];
    const hadGeneratedContent = Boolean(memory.diaryVersions.length || memory.plogOutputs.length);
    setDeleted({
      fragment,
      index,
      diaryVersions: memory.diaryVersions,
      selectedDiaryId: memory.selectedDiaryId,
      plogOutputs: memory.plogOutputs,
    });
    onMemoryChange((current) => removeRecordAndGeneratedContent(current, id));
    setFeedback({
      message: hadGeneratedContent ? "刚刚收起一格，也清掉了当天生成草稿。" : "刚刚收起一格，下面可以撤销。",
      tone: "delete",
    });
    if (editingId === id) resetDraft();
  };

  const handleUndoDelete = () => {
    if (!deleted) return;
    onMemoryChange((current) => {
      const fragments = [...current.fragments];
      fragments.splice(Math.min(deleted.index, fragments.length), 0, deleted.fragment);
      return {
        ...current,
        fragments,
        diaryVersions: deleted.diaryVersions,
        selectedDiaryId: deleted.selectedDiaryId,
        plogOutputs: deleted.plogOutputs,
      };
    });
    setDeleted(null);
    setFeedback({ message: "撤销成功，那一格回来了。", tone: "save" });
  };

  const handleGenerateDiary = async (tone = diaryTone) => {
    if (!memory.fragments.length) return;
    setIsGeneratingDiary(true);
    try {
      const result = await generateDiaryWithAI(memory, tone);
      onMemoryChange((current) => ({
        ...current,
        diaryVersions: [...current.diaryVersions, result.diary].slice(-3),
        selectedDiaryId: result.diary.id,
      }));
      setDiaryBodyDraft(result.diary.body);
      setIsEditingDiary(false);
      setFeedback({ message: result.message, tone: "generate" });
    } finally {
      setIsGeneratingDiary(false);
    }
  };

  const handleEditDiary = () => {
    if (!diary) return;
    setDiaryBodyDraft(diary.body);
    setIsEditingDiary(true);
  };

  const handleSaveDiary = () => {
    if (!diary) return;
    onMemoryChange((current) => ({
      ...current,
      diaryVersions: current.diaryVersions.map((item) =>
        item.id === diary.id ? { ...item, body: diaryBodyDraft.trim() || item.body } : item,
      ),
    }));
    setIsEditingDiary(false);
    setFeedback({ message: "正文保存好了，今天这页更像你了。", tone: "save" });
  };

  const canSave = Boolean(draftText.trim() || draftMedia);
  const getScrollBehavior = (): ScrollBehavior =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  const scrollToCapture = () => {
    captureRef.current?.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
    textAreaRef.current?.focus();
    window.setTimeout(() => textAreaRef.current?.focus(), 260);
  };
  const scrollToDiary = () => {
    diarySectionRef.current?.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
  };
  const handleNudgeAction = () => {
    if (!memory.fragments.length || memory.fragments.length === 1) {
      scrollToCapture();
      return;
    }
    scrollToDiary();
    if (!diary && !isGeneratingDiary) {
      handleGenerateDiary();
    }
  };
  const handleFollowUpQuestion = (question: string) => {
    setDraftText((current) => (current.trim() ? `${current.trim()}\n${question} ` : `${question} `));
    scrollToCapture();
  };

  return (
    <div className="page today-page">
      <section className="today-hero" aria-labelledby="today-title">
        <div className="date-stack">
          <span>{memory.displayDate}</span>
          <h1 id="today-title">{memory.dayTitle}</h1>
          <p>{memory.dayMood}</p>
        </div>
        <div className="mini-stats" aria-label="今日统计">
          <strong>{memory.fragments.length}</strong>
          <span>小格子</span>
        </div>
      </section>

      <section className="date-switcher" aria-label="切换日期">
        {memories.map((item) => (
          <button
            key={item.date}
            type="button"
            className={`date-chip ${item.date === activeDate ? "is-selected" : ""} ${
              item.fragments.length ? "has-memory" : ""
            }`}
            aria-pressed={item.date === activeDate}
            onClick={() => onDateChange(item.date)}
          >
            <span>{item.displayDate}</span>
            <strong>{item.fragments.length}</strong>
          </button>
        ))}
      </section>

      {feedback && (
        <div className={`feedback-toast feedback-${feedback.tone}`} role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{feedback.message}</span>
        </div>
      )}

      <section className="habit-strip" aria-label="记录习惯状态">
        <div className="habit-stat-card">
          <TrendingUp size={18} aria-hidden="true" />
          <span>连续</span>
          <strong>{habitStats.streakDays}</strong>
          <small>天有记录</small>
        </div>
        <div className="habit-stat-card">
          <Clock3 size={18} aria-hidden="true" />
          <span>累计</span>
          <strong>{habitStats.recordedDays}</strong>
          <small>个生活页</small>
        </div>
        <button type="button" className="gentle-nudge-card" onClick={handleNudgeAction}>
          <Moon size={20} aria-hidden="true" />
          <span>{gentleNudge.eyebrow}</span>
          <strong>{gentleNudge.title}</strong>
          <p>{gentleNudge.body}</p>
          <em>{gentleNudge.action}</em>
        </button>
      </section>

      <section ref={captureRef} className="quick-capture" aria-labelledby="capture-title">
        <div className="capture-heading">
          <div>
            <span className="section-kicker">{editingId ? "编辑记录" : "快速记录"}</span>
            <h2 id="capture-title">{editingId ? "把这一格修漂亮" : "先丢一句也算数"}</h2>
          </div>
          {editingId && (
            <IconButton label="取消编辑" onClick={resetDraft}>
              <X size={18} aria-hidden="true" />
            </IconButton>
          )}
        </div>
        <label className="capture-input capture-textarea">
          <PenLine size={18} aria-hidden="true" />
          <textarea
            ref={textAreaRef}
            aria-label="记录一句生活片段"
            placeholder="贝果、drama、灵感、路上的光..."
            value={draftText}
            onChange={(event) => {
              setDraftText(event.target.value);
              if (captureType !== "voice") setCaptureType(draftMedia ? "mixed" : "text");
            }}
          />
        </label>
        {draftMedia && (
          <div className="draft-preview">
            <img src={draftMedia.url} alt={draftMedia.alt} />
            <IconButton label="移除图片" onClick={() => setDraftMedia(undefined)}>
              <X size={18} aria-hidden="true" />
            </IconButton>
          </div>
        )}
        <input
          ref={fileInputRef}
          className="hidden-file-input"
          type="file"
          accept="image/*"
          onChange={(event) => handleImageFile(event.target.files?.[0])}
        />
        <div className="capture-actions">
          <IconButton label={voiceState === "listening" ? "正在听写" : "语音记录"} onClick={handleVoice}>
            <Mic size={20} aria-hidden="true" />
          </IconButton>
          <IconButton label="添加图片" onClick={() => fileInputRef.current?.click()}>
            <Image size={20} aria-hidden="true" />
          </IconButton>
          <IconButton label="拍照记录" onClick={() => fileInputRef.current?.click()}>
            <Camera size={20} aria-hidden="true" />
          </IconButton>
          <Button icon={<Sparkles size={16} aria-hidden="true" />} onClick={handleSave} disabled={!canSave}>
            {editingId ? "保存修改" : "记一格"}
          </Button>
        </div>
        <div className="choice-block" aria-label="选择心情">
          {moodOptions.map((mood) => (
            <button
              key={mood}
              type="button"
              className={`chip-button ${draftMood === mood ? "is-selected" : ""}`}
              aria-pressed={draftMood === mood}
              onClick={() => setDraftMood(mood)}
            >
              {mood}
            </button>
          ))}
        </div>
        <div className="choice-block" aria-label="常用轻标签">
          {tagOptions.map((topic) => (
            <button
              key={topic}
              type="button"
              className={`chip-button ${draftTags.includes(topic) ? "is-selected" : ""}`}
              aria-pressed={draftTags.includes(topic)}
              onClick={() => toggleTag(topic)}
            >
              {topic}
            </button>
          ))}
        </div>
        {voiceState !== "idle" && (
          <p className="capture-note">{voiceState === "listening" ? "正在听写..." : "语音已经转成文字，可以直接保存。"}</p>
        )}
      </section>

      <section className={`ai-followup-card ${memory.fragments.length <= 1 ? "is-active" : ""}`}>
        <MessageCircle size={20} aria-hidden="true" />
        <div>
          <span>AI 追问</span>
          <h2>{memory.fragments.length <= 1 ? "再补一点，今天会更有画面" : "可以继续给今天加边角料"}</h2>
          <div className="followup-list" aria-label="可补充的问题">
            {followUpQuestions.map((question) => (
              <button key={question} type="button" onClick={() => handleFollowUpQuestion(question)}>
                {question}
              </button>
            ))}
          </div>
        </div>
      </section>

      {deleted && (
        <div className="undo-toast" role="status">
          <span>刚删掉了一格</span>
          <button type="button" onClick={handleUndoDelete}>
            撤销
          </button>
        </div>
      )}

      <section className="storyboard-section" aria-labelledby="storyboard-title">
        <SectionHeader
          kicker="今日生活分镜"
          title={memory.fragments.length ? "已经留下的几格" : "今天还空着一页"}
          aside={`${memory.fragments.length} 条`}
        />
        {memory.fragments.length ? (
          <div className="storyboard-grid">
            {memory.fragments.map((fragment, index) => (
              <ComicPanel
                key={fragment.id}
                fragment={fragment}
                index={index}
                isFresh={fragment.id === recentFragmentId}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))}
          </div>
        ) : (
          <div className="empty-panel">今天还没留下片段，先丢一句也算数。</div>
        )}
        {memory.fragments.length === 1 && (
          <p className="sparse-note">这一页已经有一格了，再补一个细节，晚上的日记会更有画面。</p>
        )}
      </section>

      <section className="generation-section" aria-labelledby="generate-title">
        <SectionHeader kicker="AI 小工位" title="把今天收成作品" />
        <div className="ai-data-note" role="note">
          <Sparkles size={18} aria-hidden="true" />
          <p>生成前会读取当前日期的文字、语音转写、图片说明和标签；结果只是草稿，可以编辑，也能在「我的」里删除当天生成内容。</p>
        </div>
        <div className="generate-grid">
          <GenerateCard
            tone="diary"
            eyebrow="日记草稿"
            title={diary?.title ?? "今天的小故事"}
            body={diary?.quote ?? "正在等你多留一格。"}
            action={isGeneratingDiary ? "生成中" : "生成日记"}
            disabled={!memory.fragments.length || isGeneratingDiary}
            onAction={() => handleGenerateDiary()}
          />
          <GenerateCard
            tone="plog"
            eyebrow="Plog 手账"
            title={memory.plogOutputs[0]?.title ?? "今日手账"}
            body={
              memory.plogOutputs[0]?.caption ??
              (memory.fragments.length ? "照片和短句会排成一张图。" : "先记录一格，再把它做成手账图。")
            }
            action={memory.fragments.length ? "去制作图片" : "先记录一格"}
            disabled={!memory.fragments.length}
            onAction={() => {
              window.location.hash = "studio";
            }}
          />
        </div>
      </section>

      <section ref={diarySectionRef} className="diary-section" aria-labelledby="diary-title">
        <SectionHeader kicker="AI 日记" title={diary?.title ?? "先留下一格，再写今天"} aside={diary?.tone} />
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
        {isGeneratingDiary && <div className="diary-loading">正在把今天的小碎片排成故事...</div>}
        {!isGeneratingDiary && diary && (
          <article className="diary-paper">
            <div className="diary-summary-grid">
              {diary.summary.map((line, index) => (
                <p key={`${diary.id}-${index}`}>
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
              <p className="diary-body">{diary.body}</p>
            )}
            <blockquote>{diary.quote}</blockquote>
            <p className="emotion-tail">{diary.emotionTail}</p>
            <div className="button-row">
              <Button
                variant="secondary"
                icon={<RotateCcw size={16} aria-hidden="true" />}
                onClick={() => handleGenerateDiary(diaryTone)}
              >
                重新生成
              </Button>
              {isEditingDiary ? (
                <Button icon={<Save size={16} aria-hidden="true" />} onClick={handleSaveDiary}>
                  保存正文
                </Button>
              ) : (
                <Button variant="secondary" icon={<BookOpen size={16} aria-hidden="true" />} onClick={handleEditDiary}>
                  编辑日记
                </Button>
              )}
            </div>
          </article>
        )}
        {!isGeneratingDiary && !diary && <div className="empty-panel">这里会放今天的 AI 日记草稿。</div>}
      </section>
    </div>
  );
}
