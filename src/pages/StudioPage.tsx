import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type PointerEvent as ReactPointerEvent,
  type SetStateAction,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  ImagePlus,
  Layers3,
  LayoutTemplate,
  MessageSquareText,
  Move,
  Palette,
  Plus,
  RefreshCcw,
  RotateCcw,
  RotateCw,
  Ruler,
  Save,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  Sticker,
  Type,
  WandSparkles,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "../components/Button";
import { SectionHeader } from "../components/SectionHeader";
import { Tag } from "../components/Tag";
import {
  buildPlogCopy,
  plogLayoutPresets,
  plogFontStyles,
  plogThemes,
  recommendPlogStyle,
  type PlogFontStyle,
  type PlogLayoutPreset,
  type PlogThemeId,
} from "../lib/plogAdvisor";
import { removeImageBackground } from "../lib/cutoutSegmentation";
import {
  editorFilterOptions,
  exportEditorImage,
  filterToCanvas,
  stickerPresets,
  type PlogEditorElement,
  type PlogEditorFilter,
  type PlogStickerKind,
  type PlogTextAlign,
  type PlogTextEffect,
} from "../lib/plogEditorExporter";
import type { DayMemory, MediaAsset, PlogOutput, RecordFragment } from "../types";

interface StudioPageProps {
  memory: DayMemory;
  onMemoryChange: Dispatch<SetStateAction<DayMemory>>;
}

interface StudioDraft {
  aspectRatio: PlogOutput["aspectRatio"];
  captionDraft: string;
  canvasFilter: PlogEditorFilter;
  coverFragmentId: string;
  copyVariant: number;
  cutoutImages: Record<string, string>;
  editorElements: PlogEditorElement[];
  fontStyle: PlogFontStyle;
  layoutPreset: PlogLayoutPreset;
  selectedElementId: string;
  selectedFragmentIds: string[];
  selectedPhotoIds: string[];
  selectedStyle: PlogOutput["style"];
  themeId: PlogThemeId;
  titleDraft: string;
  uploadedFragments: RecordFragment[];
  updatedAt: string;
}

const styleOptions: Array<{
  id: PlogOutput["style"];
  label: string;
  description: string;
  icon: typeof LayoutTemplate;
}> = [
  {
    id: "comic",
    label: "漫画分镜",
    description: "把当天片段排成 3-6 格故事。",
    icon: LayoutTemplate,
  },
  {
    id: "cutout",
    label: "抠图描边",
    description: "主图变成贴纸，白边和黑线更明显。",
    icon: Scissors,
  },
  {
    id: "filter",
    label: "统一滤镜",
    description: "多图统一色调，适合风景和日常。",
    icon: SlidersHorizontal,
  },
  {
    id: "commentary",
    label: "文字评论",
    description: "照片配短评，适合食物和 drama。",
    icon: MessageSquareText,
  },
];

type StudioTool = "size" | "template" | "media" | "text" | "sticker" | "filter" | "layer" | "style" | "ai";
type EditorGestureMode = "move" | "resize" | "rotate";

const studioTools: Array<{ id: StudioTool; label: string; icon: typeof LayoutTemplate }> = [
  { id: "size", label: "尺寸", icon: Ruler },
  { id: "template", label: "模板", icon: LayoutTemplate },
  { id: "media", label: "图片", icon: ImagePlus },
  { id: "text", label: "文字", icon: Type },
  { id: "sticker", label: "贴纸", icon: Sticker },
  { id: "filter", label: "滤镜", icon: SlidersHorizontal },
  { id: "layer", label: "图层", icon: Layers3 },
  { id: "style", label: "样式", icon: Palette },
  { id: "ai", label: "AI", icon: Sparkles },
];

const aspectOptions: PlogOutput["aspectRatio"][] = ["1:1", "4:5", "9:16"];
const canvasSizeOptions: Array<{
  description: string;
  label: string;
  ratio: PlogOutput["aspectRatio"];
  size: string;
}> = [
  { ratio: "1:1", label: "方图", size: "1080 x 1080", description: "朋友圈 / 头像 / 九宫格" },
  { ratio: "4:5", label: "竖版帖子", size: "1080 x 1350", description: "Instagram / 小红书封面" },
  { ratio: "9:16", label: "故事长图", size: "1080 x 1920", description: "Story / 手机壁纸 / 长手账" },
];
const textBackgroundOptions = [
  { label: "透明", value: "transparent" },
  { label: "纸张", value: "rgba(255,253,247,0.9)" },
  { label: "白框", value: "#FFFFFF" },
  { label: "主题", value: "theme" },
];
const textColorOptions = [
  { label: "墨黑", value: "#1F1F1F" },
  { label: "珊瑚", value: "#FF7A70" },
  { label: "蓝色", value: "#3D8BFF" },
  { label: "紫色", value: "#7A5CFF" },
  { label: "白色", value: "#FFFFFF" },
];
const textAlignOptions: Array<{ label: string; value: PlogTextAlign }> = [
  { label: "左对齐", value: "left" },
  { label: "居中", value: "center" },
  { label: "右对齐", value: "right" },
];
const textEffectOptions: Array<{ label: string; value: PlogTextEffect }> = [
  { label: "无", value: "none" },
  { label: "描边", value: "outline" },
  { label: "投影", value: "shadow" },
  { label: "高亮", value: "highlight" },
  { label: "白边", value: "cutout" },
];
const textWeightOptions = [
  { label: "常规", value: 700 },
  { label: "加粗", value: 900 },
  { label: "重磅", value: 1000 },
];
const styleIds = styleOptions.map((style) => style.id);
const themeIds = plogThemes.map((theme) => theme.id);
const fontIds = plogFontStyles.map((font) => font.id);
const layoutIds = plogLayoutPresets.map((layout) => layout.id);

const aspectExportSize: Record<PlogOutput["aspectRatio"], string> = {
  "1:1": "1080 x 1080",
  "4:5": "1080 x 1350",
  "9:16": "1080 x 1920",
};

const themeForStyle: Record<PlogOutput["style"], PlogThemeId> = {
  comic: "lilac",
  cutout: "lemon",
  filter: "sky",
  commentary: "coral",
};

const layoutForStyle: Record<PlogOutput["style"], PlogLayoutPreset> = {
  comic: "film",
  cutout: "scrapbook",
  filter: "grid",
  commentary: "magazine",
};

const maxPanelsForLayout: Record<PlogLayoutPreset, number> = {
  scrapbook: 4,
  grid: 6,
  magazine: 4,
  film: 5,
};

const studioDraftKey = (date: string) => `memolife.studioDraft.${date}.v2`;

const isPlogStyle = (value: unknown): value is PlogOutput["style"] =>
  typeof value === "string" && styleIds.includes(value as PlogOutput["style"]);

const isAspectRatio = (value: unknown): value is PlogOutput["aspectRatio"] =>
  typeof value === "string" && aspectOptions.includes(value as PlogOutput["aspectRatio"]);

const isThemeId = (value: unknown): value is PlogThemeId =>
  typeof value === "string" && themeIds.includes(value as PlogThemeId);

const isFontStyle = (value: unknown): value is PlogFontStyle =>
  typeof value === "string" && fontIds.includes(value as PlogFontStyle);

const isLayoutPreset = (value: unknown): value is PlogLayoutPreset =>
  typeof value === "string" && layoutIds.includes(value as PlogLayoutPreset);

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `studio-${Date.now()}`;
};

const formatTime = () =>
  new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());

const toggleItem = (items: string[], id: string) =>
  items.includes(id) ? items.filter((item) => item !== id) : [id, ...items];

const uniqueFragments = (fragments: RecordFragment[], fragmentIds: string[]) => {
  const byId = new Map(fragments.map((fragment) => [fragment.id, fragment]));
  return fragmentIds.map((id) => byId.get(id)).filter(Boolean) as RecordFragment[];
};

const getInitialSelection = (fragments: RecordFragment[]) => {
  const photoIds = fragments
    .filter((fragment) => fragment.media?.length)
    .slice(0, 2)
    .map((fragment) => fragment.id);
  const fallbackIds = fragments.slice(0, 3).map((fragment) => fragment.id);
  const fragmentIds = photoIds.length ? photoIds : fallbackIds;

  return {
    coverFragmentId: photoIds[0] ?? fragmentIds[0] ?? "",
    fragmentIds,
    photoIds: fragmentIds.filter((id) => fragments.find((fragment) => fragment.id === id)?.media?.length),
  };
};

const mergeUniqueFragments = (base: RecordFragment[], extra: RecordFragment[]) => {
  const ids = new Set(base.map((fragment) => fragment.id));
  const next = [...base];
  extra.forEach((fragment) => {
    if (!ids.has(fragment.id)) {
      ids.add(fragment.id);
      next.push(fragment);
    }
  });
  return next;
};

const readStudioDraft = (date: string): Partial<StudioDraft> | null => {
  try {
    const raw = window.localStorage.getItem(studioDraftKey(date));
    return raw ? (JSON.parse(raw) as Partial<StudioDraft>) : null;
  } catch {
    return null;
  }
};

const writeStudioDraft = (date: string, draft: StudioDraft) => {
  try {
    window.localStorage.setItem(studioDraftKey(date), JSON.stringify(draft));
  } catch {
    // Draft persistence can fail if image data exceeds browser storage quota.
  }
};

const downloadDataUrl = (dataUrl: string, filename: string) => {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  link.click();
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const normalizeRotation = (rotation: number) => {
  const normalized = rotation % 360;
  return normalized > 180 ? normalized - 360 : normalized < -180 ? normalized + 360 : normalized;
};
const pointerAngleForElement = (
  clientX: number,
  clientY: number,
  rect: DOMRect,
  element: PlogEditorElement,
) => {
  const centerX = rect.left + ((element.x + element.w / 2) / 100) * rect.width;
  const centerY = rect.top + ((element.y + element.h / 2) / 100) * rect.height;
  return (Math.atan2(clientY - centerY, clientX - centerX) * 180) / Math.PI;
};

const nextZ = (elements: PlogEditorElement[]) => (elements.length ? Math.max(...elements.map((element) => element.z)) + 1 : 1);

const normalizeLayerZ = (frontToBack: PlogEditorElement[]) => {
  const total = frontToBack.length;
  return frontToBack.map((element, index) => ({
    ...element,
    z: total - index,
  }));
};

const elementFromFragment = (
  fragment: RecordFragment,
  index: number,
  z: number,
  filter: PlogEditorFilter,
): PlogEditorElement => {
  const media = fragment.media?.[0];
  if (media) {
    return {
      alt: media.alt,
      filter,
      fragmentId: fragment.id,
      h: index === 0 ? 54 : 24,
      id: `element-${fragment.id}`,
      rotation: index === 0 ? 0 : index % 2 ? -2 : 2,
      src: media.url,
      type: "image",
      w: index === 0 ? 88 : 38,
      x: index === 0 ? 6 : 8 + index * 34,
      y: index === 0 ? 16 : 66,
      z,
    };
  }

  return {
    background: "#FFFDF7",
    color: "#1F1F1F",
    content: fragment.aiSummary || fragment.text,
    fontSize: 22,
    fontStyle: "clean",
    fragmentId: fragment.id,
    h: 12,
    id: `element-${fragment.id}`,
    type: "text",
    w: 52,
    x: 9,
    y: 66 + index * 9,
    z,
  };
};

const createTextElement = (
  content: string,
  z: number,
  options: Partial<PlogEditorElement> = {},
): PlogEditorElement => ({
  background: options.background ?? "rgba(255,253,247,0.86)",
  color: options.color ?? "#1F1F1F",
  content,
  fontSize: options.fontSize ?? 24,
  fontStyle: options.fontStyle ?? "clean",
  fontWeight: options.fontWeight ?? 900,
  h: options.h ?? 11,
  id: options.id ?? createId(),
  rotation: options.rotation ?? 0,
  type: "text",
  textAlign: options.textAlign ?? "left",
  textEffect: options.textEffect ?? "none",
  w: options.w ?? 66,
  x: options.x ?? 8,
  y: options.y ?? 8,
  z,
});

const createStickerElement = (kind: PlogStickerKind, z: number, themeColor: string): PlogEditorElement => {
  const preset = stickerPresets.find((sticker) => sticker.id === kind);
  return {
  background: preset?.background ?? (kind === "tape" ? "#FFFFFF" : themeColor),
  color: "#1F1F1F",
  content: preset?.sample ?? "",
  h: preset?.src ? 14 : kind === "tape" ? 5 : kind === "checklist" || kind === "memo" || kind === "torn-paper" ? 16 : kind === "ribbon" ? 7 : 10,
  id: createId(),
  kind,
  rotation: kind === "tape" ? -4 : kind === "arrow" ? -8 : 0,
  src: preset?.src,
  type: "sticker",
  w: preset?.src ? 16 : kind === "tape" ? 26 : kind === "arrow" || kind === "checklist" || kind === "ribbon" ? 28 : kind === "frame" ? 30 : 22,
  x: kind === "tape" ? 36 : 66,
  y: kind === "tape" ? 14 : 72,
  z,
  };
};

const getElementLabel = (element: PlogEditorElement) => {
  if (element.type === "image") return "图片";
  if (element.type === "text") return element.id === "editor-title" ? "默认标题" : element.id === "editor-caption" ? "默认短评" : "文字";
  return stickerPresets.find((sticker) => sticker.id === element.kind)?.label ?? "贴纸";
};

const arrangeElementsForTemplate = (
  elements: PlogEditorElement[],
  preset: PlogLayoutPreset,
  title: string,
  caption: string,
  canvasFilter: PlogEditorFilter,
) => {
  const imageElements = elements.filter((element) => element.type === "image");
  const utilityElements = elements.filter((element) => element.type !== "image" && !element.fragmentId);
  const titleElement = createTextElement(title, 80, { background: "transparent", fontSize: 28, h: 7, id: "editor-title", w: 74, x: 6, y: 5 });
  const captionElement = createTextElement(caption, 81, { background: "transparent", fontSize: 15, h: 7, id: "editor-caption", w: 80, x: 6, y: 13 });

  if (preset === "grid") {
    const arrangedImages = imageElements.slice(0, 6).map((element, index) => ({
      ...element,
      filter: canvasFilter,
      h: 28,
      rotation: 0,
      w: 42,
      x: 6 + (index % 2) * 46,
      y: 24 + Math.floor(index / 2) * 30,
      z: index + 1,
    }));
    return [titleElement, captionElement, ...arrangedImages, ...utilityElements.filter((element) => element.type === "sticker")];
  }

  if (preset === "magazine") {
    const arrangedImages = imageElements.slice(0, 4).map((element, index) => ({
      ...element,
      filter: canvasFilter,
      h: index === 0 ? 52 : 18,
      rotation: 0,
      w: index === 0 ? 88 : 27,
      x: index === 0 ? 6 : 7 + (index - 1) * 30,
      y: index === 0 ? 23 : 80,
      z: index + 1,
    }));
    return [titleElement, captionElement, ...arrangedImages, ...utilityElements.filter((element) => element.type === "sticker")];
  }

  if (preset === "film") {
    const arrangedImages = imageElements.slice(0, 5).map((element, index) => ({
      ...element,
      filter: canvasFilter,
      h: 16,
      rotation: 0,
      w: 32,
      x: 8,
      y: 23 + index * 14,
      z: index + 1,
    }));
    const notes = imageElements.slice(0, 5).map((element, index) =>
      createTextElement(element.alt ?? `片段 ${index + 1}`, 30 + index, {
        background: "rgba(255,253,247,0.82)",
        fontSize: 16,
        h: 9,
        id: `editor-note-${element.fragmentId ?? index}`,
        w: 48,
        x: 44,
        y: 26 + index * 14,
      }),
    );
    return [titleElement, captionElement, ...arrangedImages, ...notes, ...utilityElements.filter((element) => element.type === "sticker")];
  }

  const arrangedImages = imageElements.slice(0, 4).map((element, index) => ({
    ...element,
    filter: canvasFilter,
    h: index === 0 ? 62 : 20,
    rotation: index === 0 ? 0 : index % 2 ? -3 : 3,
    w: index === 0 ? 100 : 30,
    x: index === 0 ? 0 : 8 + (index - 1) * 31,
    y: index === 0 ? 21 : 76,
    z: index + 1,
  }));
  const tape = createStickerElement("tape", 90, "#FFFFFF");
  tape.x = 37;
  tape.y = 23;
  return [titleElement, captionElement, ...arrangedImages, tape, ...utilityElements.filter((element) => element.type === "sticker")];
};

const createInitialEditorElements = (
  fragments: RecordFragment[],
  title: string,
  caption: string,
  preset: PlogLayoutPreset,
  filter: PlogEditorFilter,
) => {
  const base = fragments.map((fragment, index) => elementFromFragment(fragment, index, index + 1, filter));
  return arrangeElementsForTemplate(base, preset, title, caption, filter);
};

export function StudioPage({ memory, onMemoryChange }: StudioPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const editorCanvasRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<{
    element: PlogEditorElement;
    mode: EditorGestureMode;
    pointerId: number;
    startAngle?: number;
    startRotation?: number;
    startX: number;
    startY: number;
  } | null>(null);
  const [draftLoadedFor, setDraftLoadedFor] = useState("");
  const [uploadedFragments, setUploadedFragments] = useState<RecordFragment[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<PlogOutput["style"]>("comic");
  const [aspectRatio, setAspectRatio] = useState<PlogOutput["aspectRatio"]>("4:5");
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([]);
  const [selectedFragmentIds, setSelectedFragmentIds] = useState<string[]>([]);
  const [coverFragmentId, setCoverFragmentId] = useState("");
  const [copyVariant, setCopyVariant] = useState(0);
  const [cutoutImages, setCutoutImages] = useState<Record<string, string>>({});
  const [titleDraft, setTitleDraft] = useState("");
  const [captionDraft, setCaptionDraft] = useState("");
  const [themeId, setThemeId] = useState<PlogThemeId>("lemon");
  const [fontStyle, setFontStyle] = useState<PlogFontStyle>("clean");
  const [layoutPreset, setLayoutPreset] = useState<PlogLayoutPreset>("scrapbook");
  const [activeTool, setActiveTool] = useState<StudioTool>("template");
  const [canvasFilter, setCanvasFilter] = useState<PlogEditorFilter>("none");
  const [editorElements, setEditorElements] = useState<PlogEditorElement[]>([]);
  const [selectedElementId, setSelectedElementId] = useState("");
  const [isSegmenting, setIsSegmenting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const studioFragments = useMemo(
    () => mergeUniqueFragments(memory.fragments, uploadedFragments),
    [memory.fragments, uploadedFragments],
  );

  const photoFragments = useMemo(
    () => studioFragments.filter((fragment) => fragment.media?.length),
    [studioFragments],
  );

  const selectedFragments = useMemo(() => uniqueFragments(studioFragments, selectedFragmentIds), [selectedFragmentIds, studioFragments]);
  const photoIdSet = useMemo(() => new Set(photoFragments.map((fragment) => fragment.id)), [photoFragments]);
  const selectedPhotoIdSet = useMemo(
    () => new Set(selectedFragmentIds.filter((id) => photoIdSet.has(id))),
    [photoIdSet, selectedFragmentIds],
  );

  const previewFragments = useMemo(() => {
    if (!selectedFragments.length) return [];
    const cover = selectedFragments.find((fragment) => fragment.id === coverFragmentId && fragment.media?.length);
    if (cover) return [cover, ...selectedFragments.filter((fragment) => fragment.id !== cover.id)];
    const firstPhoto = selectedFragments.find((fragment) => fragment.media?.length);
    if (selectedStyle === "cutout" && firstPhoto) {
      return [firstPhoto, ...selectedFragments.filter((fragment) => fragment.id !== firstPhoto.id)];
    }
    return selectedFragments;
  }, [coverFragmentId, selectedFragments, selectedStyle]);

  const renderFragments = useMemo(
    () =>
      previewFragments.map((fragment, index) => {
        const cutoutUrl = selectedStyle === "cutout" && index === 0 ? cutoutImages[fragment.id] : undefined;
        const media = fragment.media?.[0];
        if (!cutoutUrl || !media) return fragment;
        return {
          ...fragment,
          media: [
            {
              ...media,
              alt: `${media.alt} AI 抠图`,
              isCutout: true,
              url: cutoutUrl,
            },
          ],
        };
      }),
    [cutoutImages, previewFragments, selectedStyle],
  );

  const recommendationSource = previewFragments.length ? previewFragments : studioFragments;
  const recommendation = useMemo(() => recommendPlogStyle(recommendationSource), [recommendationSource]);
  const suggestedCopy = useMemo(
    () => buildPlogCopy(memory, recommendationSource, selectedStyle, copyVariant),
    [copyVariant, memory, recommendationSource, selectedStyle],
  );
  const activeTheme = plogThemes.find((theme) => theme.id === themeId) ?? plogThemes[0];
  const plogTitle = titleDraft.trim() || suggestedCopy.title;
  const plogCaption = captionDraft.trim() || suggestedCopy.caption;
  const plogKeywords = suggestedCopy.keywords;
  const canSave = editorElements.length > 0;
  const coverFragment = studioFragments.find((fragment) => fragment.id === coverFragmentId);
  const visibleFragments = renderFragments.slice(0, maxPanelsForLayout[layoutPreset]);
  const activeLayoutLabel = plogLayoutPresets.find((item) => item.id === layoutPreset)?.label ?? "自定义模板";
  const activeStyleLabel = styleOptions.find((style) => style.id === selectedStyle)?.label ?? "自定义风格";
  const selectedElement = editorElements.find((element) => element.id === selectedElementId);
  const selectedImageElement = selectedElement?.type === "image" ? selectedElement : undefined;
  const activeCanvasSize = canvasSizeOptions.find((item) => item.ratio === aspectRatio) ?? canvasSizeOptions[1];
  const layerElements = useMemo(
    () => [...editorElements].sort((a, b) => b.z - a.z),
    [editorElements],
  );

  useEffect(() => {
    const storedDraft = readStudioDraft(memory.date);
    const storedUploads = storedDraft?.uploadedFragments?.filter(Boolean) ?? [];
    const fragments = mergeUniqueFragments(memory.fragments, storedUploads);
    const ids = new Set(fragments.map((fragment) => fragment.id));
    const initialSelection = getInitialSelection(fragments);
    const initialFragments = uniqueFragments(fragments, initialSelection.fragmentIds);
    const recommendation = recommendPlogStyle(initialFragments.length ? initialFragments : fragments);
    const storedStyle = isPlogStyle(storedDraft?.selectedStyle) ? storedDraft.selectedStyle : undefined;
    const nextStyle = storedStyle ?? recommendation.style;
    const nextLayout = isLayoutPreset(storedDraft?.layoutPreset) ? storedDraft.layoutPreset : layoutForStyle[nextStyle];
    const nextPreset = plogLayoutPresets.find((preset) => preset.id === nextLayout);
    const nextVariant = typeof storedDraft?.copyVariant === "number" ? storedDraft.copyVariant : 0;
    const nextCopy = buildPlogCopy(memory, initialFragments.length ? initialFragments : fragments, nextStyle, nextVariant);
    const nextFilter = editorFilterOptions.some((filter) => filter.id === storedDraft?.canvasFilter)
      ? (storedDraft?.canvasFilter as PlogEditorFilter)
      : "none";
    const storedFragmentIds =
      storedDraft?.selectedFragmentIds?.filter((id) => ids.has(id)) ?? initialSelection.fragmentIds;
    const storedPhotoIds = storedFragmentIds.filter((id) => fragments.find((fragment) => fragment.id === id)?.media?.length);
    const storedCover =
      typeof storedDraft?.coverFragmentId === "string" && ids.has(storedDraft.coverFragmentId)
        ? storedDraft.coverFragmentId
        : storedPhotoIds[0] ?? initialSelection.coverFragmentId;

    setUploadedFragments(storedUploads);
    setSelectedPhotoIds(storedPhotoIds);
    setSelectedFragmentIds(storedFragmentIds);
    setCoverFragmentId(storedCover);
    setCopyVariant(nextVariant);
    setCutoutImages(
      storedDraft?.cutoutImages && typeof storedDraft.cutoutImages === "object" ? storedDraft.cutoutImages : {},
    );
    setCanvasFilter(nextFilter);
    setSelectedStyle(nextStyle);
    setAspectRatio(isAspectRatio(storedDraft?.aspectRatio) ? storedDraft.aspectRatio : nextPreset?.aspectRatio ?? "4:5");
    setTitleDraft(typeof storedDraft?.titleDraft === "string" ? storedDraft.titleDraft : nextCopy.title);
    setCaptionDraft(typeof storedDraft?.captionDraft === "string" ? storedDraft.captionDraft : nextCopy.caption);
    setThemeId(isThemeId(storedDraft?.themeId) ? storedDraft.themeId : nextPreset?.themeId ?? themeForStyle[nextStyle]);
    setFontStyle(isFontStyle(storedDraft?.fontStyle) ? storedDraft.fontStyle : nextPreset?.fontStyle ?? "clean");
    setLayoutPreset(nextLayout);
    setEditorElements(
      Array.isArray(storedDraft?.editorElements) && storedDraft.editorElements.length
        ? storedDraft.editorElements
        : createInitialEditorElements(
            initialFragments.length ? initialFragments : fragments.slice(0, 2),
            typeof storedDraft?.titleDraft === "string" ? storedDraft.titleDraft : nextCopy.title,
            typeof storedDraft?.captionDraft === "string" ? storedDraft.captionDraft : nextCopy.caption,
            nextLayout,
            nextFilter,
          ),
    );
    setSelectedElementId(typeof storedDraft?.selectedElementId === "string" ? storedDraft.selectedElementId : "");
    setSaveMessage(storedDraft ? "已恢复上次编辑的制作草稿。" : "");
    setDraftLoadedFor(memory.date);
  }, [memory.date]);

  useEffect(() => {
    if (draftLoadedFor !== memory.date) return;
    writeStudioDraft(memory.date, {
      aspectRatio,
      canvasFilter,
      captionDraft,
      coverFragmentId,
      copyVariant,
      cutoutImages,
      editorElements,
      fontStyle,
      layoutPreset,
      selectedElementId,
      selectedFragmentIds,
      selectedPhotoIds,
      selectedStyle,
      themeId,
      titleDraft,
      uploadedFragments,
      updatedAt: new Date().toISOString(),
    });
  }, [
    aspectRatio,
    canvasFilter,
    captionDraft,
    coverFragmentId,
    copyVariant,
    cutoutImages,
    draftLoadedFor,
    editorElements,
    fontStyle,
    layoutPreset,
    memory.date,
    selectedElementId,
    selectedFragmentIds,
    selectedPhotoIds,
    selectedStyle,
    themeId,
    titleDraft,
    uploadedFragments,
  ]);

  const persistDraftNow = () => {
    writeStudioDraft(memory.date, {
      aspectRatio,
      canvasFilter,
      captionDraft,
      coverFragmentId,
      copyVariant,
      cutoutImages,
      editorElements,
      fontStyle,
      layoutPreset,
      selectedElementId,
      selectedFragmentIds,
      selectedPhotoIds,
      selectedStyle,
      themeId,
      titleDraft,
      uploadedFragments,
      updatedAt: new Date().toISOString(),
    });
    setSaveMessage("制作草稿已保存，刷新后会继续保留。");
  };

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const gesture = gestureRef.current;
      const canvas = editorCanvasRef.current;
      if (!gesture || !canvas || event.pointerId !== gesture.pointerId) return;
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const deltaX = ((event.clientX - gesture.startX) / rect.width) * 100;
      const deltaY = ((event.clientY - gesture.startY) / rect.height) * 100;

      setEditorElements((current) =>
        current.map((element) => {
          if (element.id !== gesture.element.id) return element;
          if (gesture.mode === "rotate") {
            const currentAngle = pointerAngleForElement(event.clientX, event.clientY, rect, gesture.element);
            return {
              ...element,
              rotation: normalizeRotation((gesture.startRotation ?? 0) + currentAngle - (gesture.startAngle ?? currentAngle)),
            };
          }
          if (gesture.mode === "resize") {
            return {
              ...element,
              h: clamp(gesture.element.h + deltaY, 5, 98),
              w: clamp(gesture.element.w + deltaX, 8, 112),
            };
          }
          return {
            ...element,
            x: clamp(gesture.element.x + deltaX, -18, 100 - element.w + 18),
            y: clamp(gesture.element.y + deltaY, -18, 100 - element.h + 18),
          };
        }),
      );
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (gestureRef.current?.pointerId === event.pointerId) {
        gestureRef.current = null;
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const updateEditorElement = (id: string, patch: Partial<PlogEditorElement>) => {
    setEditorElements((current) => current.map((element) => (element.id === id ? { ...element, ...patch } : element)));
  };

  const syncDefaultTextElement = (id: "editor-title" | "editor-caption", content: string) => {
    setEditorElements((current) => {
      if (current.some((element) => element.id === id)) {
        return current.map((element) => (element.id === id ? { ...element, content } : element));
      }
      const isTitle = id === "editor-title";
      return [
        ...current,
        createTextElement(content, isTitle ? 80 : 81, {
          background: "transparent",
          fontSize: isTitle ? 28 : 15,
          h: 7,
          id,
          w: isTitle ? 74 : 80,
          x: 6,
          y: isTitle ? 5 : 13,
        }),
      ];
    });
  };

  const updateDefaultTitle = (value: string) => {
    setTitleDraft(value);
    syncDefaultTextElement("editor-title", value);
  };

  const updateDefaultCaption = (value: string) => {
    setCaptionDraft(value);
    syncDefaultTextElement("editor-caption", value);
  };

  const updateTextElementContent = (element: PlogEditorElement, value: string) => {
    if (element.id === "editor-title") {
      setTitleDraft(value);
    }
    if (element.id === "editor-caption") {
      setCaptionDraft(value);
    }
    updateEditorElement(element.id, { content: value });
  };

  const applyAspectRatio = (ratio: PlogOutput["aspectRatio"]) => {
    setAspectRatio(ratio);
    setSaveMessage(`画布已切换为 ${aspectExportSize[ratio]}。`);
  };

  const deleteElement = (id: string) => {
    const element = editorElements.find((item) => item.id === id);
    setEditorElements((current) => current.filter((item) => item.id !== id));
    if (selectedElementId === id) {
      setSelectedElementId("");
    }
    if (element?.fragmentId) {
      setSelectedFragmentIds((current) => current.filter((fragmentId) => fragmentId !== element.fragmentId));
      setSelectedPhotoIds((current) => current.filter((fragmentId) => fragmentId !== element.fragmentId));
      if (coverFragmentId === element.fragmentId) {
        setCoverFragmentId(selectedPhotoIds.find((fragmentId) => fragmentId !== element.fragmentId) ?? "");
      }
    }
    setSaveMessage("已删除选中元素。");
  };

  const moveElementLayer = (id: string, direction: -1 | 1) => {
    setEditorElements((current) => {
      const ordered = [...current].sort((a, b) => b.z - a.z);
      const index = ordered.findIndex((element) => element.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= ordered.length) return current;
      const next = [...ordered];
      const [item] = next.splice(index, 1);
      next.splice(nextIndex, 0, item);
      return normalizeLayerZ(next);
    });
    setSelectedElementId(id);
    setSaveMessage(direction < 0 ? "已上移一层。" : "已下移一层。");
  };

  const reorderLayer = (sourceId: string, targetId: string) => {
    if (!sourceId || sourceId === targetId) return;
    setEditorElements((current) => {
      const ordered = [...current].sort((a, b) => b.z - a.z);
      const sourceIndex = ordered.findIndex((element) => element.id === sourceId);
      const targetIndex = ordered.findIndex((element) => element.id === targetId);
      if (sourceIndex < 0 || targetIndex < 0) return current;
      const next = [...ordered];
      const [item] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, item);
      return normalizeLayerZ(next);
    });
    setSelectedElementId(sourceId);
    setSaveMessage("图层顺序已更新；列表越上方越靠前。");
  };

  const startElementGesture = (
    event: ReactPointerEvent,
    element: PlogEditorElement,
    mode: EditorGestureMode,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    setSelectedElementId(element.id);
    const rect = editorCanvasRef.current?.getBoundingClientRect();
    const startAngle = mode === "rotate" && rect ? pointerAngleForElement(event.clientX, event.clientY, rect, element) : undefined;
    gestureRef.current = {
      element,
      mode,
      pointerId: event.pointerId,
      startAngle,
      startRotation: element.rotation ?? 0,
      startX: event.clientX,
      startY: event.clientY,
    };
  };

  const addElementFromFragment = (fragment: RecordFragment) => {
    const element = elementFromFragment(fragment, editorElements.length, nextZ(editorElements), canvasFilter);
    setEditorElements((current) => [...current.filter((item) => item.fragmentId !== fragment.id), element]);
    setSelectedElementId(element.id);
  };

  const removeElementsForFragment = (fragmentId: string) => {
    setEditorElements((current) => current.filter((element) => element.fragmentId !== fragmentId));
    if (selectedElement?.fragmentId === fragmentId) {
      setSelectedElementId("");
    }
  };

  const addTextElement = (content = "双击改文字") => {
    const element = createTextElement(content, nextZ(editorElements), {
      background: "rgba(255,253,247,0.88)",
      fontSize: 24,
      h: 12,
      w: 58,
      x: 20,
      y: 18,
    });
    setEditorElements((current) => [...current, element]);
    setSelectedElementId(element.id);
  };

  const addStickerElement = (kind: PlogStickerKind) => {
    const element = createStickerElement(kind, nextZ(editorElements), activeTheme.hex);
    setEditorElements((current) => [...current, element]);
    setSelectedElementId(element.id);
  };

  const deleteSelectedElement = () => {
    if (!selectedElementId) {
      setSaveMessage("先点选画布上的图片、文字或贴纸，再删除。");
      return;
    }
    deleteElement(selectedElementId);
  };

  const duplicateSelectedElement = () => {
    if (!selectedElement) return;
    const copy: PlogEditorElement = {
      ...selectedElement,
      id: createId(),
      x: clamp(selectedElement.x + 4, -5, 96),
      y: clamp(selectedElement.y + 4, -5, 96),
      z: nextZ(editorElements),
    };
    setEditorElements((current) => [...current, copy]);
    setSelectedElementId(copy.id);
  };

  const rotateElement = (id: string, degrees: number) => {
    setEditorElements((current) =>
      current.map((element) =>
        element.id === id
          ? {
              ...element,
              rotation: normalizeRotation((element.rotation ?? 0) + degrees),
            }
          : element,
      ),
    );
    setSelectedElementId(id);
    setSaveMessage(degrees > 0 ? "已顺时针旋转选中元素。" : "已逆时针旋转选中元素。");
  };

  const flipElement = (id: string, axis: "x" | "y") => {
    setEditorElements((current) =>
      current.map((element) =>
        element.id === id
          ? {
              ...element,
              flipX: axis === "x" ? !element.flipX : element.flipX,
              flipY: axis === "y" ? !element.flipY : element.flipY,
            }
          : element,
      ),
    );
    setSelectedElementId(id);
    setSaveMessage(axis === "x" ? "已水平翻转选中元素。" : "已垂直翻转选中元素。");
  };

  const resetElementTransform = (id: string) => {
    updateEditorElement(id, { flipX: false, flipY: false, rotation: 0 });
    setSelectedElementId(id);
    setSaveMessage("已重置选中元素的旋转和翻转。");
  };

  const applyCanvasFilter = (filter: PlogEditorFilter) => {
    setCanvasFilter(filter);
    setEditorElements((current) =>
      current.map((element) => (element.type === "image" ? { ...element, filter } : element)),
    );
    setSaveMessage(`已应用${editorFilterOptions.find((item) => item.id === filter)?.label ?? "滤镜"}。`);
  };

  const aiArrangeCanvas = () => {
    setEditorElements(arrangeElementsForTemplate(editorElements, layoutPreset, plogTitle, plogCaption, canvasFilter));
    setSelectedElementId("");
    setSaveMessage("AI 已按当前模板重新整理画布，仍可继续拖动微调。");
  };

  const applyRecommendation = () => {
    const nextVariant = copyVariant + 1;
    const nextCopy = buildPlogCopy(memory, recommendationSource, recommendation.style, nextVariant);
    setCopyVariant(nextVariant);
    setSelectedStyle(recommendation.style);
    setLayoutPreset(layoutForStyle[recommendation.style]);
    setTitleDraft(nextCopy.title);
    setCaptionDraft(nextCopy.caption);
    setThemeId(themeForStyle[recommendation.style]);
    setEditorElements(arrangeElementsForTemplate(editorElements, layoutForStyle[recommendation.style], nextCopy.title, nextCopy.caption, canvasFilter));
    if (!coverFragmentId) {
      setCoverFragmentId(Array.from(selectedPhotoIdSet)[0] ?? photoFragments[0]?.id ?? "");
    }
    setSaveMessage("已应用推荐风格，并刷新了文案。");
  };

  const applyLayoutPreset = (presetId: PlogLayoutPreset) => {
    const preset = plogLayoutPresets.find((item) => item.id === presetId);
    if (!preset) return;
    const nextVariant = copyVariant + 1;
    const nextCopy = buildPlogCopy(memory, recommendationSource, preset.style, nextVariant);
    setLayoutPreset(preset.id);
    setSelectedStyle(preset.style);
    setAspectRatio(preset.aspectRatio);
    setThemeId(preset.themeId);
    setFontStyle(preset.fontStyle);
    setCopyVariant(nextVariant);
    setTitleDraft(nextCopy.title);
    setCaptionDraft(nextCopy.caption);
    setEditorElements(arrangeElementsForTemplate(editorElements, preset.id, nextCopy.title, nextCopy.caption, canvasFilter));
    if (preset.style === "cutout") {
      const nextCoverId = coverFragmentId || Array.from(selectedPhotoIdSet)[0] || photoFragments[0]?.id || "";
      setCoverFragmentId(nextCoverId);
      if (nextCoverId) {
        void runCutoutForImage(nextCoverId);
      }
    }
    setSaveMessage(`已套用「${preset.label}」模板，可以继续微调。`);
  };

  const refreshCopy = () => {
    const nextVariant = copyVariant + 1;
    const nextCopy = buildPlogCopy(memory, recommendationSource, selectedStyle, nextVariant);
    setCopyVariant(nextVariant);
    setTitleDraft(nextCopy.title);
    setCaptionDraft(nextCopy.caption);
    setEditorElements((current) =>
      current.map((element) => {
        if (element.id === "editor-title") return { ...element, content: nextCopy.title };
        if (element.id === "editor-caption") return { ...element, content: nextCopy.caption };
        return element;
      }),
    );
    setSaveMessage("文案已换一版；再点一次会继续换。");
  };

  const handleSelectAll = () => {
    const photoIds = photoFragments.map((fragment) => fragment.id);
    setSelectedPhotoIds(photoIds);
    setSelectedFragmentIds(studioFragments.map((fragment) => fragment.id));
    setCoverFragmentId(photoIds[0] ?? "");
    setEditorElements(
      createInitialEditorElements(studioFragments, plogTitle, plogCaption, layoutPreset, canvasFilter),
    );
    setSaveMessage("已把当天素材全部加入画布。");
  };

  const handleResetSelection = () => {
    const selection = getInitialSelection(studioFragments);
    setSelectedPhotoIds(selection.photoIds);
    setSelectedFragmentIds(selection.fragmentIds);
    setCoverFragmentId(selection.coverFragmentId);
    setEditorElements(
      createInitialEditorElements(
        uniqueFragments(studioFragments, selection.fragmentIds),
        plogTitle,
        plogCaption,
        layoutPreset,
        canvasFilter,
      ),
    );
    setSaveMessage("已恢复推荐素材组合。");
  };

  const handleClearSelection = () => {
    setSelectedPhotoIds([]);
    setSelectedFragmentIds([]);
    setCoverFragmentId("");
    setEditorElements([]);
    setSelectedElementId("");
    setSaveMessage("画布已清空，可以重新挑素材。");
  };

  const handlePhotoToggle = (fragmentId: string) => {
    const isSelected = selectedFragmentIds.includes(fragmentId);
    const nextPhotoIds = isSelected
      ? selectedPhotoIds.filter((id) => id !== fragmentId)
      : Array.from(new Set([fragmentId, ...selectedPhotoIds]));
    const nextFragmentIds = isSelected
      ? selectedFragmentIds.filter((id) => id !== fragmentId)
      : [fragmentId, ...selectedFragmentIds.filter((id) => id !== fragmentId)];
    setSelectedPhotoIds(nextPhotoIds);
    setSelectedFragmentIds(nextFragmentIds);
    if (!isSelected) {
      const fragment = studioFragments.find((item) => item.id === fragmentId);
      if (fragment) addElementFromFragment(fragment);
      setCoverFragmentId((current) => current || fragmentId);
      setSaveMessage("已把照片加入画布；再次点击可移除。");
      return;
    }
    removeElementsForFragment(fragmentId);
    if (coverFragmentId === fragmentId) {
      setCoverFragmentId(nextPhotoIds[0] ?? "");
    }
    setSaveMessage("已从画布移除这张照片。");
  };

  const toggleCanvasFragment = (fragmentId: string) => {
    const fragment = studioFragments.find((item) => item.id === fragmentId);
    const isSelected = selectedFragmentIds.includes(fragmentId);
    const nextFragmentIds = isSelected
      ? selectedFragmentIds.filter((id) => id !== fragmentId)
      : [fragmentId, ...selectedFragmentIds.filter((id) => id !== fragmentId)];
    setSelectedFragmentIds(nextFragmentIds);
    if (fragment?.media?.length) {
      const nextPhotoIds = isSelected
        ? selectedPhotoIds.filter((id) => id !== fragmentId)
        : Array.from(new Set([fragmentId, ...selectedPhotoIds]));
      setSelectedPhotoIds(nextPhotoIds);
      if (!isSelected) {
        setCoverFragmentId((current) => current || fragmentId);
      } else if (coverFragmentId === fragmentId) {
        setCoverFragmentId(nextPhotoIds[0] ?? "");
      }
    }
    if (isSelected) {
      removeElementsForFragment(fragmentId);
    } else if (fragment) {
      addElementFromFragment(fragment);
    }
    setSaveMessage(isSelected ? "已从画布移除这条素材。" : "已加入画布。");
  };

  const moveCanvasFragment = (fragmentId: string, direction: -1 | 1) => {
    setSelectedFragmentIds((current) => {
      const index = current.indexOf(fragmentId);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(nextIndex, 0, item);
      return next;
    });
    setSaveMessage("图层顺序已更新。");
  };

  const removeCanvasFragment = (fragmentId: string) => {
    setSelectedFragmentIds((current) => current.filter((id) => id !== fragmentId));
    setSelectedPhotoIds((current) => current.filter((id) => id !== fragmentId));
    removeElementsForFragment(fragmentId);
    if (coverFragmentId === fragmentId) {
      setCoverFragmentId(selectedPhotoIds.find((id) => id !== fragmentId) ?? "");
    }
    setSaveMessage("已从画布移除。");
  };

  const runCutoutForImage = async (fragmentId?: string) => {
    const target = studioFragments.find((fragment) => fragment.id === fragmentId && fragment.media?.[0]);
    const sourceUrl = target?.media?.[0]?.url;
    if (!target || !sourceUrl) {
      setSaveMessage("先点选画布上的一张图片，再进行 AI 抠图。");
      return;
    }
    if (cutoutImages[target.id]) {
      setEditorElements((current) =>
        current.map((element) =>
          element.fragmentId === target.id && element.type === "image"
            ? { ...element, background: "transparent", cutout: true, filter: "none", src: cutoutImages[target.id] }
            : element,
        ),
      );
      setSaveMessage("这张图片已有 AI 抠图结果，已应用到画布。");
      return;
    }

    setCoverFragmentId(target.id);
    setSelectedStyle("cutout");
    setLayoutPreset("scrapbook");
    setThemeId(themeForStyle.cutout);
    setIsSegmenting(true);
    setSaveMessage("正在按选中图片的主体边缘 AI 抠图，首次会下载模型文件。");
    try {
      const cutoutUrl = await removeImageBackground(sourceUrl);
      setCutoutImages((current) => ({
        ...current,
        [target.id]: cutoutUrl,
      }));
      setEditorElements((current) =>
        current.map((element) =>
          element.fragmentId === target.id && element.type === "image"
            ? { ...element, background: "transparent", cutout: true, filter: "none", src: cutoutUrl }
            : element,
        ),
      );
      setSaveMessage("AI 抠图完成，选中图片已按主体边缘生成透明贴纸。");
    } catch {
      setSaveMessage("AI 抠图失败，已保留普通贴纸描边；可以稍后重试。");
    } finally {
      setIsSegmenting(false);
    }
  };

  const runCutoutForSelectedImage = () => {
    if (!selectedImageElement?.fragmentId) {
      setSaveMessage("先点选画布上的一张图片，再进行 AI 抠图。");
      return;
    }
    void runCutoutForImage(selectedImageElement.fragmentId);
  };

  const handleStyleChange = (style: PlogOutput["style"]) => {
    setSelectedStyle(style);
    setLayoutPreset(layoutForStyle[style]);
    setThemeId(themeForStyle[style]);
    if (style === "cutout" && !coverFragmentId) {
      const nextCoverId = Array.from(selectedPhotoIdSet)[0] ?? photoFragments[0]?.id ?? "";
      setCoverFragmentId(nextCoverId);
      if (nextCoverId) {
        void runCutoutForImage(nextCoverId);
      }
      return;
    }
    if (style === "cutout") {
      void runCutoutForImage(coverFragmentId || Array.from(selectedPhotoIdSet)[0] || photoFragments[0]?.id);
      return;
    }
    setSaveMessage("风格已切换。");
  };

  const createUploadedFragment = (file: File, dataUrl: string): RecordFragment => {
    const media: MediaAsset = {
      id: createId(),
      alt: file.name || "制作页补充图片",
      url: dataUrl,
      palette: "lilac",
    };

    return {
      id: createId(),
      createdAt: formatTime(),
      type: "image",
      text: `制作页补充图片：${file.name || "未命名图片"}`,
      media: [media],
      mood: "灵感",
      scene: "制作素材",
      tags: ["图片", "制作"],
      aiSummary: "制作页补充了一张图片素材。",
    };
  };

  const handleUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const fragment = createUploadedFragment(file, String(reader.result));
      setUploadedFragments((current) => [fragment, ...current].slice(0, 8));
      setSelectedPhotoIds((current) => Array.from(new Set([fragment.id, ...current])));
      setSelectedFragmentIds((current) => Array.from(new Set([fragment.id, ...current])));
      setCoverFragmentId(fragment.id);
      const element = elementFromFragment(fragment, 0, nextZ(editorElements), canvasFilter);
      setEditorElements((current) => [...current, element]);
      setSelectedElementId(element.id);
      setSaveMessage("图片已加入素材篮，并自动设为主图。");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!canSave || isSaving) return;
    setIsSaving(true);
    setSaveMessage("");

    try {
      const dataUrl = await exportEditorImage({
        aspectRatio,
        canvasFilter,
        elements: editorElements,
        themeColor: activeTheme.hex,
        themeSoftColor: activeTheme.softHex,
      });
      const output: PlogOutput = {
        id: `plog-${Date.now()}`,
        style: selectedStyle,
        aspectRatio,
        title: plogTitle,
        caption: plogCaption,
        createdAt: new Date().toISOString(),
        imageDataUrl: dataUrl,
      };

      downloadDataUrl(dataUrl, `memolife-${memory.date}-${selectedStyle}-${aspectRatio.replace(":", "x")}.png`);

      onMemoryChange((current) => {
        const fragments = mergeUniqueFragments(current.fragments, uploadedFragments);
        const nextTopics = Array.from(
          new Set([...current.topics, ...previewFragments.flatMap((fragment) => fragment.tags), selectedStyle]),
        ).slice(0, 8);

        return {
          ...current,
          fragments,
          topics: nextTopics,
          plogOutputs: [output, ...current.plogOutputs].slice(0, 8),
        };
      });
      setSaveMessage(`已保存到当天手账，并下载 PNG（${aspectExportSize[aspectRatio]}）。`);
    } catch {
      setSaveMessage("保存失败，请稍后再试。");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page studio-page photo-editor-page">
      <section className="photo-editor-topbar">
        <div>
          <span className="section-kicker">制作</span>
          <h1>Plog 编辑器</h1>
        </div>
        <div className="photo-editor-actions">
          <span className="canvas-size-summary">
            <Ruler size={15} aria-hidden="true" />
            <strong>{activeCanvasSize.label}</strong>
            <em>{activeCanvasSize.size}</em>
          </span>
          <Button disabled={!canSave || isSaving} icon={<Download size={16} aria-hidden="true" />} onClick={handleSave}>
            {isSaving ? "导出中" : "导出"}
          </Button>
        </div>
      </section>

      <section className="photo-editor-shell" aria-label="Plog 自由编辑器">
        <div className="photo-editor-stage">
          <div
            className={`editor-artboard editor-ratio-${aspectRatio.replace(":", "-")}`}
            ref={editorCanvasRef}
            style={{ "--plog-theme": activeTheme.hex, "--plog-theme-soft": activeTheme.softHex } as CSSProperties}
            onPointerDown={() => setSelectedElementId("")}
          >
            {editorElements
              .slice()
              .sort((a, b) => a.z - b.z)
              .map((element) => (
                <div
                  className={`editor-element editor-element-${element.type} ${selectedElementId === element.id ? "is-selected" : ""} ${
                    element.type === "sticker" ? `sticker-${element.kind ?? "label"}` : ""
                  } ${element.type === "text" && element.background === "transparent" ? "is-plain-text" : ""} ${
                    element.type === "text" ? `text-effect-${element.textEffect ?? "none"}` : ""
                  } ${element.type === "image" && element.cutout ? "is-cutout" : ""}`}
                  key={element.id}
                  role="button"
                  tabIndex={0}
                  style={
                    {
                      "--editor-filter": filterToCanvas(element.filter ?? canvasFilter),
                      background: element.type === "text" || element.type === "sticker" ? element.background : undefined,
                      color: element.color,
                      fontSize: element.type === "text" ? `${element.fontSize ?? 24}px` : undefined,
                      fontWeight: element.type === "text" ? element.fontWeight ?? 900 : undefined,
                      height: `${element.h}%`,
                      left: `${element.x}%`,
                      textAlign: element.type === "text" ? element.textAlign ?? "left" : undefined,
                      top: `${element.y}%`,
                      transform: `rotate(${element.rotation ?? 0}deg) scaleX(${element.flipX ? -1 : 1}) scaleY(${element.flipY ? -1 : 1})`,
                      width: `${element.w}%`,
                      zIndex: element.z,
                    } as CSSProperties
                  }
                  onDoubleClick={() => {
                    if (element.type === "text") setActiveTool("text");
                  }}
                  onKeyDown={(event) => {
                    if ((event.key === "Backspace" || event.key === "Delete") && selectedElementId === element.id) {
                      event.preventDefault();
                      deleteElement(element.id);
                    }
                  }}
                  onPointerDown={(event) => startElementGesture(event, element, "move")}
                >
                  {element.type === "image" && element.src && <img src={element.src} alt={element.alt ?? "Plog 图片"} />}
                  {element.type === "text" && <span className={`editor-text editor-font-${element.fontStyle ?? fontStyle}`}>{element.content}</span>}
                  {element.type === "sticker" && (
                    element.src ? (
                      <img className="sticker-image" src={element.src} alt={getElementLabel(element)} />
                    ) : (
                      <span className="sticker-content">{element.content || stickerPresets.find((item) => item.id === element.kind)?.sample}</span>
                    )
                  )}
                  {selectedElementId === element.id && (
                    <>
                      <div className="editor-floating-actions" aria-label={`当前选中：${getElementLabel(element)}`}>
                        <button
                          aria-label="上移一层"
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            moveElementLayer(element.id, -1);
                          }}
                          onPointerDown={(event) => event.stopPropagation()}
                        >
                          <ArrowUp size={13} aria-hidden="true" />
                        </button>
                        <button
                          aria-label="下移一层"
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            moveElementLayer(element.id, 1);
                          }}
                          onPointerDown={(event) => event.stopPropagation()}
                        >
                          <ArrowDown size={13} aria-hidden="true" />
                        </button>
                        <button
                          aria-label="复制选中元素"
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            duplicateSelectedElement();
                          }}
                          onPointerDown={(event) => event.stopPropagation()}
                        >
                          <Copy size={13} aria-hidden="true" />
                        </button>
                        <button
                          aria-label="水平翻转选中元素"
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            flipElement(element.id, "x");
                          }}
                          onPointerDown={(event) => event.stopPropagation()}
                        >
                          <FlipHorizontal2 size={13} aria-hidden="true" />
                        </button>
                        <button
                          aria-label="删除选中元素"
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            deleteElement(element.id);
                          }}
                          onPointerDown={(event) => event.stopPropagation()}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        aria-label="拖动缩放元素"
                        className="editor-scale-handle"
                        type="button"
                        onPointerDown={(event) => startElementGesture(event, element, "resize")}
                      />
                      <button
                        aria-label="拖动旋转元素"
                        className="editor-rotate-handle"
                        type="button"
                        onPointerDown={(event) => startElementGesture(event, element, "rotate")}
                      />
                    </>
                  )}
                </div>
              ))}
          </div>
        </div>

        <div className="photo-editor-bottom-panel">
          <div className="editor-tool-strip" aria-label="编辑工具">
            {studioTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  aria-pressed={activeTool === tool.id}
                  className={`editor-tool ${activeTool === tool.id ? "is-selected" : ""}`}
                  key={tool.id}
                  type="button"
                  onClick={() => setActiveTool(tool.id)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{tool.label}</span>
                </button>
              );
            })}
          </div>

          <div className="editor-options-panel">
            {activeTool === "size" && (
              <div className="editor-option-grid canvas-size-grid">
                {canvasSizeOptions.map((option) => (
                  <button
                    aria-pressed={aspectRatio === option.ratio}
                    className={`canvas-size-card size-ratio-${option.ratio.replace(":", "-")} ${aspectRatio === option.ratio ? "is-selected" : ""}`}
                    key={option.ratio}
                    type="button"
                    onClick={() => applyAspectRatio(option.ratio)}
                  >
                    <span className="canvas-size-preview" aria-hidden="true" />
                    <strong>{option.label}</strong>
                    <em>{option.size}</em>
                    <small>{option.description}</small>
                  </button>
                ))}
              </div>
            )}

            {activeTool === "template" && (
              <div className="editor-option-grid template-option-grid">
                {plogLayoutPresets.map((preset) => (
                  <button
                    aria-pressed={layoutPreset === preset.id}
                    className={`template-preset-card template-${preset.id} ${layoutPreset === preset.id ? "is-selected" : ""}`}
                    key={preset.id}
                    type="button"
                    onClick={() => applyLayoutPreset(preset.id)}
                  >
                    <span className="template-mini-preview" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <strong>{preset.label}</strong>
                    <em>{preset.aspectRatio}</em>
                  </button>
                ))}
              </div>
            )}

            {activeTool === "media" && (
              <div className="editor-media-panel">
                <input
                  ref={fileInputRef}
                  className="hidden-file-input"
                  type="file"
                  accept="image/*"
                  onChange={(event) => handleUpload(event.target.files?.[0])}
                />
                <div className="editor-button-row">
                  <Button variant="secondary" icon={<ImagePlus size={16} aria-hidden="true" />} onClick={() => fileInputRef.current?.click()}>
                    上传
                  </Button>
                  <Button variant="secondary" icon={<Sparkles size={16} aria-hidden="true" />} onClick={handleSelectAll}>
                    全选
                  </Button>
                  <Button variant="quiet" icon={<RotateCcw size={16} aria-hidden="true" />} onClick={handleResetSelection}>
                    推荐
                  </Button>
                  <Button variant="quiet" onClick={handleClearSelection}>
                    清空
                  </Button>
                </div>
                <div className="editor-photo-strip">
                  {photoFragments.map((fragment) => (
                    <button
                      aria-pressed={selectedPhotoIdSet.has(fragment.id)}
                      className={`editor-photo-thumb ${selectedPhotoIdSet.has(fragment.id) ? "is-selected" : ""}`}
                      key={fragment.id}
                      type="button"
                      onClick={() => handlePhotoToggle(fragment.id)}
                    >
                      <img src={fragment.media?.[0].url} alt={fragment.media?.[0].alt} />
                      <span>{fragment.scene}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTool === "text" && (
              <div className="editor-adjust-panel">
                <div className="editor-button-row">
                  <Button variant="secondary" icon={<Plus size={16} aria-hidden="true" />} onClick={() => addTextElement(plogTitle)}>
                    添加标题
                  </Button>
                  <Button variant="secondary" icon={<Plus size={16} aria-hidden="true" />} onClick={() => addTextElement(plogCaption)}>
                    添加短评
                  </Button>
                  <Button variant="quiet" icon={<RefreshCcw size={16} aria-hidden="true" />} onClick={refreshCopy}>
                    刷新
                  </Button>
                </div>
                <div className="editor-form-grid editor-default-copy-grid">
                  <label>
                    <span>默认标题</span>
                    <input value={titleDraft} onChange={(event) => updateDefaultTitle(event.target.value)} />
                  </label>
                  <label>
                    <span>默认短评</span>
                    <input value={captionDraft} onChange={(event) => updateDefaultCaption(event.target.value)} />
                  </label>
                </div>
                {selectedElement?.type === "text" && (
                  <div className="editor-form-grid">
                    <label>
                      <span>{getElementLabel(selectedElement)}</span>
                      <textarea value={selectedElement.content ?? ""} onChange={(event) => updateTextElementContent(selectedElement, event.target.value)} />
                    </label>
                    <label>
                      <span>大小</span>
                      <input
                        max="56"
                        min="12"
                        type="range"
                        value={selectedElement.fontSize ?? 24}
                        onChange={(event) => updateEditorElement(selectedElement.id, { fontSize: Number(event.target.value) })}
                      />
                    </label>
                    <div className="editor-mini-group">
                      <span>字体</span>
                      <div className="mini-button-grid">
                        {plogFontStyles.map((font) => (
                          <button
                            aria-pressed={(selectedElement.fontStyle ?? fontStyle) === font.id}
                            className={(selectedElement.fontStyle ?? fontStyle) === font.id ? "is-selected" : ""}
                            key={font.id}
                            type="button"
                            onClick={() => updateEditorElement(selectedElement.id, { fontStyle: font.id })}
                          >
                            {font.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="editor-mini-group">
                      <span>字重</span>
                      <div className="mini-button-grid">
                        {textWeightOptions.map((option) => (
                          <button
                            aria-pressed={(selectedElement.fontWeight ?? 900) === option.value}
                            className={(selectedElement.fontWeight ?? 900) === option.value ? "is-selected" : ""}
                            key={option.value}
                            type="button"
                            onClick={() => updateEditorElement(selectedElement.id, { fontWeight: option.value })}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="editor-mini-group">
                      <span>对齐</span>
                      <div className="mini-button-grid">
                        {textAlignOptions.map((option) => (
                          <button
                            aria-pressed={(selectedElement.textAlign ?? "left") === option.value}
                            className={(selectedElement.textAlign ?? "left") === option.value ? "is-selected" : ""}
                            key={option.value}
                            type="button"
                            onClick={() => updateEditorElement(selectedElement.id, { textAlign: option.value })}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="editor-mini-group">
                      <span>文字效果</span>
                      <div className="mini-button-grid">
                        {textEffectOptions.map((option) => (
                          <button
                            aria-pressed={(selectedElement.textEffect ?? "none") === option.value}
                            className={(selectedElement.textEffect ?? "none") === option.value ? "is-selected" : ""}
                            key={option.value}
                            type="button"
                            onClick={() => updateEditorElement(selectedElement.id, { textEffect: option.value })}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="editor-mini-group">
                      <span>文本框</span>
                      <div className="mini-button-grid">
                        {textBackgroundOptions.map((option) => (
                          <button
                            aria-pressed={(selectedElement.background ?? "transparent") === (option.value === "theme" ? activeTheme.softHex : option.value)}
                            className={(selectedElement.background ?? "transparent") === (option.value === "theme" ? activeTheme.softHex : option.value) ? "is-selected" : ""}
                            key={option.value}
                            type="button"
                            onClick={() =>
                              updateEditorElement(selectedElement.id, {
                                background: option.value === "theme" ? activeTheme.softHex : option.value,
                              })
                            }
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="editor-mini-group">
                      <span>字色</span>
                      <div className="mini-swatch-grid">
                        {textColorOptions.map((option) => (
                          <button
                            aria-label={option.label}
                            aria-pressed={(selectedElement.color ?? "#1F1F1F") === option.value}
                            className={(selectedElement.color ?? "#1F1F1F") === option.value ? "is-selected" : ""}
                            key={option.value}
                            style={{ "--swatch": option.value } as CSSProperties}
                            type="button"
                            onClick={() => updateEditorElement(selectedElement.id, { color: option.value })}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTool === "sticker" && (
              <div className="editor-option-grid sticker-option-grid">
                {stickerPresets.map((sticker) => (
                  <button className="sticker-preset-button" key={sticker.id} type="button" onClick={() => addStickerElement(sticker.id)}>
                    <span className={`sticker-preview sticker-${sticker.id}`} style={{ "--sticker-bg": sticker.background } as CSSProperties} aria-hidden="true">
                      {sticker.src ? <img src={sticker.src} alt="" /> : <span>{sticker.sample || sticker.label}</span>}
                    </span>
                    <strong>{sticker.label}</strong>
                    <em>{sticker.description}</em>
                  </button>
                ))}
              </div>
            )}

            {activeTool === "filter" && (
              <div className="editor-option-grid filter-option-grid">
                {editorFilterOptions.map((filter) => (
                  <button
                    aria-pressed={canvasFilter === filter.id}
                    className={`filter-preset-button filter-${filter.id} ${canvasFilter === filter.id ? "is-selected" : ""}`}
                    key={filter.id}
                    type="button"
                    onClick={() => applyCanvasFilter(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            )}

            {activeTool === "layer" && (
              <div className="editor-layer-panel">
                <div className="layer-list" aria-label="图层列表">
                  {layerElements.map((element, index) => (
                    <button
                      aria-pressed={selectedElementId === element.id}
                      className={`layer-row ${selectedElementId === element.id ? "is-selected" : ""}`}
                      draggable
                      key={element.id}
                      type="button"
                      onClick={() => setSelectedElementId(element.id)}
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", element.id);
                        event.dataTransfer.effectAllowed = "move";
                      }}
                      onDragOver={(event) => {
                        event.preventDefault();
                        event.dataTransfer.dropEffect = "move";
                      }}
                      onDrop={(event) => {
                        event.preventDefault();
                        reorderLayer(event.dataTransfer.getData("text/plain"), element.id);
                      }}
                    >
                      <span className="layer-rank">{index + 1}</span>
                      <span className={`layer-thumb layer-thumb-${element.type}`}>
                        {element.type === "image" && element.src ? <img src={element.src} alt="" /> : null}
                        {element.type === "sticker" && element.src ? <img src={element.src} alt="" /> : null}
                        {element.type === "text" ? <Type size={15} aria-hidden="true" /> : null}
                        {element.type === "sticker" && !element.src ? <Sticker size={15} aria-hidden="true" /> : null}
                      </span>
                      <strong>{getElementLabel(element)}</strong>
                      <em>{element.type === "image" && element.cutout ? "抠图贴纸" : element.type === "image" ? "图片" : element.type === "text" ? "文字" : "贴纸"}</em>
                    </button>
                  ))}
                </div>
                <div className="selected-element-actions">
                  <span className="selected-element-pill">图层顺序：越上方越靠前</span>
                  <Button
                    disabled={!selectedElement}
                    variant="secondary"
                    icon={<ArrowUp size={16} aria-hidden="true" />}
                    onClick={() => selectedElement && moveElementLayer(selectedElement.id, -1)}
                  >
                    上移
                  </Button>
                  <Button
                    disabled={!selectedElement}
                    variant="secondary"
                    icon={<ArrowDown size={16} aria-hidden="true" />}
                    onClick={() => selectedElement && moveElementLayer(selectedElement.id, 1)}
                  >
                    下移
                  </Button>
                </div>
              </div>
            )}

            {activeTool === "style" && (
              <div className="editor-adjust-panel">
                <div className="swatch-options" aria-label="颜色选择">
                  {plogThemes.map((theme) => (
                    <button
                      aria-pressed={themeId === theme.id}
                      className={`swatch-button ${themeId === theme.id ? "is-selected" : ""}`}
                      key={theme.id}
                      style={{ "--swatch": theme.hex } as CSSProperties}
                      type="button"
                      onClick={() => setThemeId(theme.id)}
                    >
                      <span />
                      {theme.label}
                    </button>
                  ))}
                </div>
                {selectedElement && (
                  <>
                    <div className="selected-element-actions">
                      <span className="selected-element-pill">{getElementLabel(selectedElement)}</span>
                      <Button variant="secondary" icon={<Copy size={16} aria-hidden="true" />} onClick={duplicateSelectedElement}>
                        复制
                      </Button>
                      <Button variant="secondary" icon={<ArrowUp size={16} aria-hidden="true" />} onClick={() => moveElementLayer(selectedElement.id, -1)}>
                        上移
                      </Button>
                      <Button variant="secondary" icon={<ArrowDown size={16} aria-hidden="true" />} onClick={() => moveElementLayer(selectedElement.id, 1)}>
                        下移
                      </Button>
                      <Button variant="quiet" icon={<Trash2 size={16} aria-hidden="true" />} onClick={deleteSelectedElement}>
                        删除
                      </Button>
                    </div>
                    <div className="editor-transform-panel">
                      <span>变换</span>
                      <div className="mini-button-grid">
                        <button type="button" onClick={() => rotateElement(selectedElement.id, -15)}>
                          <RotateCcw size={15} aria-hidden="true" />
                          左转
                        </button>
                        <button type="button" onClick={() => rotateElement(selectedElement.id, 15)}>
                          <RotateCw size={15} aria-hidden="true" />
                          右转
                        </button>
                        <button
                          className={selectedElement.flipX ? "is-selected" : ""}
                          type="button"
                          onClick={() => flipElement(selectedElement.id, "x")}
                        >
                          <FlipHorizontal2 size={15} aria-hidden="true" />
                          水平
                        </button>
                        <button
                          className={selectedElement.flipY ? "is-selected" : ""}
                          type="button"
                          onClick={() => flipElement(selectedElement.id, "y")}
                        >
                          <FlipVertical2 size={15} aria-hidden="true" />
                          垂直
                        </button>
                        <button type="button" onClick={() => resetElementTransform(selectedElement.id)}>
                          <RotateCcw size={15} aria-hidden="true" />
                          归零
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTool === "ai" && (
              <div className="editor-adjust-panel">
                <div className="selected-element-actions">
                  <span className="selected-element-pill">{selectedImageElement ? `已选图片 · ${selectedImageElement.alt ?? "画布图片"}` : "未选中图片"}</span>
                </div>
                <div className="editor-button-row">
                  <Button variant="secondary" icon={<WandSparkles size={16} aria-hidden="true" />} onClick={aiArrangeCanvas}>
                    整理画布
                  </Button>
                  <Button variant="secondary" icon={<Sparkles size={16} aria-hidden="true" />} onClick={applyRecommendation}>
                    推荐模板
                  </Button>
                  <Button
                    disabled={!selectedImageElement || isSegmenting}
                    variant="secondary"
                    icon={<Scissors size={16} aria-hidden="true" />}
                    onClick={runCutoutForSelectedImage}
                  >
                    {isSegmenting ? "抠图中" : "抠选中图片"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {saveMessage && (
        <p className="save-message">
          <Check size={16} aria-hidden="true" />
          {saveMessage}
        </p>
      )}
    </div>
  );

}
