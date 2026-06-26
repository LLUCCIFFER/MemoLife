import type { ReactNode } from "react";

interface ShellProps {
  children: ReactNode;
  routeTitle: string;
}

export function Shell({ children, routeTitle }: ShellProps) {
  return (
    <div className="app-shell">
      <div className="paper-grain" aria-hidden="true" />
      <div className="viewport-frame">
        <header className="topbar">
          <a className="brand-lockup" href="#today" aria-label="MemoLife 首页">
            <span className="brand-mark">M</span>
            <span>
              <strong>MemoLife</strong>
              <small>{routeTitle}</small>
            </span>
          </a>
          <span className="privacy-pill">默认私密</span>
        </header>
        {children}
      </div>
    </div>
  );
}
