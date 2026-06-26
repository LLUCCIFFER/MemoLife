import type { DayMemory } from "../types";

export const hasGeneratedContent = (memory: DayMemory) =>
  memory.diaryVersions.length > 0 || memory.plogOutputs.length > 0;

export const purgeGeneratedContent = (memory: DayMemory): DayMemory => ({
  ...memory,
  diaryVersions: [],
  selectedDiaryId: "",
  plogOutputs: [],
});

export const removeRecordAndGeneratedContent = (memory: DayMemory, fragmentId: string): DayMemory => {
  const nextFragments = memory.fragments.filter((fragment) => fragment.id !== fragmentId);
  if (nextFragments.length === memory.fragments.length) return memory;
  return {
    ...memory,
    fragments: nextFragments,
    diaryVersions: [],
    selectedDiaryId: "",
    plogOutputs: [],
  };
};

export const clearMemoryContent = (memory: DayMemory): DayMemory => ({
  ...memory,
  dayTitle: "这一天暂时空白",
  dayMood: "记录、日记和手账都已清空",
  fragments: [],
  diaryVersions: [],
  selectedDiaryId: "",
  plogOutputs: [],
  topics: [],
});

export const createExportPayload = (memories: DayMemory[]) => ({
  product: "MemoLife",
  exportedAt: new Date().toISOString(),
  version: 1,
  summary: {
    days: memories.length,
    fragments: memories.reduce((total, memory) => total + memory.fragments.length, 0),
    diaryVersions: memories.reduce((total, memory) => total + memory.diaryVersions.length, 0),
    plogOutputs: memories.reduce((total, memory) => total + memory.plogOutputs.length, 0),
  },
  memories,
});

const safeDate = () => new Date().toISOString().slice(0, 10);

export const downloadUserData = (memories: DayMemory[]) => {
  const payload = createExportPayload(memories);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `memolife-user-data-${safeDate()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
