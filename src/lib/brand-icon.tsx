import { ImageResponse } from "next/og";

/** The porthole mark as a PNG (app icon, favicon, PWA icons). `pad` leaves a safe zone for maskable icons. */
export function brandIcon(size: number, pad = 0) {
  const inner = size - pad * 2;
  return new ImageResponse(
    (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: pad ? "#141414" : "transparent" }}>
        <svg width={inner} height={inner} viewBox="0 0 48 48">
          <rect width="48" height="48" rx={pad ? 0 : 15} fill="#141414" />
          <circle cx="24" cy="26.5" r="12.5" fill="none" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M13.15 27.5 C16.5 24.5 20 24.5 23.5 27.5 C27 30.5 31 30.5 34.85 27.5 A10.9 10.9 0 0 1 13.15 27.5 Z" fill="#C7E6FD" />
          <circle cx="29.5" cy="20.5" r="2.1" fill="#FFFFFF" />
          <circle cx="11" cy="9.5" r="1.7" fill="#FFFFFF" />
          <circle cx="16.5" cy="9.5" r="1.7" fill="#FFFFFF" opacity="0.45" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
