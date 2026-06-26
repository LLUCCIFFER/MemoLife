import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
}

export function IconButton({ children, className = "", label, type = "button", ...props }: IconButtonProps) {
  return (
    <button className={`icon-button ${className}`} type={type} aria-label={label} title={label} {...props}>
      {children}
    </button>
  );
}
