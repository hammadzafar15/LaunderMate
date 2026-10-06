"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, type CSSProperties, type ReactNode } from "react";
import { Icon, NavIcon, Spinner } from "./icons";
import { useToast } from "@/lib/store";

export const C = {
  ink: "#141414",
  graphite: "#55534E",
  pebble: "#6B6862",
  line: "#E2DFD8",
  soap: "#F5F3EF",
  white: "#FFFFFF",
  sky: "#C7E6FD",
  lemon: "#F1F1A1",
  mint: "#CBEBD0",
  lilac: "#E1D6F9",
  peach: "#FDD9C2",
  danger: "#B42318",
  dangerBg: "#FBE4E0",
  rule: "#EFEDE8",
  disabled: "#DEDBD4",
  muted: "#B5B2AC",
} as const;

export const shadowInk = "0 18px 36px -18px rgba(20, 20, 20, 0.6)";

/** Full-height screen column. Header, scrolling main, and a bottom area. */
export function Screen({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      className="lm-screen"
      style={{
        height: "100%",
        minHeight: 0,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        background: C.soap,
        color: C.ink,
        overflow: "hidden",
        position: "relative",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Main({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <main
      className="lm-scroll"
      style={{ flexGrow: 1, minHeight: 0, padding: "16px 12px 16px", display: "flex", flexDirection: "column", ...style }}
    >
      {children}
    </main>
  );
}

export function Bottom({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ padding: "8px 12px max(16px, env(safe-area-inset-bottom))", flexShrink: 0, ...style }}>{children}</div>
  );
}

/** 44 px round white back button. Uses router.back() when there is history, else the fallback href. */
export function BackButton({ href, label = "Back", onClick }: { href: string; label?: string; onClick?: () => void }) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        if (onClick) return onClick();
        if (typeof window !== "undefined" && window.history.length > 1 && document.referrer.startsWith(window.location.origin)) router.back();
        else router.push(href);
      }}
      style={{
        width: 44,
        height: 44,
        flexShrink: 0,
        borderRadius: 22,
        border: 0,
        padding: 0,
        cursor: "pointer",
        background: C.white,
        color: C.ink,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon name="back" size={22} stroke={2.2} />
    </button>
  );
}

/** Order-step header: back, title, "Step n of 4", progress bars. */
export function StepHeader({ title, step, backHref, backLabel, children, paddingBottom = 4 }: {
  title: string;
  step: number;
  backHref: string;
  backLabel?: string;
  children?: ReactNode;
  paddingBottom?: number;
}) {
  return (
    <header style={{ display: "flex", flexDirection: "column", gap: 14, padding: `14px 12px ${paddingBottom}px`, flexShrink: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <BackButton href={backHref} label={backLabel} />
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>{title}</h1>
        <span style={{ marginLeft: "auto", fontSize: 13, fontWeight: 700, color: C.pebble }}>Step {step} of 4</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 4, padding: "0 2px" }} aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} style={{ height: 4, borderRadius: 2, background: C.disabled, overflow: "hidden" }}>
            {i <= step && <span className={i === step ? "lm-fill" : undefined} style={{ display: "block", height: "100%", background: C.ink }} />}
          </span>
        ))}
      </div>
      {children}
    </header>
  );
}

/** Plain header: back + title (+ optional subtitle / right slot). */
export function TopBar({ title, sub, backHref, backLabel, right }: {
  title: ReactNode;
  sub?: ReactNode;
  backHref: string;
  backLabel?: string;
  right?: ReactNode;
}) {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 12px 4px", flexShrink: 0 }}>
      <BackButton href={backHref} label={backLabel} />
      <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>{title}</h1>
        {sub && <span style={{ fontSize: 13, fontWeight: 700, color: C.pebble }}>{sub}</span>}
      </span>
      {right && <span style={{ marginLeft: "auto" }}>{right}</span>}
    </header>
  );
}

/** Big tab-page title: "My orders" with an italic accent word. */
export function PageTitle({ plain, accent, after, style }: { plain?: string; accent: string; after?: string; style?: CSSProperties }) {
  return (
    <header style={{ padding: "26px 12px 8px", flexShrink: 0, ...style }}>
      <h1 style={{ margin: 0, fontSize: 34, lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.035em" }}>
        {plain ? plain + " " : ""}
        <Em size={40}>{accent}</Em>
        {after ? " " + after : ""}
      </h1>
    </header>
  );
}

/** Instrument Serif italic accent. */
export function Em({ children, size, style }: { children: ReactNode; size: number; style?: CSSProperties }) {
  return (
    <em className="lm-serif" style={{ fontSize: size, letterSpacing: "-0.01em", ...style }}>
      {children}
    </em>
  );
}

const ctaBase: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  height: 68,
  padding: "0 8px 0 24px",
  borderRadius: 999,
  background: C.ink,
  color: C.white,
  textDecoration: "none",
  boxShadow: shadowInk,
  border: 0,
  width: "100%",
  boxSizing: "border-box",
  cursor: "pointer",
  fontFamily: "inherit",
  textAlign: "left",
};

/** The 68 px ink cart bar: small label + big value on the left, white pill on the right. */
export function CtaBar({ small, big, action, href, onClick, loading, disabled, leading, type = "button", retry }: {
  small: ReactNode;
  big: ReactNode;
  action: ReactNode;
  href?: string;
  onClick?: () => void;
  loading?: boolean;
  disabled?: boolean;
  leading?: ReactNode;
  type?: "button" | "submit";
  /** Shows the retry icon before the label ("Try again"). */
  retry?: boolean;
}) {
  const inner = (
    <>
      <span style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
        {leading}
        <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: C.muted }}>{small}</span>
          <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>{big}</span>
        </span>
      </span>
      <span
        style={{
          width: 187,
          height: 52,
          flexShrink: 0,
          borderRadius: 999,
          background: C.white,
          color: C.ink,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: loading ? 10 : 8,
          fontSize: 15,
          fontWeight: 800,
        }}
      >
        {loading && <span aria-hidden="true" style={{ width: 18, height: 18, boxSizing: "border-box", borderRadius: 9, border: "2.4px solid #DEDBD4", borderTopColor: C.ink, animation: "lmSpin 0.8s linear infinite" }} />}
        {retry && !loading && (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M19 12 a7 7 0 1 1 -2.05 -4.95 M19 4.5 V8.5 H15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <span>{action}</span>
        {!loading && !retry && <Icon name="next" size={18} stroke={2.4} />}
      </span>
    </>
  );
  if (href && !disabled && !loading)
    return (
      <Link href={href} className="lm-cta lm-rise" style={ctaBase}>
        {inner}
      </Link>
    );
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} aria-busy={loading} className="lm-cta lm-rise" style={{ ...ctaBase, cursor: loading ? "progress" : "pointer" }}>
      {inner}
    </button>
  );
}

/** Grey "can't continue" bar. */
export function CtaHint({ children }: { children: ReactNode }) {
  return (
    <div style={{ height: 68, borderRadius: 999, background: "#E7E4DF", color: C.graphite, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, textAlign: "center", padding: "0 20px" }}>
      {children}
    </div>
  );
}

type BtnVariant = "solid" | "outline" | "quiet" | "danger" | "white";
export function btnStyle(variant: BtnVariant, height = 56): CSSProperties {
  const base: CSSProperties = {
    height,
    borderRadius: 999,
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontSize: height >= 56 ? 15 : 14,
    fontWeight: 800,
    textDecoration: "none",
    cursor: "pointer",
    fontFamily: "inherit",
    padding: "0 18px",
    width: "100%",
  };
  switch (variant) {
    case "solid":
      return { ...base, background: C.ink, color: C.white, border: 0, boxShadow: height >= 56 ? shadowInk : undefined };
    case "outline":
      return { ...base, background: C.white, color: C.ink, border: `1.5px solid ${C.ink}` };
    case "quiet":
      return { ...base, background: C.white, color: C.ink, border: 0 };
    case "danger":
      return { ...base, background: C.danger, color: C.white, border: 0 };
    case "white":
      return { ...base, background: C.white, color: C.ink, border: 0 };
  }
}

export function Btn({ variant = "solid", height = 56, href, onClick, children, disabled, loading, style, type = "button", ariaLabel, external }: {
  variant?: BtnVariant;
  height?: number;
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  style?: CSSProperties;
  type?: "button" | "submit";
  ariaLabel?: string;
  external?: boolean;
}) {
  const s = { ...btnStyle(variant, height), ...(disabled ? { background: C.disabled, color: C.pebble, boxShadow: "none", border: 0, cursor: "not-allowed" } : {}), ...style };
  if (href && !disabled) {
    if (external)
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" style={s} aria-label={ariaLabel}>
          {children}
        </a>
      );
    return (
      <Link href={href} style={s} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} style={s} aria-label={ariaLabel} aria-busy={loading}>
      {loading && <Spinner size={18} />}
      {children}
    </button>
  );
}

/** Small "Edit"/"Change" soap pill inside card headers. */
export function PillLink({ href, onClick, icon = "edit", children }: { href?: string; onClick?: () => void; icon?: "edit" | "add"; children: ReactNode }) {
  const pill = (
    <span style={{ height: 34, padding: "0 14px", borderRadius: 999, background: C.soap, display: "flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 800 }}>
      <Icon name={icon} size={15} stroke={2} />
      {children}
    </span>
  );
  const s: CSSProperties = { height: 44, display: "flex", alignItems: "center", marginRight: -6, color: C.ink, textDecoration: "none", background: "none", border: 0, padding: 0, cursor: "pointer", fontFamily: "inherit" };
  return href ? (
    <Link href={href} style={s}>
      {pill}
    </Link>
  ) : (
    <button type="button" onClick={onClick} style={s}>
      {pill}
    </button>
  );
}

export function Card({ children, style, as = "section" }: { children: ReactNode; style?: CSSProperties; as?: "section" | "div" }) {
  const Tag = as;
  return <Tag style={{ display: "flex", flexDirection: "column", padding: "6px 18px 18px", borderRadius: 24, background: C.white, ...style }}>{children}</Tag>;
}

export function CardHead({ title, count, right }: { title: string; count?: string; right?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 52 }}>
      <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, letterSpacing: "-0.01em" }}>
        {title} {count && <span style={{ fontWeight: 600, color: C.pebble }}>· {count}</span>}
      </h2>
      {right}
    </div>
  );
}

export function Overline({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span style={{ padding: "0 4px", fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: C.pebble, ...style }}>
      {children}
    </span>
  );
}

/** Notched dashed tear line used in totals and the tag. */
export function TearLine({ bg = C.soap, inset = 20 }: { bg?: string; inset?: number }) {
  return (
    <div aria-hidden="true" style={{ position: "relative", height: 24, margin: `4px -${inset}px` }}>
      <span style={{ position: "absolute", left: -12, top: 0, width: 24, height: 24, borderRadius: 12, background: bg }} />
      <span style={{ position: "absolute", left: 22, right: 22, top: 11, borderTop: "2px dashed #DEDBD4" }} />
      <span style={{ position: "absolute", right: -12, top: 0, width: 24, height: 24, borderRadius: 12, background: bg }} />
    </div>
  );
}

export function Row({ label, value, strong }: { label: ReactNode; value: ReactNode; strong?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 600, color: C.graphite, gap: 12 }}>
      <span>{label}</span>
      <span style={{ color: C.ink, fontWeight: strong ? 800 : 700 }}>{value}</span>
    </div>
  );
}

// ---------- Fields ----------
export function Label({ htmlFor, children, optional, note, id }: { htmlFor?: string; children: ReactNode; optional?: boolean; note?: ReactNode; id?: string }) {
  return (
    <label htmlFor={htmlFor} id={id} style={{ padding: "0 4px", fontSize: 13, fontWeight: 800 }}>
      {children} {optional && <span style={{ fontWeight: 600, color: C.pebble }}>(optional)</span>}
      {note && <span style={{ fontWeight: 600, color: C.pebble }}>({note})</span>}
    </label>
  );
}

export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <span id={id} role="alert" className="lm-shake" style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 4px", fontSize: 13, fontWeight: 700, color: C.danger }}>
      <Icon name="alert" size={15} stroke={2.2} />
      {children}
    </span>
  );
}

export function Help({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <span id={id} style={{ padding: "0 4px", fontSize: 12.5, lineHeight: 1.4, fontWeight: 500, color: C.graphite }}>
      {children}
    </span>
  );
}

const fieldBox = (error?: boolean): CSSProperties => ({
  height: 56,
  boxSizing: "border-box",
  border: error ? `2px solid ${C.danger}` : `1.5px solid ${C.line}`,
  borderRadius: 18,
  background: C.white,
});

export function TextField({ label, value, onChange, placeholder, error, help, optional, type = "text", autoComplete, inputMode, readOnly, autoFocus, right, name }: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  placeholder?: string;
  error?: string | null;
  help?: ReactNode;
  optional?: boolean;
  type?: string;
  autoComplete?: string;
  inputMode?: "email" | "text" | "tel" | "numeric";
  readOnly?: boolean;
  autoFocus?: boolean;
  right?: ReactNode;
  name?: string;
}) {
  const id = useId();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <Label htmlFor={id} optional={optional}>
        {label}
      </Label>
      <span className="lm-field" style={{ ...fieldBox(!!error), display: "flex", alignItems: "center", gap: 6, background: readOnly ? C.soap : C.white }}>
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          readOnly={readOnly}
          autoFocus={autoFocus}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          aria-invalid={!!error}
          aria-describedby={error ? id + "-err" : help ? id + "-help" : undefined}
          style={{ color: C.ink, flexGrow: 1, minWidth: 0, height: "100%", border: 0, outline: "none", padding: "0 16px", background: "transparent", fontSize: 16, fontWeight: 600 }}
        />
        {right}
      </span>
      {error ? <FieldError id={id + "-err"}>{error}</FieldError> : help ? <Help id={id + "-help"}>{help}</Help> : null}
    </div>
  );
}

export function PhoneField({ label = "Phone number", note, value, onChange, error, help, readOnly }: {
  label?: string;
  /** Short grey hint shown in brackets after the label. */
  note?: ReactNode;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  help?: ReactNode;
  readOnly?: boolean;
}) {
  const id = useId();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <Label htmlFor={id} note={note}>
        {label}
      </Label>
      <span className="lm-field" style={{ ...fieldBox(!!error), display: "flex", alignItems: "center", gap: 4, padding: "0 6px" }}>
        <span style={{ height: 40, padding: "0 12px", borderRadius: 13, background: C.soap, display: "flex", alignItems: "center", fontSize: 15, fontWeight: 800 }}>+92</span>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="3XX XXXXXXX"
          value={value}
          readOnly={readOnly}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? id + "-err" : help ? id + "-help" : undefined}
          style={{ color: C.ink, flexGrow: 1, minWidth: 0, height: "100%", border: 0, outline: "none", padding: "0 10px", background: "transparent", fontSize: 16, fontWeight: 600 }}
        />
      </span>
      {error ? <FieldError id={id + "-err"}>{error}</FieldError> : help ? <Help id={id + "-help"}>{help}</Help> : null}
    </div>
  );
}

export function TextArea({ value, onChange, placeholder, rows = 3, error, labelledBy, id, maxLength }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  error?: string | null;
  labelledBy?: string;
  id?: string;
  maxLength?: number;
}) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <textarea
        id={fid}
        className="lm-field"
        aria-labelledby={labelledBy}
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-invalid={!!error}
        style={{
          color: C.ink,
          width: "100%",
          boxSizing: "border-box",
          padding: "14px 16px",
          border: error ? `2px solid ${C.danger}` : `1.5px solid ${C.line}`,
          borderRadius: 18,
          background: C.white,
          fontSize: 16,
          fontWeight: 600,
          lineHeight: 1.4,
          resize: "none",
          outline: "none",
        }}
      />
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}

export function SectionTitle({ children, id, style }: { children: ReactNode; id?: string; style?: CSSProperties }) {
  return (
    <h2 id={id} style={{ margin: 0, padding: "0 4px", fontSize: 18, fontWeight: 800, letterSpacing: "-0.01em", ...style }}>
      {children}
    </h2>
  );
}

/** Red alert box at the top of a form. */
export function AlertBox({ title, children, tone = "danger" }: { title: string; children?: ReactNode; tone?: "danger" | "peach" }) {
  return (
    <div role="alert" className={tone === "danger" ? "lm-shake" : "lm-rise"} style={{ display: "flex", gap: 12, padding: "14px 16px", borderRadius: 22, background: tone === "danger" ? C.dangerBg : C.peach }}>
      <span style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 18, background: tone === "danger" ? C.danger : C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="alert-bang" size={18} stroke={2.8} color="#FFFFFF" />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 16, fontWeight: 800 }}>{title}</span>
        {children && <span style={{ fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: C.graphite }}>{children}</span>}
      </span>
    </div>
  );
}

// ---------- Nav dock ----------
const tabs = [
  { href: "/", name: "home" as const, label: "Home" },
  { href: "/orders", name: "orders" as const, label: "Orders" },
  { href: "/contact", name: "chat" as const, label: "Contact" },
  { href: "/profile", name: "profile" as const, label: "Profile" },
];

export function NavDock({ active }: { active: "home" | "orders" | "chat" | "profile" }) {
  return (
    <nav aria-label="Main" style={{ display: "flex", alignItems: "center", gap: 4, padding: 6, borderRadius: 999, background: C.ink, boxShadow: shadowInk }}>
      {tabs.map((t) =>
        t.name === active ? (
          <Link
            key={t.href}
            href={t.href}
            aria-current="page"
            className="lm-nav-selected"
            style={{ flexGrow: 1, height: 52, borderRadius: 999, background: C.white, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 14, fontWeight: 800, textDecoration: "none" }}
          >
            <NavIcon name={t.name} active />
            <span className="lm-nav-label">{t.label}</span>
          </Link>
        ) : (
          <Link
            key={t.href}
            href={t.href}
            aria-label={t.label}
            style={{ width: 64, height: 52, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", color: "#A9A6A0" }}
          >
            <NavIcon name={t.name} active={false} />
          </Link>
        ),
      )}
    </nav>
  );
}

export function DockArea({ active, children }: { active: "home" | "orders" | "chat" | "profile"; children?: ReactNode }) {
  return (
    <div style={{ padding: "0 12px max(16px, env(safe-area-inset-bottom))", display: "flex", flexDirection: "column", gap: 10, flexShrink: 0 }}>
      {children}
      <NavDock active={active} />
    </div>
  );
}

// ---------- Status tracker ----------
const steps = ["Placed", "Confirmed", "Picked up", "Delivered"] as const;
const statusIndex: Record<string, number> = { awaiting_confirmation: 0, confirmed: 1, picked_up: 2, delivered: 3 };

export function StatusTracker({ status }: { status: string }) {
  const done = statusIndex[status] ?? 0; // index of the last completed step
  return (
    <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
      <span aria-hidden="true" style={{ position: "absolute", left: "12.5%", right: "12.5%", top: 14, borderTop: "2px dashed #DEDBD4" }} />
      {steps.map((s, i) => {
        const isDone = i <= done;
        const isNext = i === done + 1;
        return (
          <div key={s} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            {isDone ? (
              <span className="lm-pop" style={{ width: 30, height: 30, borderRadius: 15, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center", animationDelay: `${0.15 + i * 0.1}s`, animationFillMode: "backwards" }}>
                <Icon name="check" size={14} stroke={3.2} color="#FFFFFF" />
              </span>
            ) : (
              <span style={{ width: 30, height: 30, boxSizing: "border-box", borderRadius: 15, border: isNext ? `2px solid ${C.ink}` : "1.5px solid #CFCBC4", background: C.white }} />
            )}
            <span style={{ fontSize: 12, fontWeight: isDone ? 800 : 700, color: isDone ? C.ink : isNext ? C.graphite : C.pebble }}>{s}</span>
          </div>
        );
      })}
    </div>
  );
}

export const statusText: Record<string, string> = {
  awaiting_confirmation: "Awaiting confirmation",
  confirmed: "Confirmed",
  picked_up: "Picked up",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** Status pill: Peach for waiting, outline for in-progress, Ink for done (DS 05). */
export function StatusPill({ status, style }: { status: string; style?: CSSProperties }) {
  const s: CSSProperties =
    status === "awaiting_confirmation"
      ? { background: C.peach }
      : status === "delivered"
        ? { background: C.ink, color: C.white }
        : status === "cancelled"
          ? { background: C.dangerBg, color: C.danger }
          : { boxShadow: `inset 0 0 0 1.5px ${C.ink}` };
  return (
    <span style={{ height: 28, padding: "0 10px", borderRadius: 999, display: "flex", alignItems: "center", fontSize: 12, fontWeight: 800, whiteSpace: "nowrap", boxSizing: "border-box", ...s, ...style }}>
      {statusText[status] ?? status}
    </span>
  );
}

// ---------- Bottom sheet ----------
export function Sheet({ open, onClose, children, label, bg = C.soap, gap = 18 }: { open: boolean; onClose: () => void; children: ReactNode; label: string; bg?: string; gap?: number }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 40, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div onClick={onClose} aria-hidden="true" style={{ position: "absolute", inset: 0, background: "rgba(20, 20, 20, 0.45)", animation: "lmFade 0.2s ease-out" }} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="lm-scroll"
        style={{
          position: "relative",
          maxHeight: "92%",
          borderRadius: "32px 32px 0 0",
          background: bg,
          padding: bg === C.white ? "12px 20px max(20px, env(safe-area-inset-bottom))" : "10px 12px max(16px, env(safe-area-inset-bottom))",
          boxShadow: "0 -18px 40px -24px rgba(20, 20, 20, 0.4)",
          display: "flex",
          flexDirection: "column",
          gap,
          animation: "lmSheetUp 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)",
        }}
      >
        <span aria-hidden="true" style={{ alignSelf: "center", width: 44, height: 5, borderRadius: 3, background: bg === C.white ? C.disabled : "#CFCBC4" }} />
        {children}
      </div>
    </div>
  );
}

// ---------- Toasts ----------
export function Toaster() {
  const { message, tone, hide } = useToast();
  if (!message) return null;
  return (
    <div
      role="status"
      onClick={hide}
      style={{
        position: "absolute",
        left: "50%",
        bottom: 104,
        transform: "translateX(-50%)",
        zIndex: 60,
        maxWidth: "calc(100% - 32px)",
        boxSizing: "border-box",
        padding: "14px 18px",
        borderRadius: 18,
        background: tone === "danger" ? C.danger : C.ink,
        color: C.white,
        fontSize: 14,
        fontWeight: 700,
        lineHeight: 1.35,
        display: "flex",
        alignItems: "center",
        gap: 10,
        boxShadow: shadowInk,
        animation: "lmToastIn 0.25s ease-out",
        width: "max-content",
      }}
    >
      <Icon name={tone === "danger" ? "alert" : "check"} size={18} stroke={2.4} color={tone === "danger" ? "#FFFFFF" : C.mint} />
      {message}
    </div>
  );
}

// ---------- Loading ----------
export function Skeleton({ h, r = 20, style }: { h: number; r?: number; style?: CSSProperties }) {
  return <div aria-hidden="true" style={{ height: h, borderRadius: r, background: "#ECE9E3", animation: "lmPulse 1.4s ease-in-out infinite", ...style }} />;
}

export function LoadingScreen({ label = "Loading" }: { label?: string }) {
  return (
    <Screen>
      <div role="status" aria-label={label} style={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 14, padding: "26px 12px" }}>
        <Skeleton h={40} r={14} style={{ width: "55%" }} />
        <Skeleton h={150} r={28} />
        <Skeleton h={90} r={24} />
        <Skeleton h={90} r={24} />
      </div>
    </Screen>
  );
}

/** Centered illustration state (empty / error / offline / 404 pages). */
export function Blobs({ variant = "a" }: { variant?: "a" | "b" }) {
  return variant === "a" ? (
    <>
      <span style={{ position: "absolute", left: -46, top: 54, width: 230, height: 104, borderRadius: 999, background: C.sky, transform: "rotate(-14deg)" }} />
      <span style={{ position: "absolute", left: 238, top: -38, width: 176, height: 176, borderRadius: 88, background: C.lemon }} />
      <span style={{ position: "absolute", left: 196, top: 176, width: 230, height: 92, borderRadius: 999, background: C.mint, transform: "rotate(9deg)" }} />
      <span style={{ position: "absolute", left: 22, top: 196, width: 84, height: 84, borderRadius: 42, background: C.lilac }} />
    </>
  ) : null;
}

export function VerifiedBadge() {
  return (
    <span style={{ height: 26, padding: "0 10px", borderRadius: 999, background: C.mint, color: C.ink, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 800, whiteSpace: "nowrap", flexShrink: 0 }}>
      <Icon name="check" size={13} stroke={3} />
      Verified
    </span>
  );
}
