import { useEffect, useMemo, useState, type SetStateAction } from "react";
import { BottomNav } from "./components/BottomNav";
import { Shell } from "./components/Shell";
import { MemoriesPage } from "./pages/MemoriesPage";
import { ProfilePage } from "./pages/ProfilePage";
import { StudioPage } from "./pages/StudioPage";
import { TodayPage } from "./pages/TodayPage";
import { archiveMemories, todayMemory } from "./data/mockMemories";
import { clearMemoryContent, downloadUserData, purgeGeneratedContent } from "./lib/dataControls";
import type { RouteId } from "./routes";
import { routes } from "./routes";
import type { DayMemory } from "./types";

const MEMORY_STORAGE_KEY = "memolife.memories.v1";
const ACTIVE_DATE_STORAGE_KEY = "memolife.activeDate.v1";

const getInitialRoute = (): RouteId => {
  const hash = window.location.hash.replace("#", "");
  return routes.some((route) => route.id === hash) ? (hash as RouteId) : "today";
};

const createDefaultMemoryMap = () => Object.fromEntries(archiveMemories.map((memory) => [memory.date, memory]));

const readStoredMemories = () => {
  const defaults = createDefaultMemoryMap();
  try {
    const raw = window.localStorage.getItem(MEMORY_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Record<string, DayMemory>;
    if (!parsed || typeof parsed !== "object") return defaults;
    return {
      ...defaults,
      ...parsed,
    };
  } catch {
    return defaults;
  }
};

const readInitialAppState = () => {
  const memories = readStoredMemories();
  const storedDate = window.localStorage.getItem(ACTIVE_DATE_STORAGE_KEY);

  return {
    activeDate: storedDate && memories[storedDate] ? storedDate : todayMemory.date,
    memories,
  };
};

export function App() {
  const [initialAppState] = useState(readInitialAppState);
  const [activeRoute, setActiveRoute] = useState<RouteId>(getInitialRoute);
  const [activeDate, setActiveDate] = useState(initialAppState.activeDate);
  const [memories, setMemories] = useState<Record<string, DayMemory>>(initialAppState.memories);

  useEffect(() => {
    const handleHashChange = () => setActiveRoute(getInitialRoute());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(memories));
    } catch {
      // Storage can fail in private mode or when large image drafts exceed quota.
    }
  }, [memories]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACTIVE_DATE_STORAGE_KEY, activeDate);
    } catch {
      // Date persistence is nice-to-have; app state still works without it.
    }
  }, [activeDate]);

  const routeTitle = useMemo(
    () => routes.find((route) => route.id === activeRoute)?.label ?? "今天",
    [activeRoute],
  );
  const activeMemory = memories[activeDate] ?? todayMemory;
  const memoryList = Object.values(memories).sort((a, b) => b.date.localeCompare(a.date));
  const updateActiveMemory = (updater: SetStateAction<DayMemory>) => {
    setMemories((current) => {
      const currentMemory = current[activeDate] ?? activeMemory;
      const nextMemory = typeof updater === "function" ? updater(currentMemory) : updater;
      return {
        ...current,
        [activeDate]: nextMemory,
      };
    });
  };
  const purgeGeneratedForDate = (date: string) => {
    setMemories((current) => {
      const memory = current[date];
      if (!memory) return current;
      return {
        ...current,
        [date]: purgeGeneratedContent(memory),
      };
    });
  };
  const clearAllLocalData = () => {
    setMemories((current) =>
      Object.fromEntries(Object.entries(current).map(([date, memory]) => [date, clearMemoryContent(memory)])),
    );
  };

  return (
    <Shell routeTitle={routeTitle}>
      <main className="app-main" aria-live="polite">
        {activeRoute === "today" && (
          <TodayPage
            activeDate={activeDate}
            memories={memoryList}
            memory={activeMemory}
            onDateChange={setActiveDate}
            onMemoryChange={updateActiveMemory}
          />
        )}
        {activeRoute === "memories" && (
          <MemoriesPage
            activeDate={activeDate}
            memories={memoryList}
            onDateSelect={(date) => {
              setActiveDate(date);
              window.location.hash = "today";
            }}
          />
        )}
        {activeRoute === "studio" && <StudioPage memory={activeMemory} onMemoryChange={updateActiveMemory} />}
        {activeRoute === "profile" && (
          <ProfilePage
            activeDate={activeDate}
            memories={memoryList}
            onClearAllData={clearAllLocalData}
            onDateSelect={setActiveDate}
            onExportData={() => downloadUserData(memoryList)}
            onPurgeGenerated={purgeGeneratedForDate}
          />
        )}
      </main>
      <BottomNav activeRoute={activeRoute} />
    </Shell>
  );
}
