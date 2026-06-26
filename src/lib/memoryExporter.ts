import type { DayMemory, RecordFragment } from "../types";

const canvasWidth = 1080;
const canvasHeight = 1350;

const safeFilePart = (value: string) =>
  value
    .trim()
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, "-")
    .slice(0, 48);

const selectedDiaryFor = (memory: DayMemory) =>
  memory.diaryVersions.find((diary) => diary.id === memory.selectedDiaryId) ?? memory.diaryVersions[0];

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

export const downloadMemoryMarkdown = (memory: DayMemory) => {
  const diary = selectedDiaryFor(memory);
  const lines = [
    `# ${memory.displayDate} ${memory.dayTitle}`,
    "",
    `- 日期：${memory.date}`,
    `- 心情：${memory.dayMood}`,
    `- 主题：${memory.topics.length ? memory.topics.join("、") : "未归类"}`,
    `- 片段数：${memory.fragments.length}`,
    `- Plog：${memory.plogOutputs.length ? `${memory.plogOutputs.length} 张` : "暂无"}`,
    "",
    "## 今日片段",
    "",
    ...memory.fragments.flatMap((fragment, index) => [
      `### ${index + 1}. ${fragment.createdAt} · ${fragment.scene}`,
      "",
      `类型：${fragment.type} ｜ 心情：${fragment.mood} ｜ 标签：${fragment.tags.join("、") || "无"}`,
      "",
      fragment.text,
      fragment.transcript ? `\n语音转写：${fragment.transcript}` : "",
      fragment.aiSummary ? `\nAI 摘要：${fragment.aiSummary}` : "",
      "",
    ]),
    diary ? "## AI 日记" : "",
    diary ? "" : "",
    diary ? `### ${diary.title}` : "",
    diary ? "" : "",
    diary ? diary.body : "",
    diary?.quote ? `\n> ${diary.quote}` : "",
    diary?.emotionTail ? `\n${diary.emotionTail}` : "",
    "",
  ].filter((line) => line !== undefined);

  downloadBlob(
    new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }),
    `memolife-${memory.date}-${safeFilePart(memory.dayTitle)}.md`,
  );
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

const wrapText = (context: CanvasRenderingContext2D, text: string, maxWidth: number) => {
  const lines: string[] = [];
  let current = "";
  for (const char of text) {
    const next = current + char;
    if (context.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = char;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
};

const drawWrappedText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3,
) => {
  const lines = wrapText(context, text, maxWidth).slice(0, maxLines);
  lines.forEach((line, index) => context.fillText(line, x, y + index * lineHeight));
  return y + lines.length * lineHeight;
};

const drawRoundRect = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) => {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fill();
  context.stroke();
};

const paletteForFragment = (fragment: RecordFragment) => {
  const palette = fragment.media?.[0]?.palette;
  if (palette === "coral") return "#ff9f8f";
  if (palette === "sky") return "#9fd8ff";
  if (palette === "leaf") return "#b7e7b1";
  if (palette === "lilac") return "#cab7ff";
  return "#ffe66d";
};

export const exportMemoryImageCollection = async (memory: DayMemory) => {
  const canvas = document.createElement("canvas");
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");

  context.fillStyle = "#fffaf0";
  context.fillRect(0, 0, canvasWidth, canvasHeight);
  context.strokeStyle = "rgba(31, 31, 31, 0.1)";
  context.lineWidth = 2;
  for (let x = 0; x < canvasWidth; x += 36) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, canvasHeight);
    context.stroke();
  }
  for (let y = 0; y < canvasHeight; y += 36) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(canvasWidth, y);
    context.stroke();
  }

  context.strokeStyle = "#1f1f1f";
  context.lineWidth = 6;
  context.fillStyle = "#ffffff";
  drawRoundRect(context, 56, 54, canvasWidth - 112, canvasHeight - 108, 24);

  context.fillStyle = "#1f1f1f";
  context.font = "900 54px Arial, sans-serif";
  drawWrappedText(context, memory.dayTitle, 96, 148, canvasWidth - 192, 62, 2);
  context.font = "800 26px Arial, sans-serif";
  context.fillStyle = "#6d6a63";
  context.fillText(`${memory.displayDate} · ${memory.fragments.length} 个片段`, 96, 242);

  context.font = "800 24px Arial, sans-serif";
  memory.topics.slice(0, 5).forEach((topic, index) => {
    const x = 96 + index * 136;
    context.fillStyle = index % 2 ? "#cab7ff" : "#ffe66d";
    context.strokeStyle = "#1f1f1f";
    context.lineWidth = 3;
    drawRoundRect(context, x, 278, Math.min(118, context.measureText(topic).width + 38), 42, 10);
    context.fillStyle = "#1f1f1f";
    context.fillText(topic, x + 18, 307);
  });

  const fragments = memory.fragments.slice(0, 6);
  if (!fragments.length) {
    context.font = "900 42px Arial, sans-serif";
    context.fillStyle = "#6d6a63";
    context.fillText("这一天还没有留下片段。", 230, 662);
  }

  const cardWidth = 426;
  const cardHeight = 282;
  const startX = 96;
  const startY = 360;
  const gap = 36;

  for (let index = 0; index < fragments.length; index += 1) {
    const fragment = fragments[index];
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = startX + col * (cardWidth + gap);
    const y = startY + row * (cardHeight + gap);

    context.strokeStyle = "#1f1f1f";
    context.lineWidth = 5;
    context.fillStyle = paletteForFragment(fragment);
    drawRoundRect(context, x, y, cardWidth, cardHeight, 18);

    const media = fragment.media?.[0];
    if (media) {
      try {
        const image = await loadImage(media.url);
        context.save();
        context.beginPath();
        context.roundRect(x + 20, y + 54, 154, 134, 12);
        context.clip();
        context.drawImage(image, x + 20, y + 54, 154, 134);
        context.restore();
        context.strokeStyle = "#1f1f1f";
        context.lineWidth = 3;
        context.strokeRect(x + 20, y + 54, 154, 134);
      } catch {
        context.fillStyle = "#ffffff";
        context.fillRect(x + 20, y + 54, 154, 134);
      }
    }

    context.fillStyle = "#1f1f1f";
    context.font = "900 26px Arial, sans-serif";
    context.fillText(`${fragment.createdAt} · ${fragment.scene}`, x + 20, y + 34);
    context.font = "800 25px Arial, sans-serif";
    const textX = media ? x + 194 : x + 20;
    const textWidth = media ? cardWidth - 214 : cardWidth - 40;
    drawWrappedText(context, fragment.text, textX, y + 82, textWidth, 34, 4);

    context.font = "900 22px Arial, sans-serif";
    context.fillStyle = "#ffffff";
    context.strokeStyle = "#1f1f1f";
    context.lineWidth = 3;
    drawRoundRect(context, x + 20, y + cardHeight - 56, 106, 34, 8);
    context.fillStyle = "#1f1f1f";
    context.fillText(fragment.mood, x + 34, y + cardHeight - 32);
  }

  const diary = selectedDiaryFor(memory);
  if (diary) {
    context.fillStyle = "#ffffff";
    context.strokeStyle = "#1f1f1f";
    context.lineWidth = 5;
    drawRoundRect(context, 96, 1138, canvasWidth - 192, 118, 18);
    context.fillStyle = "#1f1f1f";
    context.font = "900 28px Arial, sans-serif";
    context.fillText(diary.title, 126, 1182);
    context.font = "800 23px Arial, sans-serif";
    context.fillStyle = "#6d6a63";
    drawWrappedText(context, diary.quote, 126, 1220, canvasWidth - 252, 30, 2);
  }

  await new Promise<void>((resolve) => {
    canvas.toBlob((blob) => {
      if (blob) {
        downloadBlob(blob, `memolife-${memory.date}-collection.png`);
      }
      resolve();
    }, "image/png");
  });

  return `memolife-${memory.date}-collection.png`;
};
