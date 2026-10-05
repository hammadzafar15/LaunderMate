// Copies MapLibre's web-worker files into public/ so the map can load them (Next.js doesn't serve them from node_modules).
const fs = require("fs");
const path = require("path");
const src = path.join(__dirname, "..", "node_modules", "maplibre-gl", "dist");
const dest = path.join(__dirname, "..", "public", "maplibre");
fs.mkdirSync(dest, { recursive: true });
for (const f of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) fs.copyFileSync(path.join(src, f), path.join(dest, f));
console.log("MapLibre worker copied to public/maplibre");
