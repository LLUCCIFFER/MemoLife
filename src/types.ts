export type RecordType = "text" | "voice" | "image" | "mixed";

export type Mood = "开心" | "灵感" | "好吃" | "吐槽" | "路过" | "安静";

export interface MediaAsset {
  id: string;
  alt: string;
  url: string;
  palette: "sky" | "coral" | "leaf" | "lemon" | "lilac";
  isCutout?: boolean;
}

export interface RecordFragment {
  id: string;
  createdAt: string;
  type: RecordType;
  text: string;
  transcript?: string;
  media?: MediaAsset[];
  mood: Mood;
  scene: string;
  tags: string[];
  aiSummary: string;
}

export interface DiaryVersion {
  id: string;
  title: string;
  tone: "可爱吐槽" | "温柔叙事" | "电影旁白" | "简短清爽";
  summary: string[];
  body: string;
  quote: string;
  emotionTail: string;
  source?: "ai" | "local";
  model?: string;
}

export interface PlogOutput {
  id: string;
  style: "comic" | "cutout" | "filter" | "commentary";
  aspectRatio: "1:1" | "4:5" | "9:16";
  title: string;
  caption: string;
  createdAt?: string;
  imageDataUrl?: string;
}

export interface DayMemory {
  date: string;
  displayDate: string;
  dayTitle: string;
  dayMood: string;
  fragments: RecordFragment[];
  diaryVersions: DiaryVersion[];
  selectedDiaryId: string;
  plogOutputs: PlogOutput[];
  topics: string[];
}
