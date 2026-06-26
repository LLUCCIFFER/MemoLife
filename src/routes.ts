import { BookOpen, CalendarDays, Home, Palette, UserRound } from "lucide-react";

export type RouteId = "today" | "memories" | "studio" | "profile";

export const routes = [
  {
    id: "today",
    label: "今天",
    href: "#today",
    icon: Home,
  },
  {
    id: "memories",
    label: "回忆",
    href: "#memories",
    icon: CalendarDays,
  },
  {
    id: "studio",
    label: "制作",
    href: "#studio",
    icon: Palette,
  },
  {
    id: "profile",
    label: "我的",
    href: "#profile",
    icon: UserRound,
  },
] as const;

export const utilityRoute = {
  label: "日记",
  icon: BookOpen,
};
