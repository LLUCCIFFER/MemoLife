interface TagProps {
  children: string;
  tone?: "ink" | "coral" | "lemon" | "sky" | "leaf" | "lilac";
}

export function Tag({ children, tone = "ink" }: TagProps) {
  return <span className={`tag tag-${tone}`}>{children}</span>;
}
