import type { DayMemory, DiaryVersion } from "../types";
import { buildDiaryPrompt, generateDiary, type DiaryTone } from "./diaryGenerator";
import { hasCloudAIConfig, readAISettings } from "./aiSettings";

interface DiaryJSON {
  body: string;
  emotionTail: string;
  quote: string;
  summary: string[];
  title: string;
}

interface GenerateDiaryResult {
  diary: DiaryVersion;
  message: string;
  source: "ai" | "local";
}

const diarySchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    summary: {
      type: "array",
      items: { type: "string" },
      minItems: 3,
      maxItems: 3,
    },
    body: { type: "string" },
    quote: { type: "string" },
    emotionTail: { type: "string" },
  },
  required: ["title", "summary", "body", "quote", "emotionTail"],
};

const extractOutputText = (response: unknown) => {
  const data = response as {
    output?: Array<{ content?: Array<{ text?: string; type?: string }> }>;
    output_text?: string;
  };

  if (typeof data.output_text === "string") return data.output_text;
  return (
    data.output
      ?.flatMap((item) => item.content ?? [])
      .map((content) => content.text)
      .find((text): text is string => typeof text === "string" && text.trim().length > 0) ?? ""
  );
};

const normalizeDiary = (value: Partial<DiaryJSON>, tone: DiaryTone, model: string): DiaryVersion => ({
  id: `diary-${Date.now()}`,
  title: value.title?.trim() || "今天的小故事",
  tone,
  summary: (value.summary?.filter(Boolean).slice(0, 3) ?? []).concat(["", "", ""]).slice(0, 3),
  body: value.body?.trim() || "今天留下了几段值得回看的记录。",
  quote: value.quote?.trim() || "写清楚一点，未来就容易想起来。",
  emotionTail: value.emotionTail?.trim() || "今天的情绪已经被好好收起来。",
  source: "ai",
  model,
});

const localResult = (memory: DayMemory, tone: DiaryTone, message: string): GenerateDiaryResult => ({
  diary: { ...generateDiary(memory, tone), source: "local" },
  message,
  source: "local",
});

export const generateDiaryWithAI = async (memory: DayMemory, tone: DiaryTone): Promise<GenerateDiaryResult> => {
  const settings = readAISettings();

  if (!hasCloudAIConfig(settings)) {
    return localResult(memory, tone, "未配置云端 AI，已生成本地日记草稿。");
  }

  const prompt = buildDiaryPrompt(memory, tone);
  const endpoint = `${settings.baseUrl.replace(/\/+$/u, "")}/responses`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${settings.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input: [
          {
            role: "system",
            content:
              "你是 MemoLife 的日记写作助手。只使用用户记录中的事实，写得自然、具体、轻松，避免模板腔和过度升华。输出必须是符合 schema 的 JSON。",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        model: settings.model,
        temperature: 0.72,
        text: {
          format: {
            type: "json_schema",
            name: "memolife_diary",
            schema: diarySchema,
            strict: true,
          },
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`AI request failed: ${response.status}`);
    }

    const payload = await response.json();
    const outputText = extractOutputText(payload);
    const parsed = JSON.parse(outputText) as DiaryJSON;

    return {
      diary: normalizeDiary(parsed, tone, settings.model),
      message: `AI 日记生成好了（${settings.model}）。`,
      source: "ai",
    };
  } catch {
    return localResult(memory, tone, "云端 AI 暂时不可用，已生成本地日记草稿。");
  }
};
