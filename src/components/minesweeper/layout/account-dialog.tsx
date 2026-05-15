"use client";

import { User, X } from "lucide-react";
import { type FormEventHandler, useEffect } from "react";
import { createPortal } from "react-dom";

import { type AuthMode, type PlayerIdentity } from "@/components/minesweeper/types";

export function AccountDialog({
  authEmail,
  authMessage,
  authMode,
  authPassword,
  clientReady,
  isOpen,
  onAuthEmailChange,
  onAuthModeChange,
  onAuthPasswordChange,
  onClose,
  onSignOut,
  onSubmit,
  supabaseEnabled,
  syncMessage,
  user,
}: {
  authEmail: string;
  authMessage: string;
  authMode: AuthMode;
  authPassword: string;
  clientReady: boolean;
  isOpen: boolean;
  onAuthEmailChange: (email: string) => void;
  onAuthModeChange: (mode: AuthMode) => void;
  onAuthPasswordChange: (password: string) => void;
  onClose: () => void;
  onSignOut: () => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  supabaseEnabled: boolean;
  syncMessage: string;
  user: PlayerIdentity;
}) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const controlsEnabled = clientReady && supabaseEnabled;

  return createPortal(
    <div className="account-backdrop" onClick={onClose} role="presentation">
      <div
        aria-labelledby="account-dialog-title"
        aria-modal="true"
        className="account-dialog"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <header className="account-dialog-header">
          <h2 className="account-dialog-title" id="account-dialog-title">
            <User aria-hidden size={18} />
            Профиль
          </h2>
          <button aria-label="Закрыть" className="icon-button secondary-action" onClick={onClose} type="button">
            <X aria-hidden size={18} />
          </button>
        </header>

        <div className="account-dialog-body">
          {!clientReady ? (
            <p className="text-sm text-[var(--muted)]">Загружаю профиль…</p>
          ) : (
            <>
              <div className="account-status">
                <p className="account-status-email">{user ? user.email : "Гость"}</p>
                <p className="account-status-copy">
                  {supabaseEnabled
                    ? "Войдите, чтобы синхронизировать историю между устройствами."
                    : "Игра сохраняется локально в браузере."}
                </p>
                <p className="account-status-sync">{syncMessage}</p>
                {authMessage ? <p className="account-status-message">{authMessage}</p> : null}
              </div>

              {user ? (
                <button className="secondary-action w-full" onClick={onSignOut} type="button">
                  Выйти
                </button>
              ) : (
                <form className="account-form" onSubmit={onSubmit}>
                  <div className="mode-rack self-start" aria-label="Режим">
                    <button
                      className={authMode === "sign-in" ? "mode-chip active" : "mode-chip"}
                      disabled={!controlsEnabled}
                      onClick={() => onAuthModeChange("sign-in")}
                      type="button"
                    >
                      Вход
                    </button>
                    <button
                      className={authMode === "sign-up" ? "mode-chip active" : "mode-chip"}
                      disabled={!controlsEnabled}
                      onClick={() => onAuthModeChange("sign-up")}
                      type="button"
                    >
                      Регистрация
                    </button>
                  </div>
                  <input
                    autoComplete="email"
                    className="input-field"
                    disabled={!controlsEnabled}
                    inputMode="email"
                    onChange={(event) => onAuthEmailChange(event.target.value)}
                    placeholder="email@example.com"
                    type="email"
                    value={authEmail}
                  />
                  <input
                    autoComplete={authMode === "sign-up" ? "new-password" : "current-password"}
                    className="input-field"
                    disabled={!controlsEnabled}
                    minLength={6}
                    onChange={(event) => onAuthPasswordChange(event.target.value)}
                    placeholder="Пароль (от 6 символов)"
                    type="password"
                    value={authPassword}
                  />
                  <button className="primary-action w-full" disabled={!controlsEnabled} type="submit">
                    {authMode === "sign-up" ? "Создать аккаунт" : "Войти"}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
