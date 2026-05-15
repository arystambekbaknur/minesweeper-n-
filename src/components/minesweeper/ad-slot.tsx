"use client";

import Link from "next/link";
import { Megaphone } from "lucide-react";
import { useEffect, useState } from "react";

import { getMockAds, type MockAdLink, type MockAdPlacement } from "@/lib/mock-ads";

const AD_ROTATION_MS = 3_800;

export function AdSlot({
  city,
  compact = false,
  isVisible,
  placement,
}: {
  city?: string;
  compact?: boolean;
  isVisible: boolean;
  placement: MockAdPlacement;
}) {
  const ads = getMockAds(placement);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!isVisible || ads.length < 2) {
      return;
    }

    const timerId = window.setInterval(() => {
      setActiveIndex((currentIndex) => currentIndex + 1);
    }, AD_ROTATION_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [ads.length, isVisible]);

  if (!isVisible) {
    return null;
  }

  const ad = ads[activeIndex % ads.length];
  const title = placement === "cities" && city ? `${ad.title}: ${city}` : ad.title;
  const className = [
    "mock-ad-slot",
    compact ? "compact" : "",
    placement === "post-game" ? "post-game" : "",
    placement === "side-panel" ? "sticky" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <aside className={className} aria-label="Advertisement">
      <span className="mock-ad-ribbon">AD</span>
      <div className="mock-ad-icon">
        <Megaphone aria-hidden size={16} />
      </div>
      <div className="mock-ad-copy">
        <p className="mock-ad-eyebrow">{ad.eyebrow}</p>
        <p className="mock-ad-title">{title}</p>
        <p className="mock-ad-text">{ad.copy}</p>
      </div>
      {ad.links && ad.links.length > 0 ? (
        <div className="mock-ad-actions">
          {ad.links.map((link) => (
            <AdLink key={`${ad.id}-${link.href}`} link={link} />
          ))}
        </div>
      ) : null}
    </aside>
  );
}

function AdLink({ link }: { link: MockAdLink }) {
  if (link.href.startsWith("/")) {
    return (
      <Link className="secondary-action mock-ad-cta" href={link.href}>
        {link.label}
      </Link>
    );
  }

  return (
    <a
      className="secondary-action mock-ad-cta"
      href={link.href}
      rel="noreferrer"
      target="_blank"
    >
      {link.label}
    </a>
  );
}
