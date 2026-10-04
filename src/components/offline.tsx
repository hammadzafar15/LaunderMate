"use client";

import { useEffect, useState } from "react";
import { ArtTile, NO_WIFI_D, RetryIcon, StateArt, StatePage, bigBtn } from "./states";

/** "You're offline" — covers the app while the phone has no connection; clears itself when it's back. */
export function OfflineOverlay() {
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  if (!offline) return null;
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 80 }}>
      <OfflineScreen onRetry={() => setOffline(!navigator.onLine)} />
    </div>
  );
}

export function OfflineScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <StatePage
      art={
        <StateArt colors={["#C7E6FD", "#CBEBD0", "#F1F1A1", "#E1D6F9"]}>
          <ArtTile d={NO_WIFI_D} />
        </StateArt>
      }
      plain="You're"
      accent="offline"
      text="Check your Wi-Fi or mobile data. Your basket and pickup details are saved on this phone."
      extra={
        <span role="status" style={{ marginTop: 4, display: "flex", alignItems: "center", gap: 8, height: 34, padding: "0 14px", borderRadius: 999, background: "#ECEAE4", fontSize: 13, fontWeight: 700, color: "#55534E" }}>
          <span aria-hidden="true" style={{ width: 14, height: 14, boxSizing: "border-box", borderRadius: 7, border: "2.2px solid #CFCBC4", borderTopColor: "#141414", animation: "lmSpin 0.8s linear infinite" }} />
          Waiting for connection…
        </span>
      }
      actions={
        <button type="button" onClick={onRetry} style={bigBtn(true)}>
          <RetryIcon />
          Try again
        </button>
      }
    />
  );
}
