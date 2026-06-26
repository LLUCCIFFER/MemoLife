import { Image, Mic, Pencil, PenLine, Trash2 } from "lucide-react";
import type { RecordFragment } from "../types";
import { IconButton } from "./IconButton";
import { Tag } from "./Tag";

const typeIcon = {
  text: PenLine,
  voice: Mic,
  image: Image,
  mixed: PenLine,
};

interface ComicPanelProps {
  fragment: RecordFragment;
  index: number;
  isFresh?: boolean;
  onDelete: (id: string) => void;
  onEdit: (fragment: RecordFragment) => void;
}

export function ComicPanel({ fragment, index, isFresh = false, onDelete, onEdit }: ComicPanelProps) {
  const TypeIcon = typeIcon[fragment.type];
  const media = fragment.media?.[0];

  return (
    <article className={`comic-panel ${isFresh ? "is-fresh" : ""}`}>
      <div className="panel-topline">
        <span className="panel-index">{String(index + 1).padStart(2, "0")}</span>
        <span className="panel-time">{fragment.createdAt}</span>
        <IconButton label="编辑记录" className="panel-menu" onClick={() => onEdit(fragment)}>
          <Pencil size={16} aria-hidden="true" />
        </IconButton>
        <IconButton label="删除记录" className="panel-menu" onClick={() => onDelete(fragment.id)}>
          <Trash2 size={16} aria-hidden="true" />
        </IconButton>
      </div>
      {media && (
        <div className={`panel-media media-${media.palette}`}>
          <img src={media.url} alt={media.alt} />
        </div>
      )}
      <p>{fragment.text}</p>
      <div className="panel-meta">
        <span className="type-chip">
          <TypeIcon size={14} aria-hidden="true" />
          {fragment.scene}
        </span>
        <Tag tone={fragment.mood === "灵感" ? "lilac" : fragment.mood === "好吃" ? "lemon" : "sky"}>
          {fragment.mood}
        </Tag>
      </div>
    </article>
  );
}
