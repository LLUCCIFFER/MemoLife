import type { DayMemory, PlogOutput, RecordFragment } from "../types";
import type { PlogFontStyle, PlogLayoutPreset } from "./plogAdvisor";

interface ExportPlogOptions {
  aspectRatio: PlogOutput["aspectRatio"];
  caption: string;
  fontStyle: PlogFontStyle;
  fragments: RecordFragment[];
  layoutPreset: PlogLayoutPreset;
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

const drawTape = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, rotation = -0.08) => {
  ctx.save();
  ctx.translate(x + width / 2, y + 16);
  ctx.rotate(rotation);
  ctx.fillStyle = "rgba(255,255,255,0.74)";
  ctx.fillRect(-width / 2, -16, width, 32);
  ctx.strokeStyle = "rgba(31,31,31,0.38)";
  ctx.lineWidth = 3;
  ctx.strokeRect(-width / 2, -16, width, 32);
  ctx.restore();
};

const drawPill = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, fill = colors.lemon) => {
  const width = Math.max(118, ctx.measureText(text).width + 44);
  roundedRect(ctx, x, y, width, 46, 23);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = colors.ink;
  ctx.stroke();
  ctx.fillStyle = colors.ink;
  ctx.font = "900 22px system-ui, sans-serif";
  ctx.fillText(text, x + 22, y + 30);
  return width;
};

const drawSoftGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  ctx.strokeStyle = "rgba(31,31,31,0.075)";
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
};

const drawImageCard = async (
  ctx: CanvasRenderingContext2D,
  fragment: RecordFragment,
  x: number,
  y: number,
  width: number,
  height: number,
  options: { caption?: boolean; fill?: string; filter?: string; label?: string; radius?: number } = {},
) => {
  const radius = options.radius ?? 22;
  drawCard(ctx, x, y, width, height, options.fill ?? colors.white, radius);
  const media = fragment.media?.[0];
  const imageHeight = options.caption === false ? height - 26 : Math.max(120, height - 118);
  ctx.save();
  roundedRect(ctx, x + 18, y + 18, width - 36, imageHeight, radius - 6);
  ctx.clip();
  if (media) {
    try {
      const image = await loadImage(media.url);
      ctx.filter = options.filter ?? "none";
      drawCoverImage(ctx, image, x + 18, y + 18, width - 36, imageHeight);
      ctx.filter = "none";
    } catch {
      ctx.fillStyle = colors.sky;
      ctx.fillRect(x + 18, y + 18, width - 36, imageHeight);
    }
  } else {
    ctx.fillStyle = colors.lemon;
    ctx.fillRect(x + 18, y + 18, width - 36, imageHeight);
  }
  ctx.restore();

  if (options.label) {
    ctx.font = "900 20px system-ui, sans-serif";
    drawPill(ctx, options.label, x + 32, y + 32, colors.white);
  }

  if (options.caption !== false) {
    ctx.fillStyle = colors.ink;
    ctx.font = "900 24px system-ui, sans-serif";
    ctx.fillText(fragment.scene, x + 24, y + height - 70);
    ctx.font = "700 22px system-ui, sans-serif";
    wrapText(ctx, fragment.aiSummary || fragment.text, x + 24, y + height - 36, width - 48, 26, 2);
  }
};

const drawFooter = (ctx: CanvasRenderingContext2D, canvasHeight: number, themeColor: string) => {
  ctx.font = "900 24px system-ui, sans-serif";
  drawPill(ctx, "MemoLife", 70, canvasHeight - 96, themeColor);
  ctx.fillStyle = colors.gray;
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.fillText("made from today's fragments", 250, canvasHeight - 66);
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
  layoutPreset,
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

  const selected = fragments.slice(0, 6);

  ctx.fillStyle =
    layoutPreset === "scrapbook"
      ? themeSoftColor
      : layoutPreset === "magazine"
        ? colors.paper
        : layoutPreset === "grid"
          ? themeSoftColor
          : colors.paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawSoftGrid(ctx, canvas.width, canvas.height);

  drawHeader(ctx, memory, title, caption, fontStyle);

  if (layoutPreset === "scrapbook") {
    const primary = selected[0];
    if (primary?.media?.[0]) {
      const image = await loadImage(primary.media[0].url);
      if (primary.media[0].isCutout) {
        drawSubjectCutoutImage(ctx, image, 130, 310, 820, aspectRatio === "9:16" ? 760 : 590);
      } else {
        drawStickerImage(ctx, image, 130, 310, 820, aspectRatio === "9:16" ? 760 : 590);
      }
    } else if (primary) {
      drawCard(ctx, 160, 320, 760, 440, colors.white, 28);
      ctx.fillStyle = colors.ink;
      ctx.font = `900 48px ${fontFamilyFor(fontStyle)}`;
      wrapText(ctx, primary.scene, 230, 490, 600, 56, 3);
    }
    drawTape(ctx, 155, 290, 230, -0.1);
    const noteY = aspectRatio === "9:16" ? 1130 : 930;
    selected.slice(0, 4).forEach((fragment, index) => {
      drawCard(ctx, 90 + (index % 2) * 455, noteY + Math.floor(index / 2) * 148, 405, 118, index % 2 ? themeColor : colors.paper, 16);
      ctx.fillStyle = colors.ink;
      ctx.font = `900 23px ${fontFamilyFor(fontStyle)}`;
      ctx.fillText(fragment.scene, 120 + (index % 2) * 455, noteY + 44 + Math.floor(index / 2) * 148);
      ctx.font = `700 22px ${fontFamilyFor(fontStyle)}`;
      wrapText(ctx, fragment.aiSummary, 120 + (index % 2) * 455, noteY + 78 + Math.floor(index / 2) * 148, 340, 26, 2);
    });
  } else if (layoutPreset === "grid") {
    const cols = 2;
    const panelWidth = 438;
    const panelHeight = aspectRatio === "1:1" ? 306 : 372;
    for (let index = 0; index < Math.min(selected.length, 6); index += 1) {
      const row = Math.floor(index / cols);
      const col = index % cols;
      await drawImageCard(ctx, selected[index], 70 + col * 502, 310 + row * (panelHeight + 34), panelWidth, panelHeight, {
        filter: "sepia(0.16) saturate(0.9) contrast(1.08)",
        label: `0${index + 1}`,
      });
    }
  } else if (layoutPreset === "magazine") {
    const primary = selected[0];
    if (primary) {
      await drawImageCard(ctx, primary, 70, 300, 940, 520, {
        caption: false,
        fill: themeSoftColor,
        filter: style === "filter" ? "sepia(0.16) saturate(0.9) contrast(1.08)" : "none",
      });
      drawTape(ctx, 735, 282, 190, 0.08);
      drawCard(ctx, 108, 650, 650, 210, colors.paper, 20);
      ctx.fillStyle = colors.ink;
      ctx.font = `950 42px ${fontFamilyFor(fontStyle)}`;
      wrapText(ctx, primary.scene, 140, 708, 560, 46, 1);
      ctx.font = `800 28px ${fontFamilyFor(fontStyle)}`;
      wrapText(ctx, primary.aiSummary || primary.text, 140, 760, 560, 34, 3);
    }
    for (let index = 0; index < Math.min(selected.length, 4); index += 1) {
      const y = 900 + index * 154;
      if (y > canvas.height - 190) break;
      drawCard(ctx, 70, y, 940, 128, index % 2 ? colors.paper : themeSoftColor, 18);
      ctx.fillStyle = colors.ink;
      ctx.font = `950 26px ${fontFamilyFor(fontStyle)}`;
      ctx.fillText(`${index + 1}. ${selected[index].scene}`, 105, y + 47);
      ctx.font = `700 24px ${fontFamilyFor(fontStyle)}`;
      wrapText(ctx, selected[index].text || selected[index].aiSummary, 105, y + 84, 850, 28, 2);
    }
  } else {
    const railX = 88;
    const panelWidth = 860;
    const panelHeight = aspectRatio === "9:16" ? 248 : 210;
    for (let index = 0; index < Math.min(selected.length, 5); index += 1) {
      const y = 315 + index * (panelHeight + 34);
      if (y > canvas.height - 190) break;
      ctx.fillStyle = themeColor;
      ctx.beginPath();
      ctx.arc(railX, y + 44, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 5;
      ctx.stroke();
      if (index < Math.min(selected.length, 5) - 1) {
        ctx.beginPath();
        ctx.moveTo(railX, y + 72);
        ctx.lineTo(railX, y + panelHeight + 28);
        ctx.stroke();
      }
      await drawImageCard(ctx, selected[index], 130, y, panelWidth, panelHeight, {
        fill: index % 2 ? colors.paper : themeSoftColor,
        label: selected[index].createdAt,
      });
    }
  }

  drawFooter(ctx, canvas.height, themeColor);

  return canvas.toDataURL("image/png");
};
