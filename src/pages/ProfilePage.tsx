import { useMemo, useState } from "react";
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Download,
  Eye,
  Lock,
  Palette,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "../components/Button";
import { SectionHeader } from "../components/SectionHeader";
import { readAISettings, saveAISettings } from "../lib/aiSettings";
import { hasGeneratedContent } from "../lib/dataControls";
import type { DayMemory } from "../types";

interface ProfilePageProps {
  activeDate: string;
  memories: DayMemory[];
  onClearAllData: () => void;
  onDateSelect: (date: string) => void;
  onExportData: () => void;
  onPurgeGenerated: (date: string) => void;
}

const countFragments = (memories: DayMemory[]) =>
  memories.reduce((total, memory) => total + memory.fragments.length, 0);

const countDiaries = (memories: DayMemory[]) =>
  memories.reduce((total, memory) => total + memory.diaryVersions.length, 0);

const countPlogs = (memories: DayMemory[]) =>
  memories.reduce((total, memory) => total + memory.plogOutputs.length, 0);

export function ProfilePage({
  activeDate,
  memories,
  onClearAllData,
  onDateSelect,
  onExportData,
  onPurgeGenerated,
}: ProfilePageProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [aiSettings, setAISettings] = useState(readAISettings);
  const stats = useMemo(
    () => [
      { label: "记录天数", value: memories.filter((memory) => memory.fragments.length > 0).length, icon: BookOpen },
      { label: "AI 日记", value: countDiaries(memories), icon: Sparkles },
      { label: "保存手账", value: countPlogs(memories), icon: Palette },
    ],
    [memories],
  );
  const generatedDays = memories.filter(hasGeneratedContent);

  const handleExport = () => {
    onExportData();
    setStatusMessage("已开始导出 JSON，里面包含记录、日记草稿和 Plog 元数据。");
  };

  const handleSaveAISettings = () => {
    saveAISettings(aiSettings);
    setStatusMessage(aiSettings.enabled && aiSettings.apiKey.trim() ? "AI 设置已保存，日记会优先调用云端模型。" : "AI 设置已保存；未启用或未填写密钥时会使用本地草稿。");
  };

  const handlePurgeGenerated = (memory: DayMemory) => {
    onPurgeGenerated(memory.date);
    setStatusMessage(`${memory.displayDate} 的 AI 日记和 Plog 已清空，原始记录保留。`);
  };

  const handleClearAll = () => {
    if (!confirmClear) return;
    onClearAllData();
    setConfirmClear(false);
    setStatusMessage("本地演示数据已清空，页面会保留空白日期壳。");
  };

  const openDate = (date: string) => {
    onDateSelect(date);
    window.location.hash = "today";
  };

  return (
    <div className="page profile-page">
      <section className="page-heading">
        <span className="section-kicker">我的</span>
        <h1>小小记忆仓库</h1>
        <p>默认私密，生成内容可编辑、可删除，整份数据也可以随时导出。</p>
      </section>

      {statusMessage && (
        <div className="settings-feedback" role="status">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      <section className="profile-stats" aria-label="使用统计">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article className="stat-card" key={stat.label}>
              <Icon size={20} aria-hidden="true" />
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </article>
          );
        })}
      </section>

      <section className="privacy-panel">
        <SectionHeader kicker="隐私" title="数据先属于你" />
        <div className="privacy-point-grid">
          <article>
            <Lock size={20} aria-hidden="true" />
            <h2>默认私密</h2>
            <p>当前 MVP 只在本地演示状态保存，不主动公开、同步或分享你的记录。</p>
          </article>
          <article>
            <ShieldCheck size={20} aria-hidden="true" />
            <h2>生成前可见</h2>
            <p>AI 生成会读取当前日期的片段、标签、语音转写和图片说明，结果始终是可编辑草稿。</p>
          </article>
          <article>
            <Archive size={20} aria-hidden="true" />
            <h2>可拿走</h2>
            <p>导出的 JSON 会包含全部日期、原始记录、AI 日记版本和 Plog 元数据。</p>
          </article>
        </div>
      </section>

      <section className="ai-provider-panel">
        <SectionHeader
          kicker="AI 接入"
          title="日记生成模型"
          aside={aiSettings.enabled && aiSettings.apiKey.trim() ? "云端 AI" : "本地草稿"}
        />
        <div className="ai-settings-grid">
          <label className="ai-toggle-line">
            <input
              type="checkbox"
              checked={aiSettings.enabled}
              onChange={(event) => setAISettings((current) => ({ ...current, enabled: event.target.checked }))}
            />
            <span>启用云端 AI 日记生成</span>
          </label>
          <label>
            <span>API Key</span>
            <input
              type="password"
              value={aiSettings.apiKey}
              placeholder="sk-..."
              onChange={(event) => setAISettings((current) => ({ ...current, apiKey: event.target.value }))}
            />
          </label>
          <label>
            <span>模型</span>
            <input
              value={aiSettings.model}
              placeholder="gpt-4.1-mini"
              onChange={(event) => setAISettings((current) => ({ ...current, model: event.target.value }))}
            />
          </label>
          <label>
            <span>Base URL</span>
            <input
              value={aiSettings.baseUrl}
              placeholder="https://api.openai.com/v1"
              onChange={(event) => setAISettings((current) => ({ ...current, baseUrl: event.target.value }))}
            />
          </label>
        </div>
        <div className="ai-provider-note">
          <Sparkles size={18} aria-hidden="true" />
          <p>
            启用后，生成日记会把当天文字、标签、语音转写和图片说明发送到配置的 AI 接口；AI 抠图在浏览器本地运行，不上传图片到云端。
          </p>
          <Button variant="secondary" icon={<Sparkles size={16} aria-hidden="true" />} onClick={handleSaveAISettings}>
            保存 AI 设置
          </Button>
        </div>
      </section>

      <section className="settings-list">
        <SectionHeader kicker="AI 与生成内容" title="按天清理生成草稿" aside={`${generatedDays.length} 天有生成内容`} />
        <div className="ai-usage-note">
          <Sparkles size={18} aria-hidden="true" />
          <p>删除某天生成内容只会移除 AI 日记和 Plog，原始记录会保留；删除单条记录时，当天生成内容会一起清掉，避免旧草稿继续引用已删除片段。</p>
        </div>
        {generatedDays.length ? (
          <div className="data-day-list">
            {generatedDays.map((memory) => (
              <article className={`data-day-row ${memory.date === activeDate ? "is-selected" : ""}`} key={memory.date}>
                <div className="data-day-copy">
                  <span>{memory.displayDate}</span>
                  <h2>{memory.dayTitle}</h2>
                  <p>
                    {memory.fragments.length} 条记录 · {memory.diaryVersions.length} 篇日记 · {memory.plogOutputs.length} 张手账
                  </p>
                </div>
                <div className="data-actions">
                  <Button variant="secondary" icon={<Eye size={16} aria-hidden="true" />} onClick={() => openDate(memory.date)}>
                    查看
                  </Button>
                  <Button
                    variant="secondary"
                    icon={<Trash2 size={16} aria-hidden="true" />}
                    onClick={() => handlePurgeGenerated(memory)}
                  >
                    删除生成
                  </Button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="data-empty">目前没有 AI 日记或 Plog 草稿需要清理。</div>
        )}
      </section>

      <section className="data-control-panel">
        <SectionHeader kicker="数据管理" title="导出与清空" aside={`${countFragments(memories)} 条记录`} />
        <div className="data-control-grid">
          <article className="setting-row">
            <Download size={20} aria-hidden="true" />
            <div>
              <h2>导出用户数据</h2>
              <p>下载一份 JSON 文件，方便迁移、备份或检查当前演示数据。</p>
            </div>
            <Button variant="secondary" icon={<Download size={16} aria-hidden="true" />} onClick={handleExport}>
              导出
            </Button>
          </article>
          <article className="setting-row danger-setting">
            <Trash2 size={20} aria-hidden="true" />
            <div>
              <h2>清空本地数据</h2>
              <p>清空所有记录、AI 日记和 Plog，只保留空白日期壳用于继续演示。</p>
              <label className="confirm-line">
                <input
                  type="checkbox"
                  checked={confirmClear}
                  onChange={(event) => setConfirmClear(event.target.checked)}
                />
                <span>我确认要清空本地演示数据</span>
              </label>
            </div>
            <Button
              variant="secondary"
              icon={<Trash2 size={16} aria-hidden="true" />}
              disabled={!confirmClear}
              onClick={handleClearAll}
            >
              清空
            </Button>
          </article>
        </div>
      </section>
    </div>
  );
}
