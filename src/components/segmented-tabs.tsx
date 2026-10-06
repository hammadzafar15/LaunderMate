"use client";

import { useRef, type CSSProperties } from "react";

type Tab = { id: string; label: string; colour?: string; count?: number };

/** One moving highlight keeps the relationship between a selection and its panel clear. */
export function SegmentedTabs({ tabs, value, onChange, label, id, panelId, style }: {
  tabs: Tab[];
  value: string;
  onChange: (id: string) => void;
  label: string;
  id: string;
  panelId: string;
  style?: CSSProperties;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = Math.max(0, tabs.findIndex((tab) => tab.id === value));
  return (
    <div role="tablist" aria-label={label} className="lm-tabs" style={{ ...style, "--tab-count": tabs.length, "--tab-index": selected } as CSSProperties}>
      <span aria-hidden="true" className="lm-tab-highlight" style={{ background: tabs[selected]?.colour ?? "var(--sky)" }} />
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          ref={(button) => { buttons.current[index] = button; }}
          id={`${id}-${tab.id}`}
          type="button"
          role="tab"
          aria-selected={tab.id === value}
          aria-controls={panelId}
          tabIndex={tab.id === value ? 0 : -1}
          onClick={() => onChange(tab.id)}
          onKeyDown={(event) => {
            let next: number;
            if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
            else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
            else if (event.key === "Home") next = 0;
            else if (event.key === "End") next = tabs.length - 1;
            else return;
            event.preventDefault();
            onChange(tabs[next].id);
            buttons.current[next]?.focus();
          }}
        >
          <span className="lm-tab-label">{tab.label}</span>
          {!!tab.count && <span className="lm-tab-count"><span key={tab.count} className="lm-count-change">{tab.count}</span></span>}
        </button>
      ))}
    </div>
  );
}
