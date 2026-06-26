import type { DayMemory, PlogOutput, RecordFragment } from "../types";
import type { PlogFontStyle } from "./plogAdvisor";

interface ExportPlogOptions {
  aspectRatio: PlogOutput["aspectRatio"];
  caption: string;
  fontStyle: PlogFontStyle;
  fragments: RecordFragment[];
  memory: DayMemory;
  style: PlogOutput["style"];
  themeColor: string;
  themeSoftColor: string;
  title: string;
}

const exportWidth = 1080;

const ratioHeights: Record<PlogOutput["aspectRatio"], number> = {
  "1:1": 1080,
  "4:5": 1350,
  "9:16": 1920,
};

const colors = {
  ink: "#1F1F1F",
  paper: "#FFFDF7",
  paperSoft: "#F7F1E7",
  coral: "#FF7A70",
  lemon: "#FFE76A",
  sky: "#8FD3FF",
  leaf: "#8DD99A",
  lilac: "#B9A7FF",
  gray: "#6F6A61",
  line: "#DDD6C8",
  white: "#FFFFFF",
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    if (!src.startsWith("data:")) {
      image.crossOrigin = "anonymous";
    }
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });

const roundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) => {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
};

const drawCard = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  fill = colors.paper,
  radius = 18,
) => {
  ctx.save();
  roundedRect(ctx, x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = colors.ink;
  ctx.stroke();
  ctx.restore();
};

const drawCoverImage = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  const scale = Math.max(width / image.width, height / image.height);
  const sourceWidth = width / scale;
  const sourceHeight = height / scale;
  const sourceX = (image.width - sourceWidth) / 2;
  const sourceY = (image.height - sourceHeight) / 2;
  ctx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
};

const organicStickerPath = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  ctx.beginPath();
  ctx.moveTo(x + width * 0.14, y + height * 0.08);
  ctx.bezierCurveTo(x + width * 0.38, y - height * 0.03, x + width * 0.74, y + height * 0.02, x + width * 0.91, y + height * 0.18);
  ctx.bezierCurveTo(x + width * 1.03, y + height * 0.38, x + width * 0.96, y + height * 0.72, x + width * 0.82, y + height * 0.88);
  ctx.bezierCurveTo(x + width * 0.62, y + height * 1.03, x + width * 0.28, y + height * 0.98, x + width * 0.10, y + height * 0.78);
  ctx.bezierCurveTo(x - width * 0.04, y + height * 0.58, x - width * 0.02, y + height * 0.22, x + width * 0.14, y + height * 0.08);
  ctx.closePath();
};

const drawStickerImage = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  ctx.save();
  ctx.shadowColor = "rgba(31,31,31,0.22)";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 20;
  ctx.shadowOffsetY = 22;
  organicStickerPath(ctx, x, y, width, height);
  ctx.fillStyle = colors.white;
  ctx.fill();
  ctx.restore();

  ctx.save();
  organicStickerPath(ctx, x, y, width, height);
  ctx.clip();
  drawCoverImage(ctx, image, x, y, width, height);
  ctx.restore();

  ctx.save();
  ctx.lineJoin = "round";
  organicStickerPath(ctx, x, y, width, height);
  ctx.lineWidth = 30;
  ctx.strokeStyle = colors.white;
  ctx.stroke();
  organicStickerPath(ctx, x, y, width, height);
  ctx.lineWidth = 7;
  ctx.strokeStyle = colors.ink;
  ctx.stroke();
  ctx.restore();
};

const drawSubjectCutoutImage = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  ctx.save();
  ctx.filter =
    "drop-shadow(0 0 14px #FFFFFF) drop-shadow(0 0 26px #FFFFFF) drop-shadow(10px 12px 0 #1F1F1F)";
  drawCoverImage(ctx, image, x, y, width, height);
  ctx.restore();

  ctx.save();
  drawCoverImage(ctx, image, x, y, width, height);
  ctx.restore();
};

const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
) => {
  const chars = Array.from(text);
  const lines: string[] = [];
  let line = "";

  chars.forEach((char) => {
    const testLine = `${line}${char}`;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = char;
    } else {
      line = testLine;
    }
  });
  if (line) lines.push(line);

  lines.slice(0, maxLines).forEach((item, index) => {
    const suffix = index === maxLines - 1 && lines.length > maxLines ? "..." : "";
    ctx.fillText(`${item}${suffix}`, x, y + index * lineHeight);
  });

  return y + Math.min(lines.length, maxLines) * lineHeight;
};

const drawPanelImageOrText = async (
  ctx: CanvasRenderingContext2D,
  fragment: RecordFragment,
  x: number,
  y: number,
  width: number,
  height: number,
  filter = "none",
) => {
  const media = fragment.media?.[0];
  drawCard(ctx, x, y, width, height, colors.paperSoft, 14);
  ctx.save();
  roundedRect(ctx, x + 12, y + 12, width - 24, height - 94, 12);
  ctx.clip();
  if (media) {
    try {
      const image = await loadImage(media.url);
      ctx.filter = filter;
      drawCoverImage(ctx, image, x + 12, y + 12, width - 24, height - 94);
      ctx.filter = "none";
    } catch {
      ctx.fillStyle = colors.sky;
      ctx.fillRect(x + 12, y + 12, width - 24, height - 94);
    }
  } else {
    ctx.fillStyle = colors.lemon;
    ctx.fillRect(x + 12, y + 12, width - 24, height - 94);
  }
  ctx.restore();

  ctx.fillStyle = colors.ink;
  ctx.font = "700 28px system-ui, sans-serif";
  wrapText(ctx, fragment.aiSummary || fragment.text, x + 20, y + height - 58, width - 40, 32, 2);
};

const fontFamilyFor = (fontStyle: PlogFontStyle) => {
  if (fontStyle === "note") return `"Comic Sans MS", "Segoe Print", system-ui, sans-serif`;
  return `system-ui, sans-serif`;
};

const titleWeightFor = (fontStyle: PlogFontStyle) => (fontStyle === "poster" ? 950 : 900);

const drawHeader = (
  ctx: CanvasRenderingContext2D,
  memory: DayMemory,
  title: string,
  caption: string,
  fontStyle: PlogFontStyle,
) => {
  const fontFamily = fontFamilyFor(fontStyle);
  ctx.fillStyle = colors.ink;
  ctx.font = `${titleWeightFor(fontStyle)} ${fontStyle === "poster" ? 62 : 54}px ${fontFamily}`;
  wrapText(ctx, title, 70, 94, 820, 60, 2);
  ctx.fillStyle = colors.gray;
  ctx.font = `700 28px ${fontFamily}`;
  ctx.fillText(memory.displayDate, 70, 178);
  wrapText(ctx, caption, 70, 220, 840, 36, 2);
};

export const exportPlogImage = async ({
  aspectRatio,
  caption,
  fontStyle,
  fragments,
  memory,
  style,
  themeColor,
  themeSoftColor,
  title,
}: ExportPlogOptions) => {
  const canvas = document.createElement("canvas");
  canvas.width = exportWidth;
  canvas.height = ratioHeights[aspectRatio];
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas is not available.");
  }

  const selected = fragments.length ? fragments.slice(0, 6) : memory.fragments.slice(0, 6);

  ctx.fillStyle =
    style === "cutout"
      ? themeColor
      : style === "filter"
        ? themeSoftColor
        : style === "commentary"
          ? themeSoftColor
          : colors.paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(31,31,31,0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  drawHeader(ctx, memory, title, caption, fontStyle);

  if (style === "cutout") {
    const primary = selected[0];
    if (primary?.media?.[0]) {
      const image = await loadImage(primary.media[0].url);
      if (primary.media[0].isCutout) {
        drawSubjectCutoutImage(ctx, image, 140, 300, 800, aspectRatio === "9:16" ? 720 : 560);
      } else {
        drawStickerImage(ctx, image, 140, 300, 800, aspectRatio === "9:16" ? 720 : 560);
      }
    } else if (primary) {
      drawCard(ctx, 160, 320, 760, 440, colors.white, 28);
      ctx.fillStyle = colors.ink;
      ctx.font = `900 48px ${fontFamilyFor(fontStyle)}`;
      wrapText(ctx, primary.scene, 230, 490, 600, 56, 3);
    }
    const noteY = aspectRatio === "9:16" ? 1120 : 920;
    selected.slice(0, 3).forEach((fragment, index) => {
      drawCard(ctx, 120 + index * 250, noteY, 220, 120, index === 1 ? themeSoftColor : colors.paper, 16);
      ctx.fillStyle = colors.ink;
      ctx.font = `800 24px ${fontFamilyFor(fontStyle)}`;
      wrapText(ctx, fragment.aiSummary, 142 + index * 250, noteY + 45, 176, 30, 2);
    });
  } else if (style === "filter") {
    const cols = 2;
    const panelWidth = 430;
    const panelHeight = aspectRatio === "9:16" ? 420 : 330;
    for (let index = 0; index < Math.min(selected.length, 4); index += 1) {
      const row = Math.floor(index / cols);
      const col = index % cols;
      await drawPanelImageOrText(ctx, selected[index], 70 + col * 500, 310 + row * (panelHeight + 34), panelWidth, panelHeight, "sepia(0.2) saturate(0.85) contrast(1.06)");
    }
  } else if (style === "commentary") {
    for (let index = 0; index < Math.min(selected.length, 4); index += 1) {
      const y = 310 + index * 210;
      await drawPanelImageOrText(ctx, selected[index], 70, y, 330, 180, "none");
      drawCard(ctx, 430, y, 580, 180, index % 2 ? colors.paper : themeSoftColor, 16);
      ctx.fillStyle = colors.ink;
      ctx.font = `900 30px ${fontFamilyFor(fontStyle)}`;
      ctx.fillText(selected[index].scene, 460, y + 52);
      ctx.font = `700 26px ${fontFamilyFor(fontStyle)}`;
      wrapText(ctx, selected[index].text || selected[index].aiSummary, 460, y + 94, 500, 34, 2);
    }
  } else {
    const cols = aspectRatio === "9:16" ? 1 : 2;
    const panelWidth = cols === 1 ? 940 : 455;
    const panelHeight = aspectRatio === "1:1" ? 330 : 390;
    for (let index = 0; index < Math.min(selected.length, cols === 1 ? 4 : 6); index += 1) {
      const row = Math.floor(index / cols);
      const col = index % cols;
      await drawPanelImageOrText(ctx, selected[index], 70 + col * 485, 310 + row * (panelHeight + 30), panelWidth, panelHeight);
    }
  }

  ctx.fillStyle = colors.ink;
  ctx.font = `800 24px ${fontFamilyFor(fontStyle)}`;
  ctx.fillText("MemoLife", 70, canvas.height - 60);
  ctx.fillStyle = colors.gray;
  ctx.fillText("made from today's fragments", 220, canvas.height - 60);

  return canvas.toDataURL("image/png");
};
