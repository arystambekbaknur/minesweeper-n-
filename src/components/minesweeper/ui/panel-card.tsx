"use client";

import { type ReactNode } from "react";

export function PanelCard({
  children,
  title,
  description,
}: {
  children: ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <section className="panel-card">
      <header className="panel-card-header">
        <h2 className="panel-card-title">{title}</h2>
        {description ? <p className="panel-card-desc">{description}</p> : null}
      </header>
      <div className="panel-card-body">{children}</div>
    </section>
  );
}
