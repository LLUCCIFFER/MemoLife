import { Plus } from "lucide-react";
import { routes, type RouteId } from "../routes";

interface BottomNavProps {
  activeRoute: RouteId;
}

export function BottomNav({ activeRoute }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="主导航">
      {routes.slice(0, 2).map((route) => {
        const Icon = route.icon;
        return (
          <a
            key={route.id}
            className={`nav-item ${activeRoute === route.id ? "is-active" : ""}`}
            href={route.href}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{route.label}</span>
          </a>
        );
      })}
      <a className="capture-fab" href="#today" aria-label="快速记录" title="快速记录">
        <Plus size={26} aria-hidden="true" />
      </a>
      {routes.slice(2).map((route) => {
        const Icon = route.icon;
        return (
          <a
            key={route.id}
            className={`nav-item ${activeRoute === route.id ? "is-active" : ""}`}
            href={route.href}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{route.label}</span>
          </a>
        );
      })}
    </nav>
  );
}
