import type { PlogOutput } from "../types";
import type { PlogFontStyle } from "./plogAdvisor";

export type PlogEditorElementType = "image" | "text" | "sticker";
export type PlogEditorFilter = "none" | "warm" | "film" | "clean" | "mono" | "vivid";
export type PlogTextAlign = "left" | "center" | "right";
export type PlogTextEffect = "none" | "outline" | "shadow" | "highlight" | "cutout";
export type PlogStickerKind =
  | "tape"
  | "label"
  | "spark"
  | "cloud"
  | "rating"
  | "pin"
  | "star"
  | "bubble"
  | "heart"
  | "arrow"
  | "checklist"
  | "price"
  | "weather"
  | "camera"
  | "torn-paper"
  | "flower"
  | "stamp"
  | "frame"
  | "moon"
  | "ribbon"
  | "memo"
  | "noto-flower"
  | "noto-butterfly"
  | "noto-sparkles"
  | "noto-sun"
  | "noto-moon"
  | "noto-camera"
  | "noto-ticket"
  | "noto-memo"
  | "noto-pin"
  | "noto-balloon"
  | "noto-map"
  | "noto-leaf";

export interface PlogEditorElement {
  alt?: string;
  background?: string;
  color?: string;
  content?: string;
  cutout?: boolean;
  filter?: PlogEditorFilter;
  flipX?: boolean;
  flipY?: boolean;
  fontSize?: number;
  fontStyle?: PlogFontStyle;
  fontWeight?: number;
  fragmentId?: string;
  h: number;
  id: string;
  kind?: PlogStickerKind;
  textAlign?: PlogTextAlign;
  textEffect?: PlogTextEffect;
  rotation?: number;
  src?: string;
  type: PlogEditorElementType;
  w: number;
  x: number;
  y: number;
  z: number;
}

interface ExportEditorImageOptions {
  aspectRatio: PlogOutput["aspectRatio"];
  canvasFilter: PlogEditorFilter;
  elements: PlogEditorElement[];
  themeColor: string;
  themeSoftColor: string;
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
  white: "#FFFFFF",
  gray: "#6F6A61",
  line: "#DDD6C8",
};

export const editorFilterOptions: Array<{ id: PlogEditorFilter; label: string }> = [
  { id: "none", label: "原图" },
  { id: "warm", label: "暖调" },
  { id: "film", label: "胶片" },
  { id: "clean", label: "清透" },
  { id: "mono", label: "黑白" },
  { id: "vivid", label: "鲜亮" },
];

export const stickerPresets: Array<{
  background: string;
  description: string;
  id: PlogStickerKind;
  label: string;
  sample: string;
  src?: string;
}> = [
  { id: "noto-flower", label: "樱花素材", sample: "", background: "#FFE8F0", description: "外部 SVG", src: "/stickers/noto/noto-cherry-blossom.svg" },
  { id: "noto-butterfly", label: "蝴蝶素材", sample: "", background: "#E9E2FF", description: "外部 SVG", src: "/stickers/noto/noto-butterfly.svg" },
  { id: "noto-sparkles", label: "闪光素材", sample: "", background: "#FFF4B8", description: "外部 SVG", src: "/stickers/noto/noto-sparkles.svg" },
  { id: "noto-sun", label: "太阳素材", sample: "", background: "#FFF4B8", description: "外部 SVG", src: "/stickers/noto/noto-sun-face.svg" },
  { id: "noto-moon", label: "月亮素材", sample: "", background: "#E9E2FF", description: "外部 SVG", src: "/stickers/noto/noto-moon.svg" },
  { id: "noto-camera", label: "相机素材", sample: "", background: "#F1F1F1", description: "外部 SVG", src: "/stickers/noto/noto-camera.svg" },
  { id: "noto-ticket", label: "票根素材", sample: "", background: "#FFE5E2", description: "外部 SVG", src: "/stickers/noto/noto-ticket.svg" },
  { id: "noto-memo", label: "手账素材", sample: "", background: "#E9F7EC", description: "外部 SVG", src: "/stickers/noto/noto-memo.svg" },
  { id: "noto-pin", label: "图钉素材", sample: "", background: "#FFE5E2", description: "外部 SVG", src: "/stickers/noto/noto-pushpin.svg" },
  { id: "noto-balloon", label: "气球素材", sample: "", background: "#E7F4FF", description: "外部 SVG", src: "/stickers/noto/noto-balloon.svg" },
  { id: "noto-map", label: "地图素材", sample: "", background: "#FFF7D6", description: "外部 SVG", src: "/stickers/noto/noto-map.svg" },
  { id: "noto-leaf", label: "落叶素材", sample: "", background: "#FFF0D9", description: "外部 SVG", src: "/stickers/noto/noto-fallen-leaf.svg" },
  { id: "bubble", label: "漫画气泡", sample: "WOW", background: "#FFFFFF", description: "短评强调" },
  { id: "heart", label: "红心贴", sample: "LOVE", background: "#FF7A70", description: "喜欢标记" },
  { id: "star", label: "星星爆炸", sample: "NEW", background: "#FFE76A", description: "高光重点" },
  { id: "arrow", label: "指向箭头", sample: "LOOK", background: "#7ED6FF", description: "指向细节" },
  { id: "checklist", label: "清单便签", sample: "TODO", background: "#C8F3D4", description: "行程记录" },
  { id: "price", label: "价格签", sample: "¥", background: "#B9A7FF", description: "消费备注" },
  { id: "weather", label: "天气卡", sample: "SUN", background: "#FFD27E", description: "天气心情" },
  { id: "camera", label: "拍立得", sample: "SNAP", background: "#E9E2FF", description: "相机感" },
  { id: "rating", label: "评分章", sample: "5/5", background: "#FFE76A", description: "食物打分" },
  { id: "pin", label: "定位针", sample: "HERE", background: "#FF7A70", description: "地点标记" },
  { id: "tape", label: "半透胶带", sample: "", background: "#FFFFFF", description: "固定图片" },
  { id: "cloud", label: "小云朵", sample: "DAY", background: "#FFFFFF", description: "柔和装饰" },
  { id: "torn-paper", label: "撕纸底纹", sample: "note", background: "#FFF7D6", description: "复古拼贴底" },
  { id: "flower", label: "小花贴纸", sample: "", background: "#FFB9CE", description: "花朵装饰" },
  { id: "stamp", label: "邮票贴", sample: "POST", background: "#E7F4FF", description: "旅行感" },
  { id: "frame", label: "相框", sample: "", background: "#FFFFFF", description: "圈住照片" },
  { id: "moon", label: "月亮星星", sample: "", background: "#B9A7FF", description: "夜晚心情" },
  { id: "ribbon", label: "彩带条", sample: "MEMO", background: "#FF7A70", description: "标题压条" },
  { id: "memo", label: "便签纸", sample: "memo", background: "#C8F3D4", description: "实用备注" },
];

export const filterToCanvas = (filter: PlogEditorFilter) => {
  if (filter === "warm") return "sepia(0.2) saturate(1.08) contrast(1.04)";
  if (filter === "film") return "sepia(0.32) saturate(0.86) contrast(1.12)";
  if (filter === "clean") return "brightness(1.06) saturate(0.92) contrast(1.02)";
  if (filter === "mono") return "grayscale(1) contrast(1.08)";
  if (filter === "vivid") return "saturate(1.32) contrast(1.06)";
  return "none";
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

const drawContainImage = (
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  const scale = Math.min(width / image.width, height / image.height);
  const targetWidth = image.width * scale;
  const targetHeight = image.height * scale;
  const targetX = x + (width - targetWidth) / 2;
  const targetY = y + (height - targetHeight) / 2;
  ctx.drawImage(image, targetX, targetY, targetWidth, targetHeight);
};

const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
  align: PlogTextAlign = "left",
  drawLine?: (line: string, x: number, y: number) => void,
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

  const textX = align === "center" ? x + maxWidth / 2 : align === "right" ? x + maxWidth : x;
  ctx.textAlign = align;
  lines.slice(0, maxLines).forEach((item, index) => {
    const suffix = index === maxLines - 1 && lines.length > maxLines ? "..." : "";
    const line = `${item}${suffix}`;
    if (drawLine) {
      drawLine(line, textX, y + index * lineHeight);
    } else {
      ctx.fillText(line, textX, y + index * lineHeight);
    }
  });
  ctx.textAlign = "start";
};

const fontFamilyFor = (fontStyle?: PlogFontStyle) => {
  if (fontStyle === "note") return `"Comic Sans MS", "Segoe Print", system-ui, sans-serif`;
  if (fontStyle === "serif") return `Georgia, "Times New Roman", serif`;
  if (fontStyle === "mono") return `"Courier New", Consolas, monospace`;
  return `system-ui, sans-serif`;
};

const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  ctx.strokeStyle = "rgba(31,31,31,0.06)";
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

const drawSticker = (
  ctx: CanvasRenderingContext2D,
  element: PlogEditorElement,
  x: number,
  y: number,
  width: number,
  height: number,
  themeColor: string,
) => {
  ctx.lineWidth = 5;
  ctx.strokeStyle = colors.ink;
  ctx.fillStyle = element.background ?? themeColor;
  const kind = element.kind ?? "label";
  const label = element.content ?? stickerPresets.find((item) => item.id === kind)?.sample ?? "贴纸";

  if (kind === "tape") {
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = colors.white;
    ctx.fillRect(x, y + height * 0.2, width, height * 0.6);
    ctx.strokeRect(x, y + height * 0.2, width, height * 0.6);
    ctx.globalAlpha = 1;
    return;
  }

  if (kind === "spark" || kind === "star") {
    ctx.beginPath();
    ctx.moveTo(x + width * 0.5, y);
    ctx.lineTo(x + width * 0.62, y + height * 0.38);
    ctx.lineTo(x + width, y + height * 0.5);
    ctx.lineTo(x + width * 0.62, y + height * 0.62);
    ctx.lineTo(x + width * 0.5, y + height);
    ctx.lineTo(x + width * 0.38, y + height * 0.62);
    ctx.lineTo(x, y + height * 0.5);
    ctx.lineTo(x + width * 0.38, y + height * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = element.color ?? colors.ink;
    ctx.font = `950 ${Math.max(20, height * 0.22)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(label || "NEW", x + width / 2, y + height * 0.56);
    ctx.textAlign = "start";
    return;
  }

  if (kind === "cloud" || kind === "weather") {
    if (kind === "weather") {
      ctx.fillStyle = "#FFE76A";
      ctx.beginPath();
      ctx.arc(x + width * 0.35, y + height * 0.34, Math.min(width, height) * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = element.background ?? "#FFFFFF";
    }
    ctx.beginPath();
    ctx.ellipse(x + width * 0.32, y + height * 0.56, width * 0.28, height * 0.26, 0, 0, Math.PI * 2);
    ctx.ellipse(x + width * 0.52, y + height * 0.42, width * 0.28, height * 0.32, 0, 0, Math.PI * 2);
    ctx.ellipse(x + width * 0.72, y + height * 0.58, width * 0.24, height * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (kind === "weather") {
      ctx.fillStyle = element.color ?? colors.ink;
      ctx.font = `950 ${Math.max(18, height * 0.2)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(label || "SUN", x + width * 0.55, y + height * 0.64);
      ctx.textAlign = "start";
    }
    return;
  }

  if (kind === "pin") {
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height * 0.35, Math.min(width, height) * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + width * 0.5, y + height * 0.98);
    ctx.lineTo(x + width * 0.33, y + height * 0.52);
    ctx.lineTo(x + width * 0.67, y + height * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.white;
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height * 0.35, Math.min(width, height) * 0.09, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (kind === "bubble") {
    roundedRect(ctx, x, y, width, height * 0.78, Math.min(34, height * 0.22));
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + width * 0.28, y + height * 0.72);
    ctx.lineTo(x + width * 0.2, y + height);
    ctx.lineTo(x + width * 0.46, y + height * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = element.color ?? colors.ink;
    ctx.font = `950 ${Math.max(22, height * 0.28)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(label || "WOW", x + width / 2, y + height * 0.5);
    ctx.textAlign = "start";
    return;
  }

  if (kind === "heart") {
    ctx.beginPath();
    ctx.moveTo(x + width * 0.5, y + height * 0.88);
    ctx.bezierCurveTo(x + width * 0.08, y + height * 0.58, x + width * 0.05, y + height * 0.24, x + width * 0.28, y + height * 0.16);
    ctx.bezierCurveTo(x + width * 0.4, y + height * 0.11, x + width * 0.49, y + height * 0.18, x + width * 0.5, y + height * 0.3);
    ctx.bezierCurveTo(x + width * 0.51, y + height * 0.18, x + width * 0.6, y + height * 0.11, x + width * 0.72, y + height * 0.16);
    ctx.bezierCurveTo(x + width * 0.95, y + height * 0.24, x + width * 0.92, y + height * 0.58, x + width * 0.5, y + height * 0.88);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.white;
    ctx.font = `950 ${Math.max(18, height * 0.2)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(label || "LOVE", x + width / 2, y + height * 0.54);
    ctx.textAlign = "start";
    return;
  }

  if (kind === "arrow") {
    ctx.beginPath();
    ctx.moveTo(x + width * 0.08, y + height * 0.34);
    ctx.lineTo(x + width * 0.58, y + height * 0.34);
    ctx.lineTo(x + width * 0.58, y + height * 0.14);
    ctx.lineTo(x + width * 0.96, y + height * 0.5);
    ctx.lineTo(x + width * 0.58, y + height * 0.86);
    ctx.lineTo(x + width * 0.58, y + height * 0.66);
    ctx.lineTo(x + width * 0.08, y + height * 0.66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = element.color ?? colors.ink;
    ctx.font = `950 ${Math.max(16, height * 0.18)}px system-ui, sans-serif`;
    ctx.fillText(label || "LOOK", x + width * 0.16, y + height * 0.55);
    return;
  }

  if (kind === "checklist") {
    roundedRect(ctx, x, y, width, height, 24);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = colors.ink;
    ctx.lineWidth = 4;
    for (let row = 0; row < 3; row += 1) {
      const rowY = y + height * (0.28 + row * 0.22);
      ctx.beginPath();
      ctx.moveTo(x + width * 0.16, rowY);
      ctx.lineTo(x + width * 0.2, rowY + height * 0.04);
      ctx.lineTo(x + width * 0.29, rowY - height * 0.05);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + width * 0.38, rowY);
      ctx.lineTo(x + width * 0.82, rowY);
      ctx.stroke();
    }
    return;
  }

  if (kind === "price") {
    ctx.beginPath();
    ctx.moveTo(x + width * 0.18, y);
    ctx.lineTo(x + width, y);
    ctx.lineTo(x + width, y + height);
    ctx.lineTo(x + width * 0.18, y + height);
    ctx.lineTo(x, y + height * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.white;
    ctx.beginPath();
    ctx.arc(x + width * 0.2, y + height * 0.5, Math.min(width, height) * 0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = element.color ?? colors.ink;
    ctx.font = `950 ${Math.max(24, height * 0.36)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(label || "¥", x + width * 0.62, y + height * 0.62);
    ctx.textAlign = "start";
    return;
  }

  if (kind === "camera") {
    roundedRect(ctx, x + width * 0.08, y + height * 0.2, width * 0.84, height * 0.62, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.white;
    ctx.beginPath();
    ctx.arc(x + width * 0.5, y + height * 0.51, Math.min(width, height) * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = element.color ?? colors.ink;
    ctx.font = `950 ${Math.max(14, height * 0.14)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(label || "SNAP", x + width * 0.5, y + height * 0.92);
    ctx.textAlign = "start";
    return;
  }

  if (kind === "torn-paper" || kind === "memo") {
    ctx.beginPath();
    ctx.moveTo(x + width * 0.04, y + height * 0.08);
    ctx.lineTo(x + width * 0.18, y);
    ctx.lineTo(x + width * 0.32, y + height * 0.06);
    ctx.lineTo(x + width * 0.5, y + height * 0.02);
    ctx.lineTo(x + width * 0.68, y + height * 0.08);
    ctx.lineTo(x + width * 0.86, y + height * 0.02);
    ctx.lineTo(x + width, y + height * 0.1);
    ctx.lineTo(x + width * 0.96, y + height * 0.92);
    ctx.lineTo(x + width * 0.78, y + height);
    ctx.lineTo(x + width * 0.55, y + height * 0.94);
    ctx.lineTo(x + width * 0.35, y + height);
    ctx.lineTo(x + width * 0.08, y + height * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = element.color ?? colors.ink;
    ctx.font = `900 ${Math.max(18, height * 0.2)}px ${fontFamilyFor("note")}`;
    ctx.textAlign = "center";
    ctx.fillText(label || "memo", x + width / 2, y + height * 0.58);
    ctx.textAlign = "start";
    return;
  }

  if (kind === "flower") {
    const cx = x + width / 2;
    const cy = y + height / 2;
    for (let index = 0; index < 6; index += 1) {
      const angle = (Math.PI * 2 * index) / 6;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(angle) * width * 0.22, cy + Math.sin(angle) * height * 0.22, width * 0.18, height * 0.28, angle, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#FFE76A";
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(width, height) * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  if (kind === "stamp") {
    const tooth = Math.max(6, Math.min(width, height) * 0.08);
    for (let dotX = x + tooth; dotX < x + width; dotX += tooth * 1.7) {
      ctx.clearRect(dotX - tooth * 0.34, y - 2, tooth * 0.68, tooth * 0.68);
      ctx.clearRect(dotX - tooth * 0.34, y + height - tooth * 0.3, tooth * 0.68, tooth * 0.68);
    }
    roundedRect(ctx, x + tooth * 0.25, y + tooth * 0.25, width - tooth * 0.5, height - tooth * 0.5, 10);
    ctx.fill();
    ctx.stroke();
    ctx.strokeRect(x + width * 0.16, y + height * 0.18, width * 0.68, height * 0.52);
    ctx.fillStyle = element.color ?? colors.ink;
    ctx.font = `950 ${Math.max(16, height * 0.16)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(label || "POST", x + width / 2, y + height * 0.86);
    ctx.textAlign = "start";
    return;
  }

  if (kind === "frame") {
    roundedRect(ctx, x, y, width, height, 18);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.strokeStyle = element.background ?? colors.white;
    roundedRect(ctx, x + width * 0.12, y + height * 0.12, width * 0.76, height * 0.76, 12);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = colors.ink;
    roundedRect(ctx, x + width * 0.12, y + height * 0.12, width * 0.76, height * 0.76, 12);
    ctx.stroke();
    return;
  }

  if (kind === "moon") {
    ctx.fillStyle = "#FFE76A";
    ctx.beginPath();
    ctx.arc(x + width * 0.42, y + height * 0.44, Math.min(width, height) * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = element.background ?? "#B9A7FF";
    ctx.beginPath();
    ctx.arc(x + width * 0.54, y + height * 0.36, Math.min(width, height) * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = colors.white;
    ctx.beginPath();
    ctx.moveTo(x + width * 0.78, y + height * 0.2);
    ctx.lineTo(x + width * 0.84, y + height * 0.36);
    ctx.lineTo(x + width, y + height * 0.42);
    ctx.lineTo(x + width * 0.84, y + height * 0.48);
    ctx.lineTo(x + width * 0.78, y + height * 0.66);
    ctx.lineTo(x + width * 0.72, y + height * 0.48);
    ctx.lineTo(x + width * 0.56, y + height * 0.42);
    ctx.lineTo(x + width * 0.72, y + height * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return;
  }

  if (kind === "ribbon") {
    ctx.beginPath();
    ctx.moveTo(x, y + height * 0.12);
    ctx.lineTo(x + width, y + height * 0.12);
    ctx.lineTo(x + width * 0.88, y + height * 0.5);
    ctx.lineTo(x + width, y + height * 0.88);
    ctx.lineTo(x, y + height * 0.88);
    ctx.lineTo(x + width * 0.12, y + height * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = colors.white;
    ctx.font = `950 ${Math.max(14, height * 0.2)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(label || "MEMO", x + width / 2, y + height * 0.58);
    ctx.textAlign = "start";
    return;
  }

  roundedRect(ctx, x, y, width, height, Math.min(32, height / 2));
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = element.color ?? colors.ink;
  ctx.font = `900 ${Math.max(24, height * 0.42)}px system-ui, sans-serif`;
  ctx.fillText(label || (kind === "rating" ? "5/5" : "贴纸"), x + width * 0.14, y + height * 0.63);
};

export const exportEditorImage = async ({
  aspectRatio,
  canvasFilter,
  elements,
  themeColor,
  themeSoftColor,
}: ExportEditorImageOptions) => {
  const canvas = document.createElement("canvas");
  canvas.width = exportWidth;
  canvas.height = ratioHeights[aspectRatio];
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available.");

  ctx.fillStyle = themeSoftColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawGrid(ctx, canvas.width, canvas.height);

  const scaleX = canvas.width / 100;
  const scaleY = canvas.height / 100;

  for (const element of [...elements].sort((a, b) => a.z - b.z)) {
    const x = element.x * scaleX;
    const y = element.y * scaleY;
    const width = element.w * scaleX;
    const height = element.h * scaleY;
    const rotation = ((element.rotation ?? 0) * Math.PI) / 180;

    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(rotation);
    ctx.scale(element.flipX ? -1 : 1, element.flipY ? -1 : 1);
    ctx.translate(-width / 2, -height / 2);

    if (element.type === "image" && element.src) {
      try {
        const image = await loadImage(element.src);
        if (element.cutout) {
          ctx.filter = `drop-shadow(0 0 0 ${colors.white}) drop-shadow(8px 8px 0 rgba(31,31,31,0.16))`;
          drawContainImage(ctx, image, 0, 0, width, height);
          ctx.filter = "none";
        } else {
          ctx.save();
          roundedRect(ctx, 0, 0, width, height, 26);
          ctx.clip();
          ctx.filter = filterToCanvas(element.filter ?? canvasFilter);
          drawCoverImage(ctx, image, 0, 0, width, height);
          ctx.filter = "none";
          ctx.restore();
          ctx.lineWidth = 5;
          ctx.strokeStyle = colors.ink;
          roundedRect(ctx, 0, 0, width, height, 26);
          ctx.stroke();
        }
      } catch {
        ctx.fillStyle = colors.white;
        roundedRect(ctx, 0, 0, width, height, 26);
        ctx.fill();
      }
    }

    if (element.type === "text") {
      if (element.background && element.background !== "transparent") {
        roundedRect(ctx, 0, 0, width, height, 18);
        ctx.fillStyle = element.background;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = colors.ink;
        ctx.stroke();
      }
      ctx.fillStyle = element.color ?? colors.ink;
      const fontSize = Math.max(18, element.fontSize ?? 42);
      const fontWeight = element.fontWeight ?? 900;
      const textEffect = element.textEffect ?? "none";
      ctx.font = `${fontWeight} ${fontSize}px ${fontFamilyFor(element.fontStyle)}`;
      if (textEffect === "shadow") {
        ctx.shadowColor = "rgba(31,31,31,0.28)";
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 7;
        ctx.shadowOffsetY = 7;
      }
      if (textEffect === "highlight") {
        ctx.fillStyle = "#FFE76A";
        roundedRect(ctx, 10, Math.max(8, fontSize * 0.12), width - 20, Math.min(height - 16, fontSize * 1.35), 16);
        ctx.fill();
        ctx.fillStyle = element.color ?? colors.ink;
      }
      wrapText(
        ctx,
        element.content ?? "",
        18,
        Math.max(34, fontSize * 0.92),
        width - 36,
        fontSize * 1.15,
        Math.max(1, Math.floor(height / (fontSize * 1.15))),
        element.textAlign ?? "left",
        textEffect === "outline" || textEffect === "cutout"
          ? (line, textX, textY) => {
              ctx.lineWidth = textEffect === "cutout" ? 10 : 5;
              ctx.strokeStyle = textEffect === "cutout" ? colors.white : colors.ink;
              ctx.strokeText(line, textX, textY);
              ctx.fillText(line, textX, textY);
            }
          : undefined,
      );
      ctx.shadowColor = "transparent";
    }

    if (element.type === "sticker") {
      if (element.src) {
        try {
          const image = await loadImage(element.src);
          ctx.filter = "drop-shadow(8px 8px 0 rgba(31,31,31,0.14))";
          drawContainImage(ctx, image, 0, 0, width, height);
          ctx.filter = "none";
        } catch {
          drawSticker(ctx, element, 0, 0, width, height, themeColor);
        }
      } else {
        drawSticker(ctx, element, 0, 0, width, height, themeColor);
      }
    }

    ctx.restore();
  }

  ctx.fillStyle = colors.gray;
  ctx.font = "800 24px system-ui, sans-serif";
  ctx.fillText("MemoLife", 62, canvas.height - 46);
  return canvas.toDataURL("image/png");
};
