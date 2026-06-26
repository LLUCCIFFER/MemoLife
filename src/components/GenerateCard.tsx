import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "./Button";

interface GenerateCardProps {
  title: string;
  eyebrow: string;
  body: string;
  action: string;
  tone: "diary" | "plog";
  disabled?: boolean;
  onAction?: () => void;
}

export function GenerateCard({ action, body, disabled = false, eyebrow, onAction, title, tone }: GenerateCardProps) {
  return (
    <article className={`generate-card generate-${tone}`}>
      <div className="generate-icon">
        <Sparkles size={20} aria-hidden="true" />
      </div>
      <span>{eyebrow}</span>
      <h3>{title}</h3>
      <p>{body}</p>
      <Button disabled={disabled} variant="secondary" icon={<ArrowRight size={16} aria-hidden="true" />} onClick={onAction}>
        {action}
      </Button>
    </article>
  );
}
