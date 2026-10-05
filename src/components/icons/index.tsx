import type { CSSProperties } from "react";
import { itemIcons, logoMark, navFill, serviceIcons, uiIcons, type UiIconName } from "./data";

interface IconProps {
  name: UiIconName;
  size?: number;
  stroke?: number;
  color?: string;
  style?: CSSProperties;
  /** Optional colour layer (path) drawn 1.5 px off-register, like the active nav icons. */
  fill?: [string, string];
  linecap?: "round" | "butt";
  /** Draws the line in when it mounts (see .lm-draw). */
  draw?: boolean;
}

/** 24 px line icon from the design (DS 04 · Interface). */
export function Icon({ name, size = 22, stroke = 1.9, color = "currentColor", style, fill, linecap = "round", draw }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0, ...style }}>
      {fill && <path d={fill[1]} fill={fill[0]} transform="translate(1.5 1.5)" />}
      <path d={uiIcons[name]} className={draw ? "lm-draw" : undefined} pathLength={draw ? 1 : undefined} stroke={color} strokeWidth={stroke} strokeLinecap={linecap} strokeLinejoin="round" />
    </svg>
  );
}

export function NavIcon({ name, active }: { name: "home" | "orders" | "chat" | "profile"; active: boolean }) {
  return (
    <Icon
      name={name}
      size={22}
      stroke={1.9}
      color={active ? "#141414" : "currentColor"}
      fill={active ? navFill[name] : undefined}
    />
  );
}

/** 32 px "offset-print" item icon: colour layer shifted 2 px, ink line on top. */
export function ItemIcon({ id, size = 36, layer }: { id: string; size?: number; layer: string }) {
  const icon = itemIcons[id];
  if (!icon) return <Icon name="cleaning" size={size * 0.7} />;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d={icon.f} fill={layer} transform="translate(2 2)" />
      <path d={icon.l} stroke="#141414" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 64 px service icon (Home cards). */
export function ServiceIcon({ id, size = 72, layer, style }: { id: string; size?: number; layer: string; style?: CSSProperties }) {
  const icon = serviceIcons[id];
  if (!icon) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" style={style}>
      <path d={icon.f} fill={layer} transform="translate(3 3)" />
      <path d={icon.l} stroke="#141414" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={icon.x} stroke="#141414" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The porthole mark. */
export function LogoMark({ size = 36 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" dangerouslySetInnerHTML={{ __html: logoMark ?? "" }} />;
}

/** Mark + "laundermate" wordmark. */
export function Logo({ size = "sm" }: { size?: "sm" | "lg" }) {
  const lg = size === "lg";
  return (
    <span role="img" aria-label="LaunderMate" style={{ display: "flex", alignItems: "center", gap: lg ? 12 : 10 }}>
      <LogoMark size={lg ? 44 : 36} />
      <span aria-hidden="true" style={{ fontSize: lg ? 29 : 23, fontWeight: 800, letterSpacing: "-0.045em", lineHeight: 1 }}>
        launder
        <span className="lm-serif" style={{ fontSize: lg ? 33 : 26, letterSpacing: "-0.02em" }}>
          mate
        </span>
      </span>
    </span>
  );
}

/** Small round spinner. */
export function Spinner({ size = 20, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ animation: "lmSpin 0.9s linear infinite" }}>
      <circle cx="12" cy="12" r="9" stroke={color} strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12 a9 9 0 0 0 -9 -9" stroke={color} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FBBC05" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.5z" />
      <path fill="#EA4335" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#34A853" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#4285F4" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.5z" />
    </svg>
  );
}
