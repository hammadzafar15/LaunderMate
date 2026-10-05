"use client";

// Free map for the location picker: MapLibre + OpenFreeMap tiles (OpenStreetMap data, no key),
// recoloured to the design's illustrated map. Search and address lookup use Photon (komoot), also free.
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Map as MlMap, StyleSpecification } from "maplibre-gl";
import { Icon } from "./icons";
import { C } from "./ui";
import type { Area } from "@/lib/types";

type LatLng = { lat: number; lng: number };
type Label = { street: string; area: string };

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const PK_BBOX = "60.87,23.69,77.84,37.08";

/** Recolour the Positron style with the LaunderMate palette (Soap land, white roads, Lemon highways, Sky water, Mint parks). */
function recolour(map: MlMap) {
  const set = (id: string, prop: string, value: unknown) => {
    try {
      map.setPaintProperty(id, prop as never, value as never);
    } catch {}
  };
  for (const l of (map.getStyle() as StyleSpecification).layers) {
    const id = l.id;
    if (l.type === "background") set(id, "background-color", "#EAE6DE");
    else if (id === "water") set(id, "fill-color", "#C7E6FD");
    else if (id.startsWith("waterway")) {
      if (l.type === "line") set(id, "line-color", "#C7E6FD");
    }
    else if (id === "park" || id.startsWith("landcover_wood")) set(id, "fill-color", "#CBEBD0");
    else if (id === "landuse_residential") set(id, "fill-color", "#E6E2DA");
    else if (id === "building") set(id, "fill-color", "#F5F3EF");
    else if (l.type === "line" && /casing/.test(id)) set(id, "line-color", "#DEDBD4");
    else if (l.type === "line" && /motorway/.test(id)) set(id, "line-color", "#F1F1A1");
    else if (l.type === "line" && /^highway|road_pier/.test(id)) set(id, "line-color", "#FFFFFF");
    else if (l.type === "line" && /railway/.test(id)) set(id, "line-color", "#DEDBD4");
    else if (l.type === "symbol") {
      set(id, "text-color", "#6B6862");
      set(id, "text-halo-color", "#F5F3EF");
    }
  }
}

/** A circle (centre + radius) as a GeoJSON polygon, for "areas we cover". */
function circle(a: Area) {
  const pts: [number, number][] = [];
  const r = Number(a.radius_km);
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * 2 * Math.PI;
    const dLat = (r / 111.32) * Math.cos(t);
    const dLng = (r / (111.32 * Math.cos((a.lat * Math.PI) / 180))) * Math.sin(t);
    pts.push([a.lng + dLng, a.lat + dLat]);
  }
  return { type: "Feature" as const, properties: {}, geometry: { type: "Polygon" as const, coordinates: [pts] } };
}

interface PhotonProps {
  name?: string;
  street?: string;
  housenumber?: string;
  locality?: string;
  district?: string;
  city?: string;
  state?: string;
}

function photonLabel(p: PhotonProps): Label {
  const street = [p.housenumber, p.street].filter(Boolean).join(" ") || p.name || "Pinned location";
  const area = [p.locality ?? p.district, p.city ?? p.state].filter((x, i, arr) => x && arr.indexOf(x) === i).join(", ");
  return { street, area };
}

export function OsmLayer({ initial, target, areas, showAreas, onIdle, onLabel, onLabelLoading, onFail }: {
  initial: LatLng;
  target: { pos: LatLng; n: number } | null;
  areas: Area[];
  showAreas: boolean;
  onIdle: (c: LatLng) => void;
  onLabel: (l: Label | null) => void;
  onLabelLoading: (b: boolean) => void;
  onFail: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MlMap | null>(null);
  const lastKey = useRef("");
  const cb = useRef({ onIdle, onLabel, onLabelLoading, onFail });
  useEffect(() => {
    cb.current = { onIdle, onLabel, onLabelLoading, onFail };
  });

  useEffect(() => {
    let cancelled = false;
    let map: MlMap | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const reverse = (c: LatLng) => {
      const key = `${c.lat.toFixed(4)},${c.lng.toFixed(4)}`;
      if (key === lastKey.current) return;
      lastKey.current = key;
      clearTimeout(timer);
      cb.current.onLabelLoading(true);
      timer = setTimeout(async () => {
        try {
          const r = await fetch(`https://photon.komoot.io/reverse?lat=${c.lat}&lon=${c.lng}&lang=en`);
          const j = (await r.json()) as { features: { properties: PhotonProps }[] };
          if (key !== lastKey.current) return;
          cb.current.onLabel(j.features[0] ? photonLabel(j.features[0].properties) : null);
        } catch {
          if (key === lastKey.current) cb.current.onLabel(null);
        } finally {
          if (key === lastKey.current) cb.current.onLabelLoading(false);
        }
      }, 350);
    };

    reverse(initial);
    // If the map hasn't drawn after 12 s (blocked network, old phone), show the illustrated map instead.
    let ready = false;
    const failTimer = setTimeout(() => {
      if (!ready) cb.current.onFail();
    }, 12000);

    (async () => {
      try {
        const maplibregl = await import("maplibre-gl");
        maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        if (cancelled || !box.current) return;
        const m = new maplibregl.Map({
          container: box.current,
          style: STYLE_URL,
          center: [initial.lng, initial.lat],
          zoom: 16.5,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
        });
        map = m;
        m.touchZoomRotate.disableRotation();
        mapRef.current = m;
        m.on("style.load", () => recolour(m));
        m.on("load", () => {
          ready = true;
        });
        m.on("moveend", () => {
          const c = m.getCenter();
          cb.current.onIdle({ lat: c.lat, lng: c.lng });
          reverse({ lat: c.lat, lng: c.lng });
        });
        m.on("error", (e) => {
          // Style or tile server unreachable: fall back to the illustrated map.
          if (!m.isStyleLoaded() && String(e.error?.message ?? "").length) cb.current.onFail();
        });
      } catch {
        cb.current.onFail();
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearTimeout(failTimer);
      lastKey.current = "";
      map?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (map && target) map.easeTo({ center: [target.pos.lng, target.pos.lat], zoom: Math.max(map.getZoom(), 16.5), duration: 700 });
  }, [target]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const apply = () => {
      const data = { type: "FeatureCollection" as const, features: showAreas ? areas.map(circle) : [] };
      const src = map.getSource("lm-areas") as { setData?: (d: unknown) => void } | undefined;
      if (src?.setData) src.setData(data);
      else {
        map.addSource("lm-areas", { type: "geojson", data });
        map.addLayer({ id: "lm-areas-fill", type: "fill", source: "lm-areas", paint: { "fill-color": "#C7E6FD", "fill-opacity": 0.45 } });
        map.addLayer({ id: "lm-areas-line", type: "line", source: "lm-areas", paint: { "line-color": "#141414", "line-width": 1.8, "line-dasharray": [3.5, 3] } });
      }
    };
    if (map.isStyleLoaded()) apply();
    else map.once("idle", apply);
  }, [showAreas, areas]);

  return (
    <>
      <div ref={box} style={{ position: "absolute", inset: 0 }} />
      <a
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noopener noreferrer"
        style={{ position: "absolute", right: 12, top: 76, zIndex: 4, padding: "3px 8px", borderRadius: 999, background: "rgba(255,255,255,0.85)", color: C.pebble, fontSize: 10.5, fontWeight: 700, textDecoration: "none" }}
      >
        © OpenStreetMap · OpenFreeMap
      </a>
    </>
  );
}

/** "Search area or street" using Photon, limited to Pakistan and biased to the map centre. */
export function OsmSearchBox({ center, onPick, boxStyle, inputStyle }: { center: LatLng; onPick: (pos: LatLng) => void; boxStyle: CSSProperties; inputStyle: CSSProperties }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<{ pos: LatLng; main: string; sub: string }[]>([]);

  useEffect(() => {
    if (q.trim().length < 2) {
      setList([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setBusy(true);
      try {
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lang=en&bbox=${PK_BBOX}&lat=${center.lat}&lon=${center.lng}`;
        const r = await fetch(url, { signal: ctrl.signal });
        const j = (await r.json()) as { features: { properties: PhotonProps; geometry: { coordinates: [number, number] } }[] };
        setList(
          j.features.slice(0, 5).map((f) => {
            const p = f.properties;
            const main = p.name || [p.housenumber, p.street].filter(Boolean).join(" ") || p.locality || p.city || "Place";
            const sub = [p.street && p.name ? p.street : null, p.locality ?? p.district, p.city].filter((x, i, arr) => x && x !== main && arr.indexOf(x) === i).join(", ");
            return { pos: { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] }, main, sub };
          }),
        );
      } catch (e) {
        if ((e as Error).name !== "AbortError") setList([]);
      } finally {
        setBusy(false);
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div style={{ position: "relative", flexGrow: 1, minWidth: 0 }}>
      <label style={boxStyle}>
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
          style={inputStyle}
        />
        {q && (
          <button type="button" aria-label="Clear search" onClick={() => { setQ(""); setList([]); }} style={{ border: 0, background: "transparent", padding: 0, color: C.pebble, cursor: "pointer", display: "flex" }}>
            <Icon name="close" size={16} stroke={2.2} />
          </button>
        )}
      </label>
      {open && q.trim().length >= 2 && (
        <div role="listbox" aria-label="Search results" style={{ position: "absolute", left: 0, right: 0, top: 60, background: C.white, borderRadius: 24, padding: 6, boxShadow: "0 18px 40px -20px rgba(20, 20, 20, 0.5)", display: "flex", flexDirection: "column", zIndex: 10 }}>
          {list.map((s, i) => (
            <button
              key={i}
              type="button"
              role="option"
              aria-selected={false}
              onClick={() => {
                setOpen(false);
                setQ(s.main);
                onPick(s.pos);
              }}
              style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", border: 0, borderRadius: 18, background: "transparent", textAlign: "left", cursor: "pointer", color: C.ink }}
            >
              <span style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 12, background: C.soap, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="address" size={18} />
              </span>
              <span style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
                <span style={{ fontSize: 15, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.main}</span>
                {s.sub && <span style={{ fontSize: 12.5, fontWeight: 600, color: C.graphite, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.sub}</span>}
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

