export interface AISettings {
  apiKey: string;
  baseUrl: string;
  enabled: boolean;
  model: string;
}

const AI_SETTINGS_KEY = "memolife.aiSettings.v1";

export const defaultAISettings: AISettings = {
  apiKey: import.meta.env.VITE_OPENAI_API_KEY ?? "",
  baseUrl: import.meta.env.VITE_OPENAI_BASE_URL ?? "https://api.openai.com/v1",
  enabled: Boolean(import.meta.env.VITE_OPENAI_API_KEY),
  model: import.meta.env.VITE_OPENAI_MODEL ?? "gpt-4.1-mini",
};

export const readAISettings = (): AISettings => {
  try {
    const raw = window.localStorage.getItem(AI_SETTINGS_KEY);
    if (!raw) return defaultAISettings;
    const parsed = JSON.parse(raw) as Partial<AISettings>;
    return {
      apiKey: typeof parsed.apiKey === "string" ? parsed.apiKey : defaultAISettings.apiKey,
      baseUrl: typeof parsed.baseUrl === "string" && parsed.baseUrl.trim() ? parsed.baseUrl : defaultAISettings.baseUrl,
      enabled: typeof parsed.enabled === "boolean" ? parsed.enabled : defaultAISettings.enabled,
      model: typeof parsed.model === "string" && parsed.model.trim() ? parsed.model : defaultAISettings.model,
    };
  } catch {
    return defaultAISettings;
  }
};

export const saveAISettings = (settings: AISettings) => {
  window.localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(settings));
};

export const hasCloudAIConfig = (settings = readAISettings()) =>
  Boolean(settings.enabled && settings.apiKey.trim() && settings.baseUrl.trim() && settings.model.trim());
