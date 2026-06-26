interface SectionHeaderProps {
  kicker?: string;
  title: string;
  aside?: string;
}

export function SectionHeader({ aside, kicker, title }: SectionHeaderProps) {
  return (
    <div className="section-header">
      <div>
        {kicker && <span className="section-kicker">{kicker}</span>}
        <h2>{title}</h2>
      </div>
      {aside && <span className="section-aside">{aside}</span>}
    </div>
  );
}
