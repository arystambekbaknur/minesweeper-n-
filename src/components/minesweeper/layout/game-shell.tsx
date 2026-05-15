"use client";

import { type ReactNode } from "react";

import { PanelNav, type SidePanelId } from "@/components/minesweeper/layout/panel-nav";

export function GameShell({
  activePanel,
  header,
  onPanelChange,
  playPanel,
  sideFooter,
  sidePanel,
}: {
  activePanel: SidePanelId;
  header: ReactNode;
  onPanelChange: (panel: SidePanelId) => void;
  playPanel: ReactNode;
  sideFooter?: ReactNode;
  sidePanel: ReactNode;
}) {
  return (
    <div className="game-page">
      {header}
      <div className="game-layout">
        <main className="game-main">{playPanel}</main>
        <aside className="game-side">
          <PanelNav activePanel={activePanel} onPanelChange={onPanelChange} />
          <div className="game-side-panel">{sidePanel}</div>
          {sideFooter}
        </aside>
      </div>
    </div>
  );
}
