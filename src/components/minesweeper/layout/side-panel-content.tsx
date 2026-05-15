"use client";

import { type ReactNode } from "react";

import { type SidePanelId } from "@/components/minesweeper/layout/panel-nav";

const panelHints: Partial<Record<SidePanelId, { title: string; copy: string }>> = {
  play: {
    title: "Ваша партия слева",
    copy: "Переключайте вкладки справа: daily, топ городов, статистика, история и Pro.",
  },
};

export function SidePanelContent({
  activePanel,
  citiesPanel,
  dailyPanel,
  helpPanel,
  historyPanel,
  proPanel,
  statsPanel,
}: {
  activePanel: SidePanelId;
  citiesPanel: ReactNode;
  dailyPanel: ReactNode;
  helpPanel: ReactNode;
  historyPanel: ReactNode;
  proPanel: ReactNode;
  statsPanel: ReactNode;
}) {
  const hint = panelHints[activePanel];

  if (hint) {
    return (
      <div className="side-panel-empty">
        <p className="side-panel-empty-title">{hint.title}</p>
        <p className="side-panel-empty-copy">{hint.copy}</p>
      </div>
    );
  }

  if (activePanel === "daily") {
    return dailyPanel;
  }

  if (activePanel === "cities") {
    return citiesPanel;
  }

  if (activePanel === "stats") {
    return statsPanel;
  }

  if (activePanel === "history") {
    return historyPanel;
  }

  if (activePanel === "help") {
    return helpPanel;
  }

  if (activePanel === "pro") {
    return proPanel;
  }

  return null;
}
