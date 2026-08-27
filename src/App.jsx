import { useState, useRef, useEffect } from "react";
import { Heart, X, ZoomIn } from "lucide-react";

const C = { bg: "#0E0E10", cream: "#F5F1E8", tag: "#E8462B" };

// Placeholder photos are a single icon, so each angle gets its own
// transform/filter/framing to stand in for an actual different shot.
const ANGLE = {
  Front: { transform: "scale(1)", filter: "none", deg: 155, texture: 0.06, frame: true },
  Back: { transform: "scale(1) scaleX(-1) rotate(-3deg)", filter: "brightness(0.9) saturate(0.95)", deg: 205, texture: 0.06, frame: true },
  Detail: { transform: "scale(2.6) translate(8%, 6%) rotate(4deg)", filter: "none", deg: 95, texture: 0.14, frame: false },
};

const CATEGORIES = ["All", "Shirts", "Dresses", "Outerwear", "Denim", "Shoes"];

const ICONS = {
  Shirts: "👕",
  Dresses: "👗",
  Outerwear: "🧥",
  Denim: "👖",
  Shoes: "👟",
};

// --- Retailer-provided color names -------------------------------------
// This pool stands in for whatever raw color strings a retailer's feed
// actually contains. Deliberately mixes clean names ("Navy") with
// marketing names ("Pop Girl") that don't map to any real color, since
// real feeds look like this.
const COLOR_NAME_POOL = [
  "Black", "White", "Ivory", "Heather Grey", "Charcoal", "Navy", "Slate Blue",
  "Olive", "Forest Green", "Sage", "Burgundy", "Terracotta", "Camel", "Tan",
  "Rust", "Mustard", "Blush", "Dusty Rose", "Plum", "Stone", "Khaki",
  "Vintage Wash", "Sunwashed Red", "Pop Girl", "Blue Steel", "Toasted Almond",
];

// --- Presentation-layer only: name -> approximate hex, for the swatch dot.
// This is OUR standardized rendering, derived from their text. It never
// touches or overwrites the retailer's actual color name. Deliberately
// left a few pool entries (above) unmapped to show the fallback state.
const COLOR_MAP = {
  black: "#1C1C1E",
  white: "#EDEAE2",
  ivory: "#EDE6D6",
  "heather grey": "#9C9A94",
  charcoal: "#3A3B3D",
  navy: "#1F2B44",
  "slate blue": "#5C7A94",
  olive: "#5C6B44",
  "forest green": "#33492E",
  sage: "#8A9678",
  burgundy: "#6E2B37",
  terracotta: "#B4563A",
  camel: "#B08D57",
  tan: "#C2A878",
  rust: "#A9542E",
  mustard: "#C79A2E",
  blush: "#E3B7AE",
  "dusty rose": "#C48A88",
  plum: "#6B4C65",
  stone: "#A79C89",
  khaki: "#ACA079",
};

function resolveSwatch(name) {
  return COLOR_MAP[name.trim().toLowerCase()] || null;
}

function shade(hex, percent) {
  const num = parseInt(hex.slice(1), 16);
  let r = num >> 16, g = (num >> 8) & 0xff, b = num & 0xff;
  const adj = (c) => Math.round(percent > 0 ? c + (255 - c) * (percent / 100) : c + c * (percent / 100));
  r = Math.max(0, Math.min(255, adj(r)));
  g = Math.max(0, Math.min(255, adj(g)));
  b = Math.max(0, Math.min(255, adj(b)));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function pickNames(seed, count) {
  const chosen = [];
  let i = 0;
  while (chosen.length < count && i < COLOR_NAME_POOL.length) {
    const name = COLOR_NAME_POOL[(seed + i) % COLOR_NAME_POOL.length];
    if (!chosen.includes(name)) chosen.push(name);
    i++;
  }
  return chosen;
}

// count varies per item on purpose -- a real retailer might offer 2 colors
// of one style and 6 of another.
function makeColorways(seed, basePrice, count) {
  const tags = ["Front", "Back", "Detail"];
  return pickNames(seed, count).map((colorName, i) => ({
    colorName,
    price: basePrice + (i === 2 ? 6 : 0), // colorways can carry their own price in real feeds too
    images: tags.map((tag) => ({ tag })),
  }));
}

const ITEMS = [
  { id: 1, category: "Shirts", brand: "FIELD & ASH", name: "Oxford Poplin Shirt", colorways: makeColorways(0, 68, 4) },
  { id: 2, category: "Shirts", brand: "NORDEN", name: "Linen Camp Shirt", colorways: makeColorways(3, 74, 2) },
  { id: 3, category: "Shirts", brand: "STAPLE CO.", name: "Brushed Flannel Shirt", colorways: makeColorways(7, 58, 5) },
  { id: 4, category: "Shirts", brand: "MERIDIAN", name: "Silk Blend Shirt", colorways: makeColorways(11, 96, 3) },
  { id: 5, category: "Dresses", brand: "AUGUST HOUSE", name: "Wrap Midi Dress", colorways: makeColorways(2, 118, 3) },
  { id: 6, category: "Dresses", brand: "LUNA & CO.", name: "Slip Dress", colorways: makeColorways(9, 84, 6) },
  { id: 7, category: "Dresses", brand: "FIELD & ASH", name: "Cotton Shirt Dress", colorways: makeColorways(14, 92, 2) },
  { id: 8, category: "Outerwear", brand: "NORDEN", name: "Wool Overcoat", colorways: makeColorways(5, 220, 2) },
  { id: 9, category: "Outerwear", brand: "STAPLE CO.", name: "Quilted Field Jacket", colorways: makeColorways(12, 148, 4) },
  { id: 10, category: "Outerwear", brand: "MERIDIAN", name: "Denim Trucker Jacket", colorways: makeColorways(1, 110, 3) },
  { id: 11, category: "Denim", brand: "LUNA & CO.", name: "High-Rise Straight Jean", colorways: makeColorways(8, 88, 5) },
  { id: 12, category: "Denim", brand: "AUGUST HOUSE", name: "Wide-Leg Jean", colorways: makeColorways(4, 94, 2) },
  { id: 13, category: "Denim", brand: "FIELD & ASH", name: "Slim Selvedge Jean", colorways: makeColorways(16, 128, 3) },
  { id: 14, category: "Shoes", brand: "NORDEN", name: "Leather Chelsea Boot", colorways: makeColorways(6, 210, 4) },
  { id: 15, category: "Shoes", brand: "STAPLE CO.", name: "Canvas Low-Top", colorways: makeColorways(10, 64, 2) },
  { id: 16, category: "Shoes", brand: "MERIDIAN", name: "Suede Loafer", colorways: makeColorways(13, 158, 6) },
];

function Slide({ item, colorway, colorIndex, imgIndex, active, saved, showHint, bump, onSave, onPass, onColorSelect }) {
  const hex = resolveSwatch(colorway.colorName);
  const tag = colorway.images[imgIndex].tag;
  const angle = ANGLE[tag] || ANGLE.Front;
  const grad = hex
    ? `linear-gradient(${angle.deg}deg, ${shade(hex, 22)} 0%, ${shade(hex, -28)} 100%)`
    : `linear-gradient(${angle.deg}deg, #6B6B6D 0%, #3A3A3C 100%)`;

  return (
    <div className={`absolute inset-0 overflow-hidden ${bump ? "cs-bump" : ""}`} style={{ background: grad }}>
      <div
        className="absolute inset-0"
        style={{
          opacity: angle.texture,
          backgroundImage: "repeating-linear-gradient(45deg, #fff 0px, #fff 1.5px, transparent 1.5px, transparent 9px)",
          transition: "opacity 200ms ease",
        }}
      />
      {angle.frame && (
        <div className="absolute rounded-2xl border border-dashed pointer-events-none" style={{ inset: 16, borderColor: "rgba(255,255,255,0.25)" }} />
      )}
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          key={item.id + "-" + colorIndex + "-" + imgIndex}
          className="cs-fade"
          style={{ fontSize: 120, display: "inline-block", transform: angle.transform, filter: angle.filter, transition: "transform 200ms ease" }}
        >
          {ICONS[item.category]}
        </span>
      </div>

      <div className="absolute z-20 flex gap-1" style={{ top: 64, left: 12, right: 12 }}>
        {colorway.images.map((im, i) => (
          <div key={i} className="rounded-full overflow-hidden" style={{ height: 3, flex: 1, backgroundColor: "rgba(255,255,255,0.25)" }}>
            <div style={{ height: "100%", width: i <= imgIndex ? "100%" : "0%", backgroundColor: C.cream, transition: "width 200ms ease" }} />
          </div>
        ))}
      </div>
      <div className="absolute z-20 uppercase font-semibold flex items-center" style={{ top: 76, left: 12, gap: 4, fontSize: 10, letterSpacing: "0.1em", color: "rgba(255,255,255,0.7)" }}>
        {tag === "Detail" && <ZoomIn size={11} />}
        {colorway.colorName} · {tag} · placeholder photo
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 z-20"
        style={{ padding: "64px 16px 24px", background: "linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.4) 55%, transparent)" }}
      >
        <div className="flex items-end justify-between" style={{ gap: 12 }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="font-semibold uppercase" style={{ fontSize: 11, letterSpacing: "0.12em", color: "rgba(245,241,232,0.7)" }}>
              {item.brand}
            </div>
            <div className="cs-serif" style={{ color: C.cream, fontSize: 26, lineHeight: 1.15, marginTop: 2 }}>
              {item.name}
            </div>

            {active && (
              <div>
                <div className="flex items-center overflow-x-auto cs-scrollbar" style={{ gap: 7, marginTop: 10, paddingBottom: 2 }}>
                  {item.colorways.map((cw, i) => {
                    const cwHex = resolveSwatch(cw.colorName);
                    return (
                      <button
                        key={cw.colorName}
                        onClick={() => onColorSelect(i)}
                        aria-label={cw.colorName}
                        className="rounded-full"
                        style={{
                          width: 22,
                          height: 22,
                          flexShrink: 0,
                          backgroundColor: cwHex || "transparent",
                          backgroundImage: cwHex
                            ? "none"
                            : "repeating-linear-gradient(45deg, #6b6b6d 0px, #6b6b6d 3px, #3a3a3c 3px, #3a3a3c 6px)",
                          border: i === colorIndex ? `2px solid ${C.cream}` : "2px solid rgba(255,255,255,0.3)",
                          boxShadow: i === colorIndex ? "0 0 0 2px rgba(0,0,0,0.45)" : "none",
                          transition: "border-color 150ms ease, box-shadow 150ms ease",
                        }}
                      />
                    );
                  })}
                </div>
                <div style={{ fontSize: 11, color: "rgba(245,241,232,0.65)", marginTop: 4 }}>
                  {colorway.colorName}
                  {!hex && <span style={{ color: "rgba(245,241,232,0.4)" }}> · preview unavailable</span>}
                </div>
              </div>
            )}

            <div className="flex items-center" style={{ gap: 8, marginTop: 8 }}>
              <div
                className="font-semibold rounded"
                style={{
                  display: "inline-block",
                  backgroundColor: C.tag,
                  color: C.cream,
                  fontSize: 13,
                  padding: "4px 10px",
                  transform: "rotate(-4deg)",
                  borderTop: "1px dashed rgba(255,255,255,0.6)",
                }}
              >
                ${colorway.price}
              </div>
            </div>
          </div>

          {active && (
            <div className="flex flex-col items-center" style={{ gap: 12, paddingBottom: 4, flexShrink: 0 }}>
              <button
                onClick={onPass}
                className="rounded-full flex items-center justify-center active:scale-90"
                style={{ width: 44, height: 44, backgroundColor: "rgba(255,255,255,0.1)", transition: "transform 100ms ease" }}
              >
                <X size={20} color={C.cream} />
              </button>
              <button
                onClick={onSave}
                className="rounded-full flex items-center justify-center active:scale-90"
                style={{ width: 44, height: 44, backgroundColor: "rgba(255,255,255,0.1)", transition: "transform 100ms ease" }}
              >
                <Heart size={20} color={saved ? C.tag : C.cream} fill={saved ? C.tag : "none"} />
              </button>
            </div>
          )}
        </div>
      </div>

      {active && showHint && (
        <div className="absolute z-30 flex justify-center pointer-events-none" style={{ left: 0, right: 0, bottom: 235 }}>
          <div className="cs-sans rounded-full" style={{ backgroundColor: "rgba(0,0,0,0.6)", color: C.cream, fontSize: 11, padding: "6px 12px" }}>
            swipe down for next · swipe right for photos · tap a dot for color
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [category, setCategory] = useState("All");
  const [index, setIndex] = useState(0);
  const [colorIndex, setColorIndex] = useState(0);
  const [imgIndex, setImgIndex] = useState(0);
  const [saved, setSaved] = useState(new Set());
  const [showHint, setShowHint] = useState(true);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [instant, setInstant] = useState(false);
  const [bump, setBump] = useState(false);
  const [H, setH] = useState(700);

  const viewportRef = useRef(null);
  const startRef = useRef({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const lockRef = useRef(false);

  const items = category === "All" ? ITEMS : ITEMS.filter((i) => i.category === category);
  const item = items[index % items.length];
  const nextItem = items[(index + 1) % items.length];
  const prevItem = items[(index - 1 + items.length) % items.length];
  const colorway = item.colorways[colorIndex % item.colorways.length];

  useEffect(() => {
    setIndex(0);
    setColorIndex(0);
    setImgIndex(0);
  }, [category]);

  useEffect(() => {
    function measure() {
      if (viewportRef.current) setH(viewportRef.current.getBoundingClientRect().height);
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  function dismissHint() {
    if (showHint) setShowHint(false);
  }

  function selectColor(i) {
    dismissHint();
    setColorIndex(i);
    setImgIndex(0);
  }

  function goToItem(dir) {
    if (lockRef.current) return;
    lockRef.current = true;
    dismissHint();
    setInstant(false);
    setDrag({ x: 0, y: dir === "down" ? H : -H });
    setTimeout(() => {
      setIndex((i) => (dir === "down" ? (i + 1) % items.length : (i - 1 + items.length) % items.length));
      setColorIndex(0);
      setImgIndex(0);
      setInstant(true);
      setDrag({ x: 0, y: 0 });
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setInstant(false);
          lockRef.current = false;
        })
      );
    }, 280);
  }

  function nudge() {
    setBump(true);
    setTimeout(() => setBump(false), 180);
  }

  function nextImage() {
    dismissHint();
    if (imgIndex < colorway.images.length - 1) setImgIndex((i) => i + 1);
    else nudge();
  }
  function prevImage() {
    dismissHint();
    if (imgIndex > 0) setImgIndex((i) => i - 1);
    else nudge();
  }

  function toggleSave(id) {
    setSaved((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function onPointerDown(e) {
    if (lockRef.current) return;
    draggingRef.current = true;
    movedRef.current = false;
    startRef.current = { x: e.clientX, y: e.clientY };
  }
  function onPointerMove(e) {
    if (!draggingRef.current) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) movedRef.current = true;
    setInstant(true);
    setDrag({ x: dx * 0.9, y: dy });
  }
  function onPointerUp(e) {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (!movedRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      relX > (rect.width * 2) / 3 ? nextImage() : relX < rect.width / 3 ? prevImage() : dismissHint();
      setInstant(false);
      setDrag({ x: 0, y: 0 });
      return;
    }

    if (absX > absY && absX > 70) {
      dx > 0 ? nextImage() : prevImage();
      setInstant(false);
      setDrag({ x: 0, y: 0 });
    } else if (absY > 70) {
      goToItem(dy > 0 ? "down" : "up");
    } else {
      setInstant(false);
      setDrag({ x: 0, y: 0 });
    }
  }

  return (
    <div className="w-full flex items-center justify-center select-none" style={{ height: "100vh", backgroundColor: C.bg }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&display=swap');
        .cs-serif { font-family: 'Fraunces', serif; }
        .cs-sans { font-family: 'Inter', sans-serif; }
        .cs-bump { animation: cs-bump-kf 180ms ease; }
        @keyframes cs-bump-kf { 0%{transform:scale(1)} 50%{transform:scale(0.97)} 100%{transform:scale(1)} }
        .cs-fade { animation: cs-fade-kf 400ms ease both; }
        @keyframes cs-fade-kf { from{opacity:0} to{opacity:1} }
        .cs-scrollbar::-webkit-scrollbar{ display:none; }
      `}</style>

      <div
        ref={viewportRef}
        className="relative w-full overflow-hidden cs-sans"
        style={{ maxWidth: 420, height: "100%", maxHeight: 860, backgroundColor: "#000" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        {/* category toolbar */}
        <div
          className="absolute top-0 left-0 right-0 z-40"
          style={{
            paddingTop: 16,
            paddingBottom: 12,
            paddingLeft: 12,
            paddingRight: 12,
            background: "linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)",
          }}
        >
          <div className="flex gap-2 overflow-x-auto cs-scrollbar">
            {CATEGORIES.map((c) => {
              const active = category === c;
              return (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className="shrink-0 rounded-full font-semibold uppercase"
                  style={{
                    padding: "6px 14px",
                    fontSize: 11,
                    letterSpacing: "0.08em",
                    backgroundColor: active ? C.cream : "rgba(255,255,255,0.1)",
                    color: active ? "#000" : "rgba(245,241,232,0.8)",
                    transition: "background-color 150ms ease, color 150ms ease",
                    whiteSpace: "nowrap",
                  }}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>

        {/* saved counter */}
        <div
          className="absolute z-40 flex items-center rounded-full"
          style={{ top: 62, right: 12, gap: 4, backgroundColor: "rgba(0,0,0,0.4)", padding: "4px 10px" }}
        >
          <Heart size={12} color={C.tag} fill={C.tag} />
          <span className="cs-sans font-medium" style={{ fontSize: 11, color: C.cream }}>
            {saved.size} saved
          </span>
        </div>

        {/* the 3-slide vertical track: next above, current, prev below, so dragging follows finger continuously */}
        <div
          className="absolute top-0 left-0 right-0"
          style={{
            height: H * 3,
            touchAction: "none",
            transform: `translateY(${-H + drag.y}px)`,
            transition: instant ? "none" : "transform 280ms cubic-bezier(0.22,1,0.36,1)",
          }}
        >
          <div className="absolute left-0 right-0" style={{ top: 0, height: H }}>
            <Slide item={nextItem} colorway={nextItem.colorways[0]} colorIndex={0} imgIndex={0} active={false} saved={false} showHint={false} bump={false} />
          </div>

          <div className="absolute left-0 right-0" style={{ top: H, height: H }}>
            <div
              style={{
                height: "100%",
                transform: `translateX(${drag.x}px)`,
                transition: instant ? "none" : "transform 280ms cubic-bezier(0.22,1,0.36,1)",
              }}
            >
              <Slide
                item={item}
                colorway={colorway}
                colorIndex={colorIndex}
                imgIndex={imgIndex}
                active={true}
                saved={saved.has(item.id)}
                showHint={showHint}
                bump={bump}
                onSave={() => toggleSave(item.id)}
                onPass={() => goToItem("down")}
                onColorSelect={selectColor}
              />
            </div>
          </div>

          <div className="absolute left-0 right-0" style={{ top: H * 2, height: H }}>
            <Slide item={prevItem} colorway={prevItem.colorways[0]} colorIndex={0} imgIndex={0} active={false} saved={false} showHint={false} bump={false} />
          </div>
        </div>

        {/* item counter, pinned so it doesn't move with the track */}
        <div
          className="absolute z-40"
          style={{ bottom: 24, left: 16, fontSize: 11, color: "rgba(245,241,232,0.6)", pointerEvents: "none" }}
        >
          {index + 1} / {items.length} in {category}
        </div>
      </div>
    </div>
  );
}
