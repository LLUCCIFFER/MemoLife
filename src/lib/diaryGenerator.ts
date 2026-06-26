import type { DayMemory, DiaryVersion, RecordFragment } from "../types";

export type DiaryTone = DiaryVersion["tone"];

export const diaryTones: DiaryTone[] = ["可爱吐槽", "温柔叙事", "电影旁白", "简短清爽"];

interface ToneProfile {
  title: (memory: DayMemory, fragments: RecordFragment[]) => string;
  summary: (fragment: RecordFragment, index: number) => string;
  body: (memory: DayMemory, fragments: RecordFragment[]) => string;
  quote: (memory: DayMemory, fragments: RecordFragment[]) => string;
  emotionTail: (memory: DayMemory, fragments: RecordFragment[]) => string;
  promptInstruction: string;
}

const sourceText = (fragment: RecordFragment) => fragment.text.trim() || fragment.aiSummary;

const clipped = (text: string, max = 34) => {
  const clean = text.trim();
  return clean.length > max ? `${clean.slice(0, max)}...` : clean;
};

const cleanClause = (text: string) => text.trim().replace(/[。！？!?；;，,、\s]+$/u, "");

const sceneList = (fragments: RecordFragment[]) =>
  fragments
    .map((fragment) => fragment.scene)
    .filter(Boolean)
    .slice(0, 3);

const fallbackBody =
  "今天还没有留下具体片段，所以日记先保持空白。先记一句、放一张图，或者按一下语音，都可以让这一页开始有画面。";

const joinScenes = (fragments: RecordFragment[]) => {
  const scenes = sceneList(fragments);
  if (!scenes.length) return "";
  if (scenes.length === 1) return scenes[0];
  return scenes.join("、");
};

const fragmentSentence = (fragment: RecordFragment) =>
  `${fragment.createdAt} 的${fragment.scene ? `「${fragment.scene}」` : "那一刻"}，${cleanClause(sourceText(fragment))}`;

const compactFragmentSentence = (fragment: RecordFragment) =>
  `${fragment.createdAt} ${fragment.scene}：${clipped(cleanClause(sourceText(fragment)), 42)}`;

const toneProfiles: Record<DiaryTone, ToneProfile> = {
  可爱吐槽: {
    promptInstruction: "自然、有一点朋友式吐槽，克制可爱，不要过度比喻或连续玩梗。",
    title: (_memory, fragments) => {
      const scenes = joinScenes(fragments);
      return scenes ? `${scenes}和今天的小插曲` : "今天先留一页空白";
    },
    summary: (fragment) => `${fragment.createdAt}：${fragment.aiSummary}`,
    body: (memory, fragments) => {
      if (!fragments.length) return fallbackBody;
      const [first, second, third] = fragments;
      const restCount = Math.max(fragments.length - 3, 0);
      const middle = [
        first && `${fragmentSentence(first)}。`,
        second && `后来又记下了${second.scene ? `「${second.scene}」` : "另一件小事"}：${cleanClause(sourceText(second))}。`,
        third && `到${third.createdAt}，${cleanClause(sourceText(third))}，这一下让今天多了点记忆点。`,
      ]
        .filter(Boolean)
        .join("");

      return `今天不是那种需要郑重其事总结的大日子，但它也没有随便糊弄过去。${middle}${
        restCount ? ` 还有 ${restCount} 个小片段一起留在这页里。` : ""
      }回头看，大概会觉得这天有点忙、有点碎，但还挺有生活气。`;
    },
    quote: () => "不是大事件，也能很值得一记。",
    emotionTail: (memory, fragments) =>
      fragments.length ? `今天整体像「${memory.dayMood}」，有点碎，但不空。` : "今天的情绪还没被记下来。",
  },
  温柔叙事: {
    promptInstruction: "像睡前写给自己的日记，轻一点、慢一点，但不要使用空泛鸡汤。",
    title: (_memory, fragments) => {
      const scenes = joinScenes(fragments);
      return scenes ? `把${scenes}轻轻收好` : "把今天轻轻收起来";
    },
    summary: (fragment) => `${fragment.createdAt}，${fragment.scene}被认真记了一下。`,
    body: (memory, fragments) => {
      if (!fragments.length) return fallbackBody;
      const lines = fragments
        .slice(0, 4)
        .map((fragment) => `${fragmentSentence(fragment)}。`)
        .join("");

      return `今天有几件小事被留了下来。${lines}它们单独看都不算很大，但放在一起，就把 ${memory.displayDate} 的轮廓慢慢描出来了。以后再翻到这里，应该能很快想起当时的感觉。`;
    },
    quote: () => "小事被记住以后，就不只是小事了。",
    emotionTail: (memory, fragments) =>
      fragments.length ? `今天的情绪偏向「${memory.dayMood}」，适合慢慢回看。` : "今天的情绪还在空白页里。",
  },
  电影旁白: {
    promptInstruction: "有画面感，但只轻轻借用短片感；不要每句话都写镜头、转场、字幕。",
    title: (_memory, fragments) => {
      const scenes = joinScenes(fragments);
      return scenes ? `${scenes}这一段` : "今天的空镜";
    },
    summary: (fragment, index) => `${index + 1}. ${fragment.createdAt}，${fragment.scene}。`,
    body: (memory, fragments) => {
      if (!fragments.length) return fallbackBody;
      const opening = fragments[0]
        ? `如果把今天剪成一小段，开头大概会落在${fragments[0].createdAt} 的「${fragments[0].scene}」：${cleanClause(sourceText(fragments[0]))}。`
        : "";
      const rest = fragments
        .slice(1, 4)
        .map((fragment) => `${fragment.createdAt}，${fragment.scene}继续补上这一页的画面：${cleanClause(sourceText(fragment))}。`)
        .join("");

      return `${opening}${rest}最后停在 ${memory.displayDate}，这一天没有强行变成什么大道理，只是被好好留下来了。`;
    },
    quote: () => "今天的画面不复杂，但有自己的停顿。",
    emotionTail: (memory, fragments) =>
      fragments.length ? `片尾的感觉接近「${memory.dayMood}」，轻轻收住。` : "片尾还没有内容。",
  },
  简短清爽: {
    promptInstruction: "像清爽备忘录，短句、少修饰，保留当天事实和一点感受。",
    title: (_memory, fragments) => {
      const scenes = joinScenes(fragments);
      return scenes ? `${scenes}，今天记下这些` : "今天先留白";
    },
    summary: (fragment) => compactFragmentSentence(fragment),
    body: (_memory, fragments) => {
      if (!fragments.length) return fallbackBody;
      const rows = fragments
        .slice(0, 5)
        .map((fragment) => compactFragmentSentence(fragment))
        .join("\n");

      return `${rows}\n\n今天大概就是这样。具体、真实，能想起来。`;
    },
    quote: () => "写清楚一点，未来就容易想起来。",
    emotionTail: (memory, fragments) =>
      fragments.length ? `今日状态：${memory.dayMood}。` : "今日状态：待记录。",
  },
};

export const buildDiaryPrompt = (memory: DayMemory, tone: DiaryTone) => {
  const sourceLines = memory.fragments
    .map((fragment) => `${fragment.createdAt} ${fragment.scene} ${sourceText(fragment)}`)
    .join("\n");

  return [
    "任务：根据当天记录生成一篇 MemoLife 日记。",
    `日期：${memory.displayDate}`,
    `语气：${tone}`,
    `语气要求：${toneProfiles[tone].promptInstruction}`,
    "事实边界：只能使用下方记录中的事实，不补写人物、地点、关系或结果。",
    "输出：标题、三格摘要、自然正文、今日金句、情绪尾巴。",
    "当天记录：",
    sourceLines || "暂无记录。",
  ].join("\n");
};

export const generateDiary = (memory: DayMemory, tone: DiaryTone): DiaryVersion => {
  const fragments = memory.fragments;
  const profile = toneProfiles[tone];
  const summary = fragments.length
    ? fragments.slice(0, 3).map(profile.summary)
    : ["今天还没有具体记录。", "先写一句也可以。", "这一页等你慢慢补上。"];

  while (summary.length < 3) {
    summary.push("这一格先留给等会儿发生的小事。");
  }

  return {
    id: `diary-${Date.now()}`,
    title: profile.title(memory, fragments),
    tone,
    summary: summary.slice(0, 3),
    body: profile.body(memory, fragments),
    quote: profile.quote(memory, fragments),
    emotionTail: profile.emotionTail(memory, fragments),
  };
};
