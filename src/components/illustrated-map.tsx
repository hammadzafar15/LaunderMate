/** The design's illustrated map (used when Google Maps isn't available, and behind "Location access is off"). */
export function IllustratedMap({ grey = false }: { grey?: boolean }) {
  return (
    <svg
      viewBox="0 0 390 844"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: grey ? "grayscale(1)" : undefined, opacity: grey ? 0.55 : 1 }}
    >
      <rect width="390" height="844" fill="#EAE6DE" />
      <path d="M250 -10 Q300 70 330 120 Q360 170 400 190 V-10 Z" fill="#C7E6FD" />
      <path d="M-10 500 Q60 470 140 498 L168 660 Q90 690 -10 660 Z" fill="#CBEBD0" />
      <g fill="#F5F3EF">
        <rect x="18" y="96" width="86" height="64" rx="10" />
        <rect x="18" y="212" width="70" height="92" rx="10" />
        <rect x="186" y="60" width="62" height="74" rx="10" />
        <rect x="210" y="186" width="76" height="66" rx="10" />
        <rect x="316" y="238" width="62" height="82" rx="10" />
        <rect x="198" y="402" width="66" height="70" rx="10" />
        <rect x="300" y="380" width="78" height="96" rx="10" />
        <rect x="212" y="520" width="90" height="60" rx="10" />
        <rect x="40" y="356" width="60" height="70" rx="10" />
        <rect x="300" y="560" width="80" height="90" rx="10" />
        <rect x="196" y="640" width="80" height="80" rx="10" />
      </g>
      <g stroke="#DEDBD4" strokeLinecap="round" fill="none">
        <path d="M-20 190 L410 284" strokeWidth="34" />
        <path d="M150 -20 L182 864" strokeWidth="30" />
        <path d="M-20 450 L410 352" strokeWidth="22" />
        <path d="M300 -20 L276 864" strokeWidth="18" />
        <path d="M-20 330 L160 316" strokeWidth="16" />
        <path d="M182 600 L410 520" strokeWidth="16" />
      </g>
      <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
        <path d="M-20 190 L410 284" strokeWidth="28" />
        <path d="M150 -20 L182 864" strokeWidth="24" />
        <path d="M-20 450 L410 352" strokeWidth="16" />
        <path d="M300 -20 L276 864" strokeWidth="12" />
        <path d="M-20 330 L160 316" strokeWidth="10" />
        <path d="M182 600 L410 520" strokeWidth="10" />
      </g>
      <path d="M-20 190 L410 284" stroke="#F1F1A1" strokeWidth="3" strokeDasharray="10 10" fill="none" />
      <g fill="#FFFFFF" stroke="#141414" strokeWidth="1.4">
        <circle cx="40" cy="560" r="7" />
        <circle cx="74" cy="600" r="9" />
        <circle cx="110" cy="548" r="6" />
        <circle cx="56" cy="632" r="5" />
      </g>
    </svg>
  );
}

/** Google Maps style that matches the illustrated map (Soap land, white roads, Lemon highways, Sky water, Mint parks). */
export const mapStyle: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#EAE6DE" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#6B6862" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#F5F3EF" }, { weight: 3 }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ visibility: "on" }, { color: "#CBEBD0" }] },
  { featureType: "landscape.man_made", elementType: "geometry", stylers: [{ color: "#F5F3EF" }] },
  { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#FFFFFF" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#DEDBD4" }] },
  { featureType: "road.highway", elementType: "geometry.fill", stylers: [{ color: "#F1F1A1" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#DEDBD4" }] },
  { featureType: "road.arterial", elementType: "labels.text.fill", stylers: [{ color: "#55534E" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#C7E6FD" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#55534E" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#DEDBD4" }] },
];
