"use client";

import {
  SKINS,
  type SkinId,
  type SkinUnlockContext,
  getSkinDefinition,
  getSkinUnlockLabel,
  isSkinUnlocked,
} from "@/lib/skins";

export function SkinsPanel({
  activeSkinId,
  context,
  onSelectSkin,
}: {
  activeSkinId: SkinId;
  context: SkinUnlockContext;
  onSelectSkin: (skinId: SkinId) => void;
}) {
  const freeSkins = SKINS.filter((skin) => skin.tier === "free");
  const proSkins = SKINS.filter((skin) => skin.tier === "pro");
  const achievementSkins = SKINS.filter((skin) => skin.tier === "achievement");

  return (
    <div className="skins-panel">
      <SkinGroup
        activeSkinId={activeSkinId}
        context={context}
        onSelectSkin={onSelectSkin}
        skins={freeSkins}
        title="Бесплатные"
      />
      <SkinGroup
        activeSkinId={activeSkinId}
        context={context}
        onSelectSkin={onSelectSkin}
        skins={proSkins}
        title="Pro"
      />
      <SkinGroup
        activeSkinId={activeSkinId}
        context={context}
        onSelectSkin={onSelectSkin}
        skins={achievementSkins}
        title="За достижения"
      />
    </div>
  );
}

function SkinGroup({
  title,
  skins,
  activeSkinId,
  context,
  onSelectSkin,
}: {
  title: string;
  skins: typeof SKINS;
  activeSkinId: SkinId;
  context: SkinUnlockContext;
  onSelectSkin: (skinId: SkinId) => void;
}) {
  return (
    <div className="skin-group">
      <p className="skin-group-title">{title}</p>
      <div className="skin-grid">
        {skins.map((skin) => (
          <SkinPickerCard
            key={skin.id}
            active={skin.id === activeSkinId}
            context={context}
            onSelect={() => onSelectSkin(skin.id)}
            skinId={skin.id}
          />
        ))}
      </div>
    </div>
  );
}

function SkinPickerCard({
  skinId,
  active,
  context,
  onSelect,
}: {
  skinId: SkinId;
  active: boolean;
  context: SkinUnlockContext;
  onSelect: () => void;
}) {
  const skin = getSkinDefinition(skinId);
  const unlocked = isSkinUnlocked(skinId, context);
  const unlockLabel = getSkinUnlockLabel(skin, context);

  return (
    <button
      className={
        active
          ? "skin-picker-card active"
          : unlocked
            ? "skin-picker-card"
            : "skin-picker-card locked"
      }
      data-skin-preview={skinId}
      disabled={!unlocked}
      onClick={onSelect}
      type="button"
    >
      <div className="skin-picker-preview" data-skin={skinId}>
        <div className="skin-preview-cell hidden" />
        <div className="skin-preview-cell open n1">1</div>
        <div className="skin-preview-cell flagged" />
      </div>
      <div className="skin-picker-meta">
        <p className="skin-picker-name">{skin.label}</p>
        <p className="skin-picker-status">{active ? "Выбран" : unlockLabel}</p>
      </div>
    </button>
  );
}
