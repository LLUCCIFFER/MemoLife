import { useEffect, useMemo, useRef, useState, type CSSProperties, type Dispatch, type SetStateAction } from "react";
import {
  Check,
  Download,
  ImagePlus,
  Layers3,
  LayoutTemplate,
  MessageSquareText,
  RefreshCcw,
  RotateCcw,
  Save,
  Scissors,
  SlidersHorizontal,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { Button } from "../components/Button";
import { SectionHeader } from "../components/SectionHeader";
import { Tag } from "../components/Tag";
import {
  buildPlogCopy,
  plogFontStyles,
  plogThemes,
  recommendPlogStyle,
  type PlogFontStyle,
  type PlogThemeId,
} from "../lib/plogAdvisor";
import { removeImageBackground } from "../lib/cutoutSegmentation";
import { exportPlogImage } from "../lib/plogExporter";
import type { DayMemory, MediaAsset, PlogOutput, RecordFragment } from "../types";

interface StudioPageProps {
  memory: DayMemory;
  onMemoryChange: Dispatch<SetStateAction<DayMemory>>;
}

interface StudioDraft {
  aspectRatio: PlogOutput["aspectRatio"];
  captionDraft: string;
  coverFragmentId: string;
  copyVariant: number;
  cutoutImages: Record<string, string>;
  fontStyle: PlogFontStyle;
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

const aspectOptions: PlogOutput["aspectRatio"][] = ["1:1", "4:5", "9:16"];
const styleIds = styleOptions.map((style) => style.id);
const themeIds = plogThemes.map((theme) => theme.id);
const fontIds = plogFontStyles.map((font) => font.id);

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

const studioDraftKey = (date: string) => `memolife.studioDraft.${date}.v1`;

const isPlogStyle = (value: unknown): value is PlogOutput["style"] =>
  typeof value === "string" && styleIds.includes(value as PlogOutput["style"]);

const isAspectRatio = (value: unknown): value is PlogOutput["aspectRatio"] =>
  typeof value === "string" && aspectOptions.includes(value as PlogOutput["aspectRatio"]);

const isThemeId = (value: unknown): value is PlogThemeId =>
  typeof value === "string" && themeIds.includes(value as PlogThemeId);

const isFontStyle = (value: unknown): value is PlogFontStyle =>
  typeof value === "string" && fontIds.includes(value as PlogFontStyle);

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

const uniqueFragments = (fragments: RecordFragment[], photoIds: string[], fragmentIds: string[]) => {
  const selected = new Set([...photoIds, ...fragmentIds]);
  return fragments.filter((fragment) => selected.has(fragment.id));
};

const getInitialSelection = (fragments: RecordFragment[]) => {
  const photoIds = fragments
    .filter((fragment) => fragment.media?.length)
    .slice(0, 3)
    .map((fragment) => fragment.id);

  return {
    coverFragmentId: photoIds[0] ?? "",
    fragmentIds: fragments.slice(0, 4).map((fragment) => fragment.id),
    photoIds,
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

export function StudioPage({ memory, onMemoryChange }: StudioPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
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

  const selectedFragments = useMemo(
    () => uniqueFragments(studioFragments, selectedPhotoIds, selectedFragmentIds),
    [selectedFragmentIds, selectedPhotoIds, studioFragments],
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
  const canSave = previewFragments.length > 0;
  const coverFragment = studioFragments.find((fragment) => fragment.id === coverFragmentId);

  useEffect(() => {
    const storedDraft = readStudioDraft(memory.date);
    const storedUploads = storedDraft?.uploadedFragments?.filter(Boolean) ?? [];
    const fragments = mergeUniqueFragments(memory.fragments, storedUploads);
    const ids = new Set(fragments.map((fragment) => fragment.id));
    const initialSelection = getInitialSelection(fragments);
    const initialFragments = uniqueFragments(fragments, initialSelection.photoIds, initialSelection.fragmentIds);
    const recommendation = recommendPlogStyle(initialFragments.length ? initialFragments : fragments);
    const storedStyle = isPlogStyle(storedDraft?.selectedStyle) ? storedDraft.selectedStyle : undefined;
    const nextStyle = storedStyle ?? memory.plogOutputs[0]?.style ?? recommendation.style;
    const nextVariant = typeof storedDraft?.copyVariant === "number" ? storedDraft.copyVariant : 0;
    const nextCopy = buildPlogCopy(memory, initialFragments.length ? initialFragments : fragments, nextStyle, nextVariant);
    const storedPhotoIds = storedDraft?.selectedPhotoIds?.filter((id) => ids.has(id)) ?? initialSelection.photoIds;
    const storedFragmentIds =
      storedDraft?.selectedFragmentIds?.filter((id) => ids.has(id)) ?? initialSelection.fragmentIds;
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
    setSelectedStyle(nextStyle);
    setAspectRatio(isAspectRatio(storedDraft?.aspectRatio) ? storedDraft.aspectRatio : memory.plogOutputs[0]?.aspectRatio ?? "4:5");
    setTitleDraft(typeof storedDraft?.titleDraft === "string" ? storedDraft.titleDraft : nextCopy.title);
    setCaptionDraft(typeof storedDraft?.captionDraft === "string" ? storedDraft.captionDraft : nextCopy.caption);
    setThemeId(isThemeId(storedDraft?.themeId) ? storedDraft.themeId : themeForStyle[nextStyle]);
    setFontStyle(isFontStyle(storedDraft?.fontStyle) ? storedDraft.fontStyle : "clean");
    setSaveMessage(storedDraft ? "已恢复上次编辑的制作草稿。" : "");
    setDraftLoadedFor(memory.date);
  }, [memory.date]);

  useEffect(() => {
    if (draftLoadedFor !== memory.date) return;
    writeStudioDraft(memory.date, {
      aspectRatio,
      captionDraft,
      coverFragmentId,
      copyVariant,
      cutoutImages,
      fontStyle,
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
    captionDraft,
    coverFragmentId,
    copyVariant,
    cutoutImages,
    draftLoadedFor,
    fontStyle,
    memory.date,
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
      captionDraft,
      coverFragmentId,
      copyVariant,
      cutoutImages,
      fontStyle,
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

  const applyRecommendation = () => {
    const nextVariant = copyVariant + 1;
    const nextCopy = buildPlogCopy(memory, recommendationSource, recommendation.style, nextVariant);
    setCopyVariant(nextVariant);
    setSelectedStyle(recommendation.style);
    setTitleDraft(nextCopy.title);
    setCaptionDraft(nextCopy.caption);
    setThemeId(themeForStyle[recommendation.style]);
    if (!coverFragmentId) {
      setCoverFragmentId(selectedPhotoIds[0] ?? photoFragments[0]?.id ?? "");
    }
    setSaveMessage("已应用推荐风格，并刷新了文案。");
  };

  const refreshCopy = () => {
    const nextVariant = copyVariant + 1;
    const nextCopy = buildPlogCopy(memory, recommendationSource, selectedStyle, nextVariant);
    setCopyVariant(nextVariant);
    setTitleDraft(nextCopy.title);
    setCaptionDraft(nextCopy.caption);
    setSaveMessage("文案已换一版；再点一次会继续换。");
  };

  const handleSelectAll = () => {
    const photoIds = photoFragments.map((fragment) => fragment.id);
    setSelectedPhotoIds(photoIds);
    setSelectedFragmentIds(studioFragments.map((fragment) => fragment.id));
    setCoverFragmentId(photoIds[0] ?? "");
    setSaveMessage("已把当天素材全部加入画布。");
  };

  const handleResetSelection = () => {
    const selection = getInitialSelection(studioFragments);
    setSelectedPhotoIds(selection.photoIds);
    setSelectedFragmentIds(selection.fragmentIds);
    setCoverFragmentId(selection.coverFragmentId);
    setSaveMessage("已恢复推荐素材组合。");
  };

  const handleClearSelection = () => {
    setSelectedPhotoIds([]);
    setSelectedFragmentIds([]);
    setCoverFragmentId("");
    setSaveMessage("画布已清空，可以重新挑素材。");
  };

  const handlePhotoToggle = (fragmentId: string) => {
    const nextPhotoIds = toggleItem(selectedPhotoIds, fragmentId);
    setSelectedPhotoIds(nextPhotoIds);
    if (!selectedFragmentIds.includes(fragmentId)) {
      setSelectedFragmentIds([fragmentId, ...selectedFragmentIds]);
    }
    if (!selectedPhotoIds.includes(fragmentId)) {
      setCoverFragmentId((current) => current || fragmentId);
      setSaveMessage("已加入照片；再次点击可移除。");
      return;
    }
    if (coverFragmentId === fragmentId) {
      setCoverFragmentId(nextPhotoIds[0] ?? "");
    }
    setSaveMessage("已更新照片选择。");
  };

  const runCutoutForCover = async (fragmentId = coverFragmentId || selectedPhotoIds[0] || photoFragments[0]?.id) => {
    const target = studioFragments.find((fragment) => fragment.id === fragmentId && fragment.media?.[0]);
    const sourceUrl = target?.media?.[0]?.url;
    if (!target || !sourceUrl) {
      setSaveMessage("先选择一张主图，再进行 AI 抠图。");
      return;
    }
    if (cutoutImages[target.id]) {
      setSaveMessage("这张主图已经完成 AI 抠图。");
      return;
    }

    setCoverFragmentId(target.id);
    setSelectedStyle("cutout");
    setThemeId(themeForStyle.cutout);
    setIsSegmenting(true);
    setSaveMessage("正在按主体边缘 AI 抠图，首次会下载模型文件。");
    try {
      const cutoutUrl = await removeImageBackground(sourceUrl);
      setCutoutImages((current) => ({
        ...current,
        [target.id]: cutoutUrl,
      }));
      setSaveMessage("AI 抠图完成，主图已按主体边缘生成透明贴纸。");
    } catch {
      setSaveMessage("AI 抠图失败，已保留普通贴纸描边；可以稍后重试。");
    } finally {
      setIsSegmenting(false);
    }
  };

  const handleStyleChange = (style: PlogOutput["style"]) => {
    setSelectedStyle(style);
    setThemeId(themeForStyle[style]);
    if (style === "cutout" && !coverFragmentId) {
      const nextCoverId = selectedPhotoIds[0] ?? photoFragments[0]?.id ?? "";
      setCoverFragmentId(nextCoverId);
      if (nextCoverId) {
        void runCutoutForCover(nextCoverId);
      }
      return;
    }
    if (style === "cutout") {
      void runCutoutForCover(coverFragmentId || selectedPhotoIds[0] || photoFragments[0]?.id);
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
      const dataUrl = await exportPlogImage({
        aspectRatio,
        caption: plogCaption,
        fontStyle,
        fragments: renderFragments,
        memory,
        style: selectedStyle,
        themeColor: activeTheme.hex,
        themeSoftColor: activeTheme.softHex,
        title: plogTitle,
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
    <div className="page studio-page">
      <section className="page-heading">
        <span className="section-kicker">制作</span>
        <h1>{plogTitle}</h1>
        <p>{plogCaption}</p>
        <div className="keyword-row" aria-label="Plog 关键词">
          {plogKeywords.map((keyword) => (
            <Tag key={keyword} tone={keyword === "食物" ? "coral" : keyword === "风景" ? "sky" : "lilac"}>
              {keyword}
            </Tag>
          ))}
        </div>
      </section>

      <section className="studio-status-strip" aria-label="制作进度">
        <article className="studio-stat-card">
          <Layers3 size={18} aria-hidden="true" />
          <span>已选素材</span>
          <strong>{previewFragments.length}</strong>
        </article>
        <article className="studio-stat-card">
          <ImagePlus size={18} aria-hidden="true" />
          <span>主图</span>
          <strong>{coverFragment?.scene ?? "未选择"}</strong>
        </article>
        <article className="studio-stat-card">
          <LayoutTemplate size={18} aria-hidden="true" />
          <span>版式</span>
          <strong>{styleOptions.find((style) => style.id === selectedStyle)?.label}</strong>
        </article>
        <article className="studio-stat-card">
          <Download size={18} aria-hidden="true" />
          <span>导出</span>
          <strong>{aspectExportSize[aspectRatio]}</strong>
        </article>
      </section>

      <section className="plog-workbench" aria-label="Plog 工作台">
        <div
          className={`plog-canvas plog-style-${selectedStyle} plog-ratio-${aspectRatio.replace(":", "-")} plog-font-${fontStyle}`}
          style={
            {
              "--plog-theme": activeTheme.hex,
              "--plog-theme-soft": activeTheme.softHex,
            } as CSSProperties
          }
        >
          <div className="plog-title">
            <span>{memory.displayDate}</span>
            <strong>{plogTitle}</strong>
            <em>{plogCaption}</em>
          </div>
          <div className="plog-panels">
            {previewFragments.length ? (
              renderFragments.slice(0, selectedStyle === "comic" ? 6 : 4).map((fragment, index) => (
                <PreviewPanel fragment={fragment} index={index} key={fragment.id} style={selectedStyle} />
              ))
            ) : (
              <div className="plog-panel plog-empty">
                <p>先从右侧素材篮挑几格。</p>
              </div>
            )}
          </div>
        </div>

        <div className="workbench-controls">
          <section className="control-block studio-workflow-card" aria-labelledby="material-workflow-title">
            <SectionHeader title="0. 素材篮" aside={`${studioFragments.length} 条可用`} />
            <input
              ref={fileInputRef}
              className="hidden-file-input"
              type="file"
              accept="image/*"
              onChange={(event) => handleUpload(event.target.files?.[0])}
            />
            <div className="studio-workflow-actions">
              <Button
                variant="secondary"
                icon={<ImagePlus size={16} aria-hidden="true" />}
                onClick={() => fileInputRef.current?.click()}
              >
                上传图片
              </Button>
              <Button variant="secondary" icon={<Sparkles size={16} aria-hidden="true" />} onClick={handleSelectAll}>
                全选素材
              </Button>
              <Button variant="quiet" icon={<RotateCcw size={16} aria-hidden="true" />} onClick={handleResetSelection}>
                推荐组合
              </Button>
              <Button variant="quiet" onClick={handleClearSelection}>
                清空
              </Button>
            </div>
          </section>

          <section className="control-block" aria-labelledby="copy-edit-title">
            <SectionHeader title="1. 改文案" aside="自动保存草稿" />
            <div className="copy-fields">
              <label>
                <span>标题</span>
                <input value={titleDraft} onChange={(event) => setTitleDraft(event.target.value)} />
              </label>
              <label>
                <span>短评</span>
                <textarea value={captionDraft} onChange={(event) => setCaptionDraft(event.target.value)} />
              </label>
            </div>
            <div className="button-row">
              <Button variant="secondary" icon={<RefreshCcw size={16} aria-hidden="true" />} onClick={refreshCopy}>
                刷新文案
              </Button>
              <Button variant="secondary" icon={<Save size={16} aria-hidden="true" />} onClick={persistDraftNow}>
                保存草稿
              </Button>
            </div>
          </section>

          <section className="control-block" aria-labelledby="photo-select-title">
            <SectionHeader title="2. 选照片" aside={`${selectedPhotoIds.length} 张`} />
            <div className="photo-picker">
              {photoFragments.length ? (
                photoFragments.map((fragment) => (
                  <button
                    aria-pressed={selectedPhotoIds.includes(fragment.id)}
                    className={`photo-pick ${selectedPhotoIds.includes(fragment.id) ? "is-selected" : ""} ${
                      coverFragmentId === fragment.id ? "is-cover" : ""
                    } ${fragment.id.startsWith("studio-") ? "is-uploaded" : ""}`}
                    key={fragment.id}
                    type="button"
                    onClick={() => handlePhotoToggle(fragment.id)}
                  >
                    <img src={fragment.media?.[0].url} alt={fragment.media?.[0].alt} />
                    <span>{fragment.scene}</span>
                    <small>{coverFragmentId === fragment.id ? "主图" : selectedPhotoIds.includes(fragment.id) ? "已选" : "点选"}</small>
                  </button>
                ))
              ) : (
                <p className="control-empty">这一天还没有照片。可以在这里上传一张补进素材篮。</p>
              )}
            </div>
          </section>

          <section className="control-block" aria-labelledby="fragment-select-title">
            <SectionHeader title="3. 选片段" aside={`${selectedFragmentIds.length} 条`} />
            <div className="fragment-picker">
              {studioFragments.length ? (
                studioFragments.map((fragment) => (
                  <button
                    aria-pressed={selectedFragmentIds.includes(fragment.id)}
                    className={`fragment-pick ${selectedFragmentIds.includes(fragment.id) ? "is-selected" : ""}`}
                    key={fragment.id}
                    type="button"
                    onClick={() => setSelectedFragmentIds((current) => toggleItem(current, fragment.id))}
                  >
                    <span>{fragment.createdAt} · {fragment.scene}</span>
                    {fragment.aiSummary}
                  </button>
                ))
              ) : (
                <p className="control-empty">先去今天页留下一格，或直接上传一张图片。</p>
              )}
            </div>
          </section>

          <section className="control-block" aria-labelledby="style-select-title">
            <SectionHeader title="4. 选风格" aside={aspectExportSize[aspectRatio]} />
            <div className="recommendation-card">
              <Tag tone="leaf">推荐</Tag>
              <div>
                <strong>{styleOptions.find((style) => style.id === recommendation.style)?.label}</strong>
                <p>{recommendation.reason}</p>
              </div>
              <Button
                variant="secondary"
                icon={<WandSparkles size={16} aria-hidden="true" />}
                onClick={applyRecommendation}
              >
                应用
              </Button>
            </div>
            <div className="aspect-options" aria-label="画幅比例">
              {aspectOptions.map((item) => (
                <button
                  aria-pressed={aspectRatio === item}
                  className={`aspect-button ${aspectRatio === item ? "is-selected" : ""}`}
                  key={item}
                  type="button"
                  onClick={() => setAspectRatio(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            {selectedStyle === "cutout" && (
              <div className="cutout-ai-panel" role="status">
                <Scissors size={18} aria-hidden="true" />
                <div>
                  <strong>{cutoutImages[coverFragmentId] ? "主体边缘已识别" : "按主体边缘抠图"}</strong>
                  <p>
                    {cutoutImages[coverFragmentId]
                      ? "当前主图已生成透明 PNG，预览和导出都会使用这张抠图。"
                      : "首次处理会下载模型文件，之后会走浏览器缓存。"}
                  </p>
                </div>
                <Button
                  disabled={!coverFragmentId || isSegmenting}
                  variant="secondary"
                  icon={<Scissors size={16} aria-hidden="true" />}
                  onClick={() => {
                    setCutoutImages((current) => {
                      const next = { ...current };
                      delete next[coverFragmentId];
                      return next;
                    });
                    void runCutoutForCover();
                  }}
                >
                  {isSegmenting ? "抠图中" : cutoutImages[coverFragmentId] ? "重新抠图" : "AI 抠图"}
                </Button>
              </div>
            )}
            <div className="style-options style-option-grid">
              {styleOptions.map((style) => {
                const Icon = style.icon;
                return (
                  <button
                    aria-pressed={selectedStyle === style.id}
                    className={`style-card ${selectedStyle === style.id ? "is-selected" : ""}`}
                    key={style.id}
                    type="button"
                    onClick={() => handleStyleChange(style.id)}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <strong>{style.label}</strong>
                    {recommendation.style === style.id && <small>推荐</small>}
                    <span>{style.description}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="control-block" aria-labelledby="visual-style-title">
            <SectionHeader title="5. 调样式" aside={activeTheme.label} />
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
            <div className="font-options" aria-label="字体样式">
              {plogFontStyles.map((font) => (
                <button
                  aria-pressed={fontStyle === font.id}
                  className={`font-button ${fontStyle === font.id ? "is-selected" : ""}`}
                  key={font.id}
                  type="button"
                  onClick={() => setFontStyle(font.id)}
                >
                  <strong>{font.label}</strong>
                  <span>{font.description}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="control-block saved-outputs" aria-labelledby="saved-output-title">
            <SectionHeader title="已保存手账" aside={`${memory.plogOutputs.length} 张`} />
            {memory.plogOutputs.length ? (
              <div className="saved-output-list">
                {memory.plogOutputs.slice(0, 4).map((output) => (
                  <article className="saved-output-row" key={output.id}>
                    {output.imageDataUrl ? (
                      <img className="saved-output-thumb" src={output.imageDataUrl} alt={`${output.title} 成品图`} />
                    ) : (
                      <span className="saved-output-thumb saved-output-placeholder">PNG</span>
                    )}
                    <div>
                      <Tag tone={output.style === "commentary" ? "coral" : output.style === "filter" ? "sky" : "lemon"}>
                        {styleOptions.find((style) => style.id === output.style)?.label ?? "手账"}
                      </Tag>
                      <strong>{output.title}</strong>
                      <p>{output.caption}</p>
                    </div>
                    <Button
                      disabled={!output.imageDataUrl}
                      variant="quiet"
                      icon={<Download size={15} aria-hidden="true" />}
                      onClick={() => {
                        if (!output.imageDataUrl) return;
                        downloadDataUrl(
                          output.imageDataUrl,
                          `memolife-${memory.date}-${output.style}-${output.aspectRatio.replace(":", "x")}.png`,
                        );
                      }}
                    >
                      下载
                    </Button>
                  </article>
                ))}
              </div>
            ) : (
              <p className="control-empty">保存后会在这里留下最近作品。</p>
            )}
          </section>

          <div className="button-row">
            <Button disabled={!canSave || isSaving} icon={<Download size={16} aria-hidden="true" />} onClick={handleSave}>
              {isSaving ? "保存中" : "保存并下载 PNG"}
            </Button>
          </div>
          {saveMessage && (
            <p className="save-message">
              <Check size={16} aria-hidden="true" />
              {saveMessage}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

interface PreviewPanelProps {
  fragment: RecordFragment;
  index: number;
  style: PlogOutput["style"];
}

function PreviewPanel({ fragment, index, style }: PreviewPanelProps) {
  const media = fragment.media?.[0];

  return (
    <div className={`plog-panel preview-${style} ${index === 0 ? "is-primary" : ""}`}>
      {media ? <img src={media.url} alt={media.alt} /> : <div className="plog-text-only">{fragment.scene}</div>}
      <p>
        {style === "commentary" && <strong>{fragment.scene}</strong>}
        {fragment.aiSummary}
      </p>
      {style === "cutout" && <Tag tone={index === 0 ? "lemon" : "lilac"}>{index === 0 ? "主图" : "贴纸"}</Tag>}
      {style === "filter" && <Tag tone="sky">统一</Tag>}
      {style === "comic" && <Tag tone="lilac">{`#${index + 1}`}</Tag>}
    </div>
  );
}
