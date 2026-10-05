"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { APIProvider, Circle, Map, useMap, useMapsLibrary } from "@vis.gl/react-google-maps";
import { Icon } from "@/components/icons";
import { IllustratedMap, mapStyle } from "@/components/illustrated-map";
import { OsmLayer, OsmSearchBox } from "@/components/osm-map";
import { C, Em, LoadingScreen, shadowInk } from "@/components/ui";
import { useCatalog } from "@/lib/data";
import { defaultCentre, inServiceArea } from "@/lib/geo";
import { toast, useStore } from "@/lib/store";
import type { Area } from "@/lib/types";

type Mode = "pick" | "off" | "outside";
type LatLng = { lat: number; lng: number };

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

/** Where to go back to after the map, by the `for` parameter. */
function returnPath(forParam: string): string {
  if (forParam === "pickup") return "/order/pickup";
  if (forParam === "profile") return "/login/complete-profile";
  if (forParam.startsWith("address:")) return forParam === "address:new" ? "/profile/addresses/new" : `/profile/addresses/${forParam.slice(8)}`;
  if (forParam.startsWith("change:")) return `/orders/${forParam.slice(7)}/change-pickup`;
  return "/order/pickup";
}

export default function LocationPage() {
  return (
    <Suspense fallback={<LoadingScreen label="Loading map" />}>
      <LocationPicker />
    </Suspense>
  );
}

function LocationPicker() {
  const { catalog } = useCatalog();
  if (!catalog) return <LoadingScreen label="Loading map" />;
  // No Google key: free OpenStreetMap map (falls back to the illustrated map if it can't load).
  if (!KEY) return <Picker areas={catalog.areas} engine="osm" />;
  return (
    <APIProvider apiKey={KEY} region="PK" language="en" onError={() => toast("The map couldn't load. You can still type your address.", "danger")}>
      <Picker areas={catalog.areas} engine="google" />
    </APIProvider>
  );
}

function Picker({ areas, engine }: { areas: Area[]; engine: "google" | "osm" }) {
  const [osmFailed, setOsmFailed] = useState(false);
  const google = engine === "google" || !osmFailed;
  const router = useRouter();
  const sp = useSearchParams();
  const forParam = sp.get("for") ?? "pickup";
  const checkout = useStore((s) => s.checkout);
  const setPicked = useStore((s) => s.setPickedLocation);

  const initial = useMemo<LatLng>(() => {
    const lat = Number(sp.get("lat")), lng = Number(sp.get("lng"));
    if (sp.get("lat") && Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
    if (forParam === "pickup" && checkout.lat != null && checkout.lng != null) return { lat: checkout.lat, lng: checkout.lng };
    return defaultCentre(areas);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [mode, setMode] = useState<Mode>((sp.get("mode") as Mode) ?? "pick");
  const [center, setCenter] = useState<LatLng>(initial);
  const [target, setTarget] = useState<{ pos: LatLng; n: number } | null>(null);
  const [label, setLabel] = useState<{ street: string; area: string } | null>(null);
  const [labelLoading, setLabelLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  const panTo = useCallback((pos: LatLng) => {
    setCenter(pos);
    setTarget({ pos, n: Date.now() });
  }, []);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) return setMode("off");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLocating(false);
        setMode("pick");
        panTo({ lat: p.coords.latitude, lng: p.coords.longitude });
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) setMode("off");
        else toast("Couldn't find your location. Drag the map to your door instead.", "danger");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }, [panTo]);

  useEffect(() => {
    if (sp.get("locate") === "1") locate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goBack = () => {
    const path = returnPath(forParam);
    if (window.history.length > 1) router.back();
    else router.replace(path);
  };

  const confirm = () => {
    if (!inServiceArea(areas, center.lat, center.lng)) {
      setMode("outside");
      return;
    }
    setPicked({ for: forParam, lat: center.lat, lng: center.lng, street: label?.street ?? "", area: label?.area ?? "" });
    goBack();
  };

  const street = labelLoading ? "Finding the address…" : label?.street || (google ? "Pinned location" : "Your pin");
  const area = labelLoading ? "" : label?.area || (google ? "" : "Add house and street details next");

  return (
    <div style={{ position: "relative", height: "100%", overflow: "hidden", background: "#EAE6DE", color: C.ink }}>
      {/* Map layer */}
      {engine === "google" && mode !== "off" ? (
        <GoogleLayer initial={initial} target={target} areas={areas} showAreas={mode === "outside"} onIdle={setCenter} onLabel={setLabel} onLabelLoading={setLabelLoading} />
      ) : engine === "osm" && !osmFailed && mode !== "off" ? (
        <OsmLayer
          initial={center}
          target={target}
          areas={areas}
          showAreas={mode === "outside"}
          onIdle={setCenter}
          onLabel={setLabel}
          onLabelLoading={setLabelLoading}
          onFail={() => {
            setOsmFailed(true);
            toast("The map couldn't load. Use your location or type your address.", "danger");
          }}
        />
      ) : (
        <IllustratedMap grey={mode === "off"} />
      )}

      {/* Areas we cover (outside mode, illustrated) */}
      {mode === "outside" && !google && (
        <span aria-hidden="true" style={{ position: "absolute", left: 46, top: 290, height: 30, padding: "0 12px", borderRadius: 999, background: C.white, display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 800, boxShadow: "0 10px 20px -14px rgba(20, 20, 20, 0.5)" }}>
          <Icon name="check" size={13} stroke={3} />
          We pick up here
        </span>
      )}

      {/* Pin */}
      {mode === "pick" && (
        <>
          <div aria-hidden="true" style={{ position: "absolute", left: "calc(50% - 60px)", top: "calc(42% - 50px)", width: 120, height: 120, pointerEvents: "none" }}>
            <span style={{ position: "absolute", inset: 0, borderRadius: 60, background: "rgba(199, 230, 253, 0.6)", border: "1.5px solid #9CCFF4", animation: "lmRing 2.4s ease-out infinite" }} />
          </div>
          <Pin colour={C.sky} style={{ left: "calc(50% - 24px)", top: "calc(42% - 60px)" }} />
        </>
      )}
      {mode === "outside" && <Pin colour={C.peach} style={{ left: "calc(50% - 24px)", top: "calc(42% - 60px)" }} />}
      {mode === "off" && (
        <div aria-hidden="true" style={{ position: "absolute", left: "calc(50% - 48px)", top: "calc(40% - 80px)", width: 96, height: 96, borderRadius: 48, background: C.white, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 30px -18px rgba(20, 20, 20, 0.45)" }}>
          <span style={{ width: 72, height: 72, borderRadius: 36, background: C.peach, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M18 12 a6 6 0 0 1 -1.2 3.6 M14.8 17.3 a6 6 0 0 1 -8.6 -7.9 M8.4 7.2 a6 6 0 0 1 8.4 1.6 M12 2.5 V5.5 M12 18.5 V21.5 M2.5 12 H5.5 M18.5 12 H21.5 M3.5 3.5 L20.5 20.5" stroke="#141414" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      )}

      {/* Top bar */}
      <div style={{ position: "absolute", left: 12, right: 12, top: 16, display: "flex", gap: 8, zIndex: 5 }}>
        <button type="button" aria-label="Back" onClick={goBack} style={{ ...floatBtn, width: 52, height: 52, flexShrink: 0, borderRadius: 26 }}>
          <Icon name="back" size={22} stroke={2.2} />
        </button>
        {engine === "osm" && !osmFailed ? (
          <OsmSearchBox
            center={center}
            boxStyle={searchBox}
            inputStyle={searchInput}
            onPick={(pos) => {
              setMode("pick");
              panTo(pos);
            }}
          />
        ) : engine === "google" ? (
          <SearchBox
            center={center}
            onPick={(pos) => {
              setMode("pick");
              panTo(pos);
            }}
          />
        ) : (
          <label style={searchBox}>
            <Icon name="search" size={18} stroke={2.2} />
            <input type="search" disabled aria-label="Search for an area or street" placeholder="Drag the map to your door" style={searchInput} />
          </label>
        )}
      </div>

      {mode === "pick" && (
        <button type="button" aria-label="Go to my location" onClick={locate} disabled={locating} style={{ ...floatBtn, position: "absolute", right: 12, bottom: 300, width: 52, height: 52, borderRadius: 26, zIndex: 5 }}>
          {locating ? (
            <span aria-hidden="true" style={{ width: 18, height: 18, boxSizing: "border-box", borderRadius: 9, border: "2.4px solid #DEDBD4", borderTopColor: C.ink, animation: "lmSpin 0.8s linear infinite" }} />
          ) : (
            <Icon name="locate" size={22} stroke={2} />
          )}
        </button>
      )}

      {/* Bottom card */}
      <section style={sheet}>
        <span aria-hidden="true" style={{ alignSelf: "center", width: 44, height: 5, borderRadius: 3, background: C.disabled }} />
        {mode === "pick" && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 16, background: C.mint, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="address" size={24} stroke={1.9} fill={["#FFFFFF", "M12 21 Q5.5 14.8 5.5 10 Q5.5 3.5 12 3.5 Q18.5 3.5 18.5 10 Q18.5 14.8 12 21 Z"]} />
              </span>
              <span aria-live="polite" style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: C.pebble }}>Pickup location</span>
                <span style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-0.01em", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{street}</span>
                {area && <span style={{ fontSize: 14, fontWeight: 600, color: C.graphite, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{area}</span>}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 16, background: C.soap, fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: C.graphite }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                <path d="M12 3 V21 M3 12 H21 M12 3 L9.5 5.5 M12 3 L14.5 5.5 M12 21 L9.5 18.5 M12 21 L14.5 18.5 M3 12 L5.5 9.5 M3 12 L5.5 14.5 M21 12 L18.5 9.5 M21 12 L18.5 14.5" stroke="#55534E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Drag the map so the pin sits on your door. You&apos;ll add house details next.</span>
            </div>
            <button type="button" onClick={confirm} style={bigInk}>
              Confirm location
            </button>
          </>
        )}

        {mode === "off" && (
          <>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: 26, lineHeight: 1.08, fontWeight: 800, letterSpacing: "-0.03em" }}>
                Location access is <Em size={32}>off</Em>
              </h2>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>
                We can&apos;t see where you are. Turn on location for LaunderMate in your phone&apos;s settings, or type your address instead.
              </p>
            </div>
            <div style={{ display: "flex", gap: 10, padding: "12px 14px", borderRadius: 16, background: C.soap, fontSize: 13, lineHeight: 1.4, fontWeight: 600, color: C.graphite }}>
              <Icon name="info" size={18} stroke={2} color="#55534E" style={{ marginTop: 1 }} />
              <span>
                Settings → {settingsHint()} → Location → <span style={{ fontWeight: 800, color: C.ink }}>Allow</span>
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button type="button" onClick={goBack} style={bigInk}>
                <Icon name="edit" size={18} stroke={2.2} />
                Enter address manually
              </button>
              <button type="button" onClick={locate} style={bigOutline}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M19 12 a7 7 0 1 1 -2.05 -4.95 M19 4.5 V8.5 H15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {locating ? "Checking…" : "Try again"}
              </button>
            </div>
          </>
        )}

        {mode === "outside" && (
          <>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
              <span style={{ height: 28, padding: "0 10px", borderRadius: 999, background: C.peach, color: C.ink, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 800, whiteSpace: "nowrap" }}>
                <Icon name="close" size={13} stroke={3} />
                Outside service area
              </span>
              <h2 style={{ margin: 0, fontSize: 26, lineHeight: 1.08, fontWeight: 800, letterSpacing: "-0.03em" }}>
                We don&apos;t pick up <Em size={32}>here yet</Em>
              </h2>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.45, fontWeight: 500, color: C.graphite }}>
                {label?.street || "This address"} is outside the areas we cover. Pick another address, or message us and we&apos;ll let you know when we reach you.
              </p>
            </div>
            {areas.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: C.pebble }}>Areas we cover</span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {areas.map((a) => (
                    <span key={a.id} style={{ height: 30, padding: "0 12px", borderRadius: 999, background: C.soap, display: "flex", alignItems: "center", fontSize: 13, fontWeight: 800 }}>
                      {a.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 8 }}>
              <button type="button" onClick={() => router.push("/contact")} style={{ ...bigOutline, height: 56 }}>
                <Icon name="chat" size={18} stroke={2.2} />
                Contact us
              </button>
              <button type="button" onClick={() => setMode("pick")} style={{ ...bigInk, height: 56, fontSize: 15 }}>
                Change address
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function settingsHint() {
  if (typeof navigator === "undefined") return "Browser";
  const ua = navigator.userAgent;
  if (/iphone|ipad/i.test(ua)) return "Safari";
  if (/android/i.test(ua)) return "Chrome";
  return "Site settings";
}

function Pin({ colour, style }: { colour: string; style: CSSProperties }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", width: 48, display: "flex", flexDirection: "column", alignItems: "center", animation: "lmDrop 0.6s ease-out both", pointerEvents: "none", zIndex: 3, ...style }}>
      <svg width="48" height="62" viewBox="0 0 48 62" fill="none">
        <path d="M24 59 Q5 37 5 22 Q5 3 24 3 Q43 3 43 22 Q43 37 24 59 Z" fill={colour} transform="translate(3 3)" />
        <path d="M24 59 Q5 37 5 22 Q5 3 24 3 Q43 3 43 22 Q43 37 24 59 Z" fill="#141414" />
        <circle cx="24" cy="22" r="8" fill="#FFFFFF" />
      </svg>
      <span style={{ marginTop: 2, width: 18, height: 6, borderRadius: "50%", background: "rgba(20, 20, 20, 0.28)" }} />
    </div>
  );
}

// ---------- Google layer ----------
function GoogleLayer({ initial, target, areas, showAreas, onIdle, onLabel, onLabelLoading }: {
  initial: LatLng;
  target: { pos: LatLng; n: number } | null;
  areas: Area[];
  showAreas: boolean;
  onIdle: (c: LatLng) => void;
  onLabel: (l: { street: string; area: string } | null) => void;
  onLabelLoading: (b: boolean) => void;
}) {
  const map = useMap();
  const geocoding = useMapsLibrary("geocoding");
  const geocoder = useMemo(() => (geocoding ? new geocoding.Geocoder() : null), [geocoding]);
  const lastKey = useRef("");

  useEffect(() => {
    if (map && target) map.panTo(target.pos);
  }, [map, target]);

  const reverse = useCallback(
    async (c: LatLng) => {
      if (!geocoder) return;
      const key = `${c.lat.toFixed(5)},${c.lng.toFixed(5)}`;
      if (key === lastKey.current) return;
      lastKey.current = key;
      onLabelLoading(true);
      try {
        const { results } = await geocoder.geocode({ location: c });
        if (key !== lastKey.current) return;
        onLabel(describe(results));
      } catch {
        onLabel(null);
      } finally {
        if (key === lastKey.current) onLabelLoading(false);
      }
    },
    [geocoder, onLabel, onLabelLoading],
  );

  useEffect(() => {
    if (geocoder) reverse(initial);
  }, [geocoder, initial, reverse]);

  return (
    <Map
      defaultCenter={initial}
      defaultZoom={17}
      styles={mapStyle}
      disableDefaultUI
      clickableIcons={false}
      gestureHandling="greedy"
      keyboardShortcuts={false}
      style={{ position: "absolute", inset: 0 }}
      onIdle={(e) => {
        const c = e.map.getCenter()?.toJSON();
        if (!c) return;
        onIdle(c);
        reverse(c);
      }}
    >
      {showAreas &&
        areas.map((a) => (
          <Circle key={a.id} center={{ lat: a.lat, lng: a.lng }} radius={Number(a.radius_km) * 1000} fillColor="#C7E6FD" fillOpacity={0.45} strokeColor="#141414" strokeWeight={1.8} clickable={false} />
        ))}
    </Map>
  );
}

function describe(results: google.maps.GeocoderResult[]): { street: string; area: string } | null {
  if (!results.length) return null;
  const best = results.find((r) => r.types.includes("street_address") || r.types.includes("premise") || r.types.includes("route")) ?? results[0];
  const get = (type: string) => best.address_components.find((c) => c.types.includes(type))?.long_name;
  const anyGet = (type: string) => results.flatMap((r) => r.address_components).find((c) => c.types.includes(type))?.long_name;
  const street = [get("street_number"), get("route")].filter(Boolean).join(" ") || best.formatted_address.split(",")[0];
  const area = [anyGet("sublocality_level_1") ?? anyGet("sublocality") ?? anyGet("neighborhood"), anyGet("locality")].filter(Boolean).join(", ");
  return { street: street.replace(/^Unnamed Road$/i, "Pinned location"), area };
}

// ---------- Search (Places Autocomplete, Pakistan only) ----------
function SearchBox({ center, onPick }: { center: LatLng; onPick: (pos: LatLng) => void }) {
  const places = useMapsLibrary("places");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const token = useRef<google.maps.places.AutocompleteSessionToken | null>(null);

  useEffect(() => {
    if (!places || q.trim().length < 2) {
      setList([]);
      return;
    }
    const t = setTimeout(async () => {
      if (!token.current) token.current = new places.AutocompleteSessionToken();
      setBusy(true);
      try {
        const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: q,
          includedRegionCodes: ["pk"],
          sessionToken: token.current,
          locationBias: { center, radius: 30000 },
        });
        setList(suggestions.filter((s) => s.placePrediction).slice(0, 5));
      } catch {
        setList([]);
      } finally {
        setBusy(false);
      }
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, places]);

  const pick = async (s: google.maps.places.AutocompleteSuggestion) => {
    const pred = s.placePrediction;
    if (!pred) return;
    try {
      const place = pred.toPlace();
      await place.fetchFields({ fields: ["location"] });
      token.current = null;
      setOpen(false);
      setQ(pred.mainText?.text ?? pred.text.text);
      const loc = place.location?.toJSON();
      if (loc) onPick(loc);
    } catch {
      toast("Couldn't open that place. Try another.", "danger");
    }
  };

  return (
    <div style={{ position: "relative", flexGrow: 1, minWidth: 0 }}>
      <label style={searchBox}>
        <Icon name="search" size={18} stroke={2.2} />
        <input
          type="search"
          aria-label="Search for an area or street"
          placeholder="Search area or street"
          value={q}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          style={searchInput}
        />
        {q && (
          <button type="button" aria-label="Clear search" onClick={() => { setQ(""); setList([]); }} style={{ border: 0, background: "transparent", padding: 0, color: C.pebble, cursor: "pointer", display: "flex" }}>
            <Icon name="close" size={16} stroke={2.2} />
          </button>
        )}
      </label>
      {open && q.trim().length >= 2 && (
        <div role="listbox" aria-label="Search results" style={{ position: "absolute", left: 0, right: 0, top: 60, background: C.white, borderRadius: 24, padding: 6, boxShadow: "0 18px 40px -20px rgba(20, 20, 20, 0.5)", display: "flex", flexDirection: "column" }}>
          {list.map((s, i) => (
            <button
              key={i}
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => pick(s)}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", border: 0, borderRadius: 18, background: "transparent", textAlign: "left", cursor: "pointer", color: C.ink }}
            >
              <span style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 12, background: C.soap, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="address" size={18} />
              </span>
              <span style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
                <span style={{ fontSize: 15, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.placePrediction?.mainText?.text ?? s.placePrediction?.text.text}</span>
                <span style={{ fontSize: 12.5, fontWeight: 600, color: C.graphite, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.placePrediction?.secondaryText?.text ?? ""}</span>
              </span>
            </button>
          ))}
          {!busy && list.length === 0 && <span style={{ padding: "14px 12px", fontSize: 14, fontWeight: 600, color: C.graphite }}>No places found. Try an area or street name.</span>}
          {busy && list.length === 0 && <span style={{ padding: "14px 12px", fontSize: 14, fontWeight: 600, color: C.graphite }}>Searching…</span>}
        </div>
      )}
    </div>
  );
}

const floatBtn: CSSProperties = { border: 0, padding: 0, background: C.white, color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 10px 24px -14px rgba(20, 20, 20, 0.55)" };
const searchBox: CSSProperties = { flexGrow: 1, height: 52, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 10, padding: "0 18px", borderRadius: 26, background: C.white, boxShadow: "0 10px 24px -14px rgba(20, 20, 20, 0.55)" };
const searchInput: CSSProperties = { color: C.ink, flexGrow: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", fontSize: 16, fontWeight: 600 };
const sheet: CSSProperties = { position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 6, display: "flex", flexDirection: "column", gap: 16, padding: "12px 20px max(20px, env(safe-area-inset-bottom))", borderRadius: "32px 32px 0 0", background: C.white, boxShadow: "0 -18px 40px -24px rgba(20, 20, 20, 0.4)" };
const bigInk: CSSProperties = { height: 60, borderRadius: 999, background: C.ink, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 16, fontWeight: 800, border: 0, cursor: "pointer", boxShadow: shadowInk, width: "100%" };
const bigOutline: CSSProperties = { height: 56, boxSizing: "border-box", borderRadius: 999, border: `1.5px solid ${C.ink}`, background: "transparent", color: C.ink, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 800, cursor: "pointer", width: "100%" };
