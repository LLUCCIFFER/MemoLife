import type { DayMemory } from "../types";

export interface HabitStats {
  recordedDays: number;
  streakDays: number;
  diaryCount: number;
  plogCount: number;
}

export interface GentleNudge {
  eyebrow: string;
  title: string;
  body: string;
  action: string;
}

const dayMs = 24 * 60 * 60 * 1000;

const toUtcDay = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};

export const getHabitStats = (memories: DayMemory[]): HabitStats => {
  const recordedMemories = memories.filter((memory) => memory.fragments.length > 0);
  const recordedDates = Array.from(new Set(recordedMemories.map((memory) => memory.date))).sort((a, b) =>
    b.localeCompare(a),
  );
  let streakDays = 0;
  let previousDay = 0;

  for (const date of recordedDates) {
    const currentDay = toUtcDay(date);
    if (!streakDays) {
      streakDays = 1;
      previousDay = currentDay;
      continue;
    }
    if (previousDay - currentDay === dayMs) {
      streakDays += 1;
      previousDay = currentDay;
      continue;
    }
    break;
  }

  return {
    recordedDays: recordedMemories.length,
    streakDays,
    diaryCount: memories.reduce((count, memory) => count + memory.diaryVersions.length, 0),
    plogCount: memories.reduce((count, memory) => count + memory.plogOutputs.length, 0),
  };
};

export const getGentleNudge = (memory: DayMemory, hasDiary: boolean): GentleNudge => {
  if (!memory.fragments.length) {
    return {
      eyebrow: "今天还很轻",
      title: "先留一句也算开始",
      body: "不用写完整日记。一个念头、一张图，或者一句吐槽，都能成为今天的小格子。",
      action: "去记一格",
    };
  }

  if (memory.fragments.length === 1) {
    return {
      eyebrow: "画面还差一点",
      title: "再补一个细节，晚上更好写",
      body: "可以补一句地点、味道、声音，或者当时冒出来的第一反应。",
      action: "补一格",
    };
  }

  if (!hasDiary) {
    return {
      eyebrow: "晚间整理",
      title: "今天已经够写成一页了",
      body: "让 AI 把这些片段排成一篇小日记，先当草稿，之后还能手动改。",
      action: "整理今天",
    };
  }

  return {
    eyebrow: "今日已成页",
    title: "小格子已经收好",
    body: "今天的片段和日记都在这里，想做成图片时可以去制作页继续排版。",
    action: "回看日记",
  };
};

export const getFollowUpQuestions = (memory: DayMemory) => {
  if (!memory.fragments.length) {
    return ["刚才最想留住的一幕是什么？", "有没有一句今天会想再看见的话？"];
  }

  if (memory.fragments.length === 1) {
    const fragment = memory.fragments[0];
    if (fragment.tags.includes("食物")) {
      return ["第一口是什么感觉？", "这顿饭最想给几分？"];
    }
    if (fragment.tags.includes("风景")) {
      return ["当时的光线像什么？", "如果给这张图起名，会叫什么？"];
    }
    if (fragment.tags.includes("idea")) {
      return ["这个 idea 是被什么触发的？", "下一步可以试一个什么小动作？"];
    }
    if (fragment.tags.includes("drama")) {
      return ["最精彩的一句台词是什么？", "这件事现在回看像哪一格漫画？"];
    }
    return ["当时在哪里？", "这个片段最值得记住的细节是什么？"];
  }

  if (!memory.diaryVersions.length) {
    return ["今天最像标题的片段是哪一个？", "有没有一句话能当今天的收尾？"];
  }

  return ["还想给今天补一张图吗？", "哪一格最适合做成 plog 封面？"];
};
