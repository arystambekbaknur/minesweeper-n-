"use client";

import Link from "next/link";
import { Moon, Sun, User } from "lucide-react";

import { type ThemeMode } from "@/lib/storage";
import { type PlayerIdentity } from "@/components/minesweeper/types";

export function AppHeader({
  onAccountOpen,
  onNewGame,
  onThemeChange,
  theme,
  user,
}: {
  onAccountOpen: () => void;
  onNewGame: () => void;
  onThemeChange: (theme: ThemeMode) => void;
  theme: ThemeMode;
  user: PlayerIdentity;
}) {
  return (
    <header className="game-topbar">
      <div className="game-brand">
        <button className="game-logo" onClick={onNewGame} type="button" title="Новая игра">
          💣
        </button>
        <div>
          <h1 className="game-title">Сапёр</h1>
          <p className="game-tagline">{user ? "Облако включено" : "Играйте как гость"}</p>
        </div>
      </div>

      <div className="game-topbar-actions">
        <button
          aria-label={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
          className="icon-button secondary-action"
          onClick={() => onThemeChange(theme === "dark" ? "light" : "dark")}
          type="button"
        >
          {theme === "dark" ? <Sun aria-hidden size={18} /> : <Moon aria-hidden size={18} />}
        </button>
        <button
          aria-label="Профиль и вход"
          className={user ? "icon-button primary-action" : "icon-button secondary-action"}
          onClick={onAccountOpen}
          type="button"
        >
          <User aria-hidden size={18} />
        </button>
        <Link className="secondary-action pro-link" href="/api/checkout">
          Pro
        </Link>
      </div>
    </header>
  );
}
