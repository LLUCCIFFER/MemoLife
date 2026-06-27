import type { DayMemory, PlogOutput, RecordFragment } from "../types";

export type PlogThemeId = "lemon" | "sky" | "coral" | "leaf" | "lilac";
export type PlogFontStyle = "clean" | "note" | "poster" | "serif" | "mono";
export type PlogLayoutPreset = "scrapbook" | "grid" | "magazine" | "film";

export interface PlogTheme {
  id: PlogThemeId;
  label: string;
  hex: string;
  softHex: string;
}

export interface PlogRecommendation {
  reason: string;
  style: PlogOutput["style"];
}

export const plogThemes: PlogTheme[] = [
  { id: "lemon", label: "柠檬", hex: "#FFE76A", softHex: "#FFF7C9" },
  { id: "sky", label: "天空", hex: "#8FD3FF", softHex: "#E7F4FF" },
  { id: "coral", label: "珊瑚", hex: "#FF7A70", softHex: "#FFF1EE" },
  { id: "leaf", label: "叶子", hex: "#8DD99A", softHex: "#ECFAEF" },
  { id: "lilac", label: "紫丁香", hex: "#B9A7FF", softHex: "#F1EDFF" },
];

export const plogFontStyles: Array<{ id: PlogFontStyle; label: string; description: string }> = [
  { id: "clean", label: "清爽", description: "适合日常 plog" },
  { id: "note", label: "手账", description: "像贴在边上的批注" },
  { id: "poster", label: "海报", description: "标题更醒目" },
  { id: "serif", label: "杂志", description: "更像拼贴标题" },
  { id: "mono", label: "打字机", description: "适合日期和碎碎念" },
];

export const plogLayoutPresets: Array<{
  aspectRatio: PlogOutput["aspectRatio"];
  description: string;
  fontStyle: PlogFontStyle;
  id: PlogLayoutPreset;
  label: string;
  style: PlogOutput["style"];
  themeId: PlogThemeId;
}> = [
  {
    aspectRatio: "4:5",
    description: "大主图、贴纸边、手写短评，适合一张好照片做封面。",
    fontStyle: "note",
    id: "scrapbook",
    label: "贴纸手账",
    style: "cutout",
    themeId: "lemon",
  },
  {
    aspectRatio: "1:1",
    description: "均衡网格、统一色调，适合多图日常 plog。",
    fontStyle: "clean",
    id: "grid",
    label: "干净拼图",
    style: "filter",
    themeId: "sky",
  },
  {
    aspectRatio: "4:5",
    description: "海报标题、主图压场、短评排版，适合食物和吐槽。",
    fontStyle: "poster",
    id: "magazine",
    label: "杂志短评",
    style: "commentary",
    themeId: "coral",
  },
  {
    aspectRatio: "9:16",
    description: "竖向分镜、时间标签，适合一整天的故事流。",
    fontStyle: "clean",
    id: "film",
    label: "胶片分镜",
    style: "comic",
    themeId: "lilac",
  },
];

const includesAny = (value: string, words: string[]) => words.some((word) => value.includes(word));

const pick = (items: string[], variant = 0) => {
  const clean = items.map((item) => item.trim()).filter(Boolean);
  return clean.length ? clean[Math.abs(variant) % clean.length] : "";
};

const compact = (text: string, max = 26) => {
  const clean = text.trim().replace(/[。！？!?；;，,、\s]+$/u, "");
  return clean.length > max ? `${clean.slice(0, max)}...` : clean;
};

export const getSelectedDiary = (memory: DayMemory) =>
  memory.diaryVersions.find((diary) => diary.id === memory.selectedDiaryId) ??
  memory.diaryVersions[memory.diaryVersions.length - 1];

export const getPlogKeywords = (memory: DayMemory, fragments: RecordFragment[]) => {
  const candidates = fragments.flatMap((fragment) => [fragment.scene, fragment.mood, ...fragment.tags]);
  const fallback = memory.topics.length ? memory.topics : ["生活分镜"];
  return Array.from(new Set(candidates.filter(Boolean))).slice(0, 5).concat(fallback).slice(0, 5);
};

export const buildPlogCopy = (
  memory: DayMemory,
  fragments: RecordFragment[],
  style: PlogOutput["style"],
  variant = 0,
) => {
  const diary = getSelectedDiary(memory);
  const scenes = fragments.map((fragment) => fragment.scene).filter(Boolean);
  const keywords = getPlogKeywords(memory, fragments);
  const firstKeyword = keywords[0] ?? "今日";
  const firstScene = scenes[0] ?? firstKeyword;
  const secondScene = scenes[1];
  const firstSummary = fragments[0]?.aiSummary ?? fragments[0]?.text ?? "";
  const sceneLine = scenes.slice(0, 3).join("、");
  const summaryLine = fragments
    .slice(0, 3)
    .map((fragment) => compact(fragment.aiSummary || fragment.text, 18))
    .filter(Boolean)
    .join(" / ");

  const titleCandidates: Record<PlogOutput["style"], string[]> = {
    comic: [
      diary?.title ?? "",
      `${firstScene}和今天的小格子`,
      sceneLine ? `${sceneLine}这一页` : memory.dayTitle,
      `${memory.displayDate}生活分镜`,
    ],
    cutout: [
      `${firstScene}贴纸时刻`,
      `${firstKeyword}主图日记`,
      diary?.title ?? "",
      `${memory.displayDate}小封面`,
    ],
    filter: [
      `${firstKeyword}色调日记`,
      sceneLine ? `${sceneLine}同一色温` : `${memory.displayDate}色调日记`,
      `${memory.dayTitle} · filter`,
      diary?.title ?? "",
    ],
    commentary: [
      `${firstKeyword}短评`,
      secondScene ? `${firstScene} / ${secondScene}` : `${firstScene}小评`,
      `${memory.displayDate}随手评`,
      diary?.title ?? "",
    ],
  };

  const captionCandidates: Record<PlogOutput["style"], string[]> = {
    comic: [
      sceneLine ? `${sceneLine}，串成今天的几格。` : "把今天排成几格小画面。",
      summaryLine ? `${summaryLine}。` : "",
      diary?.quote ?? "",
      firstSummary ? `${compact(firstSummary, 32)}，留作今天的开场。` : "",
    ],
    cutout: [
      firstSummary ? `${compact(firstSummary, 30)}，适合做主图。` : "",
      `${firstScene}放大一点，今天就有了封面。`,
      diary?.quote ?? "",
      sceneLine ? `${sceneLine}，贴成一张轻手账。` : "",
    ],
    filter: [
      sceneLine ? `${sceneLine}，统一成今天的颜色。` : "",
      diary?.quote ?? "",
      summaryLine ? `${summaryLine}。` : "",
      `${memory.dayMood}，用同一层滤镜收起来。`,
    ],
    commentary: [
      firstSummary ? `${compact(firstSummary, 32)}，今天先这样评。` : "",
      sceneLine ? `${sceneLine}，每一格都配一句话。` : "",
      diary?.quote ?? "",
      `${firstKeyword}值得单独写一行。`,
    ],
  };

  return {
    caption: pick(captionCandidates[style], variant + 1) || "先留下一格，再把它做成手账图。",
    keywords,
    title: pick(titleCandidates[style], variant) || memory.dayTitle || "今日生活分镜",
  };
};

export const recommendPlogStyle = (fragments: RecordFragment[]): PlogRecommendation => {
  const selected = fragments.filter(Boolean);
  const searchable = selected
    .flatMap((fragment) => [fragment.text, fragment.scene, fragment.mood, fragment.aiSummary, ...fragment.tags])
    .join(" ");
  const photoCount = selected.filter((fragment) => fragment.media?.length).length;

  if (selected.length >= 3) {
    return { style: "comic", reason: "今天片段够多，适合排成漫画分镜。" };
  }

  if (includesAny(searchable, ["食物", "早餐", "晚饭", "好吃", "难吃", "饭", "汤", "贝果", "drama", "吐槽"])) {
    return { style: "commentary", reason: "这里有食物或吐槽内容，文字评论式会更有梗。" };
  }

  if (includesAny(searchable, ["风景", "路上", "街角", "光影", "通勤", "旅行", "展览"])) {
    return { style: "filter", reason: "这里偏风景/路上观察，统一滤镜会更像 plog 封面。" };
  }

  if (photoCount === 1) {
    return { style: "cutout", reason: "只有一张主图时，AI 抠图描边更容易突出重点。" };
  }

  return { style: "comic", reason: "默认用生活分镜，把小片段串起来。" };
};
