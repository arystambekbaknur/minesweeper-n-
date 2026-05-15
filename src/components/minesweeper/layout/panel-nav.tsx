"use client";

export type SidePanelId =
  | "play"
  | "daily"
  | "battle"
  | "cities"
  | "stats"
  | "history"
  | "help"
  | "pro";

const panels: Array<{ id: SidePanelId; label: string; short: string }> = [
  { id: "play", label: "Игра", short: "▶" },
  { id: "daily", label: "Daily", short: "D" },
  { id: "battle", label: "Battle", short: "B" },
  { id: "cities", label: "Города", short: "🏙" },
  { id: "stats", label: "Статы", short: "📊" },
  { id: "history", label: "История", short: "📜" },
  { id: "help", label: "Помощь", short: "?" },
  { id: "pro", label: "Pro", short: "★" },
];

export function PanelNav({
  activePanel,
  onPanelChange,
}: {
  activePanel: SidePanelId;
  onPanelChange: (panel: SidePanelId) => void;
}) {
  return (
    <nav className="panel-nav" aria-label="Разделы">
      {panels.map((panel) => (
        <button
          key={panel.id}
          aria-current={activePanel === panel.id ? "page" : undefined}
          className={activePanel === panel.id ? "panel-nav-btn active" : "panel-nav-btn"}
          onClick={() => onPanelChange(panel.id)}
          title={panel.label}
          type="button"
        >
          <span className="panel-nav-short">{panel.short}</span>
          <span className="panel-nav-label">{panel.label}</span>
        </button>
      ))}
    </nav>
  );
}
