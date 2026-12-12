/**
 * Fiora Spaces — placeholder imagery generator.
 *
 * These are ILLUSTRATED STUDIES (one-point-perspective rooms, material macros and
 * line drawings) rendered locally with sharp. They exist so the exhibition can be
 * built, reviewed and deployed before real photography is available.
 *
 * They are NOT photographs and NOT completed projects. Replace each file with real
 * photography (same filename, or update src/data/images.ts) — see README.md.
 *
 *   npm run images:placeholders
 */
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../public/images");

/* ------------------------------------------------------------------ utils */
const rng = (seed) => {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
};
const h2r = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const r2h = (r) => "#" + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => {
  const A = h2r(a), B = h2r(b);
  return r2h(A.map((v, i) => v + (B[i] - v) * t));
};
/** f in [-1,1]: negative darkens (toward warm shadow), positive lightens */
const shade = (c, f) => (f < 0 ? mix(c, "#2a2112", -f) : mix(c, "#fffaf0", f));
const n1 = (v) => Math.round(v * 10) / 10;
const pts = (a) => a.map((p) => `${n1(p[0])},${n1(p[1])}`).join(" ");
const poly = (a, fill, extra = "") => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;

const DEFS_COMMON = `
<filter id="grain" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.08  0 0 0 0 0.04  1.5 0 0 0 -0.62"/>
</filter>
<filter id="b3"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="b8"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="b20"><feGaussianBlur stdDeviation="20"/></filter>
<filter id="b50" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="50"/></filter>
<radialGradient id="vig" cx="50%" cy="48%" r="75%">
  <stop offset="55%" stop-color="#1c1408" stop-opacity="0"/>
  <stop offset="100%" stop-color="#1c1408" stop-opacity="0.42"/>
</radialGradient>
<linearGradient id="win" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#fffdf2"/><stop offset="1" stop-color="#ffe6a8"/>
</linearGradient>
<linearGradient id="warmwash" x1="0" y1="0" x2="1" y2="0.4">
  <stop offset="0" stop-color="#ffd98a" stop-opacity="0.34"/><stop offset="0.6" stop-color="#ffd98a" stop-opacity="0"/>
</linearGradient>`;

const wrap = (W, H, defs, body, { vignette = true, wash = true } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${DEFS_COMMON}${defs}</defs>${body}` +
  (wash ? `<rect width="${W}" height="${H}" fill="url(#warmwash)"/>` : "") +
  (vignette ? `<rect width="${W}" height="${H}" fill="url(#vig)"/>` : "") +
  `<rect width="${W}" height="${H}" filter="url(#grain)" opacity="0.5"/></svg>`;

/* ------------------------------------------------------- perspective room */
function room({ W, H, bx0, bx1, by0, by1, eye = 1.5, D = 8, Hm = 2.9, vxShift = 0 }) {
  const m = (by1 - by0) / Hm;
  const vx = (bx0 + bx1) / 2 + vxShift * m;
  const vy = by1 - eye * m;
  const s = (z) => D / (D - z);
  const P = (X, z, h) => {
    const k = s(z);
    return [vx + X * m * k, vy + (eye - h) * m * k];
  };
  const xl = (bx0 - vx) / m, xr = (bx1 - vx) / m;
  const zmax = D * (1 - 1 / ((H - vy) / (eye * m)));
  const API = { W, H, m, vx, vy, P, s, xl, xr, Hm, eye, D, zmax, bx0, bx1, by0, by1 };

  API.shell = ({ wall, floor, ceil, sideL, sideR }) => {
    const Z = D * 0.9;
    let o = `<rect width="${W}" height="${H}" fill="${wall}"/>`;
    o += poly([P(xl, 0, Hm), P(xr, 0, Hm), P(xr, Z, Hm), P(xl, Z, Hm)], ceil);
    o += poly([P(xl, 0, 0), P(xr, 0, 0), P(xr, Z, 0), P(xl, Z, 0)], floor);
    o += poly([P(xl, 0, 0), P(xl, 0, Hm), P(xl, Z, Hm), P(xl, Z, 0)], sideL ?? shade(wall, -0.08));
    o += poly([P(xr, 0, 0), P(xr, 0, Hm), P(xr, Z, Hm), P(xr, Z, 0)], sideR ?? shade(wall, -0.16));
    o += poly([P(xl, 0, 0), P(xl, 0, Hm), P(xr, 0, Hm), P(xr, 0, 0)], wall);
    return o;
  };
  /** wood floor planks */
  API.planks = ({ w = 0.18, base = "#b98a55", seed = 1, joint = 0.22 }) => {
    const r = rng(seed);
    let o = "";
    for (let X = Math.floor(xl / w) * w - w * 2; X < xr + w * 2; X += w) {
      const t = (r() - 0.5) * 0.16;
      o += poly([P(X, 0, 0), P(X + w, 0, 0), P(X + w, D * 0.9, 0), P(X, D * 0.9, 0)], shade(base, t));
      let z = r() * 0.9;
      while (z < D * 0.8) {
        const a = P(X, z, 0), b = P(X + w, z, 0);
        o += `<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="#2a2112" stroke-opacity="0.16" stroke-width="1.2"/>`;
        z += 0.7 + r() * 1.5;
      }
    }
    for (let X = Math.floor(xl / w) * w - w * 2; X < xr + w * 2; X += w) {
      const a = P(X, 0, 0), b = P(X, D * 0.9, 0);
      o += `<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="#2a2112" stroke-opacity="${joint}" stroke-width="1.1"/>`;
    }
    return o;
  };
  API.tiles = ({ size = 0.8, base = "#d9d0c0", seed = 2 }) => {
    const r = rng(seed);
    let o = "";
    for (let X = Math.floor(xl / size) * size - size; X < xr + size; X += size) {
      for (let z = 0; z < D * 0.85; z += size) {
        o += poly([P(X, z, 0), P(X + size, z, 0), P(X + size, z + size, 0), P(X, z + size, 0)], shade(base, (r() - 0.5) * 0.1), `stroke="#2a2112" stroke-opacity="0.12" stroke-width="1.2"`);
      }
    }
    return o;
  };
  API.box = ({ x: [a, b], z: [z0, z1], h, hb = 0, c, shadow = true, topc }) => {
    let o = "";
    if (shadow && hb === 0) {
      o += poly([P(a - 0.1, z0, 0), P(b + 0.35, z0, 0), P(b + 0.45, z1 + 0.1, 0), P(a - 0.1, z1 + 0.1, 0)], "#1c1408", `opacity="0.28" filter="url(#b8)"`);
    }
    if (h < eye) o += poly([P(a, z0, h), P(b, z0, h), P(b, z1, h), P(a, z1, h)], topc ?? shade(c, 0.22));
    if (hb > eye) o += poly([P(a, z0, hb), P(b, z0, hb), P(b, z1, hb), P(a, z1, hb)], shade(c, -0.2));
    if (b <= 0) o += poly([P(b, z0, hb), P(b, z1, hb), P(b, z1, h), P(b, z0, h)], shade(c, -0.24));
    if (a >= 0) o += poly([P(a, z0, hb), P(a, z1, hb), P(a, z1, h), P(a, z0, h)], shade(c, -0.24));
    o += poly([P(a, z1, hb), P(b, z1, hb), P(b, z1, h), P(a, z1, h)], c);
    return o;
  };
  API.cyl = ({ x, z, r, h, hb = 0, c, shadow = true }) => {
    const k = s(z), cx = vx + x * m * k, rx = r * m * k;
    const dist = D - z;
    const ry = rx * Math.min(0.5, Math.abs(eye - h) / dist);
    const yt = vy + (eye - h) * m * k, yb = vy + (eye - hb) * m * k;
    const ryb = rx * Math.min(0.5, Math.abs(eye - hb) / dist);
    let o = "";
    if (shadow && hb === 0) o += `<ellipse cx="${n1(cx + rx * 0.4)}" cy="${n1(yb)}" rx="${n1(rx * 1.5)}" ry="${n1(ryb * 1.3)}" fill="#1c1408" opacity="0.25" filter="url(#b8)"/>`;
    o += `<path d="M${n1(cx - rx)},${n1(yt)} L${n1(cx - rx)},${n1(yb)} A${n1(rx)},${n1(ryb)} 0 0 0 ${n1(cx + rx)},${n1(yb)} L${n1(cx + rx)},${n1(yt)} Z" fill="${shade(c, -0.12)}"/>`;
    o += `<ellipse cx="${n1(cx)}" cy="${n1(yt)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${shade(c, 0.2)}"/>`;
    return o;
  };
  API.wallRect = (x0, x1, h0, h1, fill, extra = "", z = 0) => poly([P(x0, z, h0), P(x1, z, h0), P(x1, z, h1), P(x0, z, h1)], fill, extra);
  API.lwall = (z0, z1, h0, h1, fill, extra = "") => poly([P(xl, z0, h0), P(xl, z1, h0), P(xl, z1, h1), P(xl, z0, h1)], fill, extra);
  API.rwall = (z0, z1, h0, h1, fill, extra = "") => poly([P(xr, z0, h0), P(xr, z1, h0), P(xr, z1, h1), P(xr, z0, h1)], fill, extra);
  API.flat = (x0, x1, z0, z1, fill, extra = "") => poly([P(x0, z0, 0.005), P(x1, z0, 0.005), P(x1, z1, 0.005), P(x0, z1, 0.005)], fill, extra);
  API.patch = (x0, x1, z0, z1, skew, op = 0.5) =>
    poly([P(x0, z0, 0.01), P(x1, z0, 0.01), P(x1 + skew, z1, 0.01), P(x0 + skew, z1, 0.01)], "#fff1c4", `opacity="${op}" filter="url(#b8)"`);
  /** arched window on back wall */
  API.arch = (x0, x1, h0, h1, { frame = "#f4efe4", bars = 2, glow = true } = {}) => {
    const a = P(x0, 0, h0), b = P(x1, 0, h0), c = P(x1, 0, h1), d = P(x0, 0, h1);
    const w = b[0] - a[0], rr = w / 2, top = d[1] + rr;
    const pathD = `M${n1(a[0])},${n1(a[1])} L${n1(a[0])},${n1(top)} A${n1(rr)},${n1(rr)} 0 0 1 ${n1(b[0])},${n1(top)} L${n1(b[0])},${n1(b[1])} Z`;
    let o = `<path d="${pathD}" fill="url(#win)"/>`;
    if (glow) o += `<path d="${pathD}" fill="#fff6d8" opacity="0.6" filter="url(#b20)"/>`;
    for (let i = 1; i <= bars; i++) {
      const x = a[0] + (w * i) / (bars + 1);
      o += `<line x1="${n1(x)}" y1="${n1(a[1])}" x2="${n1(x)}" y2="${n1(top - rr * 0.6)}" stroke="${frame}" stroke-width="${n1(w * 0.014)}"/>`;
    }
    o += `<path d="${pathD}" fill="none" stroke="${frame}" stroke-width="${n1(w * 0.03)}"/>`;
    return o;
  };
  API.pendant = ({ x, z, drop = 0.9, r = 0.18, c = "#f1e6d0", glow = true }) => {
    const k = s(z), cx = vx + x * m * k;
    const yTop = P(x, z, Hm)[1], yLamp = P(x, z, Hm - drop)[1], rx = r * m * k;
    let o = `<line x1="${n1(cx)}" y1="${n1(yTop)}" x2="${n1(cx)}" y2="${n1(yLamp)}" stroke="#2a2112" stroke-width="${n1(2 * k)}"/>`;
    if (glow) o += `<circle cx="${n1(cx)}" cy="${n1(yLamp + rx * 0.5)}" r="${n1(rx * 2.6)}" fill="#ffe3a0" opacity="0.32" filter="url(#b20)"/>`;
    o += `<path d="M${n1(cx - rx)},${n1(yLamp + rx * 0.7)} A${n1(rx)},${n1(rx * 0.9)} 0 0 1 ${n1(cx + rx)},${n1(yLamp + rx * 0.7)} Z" fill="${c}"/>`;
    o += `<ellipse cx="${n1(cx)}" cy="${n1(yLamp + rx * 0.7)}" rx="${n1(rx)}" ry="${n1(rx * 0.16)}" fill="#fff0c0"/>`;
    return o;
  };
  API.frame = (x0, x1, h0, h1, { c = "#e9dcc6", art = "arch", z = 0.02, accent = "#F5AE02", deep = "#61530E" }) => {
    let o = API.wallRect(x0, x1, h0, h1, "#2a2112", `opacity="0.2" filter="url(#b3)"`, z);
    o += API.wallRect(x0, x1, h0, h1, "#f6f1e6", `stroke="#39372F" stroke-width="3"`, z);
    const A = P(x0, z, h0), B = P(x1, z, h1);
    const w = B[0] - A[0], hh = A[1] - B[1], px = A[0], py = B[1];
    if (art === "arch") {
      o += `<path d="M${n1(px + w * 0.2)},${n1(py + hh * 0.85)} L${n1(px + w * 0.2)},${n1(py + hh * 0.45)} A${n1(w * 0.3)},${n1(w * 0.3)} 0 0 1 ${n1(px + w * 0.8)},${n1(py + hh * 0.45)} L${n1(px + w * 0.8)},${n1(py + hh * 0.85)} Z" fill="${deep}"/>`;
      o += `<circle cx="${n1(px + w * 0.5)}" cy="${n1(py + hh * 0.38)}" r="${n1(w * 0.1)}" fill="${accent}"/>`;
    } else if (art === "bands") {
      [0.2, 0.4, 0.6].forEach((t, i) => (o += `<rect x="${n1(px + w * 0.15)}" y="${n1(py + hh * (0.18 + t * 0.7))}" width="${n1(w * 0.7)}" height="${n1(hh * 0.12)}" fill="${[deep, accent, "#c9b79a"][i]}"/>`));
    } else {
      o += `<circle cx="${n1(px + w * 0.5)}" cy="${n1(py + hh * 0.5)}" r="${n1(w * 0.3)}" fill="${c}"/><circle cx="${n1(px + w * 0.5)}" cy="${n1(py + hh * 0.5)}" r="${n1(w * 0.14)}" fill="${deep}"/>`;
    }
    return o;
  };
  API.slats = (x0, x1, h0, h1, { c = "#a97a4a", gap = 0.075, seed = 3, z = 0 } = {}) => {
    const r = rng(seed);
    let o = API.wallRect(x0, x1, h0, h1, shade(c, -0.35), "", z);
    for (let X = x0; X < x1 - 0.02; X += gap) {
      o += API.wallRect(X + 0.008, X + gap - 0.012, h0, h1, shade(c, (r() - 0.5) * 0.14), "", z);
    }
    return o;
  };
  API.chair = ({ x, z, c = "#c8b08a", back = true, w = 0.46, facing = "front" }) => {
    let o = API.box({ x: [x - w / 2, x + w / 2], z: [z - 0.22, z + 0.22], h: 0.46, hb: 0.42, c });
    o += API.box({ x: [x - w / 2 + 0.02, x - w / 2 + 0.06], z: [z + 0.16, z + 0.2], h: 0.42, c: shade(c, -0.3), shadow: false });
    o += API.box({ x: [x + w / 2 - 0.06, x + w / 2 - 0.02], z: [z + 0.16, z + 0.2], h: 0.42, c: shade(c, -0.3), shadow: false });
    if (back) o += API.box({ x: [x - w / 2, x + w / 2], z: [z - 0.24, z - 0.2], h: 0.9, hb: 0.46, c: shade(c, -0.05), shadow: false });
    return o;
  };
  return API;
}

/* ---- scene vocabulary --------------------------------------------------- */
const PAL = {
  ivory: "#f1e9da", sand: "#e7ddce", oak: "#b98a55", walnut: "#7a5230", olive: "#61530E", yellow: "#F5AE02",
  charcoal: "#39372F", linen: "#d8c8aa", clay: "#c28a62", sage: "#8b8a5a", stone: "#d7cfc0",
};

function sofa(R, { x, z, w = 2.3, c = PAL.linen, cushions = [PAL.olive, PAL.yellow] }) {
  let o = R.box({ x: [x - w / 2, x + w / 2], z: [z - 0.5, z + 0.4], h: 0.42, c: shade(c, -0.05) });
  o += R.box({ x: [x - w / 2, x + w / 2], z: [z - 0.5, z - 0.22], h: 0.88, hb: 0.42, c, shadow: false });
  o += R.box({ x: [x - w / 2 - 0.16, x - w / 2], z: [z - 0.5, z + 0.4], h: 0.62, c: shade(c, -0.04), shadow: false });
  o += R.box({ x: [x + w / 2, x + w / 2 + 0.16], z: [z - 0.5, z + 0.4], h: 0.62, c: shade(c, -0.04), shadow: false });
  o += R.box({ x: [x - w / 2 + 0.05, x + w / 2 - 0.05], z: [z - 0.2, z + 0.4], h: 0.52, hb: 0.42, c: shade(c, 0.08), shadow: false });
  cushions.forEach((cc, i) => (o += R.box({ x: [x - w / 2 + 0.2 + i * (w - 0.7), x - w / 2 + 0.6 + i * (w - 0.7)], z: [z - 0.2, z - 0.05], h: 0.78, hb: 0.5, c: cc, shadow: false })));
  return o;
}
function floorLamp(R, { x, z, h = 1.6, c = "#f1e6d0" }) {
  const k = R.s(z), cx = R.vx + x * R.m * k;
  const top = R.P(x, z, h), bot = R.P(x, z, 0), rx = 0.17 * R.m * k;
  return `<ellipse cx="${n1(cx)}" cy="${n1(top[1])}" rx="${n1(rx * 3)}" ry="${n1(rx * 3)}" fill="#ffe3a0" opacity="0.3" filter="url(#b20)"/>
  <line x1="${n1(cx)}" y1="${n1(top[1])}" x2="${n1(cx)}" y2="${n1(bot[1])}" stroke="#2a2112" stroke-width="${n1(3 * k)}"/>
  <path d="M${n1(cx - rx)},${n1(top[1] + rx)} L${n1(cx - rx * 0.6)},${n1(top[1] - rx)} L${n1(cx + rx * 0.6)},${n1(top[1] - rx)} L${n1(cx + rx)},${n1(top[1] + rx)} Z" fill="${c}"/>
  <ellipse cx="${n1(cx)}" cy="${n1(bot[1])}" rx="${n1(rx * 0.8)}" ry="${n1(rx * 0.2)}" fill="#2a2112"/>`;
}
const vase = (R, { x, z, h0, c = PAL.clay, r = 0.07, h = 0.28 }) => R.cyl({ x, z, r, h: h0 + h, hb: h0, c, shadow: false });

/* ---------------------------------------------------------------- scenes */
const scenes = {};

scenes.livingHero = ({ W = 2400, H = 1500 } = {}) => {
  const R = room({ W, H, bx0: W * 0.1, bx1: W * 0.9, by0: H * 0.1, by1: H * 0.68, vxShift: -0.35 });
  let o = R.shell({ wall: "#efe6d4", floor: PAL.oak, ceil: "#f6f0e4", sideL: "#e6dbc6", sideR: "#dccfb6" });
  o += R.planks({ base: PAL.oak, seed: 4 });
  // left wall: tall window bay
  o += R.lwall(1.2, 4.6, 0.25, 2.55, "url(#win)");
  o += R.lwall(1.2, 4.6, 0.25, 2.55, "#fff6d8", `opacity=".55" filter="url(#b20)"`);
  [2.35, 3.5].forEach((z) => (o += R.lwall(z - 0.025, z + 0.025, 0.25, 2.55, "#f4efe4")));
  o += R.lwall(1.2, 4.6, 1.4, 1.43, "#f4efe4");
  // light patches
  o += R.patch(-3.9, -3.1, 1.2, 2.7, 1.9, 0.6) + R.patch(-3.9, -3.1, 2.8, 4.6, 2.2, 0.55);
  // back wall: slat panel + arch niche + frames
  o += R.slats(R.xl + 1.0, R.xl + 2.9, 0, 2.6, { c: PAL.oak, seed: 5 });
  o += R.arch(0.4, 1.5, 0, 2.1, { bars: 1 });
  o += R.frame(-1.5, -0.7, 1.15, 2.05, { art: "arch" });
  o += R.frame(2.35, 3.1, 1.3, 2.1, { art: "bands" });
  // console
  o += R.box({ x: [-1.7, -0.5], z: [0, 0.38], h: 0.78, c: PAL.walnut });
  o += vase(R, { x: -1.35, z: 0.2, h0: 0.78 }) + vase(R, { x: -0.9, z: 0.2, h0: 0.78, c: PAL.olive, r: 0.055, h: 0.4 });
  // rug
  o += R.flat(-1.7, 1.9, 1.5, 4.3, "#d9c9a8", `stroke="#b9a47c" stroke-width="3"`);
  o += R.flat(-1.4, 1.6, 1.8, 4.0, "#c5af85", `opacity=".35"`);
  // furniture
  o += sofa(R, { x: 0.25, z: 1.15, w: 2.5, c: "#d3c3a3", cushions: [PAL.olive, PAL.yellow] });
  o += R.cyl({ x: 0.2, z: 2.7, r: 0.55, h: 0.38, c: "#7a5230" });
  o += R.cyl({ x: 0.1, z: 2.65, r: 0.1, h: 0.5, hb: 0.38, c: PAL.clay, shadow: false });
  o += R.box({ x: [2.3, 2.9], z: [1.1, 1.8], h: 0.62, c: PAL.sage });
  o += R.box({ x: [2.35, 2.85], z: [1.3, 1.7], h: 0.92, hb: 0.62, c: shade(PAL.sage, -0.05), shadow: false });
  o += floorLamp(R, { x: -1.9, z: 0.9, h: 1.7 });
  o += R.pendant({ x: 0.3, z: 2.4, drop: 1.0, r: 0.26 });
  o += R.pendant({ x: 1.3, z: 2.4, drop: 0.7, r: 0.2 });
  return wrap(W, H, "", o);
};

scenes.living02 = ({ W = 2400, H = 1600 } = {}) => {
  const R = room({ W, H, bx0: W * 0.08, bx1: W * 0.92, by0: H * 0.1, by1: H * 0.7, vxShift: 0.4 });
  let o = R.shell({ wall: "#e9dfcb", floor: PAL.oak, ceil: "#f4eee2", sideL: "#ddd0b8", sideR: "#d2c4a8" });
  o += R.planks({ base: "#a9794a", seed: 9, w: 0.2 });
  // feature wall (right of centre): walnut panel with niches and tv-less shelving
  o += R.wallRect(0.2, 3.4, 0, 2.9, shade(PAL.walnut, 0.05));
  for (let i = 0; i < 4; i++) o += R.wallRect(0.5 + i * 0.75, 1.1 + i * 0.75, 0.5, 2.3, "#e9dfcb", `opacity=".0"`);
  o += R.wallRect(0.5, 3.1, 1.2, 1.26, "#f1e9da") + R.wallRect(0.5, 3.1, 1.9, 1.96, "#f1e9da");
  o += vase(R, { x: 0.9, z: 0.05, h0: 1.26, c: PAL.olive, h: 0.46 }) + vase(R, { x: 1.7, z: 0.05, h0: 1.26 }) + vase(R, { x: 2.5, z: 0.05, h0: 1.26, c: PAL.yellow, r: 0.06, h: 0.3 });
  o += vase(R, { x: 1.3, z: 0.05, h0: 1.96, c: PAL.linen, h: 0.3 }) + vase(R, { x: 2.8, z: 0.05, h0: 1.96, c: PAL.clay, h: 0.38 });
  o += R.box({ x: [0.2, 3.4], z: [0, 0.45], h: 0.5, c: "#8a5e3a" });
  // left: stone clad wall + arch opening to daylight
  o += R.arch(R.xl + 0.5, R.xl + 1.7, 0, 2.35, { bars: 2 });
  o += R.arch(R.xl + 1.95, R.xl + 3.15, 0, 2.35, { bars: 2 });
  o += R.patch(R.xl + 0.5, R.xl + 1.7, 0.3, 2.4, 1.4, 0.55) + R.patch(R.xl + 1.95, R.xl + 3.15, 0.3, 2.6, 1.4, 0.5);
  o += R.flat(-2.0, 2.2, 1.7, 4.4, "#cdbd9c");
  o += sofa(R, { x: -0.5, z: 3.3, w: 2.2, c: "#bda987", cushions: [PAL.yellow, "#f1e9da"] });
  o += R.box({ x: [-1.9, -1.0], z: [1.6, 2.5], h: 0.46, c: PAL.olive });
  o += R.box({ x: [1.2, 2.3], z: [1.8, 2.6], h: 0.46, c: "#c9b28a" });
  o += R.cyl({ x: 0.1, z: 2.2, r: 0.6, h: 0.36, c: "#2f2b24" });
  o += R.pendant({ x: 0.1, z: 2.2, drop: 1.1, r: 0.3, c: "#f6efe0" });
  return wrap(W, H, "", o);
};

scenes.bedroom = ({ W = 1600, H = 2000 } = {}) => {
  const R = room({ W, H, bx0: W * 0.06, bx1: W * 0.94, by0: H * 0.1, by1: H * 0.66, eye: 1.35, D: 7 });
  let o = R.shell({ wall: "#ece1cd", floor: PAL.oak, ceil: "#f5efe3", sideL: "#e0d3bb", sideR: "#d3c5aa" });
  o += R.planks({ base: "#b4824f", seed: 12 });
  o += R.slats(-1.55, 1.55, 0, 2.5, { c: "#9a6c40", seed: 8, gap: 0.09 });
  o += R.wallRect(-1.55, 1.55, 1.9, 2.5, "#2a2112", `opacity=".12"`);
  // window on right wall with sheer curtain
  o += R.rwall(1.0, 4.2, 0.3, 2.5, "url(#win)") + R.rwall(1.0, 4.2, 0.3, 2.5, "#fff6d8", `opacity=".5" filter="url(#b20)"`);
  for (let z = 1.0; z < 4.2; z += 0.4) o += R.rwall(z, z + 0.2, 0, 2.7, "#efe6d4", `opacity=".6"`);
  o += R.patch(2.6, 3.4, 1.6, 3.6, -2.2, 0.55);
  o += R.flat(-1.9, 1.9, 0.6, 3.6, "#d6c7a8");
  // bed
  o += R.box({ x: [-1.1, 1.1], z: [0.1, 2.3], h: 0.36, c: "#6d5a2c" });
  o += R.box({ x: [-1.08, 1.08], z: [0.3, 2.28], h: 0.62, hb: 0.36, c: "#f3ece0", shadow: false });
  o += R.box({ x: [-1.08, 1.08], z: [1.3, 2.3], h: 0.64, hb: 0.5, c: PAL.olive, shadow: false });
  o += R.box({ x: [-0.95, -0.15], z: [0.28, 0.65], h: 0.78, hb: 0.6, c: "#fbf6ec", shadow: false });
  o += R.box({ x: [0.15, 0.95], z: [0.28, 0.65], h: 0.78, hb: 0.6, c: "#fbf6ec", shadow: false });
  o += R.box({ x: [-0.3, 0.3], z: [1.6, 1.95], h: 0.7, hb: 0.64, c: PAL.yellow, shadow: false });
  // bedside
  o += R.box({ x: [-1.9, -1.35], z: [0.1, 0.55], h: 0.5, c: PAL.walnut });
  o += R.box({ x: [1.35, 1.9], z: [0.1, 0.55], h: 0.5, c: PAL.walnut });
  o += R.cyl({ x: -1.62, z: 0.32, r: 0.12, h: 0.88, hb: 0.5, c: "#f6efe0", shadow: false });
  o += R.cyl({ x: 1.62, z: 0.32, r: 0.12, h: 0.88, hb: 0.5, c: "#f6efe0", shadow: false });
  o += R.pendant({ x: -1.6, z: 0.32, drop: 1.6, r: 0.14 });
  o += R.pendant({ x: 1.6, z: 0.32, drop: 1.6, r: 0.14 });
  o += R.box({ x: [-1.2, 1.2], z: [2.45, 2.85], h: 0.42, c: "#cbb691" });
  return wrap(W, H, "", o);
};

scenes.dining = ({ W = 2400, H = 1600 } = {}) => {
  const R = room({ W, H, bx0: W * 0.08, bx1: W * 0.92, by0: H * 0.1, by1: H * 0.68, vxShift: 0 });
  let o = R.shell({ wall: "#eee4d1", floor: PAL.oak, ceil: "#f6f0e4", sideL: "#e3d7c0", sideR: "#d9ccb2" });
  o += R.planks({ base: "#b0804f", seed: 21, w: 0.22 });
  o += R.arch(-1.1, 1.1, 0, 2.5, { bars: 2 });
  o += R.arch(-3.0, -1.5, 0, 2.2, { bars: 1 });
  o += R.arch(1.5, 3.0, 0, 2.2, { bars: 1 });
  o += R.patch(-1.1, 1.1, 0.2, 4, 0.2, 0.5);
  o += R.box({ x: [-2.2, 2.2], z: [0, 0.45], h: 0.8, c: PAL.walnut });
  o += vase(R, { x: -1.2, z: 0.2, h0: 0.8, h: 0.42 }) + vase(R, { x: 1.4, z: 0.2, h0: 0.8, c: PAL.olive, h: 0.3, r: 0.1 });
  o += R.flat(-1.5, 1.5, 1.4, 5.2, "#d4c3a0");
  // table
  const tz0 = 1.9, tz1 = 4.4;
  [-1.0, 1.0].forEach((sx) => [tz0 + 0.1, tz1 - 0.1].forEach((tz) => (o += R.box({ x: [sx - 0.04, sx + 0.04], z: [tz - 0.04, tz + 0.04], h: 0.74, c: "#4b3320", shadow: false }))));
  o += R.box({ x: [-1.25, 1.25], z: [tz0, tz1], h: 0.76, hb: 0.72, c: "#9b6c40" });
  for (let i = 0; i < 4; i++) {
    const z = tz0 + 0.4 + i * 0.58;
    o += R.chair({ x: -1.55, z, c: "#c9b08a", back: false, w: 0.44 });
    o += R.chair({ x: 1.55, z, c: "#c9b08a", back: false, w: 0.44 });
  }
  o += R.chair({ x: 0, z: tz0 - 0.4, c: PAL.olive });
  o += vase(R, { x: 0, z: 3.1, h0: 0.76, c: PAL.linen, h: 0.22, r: 0.08 });
  [-0.7, 0, 0.7].forEach((x, i) => (o += R.pendant({ x, z: 3.1, drop: 1.25 + (i === 1 ? 0.25 : 0), r: 0.2 })));
  return wrap(W, H, "", o);
};

scenes.kitchen = ({ W = 1600, H = 2000 } = {}) => {
  const R = room({ W, H, bx0: W * 0.04, bx1: W * 0.96, by0: H * 0.08, by1: H * 0.68, eye: 1.45, D: 7.5 });
  let o = R.shell({ wall: "#ece3d1", floor: "#d4cab7", ceil: "#f6f1e6", sideL: "#e0d5bf", sideR: "#d6c9af" });
  o += R.tiles({ base: "#d6cdbb", size: 0.75, seed: 3 });
  // tall + base cabinets back wall
  o += R.box({ x: [R.xl + 0.2, -0.1], z: [0, 0.6], h: 2.5, c: "#a37448", shadow: false });
  for (let i = 0; i < 2; i++) o += R.wallRect(R.xl + 0.25 + i * 0.95, R.xl + 1.1 + i * 0.95, 0.15, 2.4, "#2a2112", `opacity=".1"`, 0.62);
  o += R.box({ x: [-0.1, 3.2], z: [0, 0.62], h: 0.9, c: "#b58558" });
  o += R.box({ x: [-0.1, 3.2], z: [0, 0.64], h: 0.93, hb: 0.9, c: "#e6dccb", shadow: false });
  o += R.wallRect(-0.1, 3.2, 0.93, 1.5, "#e6dccb");
  o += R.box({ x: [0.2, 3.0], z: [0.02, 0.36], h: 2.3, hb: 1.55, c: "#a37448", shadow: false });
  o += R.wallRect(0.85, 1.65, 1.5, 1.52, "#fff1c4", `filter="url(#b3)"`);
  // window
  o += R.arch(-3.4, -1.7, 0.9, 2.5, { bars: 1 });
  o += R.patch(-3.4, -1.7, 0.4, 3.0, 1.6, 0.5);
  // island
  o += R.box({ x: [-1.3, 1.7], z: [2.2, 3.15], h: 0.9, c: "#b58558" });
  o += R.box({ x: [-1.38, 1.78], z: [2.15, 3.3], h: 0.94, hb: 0.9, c: "#ece6da", shadow: false });
  [-0.8, 0.2, 1.2].forEach((x) => {
    o += R.cyl({ x, z: 3.85, r: 0.19, h: 0.66, hb: 0.0, c: PAL.olive });
  });
  [-0.8, 0.5].forEach((x, i) => (o += R.pendant({ x, z: 2.7, drop: 1.2, r: 0.18, c: i ? "#f1e6d0" : "#e9d9ba" })));
  o += vase(R, { x: 0.6, z: 2.7, h0: 0.94, c: PAL.yellow, h: 0.16, r: 0.08 });
  return wrap(W, H, "", o);
};

scenes.niche = ({ W = 1600, H = 2000 } = {}) => {
  // close-up: shelving niche, no perspective
  const r = rng(11);
  let o = `<rect width="${W}" height="${H}" fill="#e3d6bd"/>`;
  o += `<rect x="130" y="120" width="${W - 260}" height="${H - 240}" fill="#8f6339"/>`;
  const cols = 2, rows = 3, gx = 130 + 40, gy = 120 + 40, cw = (W - 260 - 40 * (cols + 1)) / cols, rh = (H - 240 - 40 * (rows + 1)) / rows;
  const things = [
    (x, y, w) => `<rect x="${x + w * 0.1}" y="${y - 250}" width="${w * 0.22}" height="250" fill="${PAL.olive}"/><rect x="${x + w * 0.34}" y="${y - 210}" width="${w * 0.18}" height="210" fill="${PAL.yellow}"/><rect x="${x + w * 0.54}" y="${y - 300}" width="${w * 0.2}" height="300" fill="#d3c3a3"/>`,
    (x, y, w) => `<ellipse cx="${x + w * 0.5}" cy="${y - 150}" rx="${w * 0.17}" ry="150" fill="#c28a62"/><ellipse cx="${x + w * 0.5}" cy="${y - 300}" rx="${w * 0.05}" ry="25" fill="#c28a62"/>`,
    (x, y, w) => `<path d="M${x + w * 0.2},${y} L${x + w * 0.2},${y - 220} A${w * 0.3},${w * 0.3} 0 0 1 ${x + w * 0.8},${y - 220} L${x + w * 0.8},${y} Z" fill="#f1e9da" stroke="#39372F" stroke-width="5"/><circle cx="${x + w * 0.5}" cy="${y - 250}" r="${w * 0.09}" fill="${PAL.yellow}"/>`,
    (x, y, w) => `<circle cx="${x + w * 0.5}" cy="${y - w * 0.22}" r="${w * 0.22}" fill="#f6efe0"/><rect x="${x + w * 0.38}" y="${y - 20}" width="${w * 0.24}" height="20" fill="#39372F"/>`,
  ];
  for (let ri = 0; ri < rows; ri++) {
    for (let ci = 0; ci < cols; ci++) {
      const x = gx + ci * (cw + 40), y = gy + ri * (rh + 40);
      o += `<rect x="${x}" y="${y}" width="${cw}" height="${rh}" fill="#efe6d4"/>`;
      o += `<rect x="${x}" y="${y}" width="${cw}" height="${rh}" fill="url(#shelfShade)"/>`;
      o += `<rect x="${x}" y="${y + rh - 22}" width="${cw}" height="22" fill="#b58a5c"/>`;
      o += things[Math.floor(r() * things.length)](x, y + rh - 22, cw);
    }
  }
  o += `<rect x="${gx - 40}" y="${gy + rh}" width="${W - 260 + 0}" height="3" fill="#ffd98a" opacity=".6" filter="url(#b3)"/>`;
  const defs = `<linearGradient id="shelfShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2112" stop-opacity=".35"/><stop offset=".25" stop-color="#2a2112" stop-opacity="0"/></linearGradient>`;
  return wrap(W, H, defs, o);
};

/* -------------------------------------------------- commercial interiors */
scenes.reception = ({ W = 2400, H = 1600 } = {}) => {
  const R = room({ W, H, bx0: W * 0.08, bx1: W * 0.92, by0: H * 0.1, by1: H * 0.68, eye: 1.5, D: 9, vxShift: 0.2 });
  let o = R.shell({ wall: "#e9e0cf", floor: "#cfc5b2", ceil: "#f4efe5", sideL: "#ded2bb", sideR: "#d3c6ac" });
  o += R.tiles({ base: "#d0c7b4", size: 1.0, seed: 6 });
  o += R.slats(R.xl + 0.6, R.xl + 4.8, 0, 2.7, { c: PAL.oak, seed: 4, gap: 0.12 });
  o += R.wallRect(0.2, 3.2, 0.3, 2.6, "#f6f1e6");
  o += `<circle cx="${n1(R.P(1.7, 0, 1.6)[0])}" cy="${n1(R.P(1.7, 0, 1.6)[1])}" r="${n1(R.m * 0.5)}" fill="${PAL.olive}"/>`;
  [0, 1, 2, 3].forEach((i) => { o += `<circle cx="${n1(R.P(1.7, 0, 1.6)[0])}" cy="${n1(R.P(1.7, 0, 1.6)[1])}" r="${n1(R.m * (0.2 + i * 0.08))}" fill="none" stroke="${PAL.yellow}" stroke-width="3" opacity="${0.9 - i * 0.18}"/>`; });
  o += R.wallRect(R.xl + 5.2, R.xl + 5.5, 0, 2.7, "#fff1c4", `opacity=".8" filter="url(#b3)"`);
  // linear ceiling lights
  [-2.5, 0, 2.5].forEach((x) => (o += poly([R.P(x - 0.06, 0.4, R.Hm - 0.01), R.P(x + 0.06, 0.4, R.Hm - 0.01), R.P(x + 0.06, 6, R.Hm - 0.01), R.P(x - 0.06, 6, R.Hm - 0.01)], "#fffbe8", `filter="url(#b3)"`)));
  // desk
  o += R.box({ x: [-2.3, 1.0], z: [1.8, 2.8], h: 1.05, c: shade(PAL.oak, -0.05) });
  for (let X = -2.3; X < 1.0; X += 0.12) o += R.wallRect(X, X + 0.015, 0, 0.0, "#000", "", 0);
  o += R.box({ x: [-2.38, 1.08], z: [1.75, 2.9], h: 1.1, hb: 1.04, c: "#ebe5d8", shadow: false });
  o += R.box({ x: [-1.2, -0.55], z: [2.0, 2.3], h: 1.45, hb: 1.1, c: "#2f2b24", shadow: false });
  // lounge seating
  o += R.box({ x: [1.9, 3.3], z: [2.3, 3.2], h: 0.42, c: "#b9a584" });
  o += R.box({ x: [1.9, 3.3], z: [2.3, 2.55], h: 0.8, hb: 0.42, c: PAL.olive, shadow: false });
  o += R.cyl({ x: 2.2, z: 3.9, r: 0.45, h: 0.4, c: "#2f2b24" });
  o += R.cyl({ x: -3.2, z: 2.2, r: 0.38, h: 0.42, c: PAL.yellow });
  return wrap(W, H, "", o);
};

scenes.meeting = ({ W = 2400, H = 1600 } = {}) => {
  const R = room({ W, H, bx0: W * 0.12, bx1: W * 0.88, by0: H * 0.1, by1: H * 0.66, eye: 1.4, D: 9, vxShift: 0 });
  let o = R.shell({ wall: "#ebe2d0", floor: "#a58053", ceil: "#f5f0e5", sideL: "#e1d5bd", sideR: "#d6c9af" });
  o += R.planks({ base: "#a98154", seed: 33, w: 0.24 });
  o += R.slats(-2.4, 2.4, 0, 2.7, { c: "#8d6439", seed: 6, gap: 0.14 });
  o += R.wallRect(-1.6, 1.6, 0.9, 2.2, "#2f2b24");
  o += R.wallRect(-1.6, 1.6, 0.9, 2.2, "#4a5560", `opacity=".35"`);
  o += R.lwall(0.8, 7, 0.0, 2.75, "url(#win)") + R.lwall(0.8, 7, 0.0, 2.75, "#fff6d8", `opacity=".4" filter="url(#b20)"`);
  for (let z = 1.2; z < 7; z += 1.3) o += R.lwall(z - 0.03, z + 0.03, 0, 2.75, "#4a4636");
  o += R.patch(-3.0, -2.0, 1.5, 4.5, 2.0, 0.45);
  o += R.flat(-1.7, 1.7, 1.2, 5.8, "#cfc2a4");
  o += R.box({ x: [-0.8, 0.8], z: [1.8, 5.2], h: 0.75, hb: 0.7, c: "#e8dfcc" });
  o += R.box({ x: [-0.7, 0.7], z: [1.9, 5.1], h: 0.7, c: "#3b362c", shadow: false });
  for (let i = 0; i < 4; i++) {
    const z = 2.3 + i * 0.85;
    o += R.chair({ x: -1.25, z, c: i % 2 ? PAL.olive : "#3a362c", back: false });
    o += R.chair({ x: 1.25, z, c: i % 2 ? "#3a362c" : PAL.olive, back: false });
  }
  o += R.chair({ x: 0, z: 1.3, c: PAL.olive });
  [2.4, 3.8].forEach((z) => (o += poly([R.P(-0.9, z, R.Hm - 0.02), R.P(0.9, z, R.Hm - 0.02), R.P(0.9, z + 0.12, R.Hm - 0.02), R.P(-0.9, z + 0.12, R.Hm - 0.02)], "#fffbe8", `filter="url(#b3)"`)));
  return wrap(W, H, "", o);
};

scenes.workspace = ({ W = 2400, H = 1600 } = {}) => {
  const R = room({ W, H, bx0: W * 0.06, bx1: W * 0.94, by0: H * 0.1, by1: H * 0.68, eye: 1.5, D: 11, vxShift: -0.3 });
  let o = R.shell({ wall: "#ece3d1", floor: "#b8956a", ceil: "#f6f1e6", sideL: "#e2d6bf", sideR: "#d7caaf" });
  o += R.planks({ base: "#b6905f", seed: 50, w: 0.2, joint: 0.12 });
  o += R.wallRect(R.xl + 0.3, R.xl + 4.2, 0.9, 2.6, "url(#win)") + R.wallRect(R.xl + 0.3, R.xl + 4.2, 0.9, 2.6, "#fff6d8", `opacity=".5" filter="url(#b20)"`);
  [1, 2, 3].forEach((i) => (o += R.wallRect(R.xl + 0.3 + i, R.xl + 0.33 + i, 0.9, 2.6, "#f4efe4")));
  o += R.slats(R.xl + 5.0, R.xl + 8.2, 0, 2.7, { c: PAL.oak, seed: 2, gap: 0.1 });
  o += R.frame(R.xl + 8.8, R.xl + 9.8, 1.2, 2.2, { art: "bands" });
  o += R.patch(-4.3, -2.6, 0.8, 3.2, 3.0, 0.35);
  // desk rows
  const dz = [1.0, 3.4, 5.8];
  dz.forEach((z, rI) => {
    [-3.4, -0.6, 2.2].forEach((x, ci) => {
      o += R.box({ x: [x - 0.9, x + 0.9], z: [z, z + 0.8], h: 0.74, hb: 0.7, c: "#ede6d6" });
      o += R.box({ x: [x - 0.9, x - 0.84], z: [z, z + 0.8], h: 0.7, c: "#6d6a5f", shadow: false });
      o += R.box({ x: [x - 0.3, x + 0.3], z: [z + 0.1, z + 0.14], h: 1.2, hb: 0.85, c: "#2f2b24", shadow: false });
      o += R.chair({ x, z: z + 1.25, c: (rI + ci) % 3 ? "#3d3a2f" : PAL.olive });
    });
  });
  o += R.box({ x: [-2.0, -1.95], z: [1.0, 4.2], h: 1.35, c: shade(PAL.oak, -0.1), shadow: false });
  [-2.0, 0.5, 3.0].forEach((x) => [2.2, 5.0].forEach((z) => (o += R.pendant({ x, z, drop: 1.3, r: 0.22, c: "#f2e8d3" }))));
  return wrap(W, H, "", o);
};

scenes.privateOffice = ({ W = 1600, H = 2000 } = {}) => {
  const R = room({ W, H, bx0: W * 0.05, bx1: W * 0.95, by0: H * 0.09, by1: H * 0.66, eye: 1.4, D: 7 });
  let o = R.shell({ wall: "#ece2d0", floor: PAL.oak, ceil: "#f5efe3", sideL: "#e0d4bc", sideR: "#d5c8ad" });
  o += R.planks({ base: "#b0804e", seed: 61 });
  o += R.box({ x: [R.xl + 0.2, R.xl + 2.6], z: [0, 0.4], h: 2.4, c: "#8a5e3a", shadow: false });
  for (let h = 0.4; h < 2.4; h += 0.45) o += R.wallRect(R.xl + 0.25, R.xl + 2.55, h, h + 0.03, "#2a2112", `opacity=".3"`, 0.41);
  [0.5, 0.95, 1.4, 1.85].forEach((h, i) => { o += R.box({ x: [R.xl + 0.3 + i * 0.4, R.xl + 0.6 + i * 0.4], z: [0.1, 0.35], h: h + 0.3, hb: h, c: [PAL.olive, PAL.yellow, "#d3c3a3", PAL.clay][i], shadow: false }); });
  o += R.arch(0.0, 1.4, 0.1, 2.3, { bars: 1 });
  o += R.frame(1.7, 2.4, 1.3, 2.1, { art: "arch" });
  o += R.patch(0.0, 1.4, 0.2, 3.0, -0.3, 0.55);
  o += R.flat(-1.4, 2.0, 1.0, 4.0, "#cdbd9c");
  o += R.box({ x: [-0.9, 1.1], z: [1.1, 1.9], h: 0.76, hb: 0.72, c: "#7a5230" });
  o += [-0.8, 0.9].map((x) => R.box({ x: [x - 0.03, x + 0.03], z: [1.15, 1.2], h: 0.72, c: "#2a2112", shadow: false })).join("");
  o += R.box({ x: [-0.3, 0.5], z: [1.2, 1.28], h: 1.25, hb: 0.8, c: "#2f2b24", shadow: false });
  o += R.chair({ x: 0.1, z: 2.6, c: "#2f2b24" });
  o += R.cyl({ x: 2.3, z: 2.4, r: 0.4, h: 0.45, c: PAL.sage });
  o += R.pendant({ x: 0.1, z: 1.5, drop: 1.0, r: 0.25 });
  return wrap(W, H, "", o);
};

scenes.lounge = ({ W = 1600, H = 2000 } = {}) => {
  const R = room({ W, H, bx0: W * 0.05, bx1: W * 0.95, by0: H * 0.1, by1: H * 0.66, eye: 1.4, D: 7 });
  let o = R.shell({ wall: "#e8dec9", floor: "#c9bfab", ceil: "#f3ede1", sideL: "#ddd0b6", sideR: "#d1c3a7" });
  o += R.tiles({ base: "#cdc2ac", size: 0.9, seed: 5 });
  o += R.wallRect(R.xl + 0.4, R.xl + 3.4, 0.0, 2.9, PAL.olive);
  o += R.wallRect(R.xl + 0.5, R.xl + 3.3, 0.1, 2.8, "#6f5f16", `opacity=".5"`);
  o += R.arch(R.xl + 3.9, R.xl + 5.3, 0, 2.3, { bars: 1 });
  o += R.patch(R.xl + 3.9, R.xl + 5.3, 0.2, 3.5, 1.1, 0.5);
  // booth seating: curved feel using stacked boxes
  o += R.box({ x: [R.xl + 0.6, R.xl + 3.2], z: [0.2, 0.9], h: 0.45, c: "#cdb98f" });
  o += R.box({ x: [R.xl + 0.6, R.xl + 3.2], z: [0.2, 0.45], h: 1.05, hb: 0.45, c: "#cdb98f", shadow: false });
  o += R.cyl({ x: R.xl + 1.9, z: 1.9, r: 0.55, h: 0.72, c: PAL.oak });
  o += R.box({ x: [-0.4, 1.8], z: [1.2, 1.9], h: 0.45, c: PAL.yellow });
  o += R.box({ x: [-0.4, 1.8], z: [1.2, 1.4], h: 0.95, hb: 0.45, c: shade(PAL.yellow, -0.05), shadow: false });
  o += R.box({ x: [-0.1, 1.5], z: [3.1, 3.6], h: 0.9, c: "#f1ead9" });
  [0.0, 0.6, 1.2].forEach((x) => (o += R.cyl({ x, z: 4.3, r: 0.17, h: 0.5, c: PAL.olive })));
  [-2.0, -0.6, 0.8].forEach((x, i) => (o += R.pendant({ x, z: 1.8, drop: 0.9 + i * 0.3, r: 0.16 })));
  return wrap(W, H, "", o);
};

scenes.aboutCorner = ({ W = 1600, H = 2000 } = {}) => {
  const R = room({ W, H, bx0: W * 0.04, bx1: W * 0.96, by0: H * 0.1, by1: H * 0.7, eye: 1.3, D: 6.5, vxShift: 0.3 });
  let o = R.shell({ wall: "#eee3cf", floor: PAL.oak, ceil: "#f6f0e4", sideL: "#e2d6bd", sideR: "#d7c9ad" });
  o += R.planks({ base: "#b78650", seed: 71, w: 0.2 });
  o += R.arch(-1.8, -0.2, 0.0, 2.5, { bars: 2 });
  o += R.patch(-1.8, -0.2, 0.2, 3.4, 0.9, 0.6);
  o += R.slats(0.5, 2.0, 0, 2.6, { c: PAL.oak, seed: 31, gap: 0.08 });
  o += R.flat(-1.3, 1.8, 0.9, 3.8, "#d4c4a2");
  o += R.cyl({ x: 0.3, z: 0.9, r: 0.44, h: 0.74, hb: 0.0, c: "#f1e9da", shadow: true });
  o += R.chair({ x: -0.5, z: 1.9, c: PAL.olive, w: 0.7 });
  o += R.chair({ x: 1.1, z: 1.9, c: "#cfb68a", w: 0.7 });
  o += vase(R, { x: 0.3, z: 0.9, h0: 0.74, c: PAL.yellow, h: 0.2, r: 0.07 });
  o += R.pendant({ x: 0.3, z: 0.9, drop: 1.0, r: 0.3 });
  o += floorLamp(R, { x: 2.1, z: 0.5, h: 1.6 });
  return wrap(W, H, "", o);
};

scenes.hall = ({ W = 2400, H = 1500 } = {}) => {
  const R = room({ W, H, bx0: W * 0.28, bx1: W * 0.72, by0: H * 0.16, by1: H * 0.66, eye: 1.45, D: 10, vxShift: 0 });
  let o = R.shell({ wall: "#eddfc6", floor: "#b98a55", ceil: "#f6efe0", sideL: "#e4d4b8", sideR: "#d6c5a6" });
  o += R.planks({ base: "#b0804d", seed: 91, w: 0.2 });
  // arches along both walls
  for (let z = 0.6; z < 8; z += 1.55) {
    const q = (zz) => R.P(R.xl, zz, 0);
    [["l", R.xl], ["r", R.xr]].forEach(([side, X]) => {
      const a = R.P(X, z, 0), b = R.P(X, z + 1.0, 0), at = R.P(X, z, 2.3), bt = R.P(X, z + 1.0, 2.3);
      const rr = Math.abs(b[0] - a[0]) / 2;
      o += poly([a, b, bt, at], side === "l" ? "#fbe6b0" : "#f0d696", `opacity=".95"`);
      o += poly([a, b, bt, at], "none", `stroke="#f5efe3" stroke-width="${n1(4)}"`);
    });
  }
  o += R.patch(-3.1, -2.4, 0.5, 8, 3.2, 0.5);
  o += R.arch(-0.9, 0.9, 0, 2.5, { bars: 2 });
  o += R.flat(-0.8, 0.8, 0.6, 8.0, "#d5c2a0");
  o += R.box({ x: [-1.45, -1.0], z: [1.8, 3.4], h: 0.45, c: PAL.walnut });
  o += R.box({ x: [1.0, 1.45], z: [4.3, 5.9], h: 0.45, c: PAL.walnut });
  o += vase(R, { x: -1.22, z: 2.6, h0: 0.45, c: PAL.olive, h: 0.4, r: 0.1 });
  [1.0, 3.0, 5.0].forEach((z) => (o += R.pendant({ x: 0, z, drop: 0.9, r: 0.2 })));
  return wrap(W, H, "", o);
};

/* ------------------------------------------------------ materials (macros) */
function woodPlank(id, x, y, w, h, { base, seed, vertical = false, grain = 0.16, fine = 0.6 }) {
  const rot = vertical ? `transform="rotate(90 ${x + w / 2} ${y + h / 2}) translate(${(h - w) / 2 * -1 + 0} ${(w - h) / 2 * -1 + 0})"` : "";
  const lw = vertical ? h : w, lh = vertical ? w : h;
  const lx = vertical ? x + w / 2 - lw / 2 : x, ly = vertical ? y + h / 2 - lh / 2 : y;
  const t = vertical ? `transform="rotate(90 ${x + w / 2} ${y + h / 2})"` : "";
  return `<filter id="wg${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.006 ${grain}" numOctaves="4" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 0.20  0 0 0 0 0.10  0 0 0 0 0.03  2.6 0 0 0 -0.95"/></filter>
  <filter id="wf${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.02 ${grain * 3.4}" numOctaves="2" seed="${seed + 9}"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.93  0 0 0 0 0.8  2 0 0 0 -0.92"/></filter>
  <clipPath id="wc${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
  <g clip-path="url(#wc${id})"><g ${t}><rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" fill="${base}"/>
  <rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" filter="url(#wg${id})"/>
  <rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" filter="url(#wf${id})" opacity="${fine}"/></g></g>`;
}

scenes.oakPlanks = ({ W = 2400, H = 1600 } = {}) => {
  const tones = ["#c39560", "#b98a55", "#caa070", "#b58350", "#c69a66"];
  let o = "", y = 0, i = 0;
  const hs = [330, 360, 300, 340, 320, 350];
  for (const ph of hs) { o += woodPlank(i, 0, y, W, ph, { base: tones[i % tones.length], seed: 100 + i * 13 }); y += ph; i++; }
  // joints
  const r = rng(5);
  y = 0;
  for (const ph of hs) {
    o += `<rect x="0" y="${y}" width="${W}" height="5" fill="#2a2112" opacity=".5"/><rect x="0" y="${y + 5}" width="${W}" height="3" fill="#fff1d6" opacity=".25"/>`;
    const jx = 300 + r() * 1800;
    o += `<rect x="${n1(jx)}" y="${y + 5}" width="5" height="${ph - 5}" fill="#2a2112" opacity=".5"/>`;
    y += ph;
  }
  // raking light
  const defs = `<linearGradient id="rake" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3d0" stop-opacity=".5"/><stop offset=".7" stop-color="#fff3d0" stop-opacity="0"/></linearGradient>`;
  o += `<rect width="${W}" height="${H}" fill="url(#rake)"/>`;
  return wrap(W, H, defs, o, { wash: false });
};

scenes.herringbone = ({ W = 1600, H = 2000 } = {}) => {
  // chevron-laid engineered wood (file name kept for stability)
  const r = rng(8), w = 170, p = 96;
  const tones = ["#b98a55", "#c39560", "#a97a49", "#caa070", "#b08050", "#bf9158"];
  let o = "";
  for (let i = -1; i < W / w + 1; i++) {
    const x = i * w, even = i % 2 === 0;
    for (let y = -w * 2; y < H + w * 2; y += p) {
      const t = tones[Math.floor(r() * tones.length)];
      const q = even
        ? [[x, y], [x + w, y - w], [x + w, y - w + p], [x, y + p]]
        : [[x, y - w], [x + w, y], [x + w, y + p], [x, y - w + p]];
      o += poly(q, t, `stroke="#2a2112" stroke-opacity=".38" stroke-width="2.5" stroke-linejoin="round"`);
    }
  }
  const defs = `<filter id="hg" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.2" numOctaves="3" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0 0.03  2.2 0 0 0 -0.8"/></filter>
  <linearGradient id="hl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3d0" stop-opacity=".4"/><stop offset=".7" stop-color="#fff3d0" stop-opacity="0"/></linearGradient>`;
  o += `<rect width="${W}" height="${H}" filter="url(#hg)" opacity=".55"/><rect width="${W}" height="${H}" fill="url(#hl)"/>`;
  return wrap(W, H, defs, o, { wash: false });
};

const stoneDefs = (id, seed, base = "#e3d9c6", vein = [0.35, 0.31, 0.26]) => `
<filter id="sv${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0028 0.005" numOctaves="5" seed="${seed}"/>
<feColorMatrix type="matrix" values="0 0 0 0 ${vein[0]}  0 0 0 0 ${vein[1]}  0 0 0 0 ${vein[2]}  1 0 0 0 0"/>
<feComponentTransfer><feFuncA type="table" tableValues="0 0 0 0 .75 0 0 0 0"/></feComponentTransfer></filter>
<filter id="sc${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.0015 0.002" numOctaves="3" seed="${seed + 3}"/>
<feColorMatrix type="matrix" values="0 0 0 0 0.4  0 0 0 0 0.36  0 0 0 0 0.3  1.2 0 0 0 -0.45"/></filter>`;

scenes.stone = ({ W = 2400, H = 1600 } = {}) => {
  const defs = stoneDefs(1, 21) + stoneDefs(2, 37, "#d9cfba") + `<linearGradient id="sl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8e6" stop-opacity=".5"/><stop offset=".6" stop-color="#fff8e6" stop-opacity="0"/></linearGradient>`;
  let o = `<rect width="${W}" height="${H}" fill="#e6dcc8"/><rect width="${W}" height="${H}" filter="url(#sc1)"/><rect width="${W}" height="${H}" filter="url(#sv1)"/>`;
  // second slab, book-matched
  o += `<g transform="translate(${W * 0.5} 0)"><rect width="${W * 0.5}" height="${H}" fill="#ddd2bc"/><rect width="${W * 0.5}" height="${H}" filter="url(#sc2)"/><rect width="${W * 0.5}" height="${H}" filter="url(#sv2)"/></g>`;
  o += `<rect x="${W * 0.5 - 3}" y="0" width="6" height="${H}" fill="#2a2112" opacity=".35"/><rect width="${W}" height="${H}" fill="url(#sl)"/>`;
  return wrap(W, H, defs, o, { wash: false });
};

scenes.fabric = ({ W = 1600, H = 2000 } = {}) => {
  const defs = `<pattern id="weaveA" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="none"/><path d="M0 1.5H6M0 4.5H6" stroke="#2a2112" stroke-opacity=".13" stroke-width="1.6"/><path d="M1.5 0V6M4.5 0V6" stroke="#fff6e2" stroke-opacity=".28" stroke-width="1.6"/></pattern>
  <filter id="slub" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.65" numOctaves="2" seed="12"/><feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 0 0.15  1.6 0 0 0 -0.62"/></filter>
  <linearGradient id="folds" x1="0" y1="0" x2="1" y2="0.15">${Array.from({ length: 9 }, (_, i) => `<stop offset="${i / 8}" stop-color="${i % 2 ? "#fff3d6" : "#3a2f1a"}" stop-opacity="${i % 2 ? 0.28 : 0.3}"/>`).join("")}</linearGradient>`;
  let o = `<rect width="${W}" height="${H}" fill="#d4c2a0"/><rect width="${W}" height="${H}" fill="url(#weaveA)"/><rect width="${W}" height="${H}" filter="url(#slub)" opacity=".7"/><rect width="${W}" height="${H}" fill="url(#folds)"/>`;
  // a olive tone swatch folded over lower right
  o += `<polygon points="${W * 0.34},${H} ${W},${H * 0.58} ${W},${H}" fill="${PAL.olive}"/><polygon points="${W * 0.34},${H} ${W},${H * 0.58} ${W},${H}" fill="url(#weaveA)"/><polygon points="${W * 0.34},${H} ${W},${H * 0.58} ${W},${H}" filter="url(#slub)" opacity=".5"/>`;
  o += `<line x1="${W * 0.34}" y1="${H}" x2="${W}" y2="${H * 0.58}" stroke="#1c1408" stroke-opacity=".4" stroke-width="3"/>`;
  return wrap(W, H, defs, o, { wash: false });
};

scenes.joinery = ({ W = 1600, H = 2000 } = {}) => {
  const r = rng(4);
  let o = `<rect width="${W}" height="${H}" fill="#7d552e"/>`, defs = "";
  const n = 26, sw = W / n;
  defs += `<linearGradient id="flute" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff0d0" stop-opacity=".38"/><stop offset=".45" stop-color="#fff0d0" stop-opacity="0"/><stop offset="1" stop-color="#1c1408" stop-opacity=".5"/></linearGradient>`;
  for (let i = 0; i < n; i++) {
    const t = shade("#b07d4a", (r() - 0.5) * 0.12);
    o += `<rect x="${i * sw}" y="0" width="${sw}" height="${H}" fill="${t}"/><rect x="${i * sw}" y="0" width="${sw}" height="${H}" fill="url(#flute)"/>`;
  }
  o += `<rect width="${W}" height="${H}" filter="url(#jg)" opacity=".5"/>`;
  defs += `<filter id="jg" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.005 0.14" numOctaves="3" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0 0.03  2.2 0 0 0 -0.8"/></filter>`;
  // recessed ledge + light strip
  o += `<rect x="0" y="${H * 0.58}" width="${W}" height="${H * 0.04}" fill="#e9dfcb"/><rect x="0" y="${H * 0.58}" width="${W}" height="10" fill="#fff6d8" opacity=".9" filter="url(#b3)"/>`;
  o += `<rect x="0" y="${H * 0.62}" width="${W}" height="${H * 0.16}" fill="#2a2112" opacity=".18" filter="url(#b20)"/>`;
  o += `<rect x="${W * 0.18}" y="${H * 0.5}" width="${W * 0.1}" height="${H * 0.08}" fill="${PAL.olive}"/><ellipse cx="${W * 0.5}" cy="${H * 0.45}" rx="${W * 0.07}" ry="${H * 0.09}" fill="#e9dfcb"/><ellipse cx="${W * 0.5}" cy="${H * 0.36}" rx="${W * 0.025}" ry="${H * 0.02}" fill="#e9dfcb"/><rect x="${W * 0.68}" y="${H * 0.52}" width="${W * 0.14}" height="${H * 0.06}" fill="${PAL.yellow}"/><rect x="${W * 0.7}" y="${H * 0.46}" width="${W * 0.12}" height="${H * 0.06}" fill="#d3c3a3"/>`;
  // brass pull
  o += `<rect x="${W * 0.44}" y="${H * 0.82}" width="${W * 0.12}" height="14" rx="7" fill="#c89b3c"/><rect x="${W * 0.44}" y="${H * 0.82}" width="${W * 0.12}" height="5" rx="3" fill="#ffe9a6" opacity=".7"/>`;
  return wrap(W, H, defs, o);
};

scenes.brassLight = ({ W = 2400, H = 1600 } = {}) => {
  const defs = `<radialGradient id="glowg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3c8"/><stop offset=".35" stop-color="#ffd978" stop-opacity=".7"/><stop offset="1" stop-color="#ffd978" stop-opacity="0"/></radialGradient>
  <radialGradient id="brass" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff0b5"/><stop offset=".4" stop-color="#d1a444"/><stop offset="1" stop-color="#6b4f14"/></radialGradient>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9cbb0"/><stop offset="1" stop-color="#bfae8c"/></linearGradient>`;
  let o = `<rect width="${W}" height="${H}" fill="url(#bg)"/>`;
  o += slatsFlat(W, H, 0.5);
  [[W * 0.3, 640, 150], [W * 0.52, 880, 210], [W * 0.74, 520, 120]].forEach(([x, y, r]) => {
    o += `<line x1="${x}" y1="0" x2="${x}" y2="${y - r}" stroke="#2a2112" stroke-width="5"/>`;
    o += `<circle cx="${x}" cy="${y}" r="${r * 3.2}" fill="url(#glowg)" opacity=".8"/>`;
    o += `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#brass)"/>`;
    o += `<ellipse cx="${x - r * 0.3}" cy="${y - r * 0.35}" rx="${r * 0.22}" ry="${r * 0.14}" fill="#fffbe6" opacity=".8" transform="rotate(-30 ${x - r * 0.3} ${y - r * 0.35})"/>`;
  });
  return wrap(W, H, defs, o);
};
function slatsFlat(W, H, op = 0.4) {
  let o = "";
  for (let x = 0; x < W; x += 56) o += `<rect x="${x}" y="0" width="22" height="${H}" fill="#7d552e" opacity="${op}"/>`;
  return o;
}

/* ----------------------------------------------------- concepts / drawings */
const PAPER = "#e9dfcd", INK = "#39372F";
const paper = (W, H, body, defs = "") => wrap(W, H, defs, `<rect width="${W}" height="${H}" fill="${PAPER}"/>${body}`, { vignette: false, wash: false });
const ln = (x1, y1, x2, y2, sw = 2, c = INK, op = 1, extra = "") => `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${c}" stroke-width="${sw}" opacity="${op}" ${extra}/>`;
const txt = (x, y, s, size = 22, c = INK, extra = "") => `<text x="${x}" y="${y}" font-family="monospace" font-size="${size}" fill="${c}" letter-spacing="3" ${extra}>${s}</text>`;
const phyllo = (cx, cy, n, c, R, f = (i) => 1, fill = (i) => INK) => {
  let o = "";
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 1; i <= n; i++) {
    const rr = (R * Math.sqrt(i / n)), a = i * g;
    o += `<circle cx="${n1(cx + rr * Math.cos(a))}" cy="${n1(cy + rr * Math.sin(a))}" r="${n1(c * f(i))}" fill="${fill(i)}"/>`;
  }
  return o;
};

scenes.archElevation = ({ W = 1600, H = 2000 } = {}) => {
  let o = "";
  const base = H * 0.78;
  o += ln(100, base, W - 100, base, 3);
  const arches = [[240, 380, 760], [650, 300, 600], [980, 380, 700], [1280, 170, 460]];
  arches.forEach(([x, w, h], i) => {
    const top = base - h;
    const d = `M${x},${base} L${x},${top + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${top + w / 2} L${x + w},${base}`;
    if (i === 1) o += `<path d="${d} Z" fill="${PAL.olive}"/>`;
    if (i === 2) o += `<path d="${d} Z" fill="#d6c4a2"/>`;
    if (i === 3) o += `<path d="${d} Z" fill="${PAL.yellow}"/>`;
    o += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    o += `<path d="M${x + 22},${base} L${x + 22},${top + w / 2} A${w / 2 - 22},${w / 2 - 22} 0 0 1 ${x + w - 22},${top + w / 2} L${x + w - 22},${base}" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".6"/>`;
    o += ln(x, base + 60, x + w, base + 60, 1.5) + ln(x, base + 48, x, base + 72, 1.5) + ln(x + w, base + 48, x + w, base + 72, 1.5);
    o += txt(x + w / 2 - 28, base + 108, `${(w * 6.2).toFixed(0)}`, 20);
  });
  for (let i = 0; i < 20; i++) o += ln(100 + i * 76, base, 40 + i * 76, base + 38, 1.2, INK, 0.35);
  o += phyllo(W - 330, 330, 180, 4.6, 190, (i) => 0.4 + (i / 180) * 0.9, (i) => (i % 13 === 0 ? PAL.yellow : PAL.olive));
  o += txt(100, 130, "ELEVATION · ARCH STUDY 01", 24) + txt(100, 170, "DESIGN CONCEPT — NOT A BUILT PROJECT", 18, "#61530E");
  return paper(W, H, o);
};

scenes.sectionStudy = ({ W = 2400, H = 1600 } = {}) => {
  let o = "";
  const fl = [1180, 760, 340];
  fl.forEach((y) => (o += ln(260, y, W - 260, y, 5)));
  o += ln(260, 340, 260, 1180, 5) + ln(W - 260, 340, W - 260, 1180, 5);
  // hatch slab
  fl.forEach((y) => { for (let x = 260; x < W - 260; x += 22) o += ln(x, y, x - 22, y + 22, 1.2, INK, 0.5); });
  // stair
  for (let i = 0; i < 16; i++) o += ln(520 + i * 54, 1180 - i * 26, 520 + (i + 1) * 54, 1180 - i * 26, 3) + ln(520 + (i + 1) * 54, 1180 - i * 26, 520 + (i + 1) * 54, 1180 - (i + 1) * 26, 3);
  // openings
  o += `<rect x="1500" y="800" width="360" height="360" fill="${PAL.yellow}" opacity=".85"/><rect x="1500" y="800" width="360" height="360" fill="none" stroke="${INK}" stroke-width="3"/>`;
  o += `<rect x="1500" y="380" width="360" height="360" fill="#d6c4a2"/><rect x="1500" y="380" width="360" height="360" fill="none" stroke="${INK}" stroke-width="3"/>`;
  // sun angle
  o += ln(W - 260, 200, 1500, 800, 2, PAL.yellow, 1, `stroke-dasharray="10 10"`) + ln(W - 260, 200, 1500, 380, 2, PAL.yellow, 1, `stroke-dasharray="10 10"`);
  o += `<circle cx="${W - 260}" cy="200" r="46" fill="${PAL.yellow}"/>`;
  o += `<circle cx="760" cy="560" r="130" fill="none" stroke="${PAL.olive}" stroke-width="3"/>` + phyllo(760, 560, 90, 4.4, 120, (i) => 0.5 + i / 150, () => PAL.olive);
  o += txt(260, 250, "SECTION A–A · SPATIAL EXPLORATION 02", 24) + txt(260, 1330, "NOT TO SCALE", 18, "#61530E");
  return paper(W, H, o);
};

scenes.radialStudy = ({ W = 1600, H = 2000 } = {}) => {
  const defs = `<linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4eee1"/><stop offset="1" stop-color="#e2d6bd"/></linearGradient>`;
  let o = `<rect width="${W}" height="${H}" fill="url(#rg)"/>`;
  o += phyllo(W / 2, H * 0.46, 760, 11, 680, (i) => 0.25 + (i / 760) * 1.0, (i) => (i % 21 === 0 ? PAL.yellow : i % 8 === 0 ? PAL.olive : "#b9a98b"));
  o += `<circle cx="${W / 2}" cy="${H * 0.46}" r="700" fill="none" stroke="${INK}" stroke-width="1.5" opacity=".6"/>`;
  o += ln(W / 2, H * 0.46 - 720, W / 2, H * 0.46 + 720, 1.2, INK, 0.5) + ln(W / 2 - 720, H * 0.46, W / 2 + 720, H * 0.46, 1.2, INK, 0.5);
  o += txt(100, 130, "RADIAL ORDER · 137.5°", 24) + txt(100, H - 110, "SPATIAL EXPLORATION 03 — GEOMETRY OF GROWTH", 18, "#61530E");
  return wrap(W, H, defs, o, { vignette: false, wash: false });
};

scenes.planStudy = ({ W = 2400, H = 1600 } = {}) => {
  let o = "";
  const t = 14;
  const wall = (x1, y1, x2, y2) => ln(x1, y1, x2, y2, t, INK, 1, `stroke-linecap="square"`);
  o += wall(300, 300, 1500, 300) + wall(1500, 300, 1500, 1300) + wall(1500, 1300, 300, 1300) + wall(300, 1300, 300, 300);
  o += wall(900, 300, 900, 800) + wall(300, 800, 900, 800) + wall(1500, 700, 1100, 700) + wall(1100, 700, 1100, 1300);
  // door arcs
  o += `<path d="M900,640 A120,120 0 0 1 780,760" fill="none" stroke="${INK}" stroke-width="2"/>` + ln(900, 640, 900, 760, 2);
  o += `<path d="M1100,1180 A120,120 0 0 0 1220,1300" fill="none" stroke="${INK}" stroke-width="2"/>`;
  // furniture
  o += `<rect x="360" y="880" width="420" height="190" fill="#d6c4a2" stroke="${INK}" stroke-width="2.5"/><rect x="420" y="1140" width="300" height="110" fill="${PAL.olive}" opacity=".9"/><circle cx="640" cy="560" r="110" fill="${PAL.yellow}" opacity=".9" stroke="${INK}" stroke-width="2.5"/>`;
  o += `<rect x="1180" y="340" width="260" height="300" fill="#d6c4a2" stroke="${INK}" stroke-width="2.5"/><rect x="1160" y="800" width="240" height="440" fill="#cdb98f" stroke="${INK}" stroke-width="2.5"/>`;
  for (let x = 320; x < 1500; x += 40) o += ln(x, 1380, x + 24, 1380, 2);
  o += phyllo(1950, 520, 220, 5, 230, (i) => 0.5 + i / 300, (i) => (i % 17 === 0 ? PAL.yellow : PAL.olive));
  o += txt(300, 220, "PLAN · LEVEL 00 · DESIGN CONCEPT", 24) + txt(1760, 1360, "N ↑", 28);
  return paper(W, H, o);
};

scenes.materialBoard = ({ W = 2400, H = 1600 } = {}) => {
  let defs = stoneDefs(3, 51) + stoneDefs(4, 64, "#d9cfba");
  let o = "";
  const sw = (x, y, w, h, inner) => `<g><rect x="${x + 10}" y="${y + 14}" width="${w}" height="${h}" fill="#1c1408" opacity=".22" filter="url(#b8)"/>${inner}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#fff6e2" stroke-width="6"/></g>`;
  o += sw(220, 200, 860, 520, woodPlank(21, 220, 200, 860, 520, { base: "#be905a", seed: 7 }));
  o += sw(1130, 200, 480, 700, `<clipPath id="stc"><rect x="1130" y="200" width="480" height="700"/></clipPath><g clip-path="url(#stc)"><rect x="1130" y="200" width="480" height="700" fill="#e6dcc8"/><rect x="1130" y="200" width="480" height="700" filter="url(#sv3)"/></g>`);
  o += sw(1660, 360, 520, 440, `<rect x="1660" y="360" width="520" height="440" fill="#d4c2a0"/><rect x="1660" y="360" width="520" height="440" fill="url(#wv)"/>`);
  defs += `<pattern id="wv" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 1.5H6M0 4.5H6" stroke="#2a2112" stroke-opacity=".16" stroke-width="1.6"/><path d="M1.5 0V6M4.5 0V6" stroke="#fff6e2" stroke-opacity=".3" stroke-width="1.6"/></pattern>`;
  o += sw(260, 800, 400, 560, woodPlank(22, 260, 800, 400, 560, { base: "#8a5e3a", seed: 33, vertical: true }));
  o += sw(720, 780, 360, 360, `<rect x="720" y="780" width="360" height="360" fill="${PAL.olive}"/><rect x="720" y="780" width="360" height="360" fill="url(#wv)"/>`);
  o += sw(1150, 960, 360, 400, `<rect x="1150" y="960" width="360" height="400" fill="#d9a63a"/><rect x="1150" y="960" width="360" height="400" fill="url(#wv)"/>`);
  o += sw(1580, 880, 600, 420, woodPlank(23, 1580, 880, 600, 420, { base: "#c9a06c", seed: 19 }));
  o += `<circle cx="${1100}" cy="${1250}" r="90" fill="url(#bz)" stroke="#fff6e2" stroke-width="6"/>`;
  defs += `<radialGradient id="bz" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff0b5"/><stop offset=".4" stop-color="#d1a444"/><stop offset="1" stop-color="#6b4f14"/></radialGradient>`;
  o += txt(220, 140, "MATERIAL BOARD · MATERIAL STUDY 01", 24) + txt(220, 1500, "OAK · STONE · LINEN · WOOL · BRASS", 18, "#61530E");
  return paper(W, H, o, defs);
};

/* ----------------------------------------------------------------- manifest */
const manifest = [
  ["hero/entrance-living", scenes.livingHero, { W: 2400, H: 1500 }],
  ["residential/living-room-01", scenes.living02, {}],
  ["residential/bedroom-01", scenes.bedroom, {}],
  ["residential/dining-01", scenes.dining, {}],
  ["residential/kitchen-01", scenes.kitchen, {}],
  ["residential/shelving-niche-01", scenes.niche, {}],
  ["commercial/reception-01", scenes.reception, {}],
  ["commercial/meeting-room-01", scenes.meeting, {}],
  ["commercial/open-workspace-01", scenes.workspace, {}],
  ["commercial/private-office-01", scenes.privateOffice, {}],
  ["commercial/collaboration-lounge-01", scenes.lounge, {}],
  ["materials/oak-planks-01", scenes.oakPlanks, {}],
  ["materials/herringbone-01", scenes.herringbone, {}],
  ["materials/stone-01", scenes.stone, {}],
  ["materials/linen-weave-01", scenes.fabric, {}],
  ["materials/fluted-joinery-01", scenes.joinery, {}],
  ["materials/brass-lighting-01", scenes.brassLight, {}],
  ["concepts/arch-elevation-01", scenes.archElevation, {}],
  ["concepts/section-study-01", scenes.sectionStudy, {}],
  ["concepts/radial-study-01", scenes.radialStudy, {}],
  ["concepts/plan-study-01", scenes.planStudy, {}],
  ["concepts/material-board-01", scenes.materialBoard, {}],
  ["brand/about-reading-corner-01", scenes.aboutCorner, {}],
  ["brand/contact-hall-01", scenes.hall, {}],
];

const only = process.argv.slice(2);
await fs.mkdir(OUT, { recursive: true });
for (const [name, fn, opts] of manifest) {
  if (only.length && !only.some((o) => name.includes(o))) continue;
  const svg = fn(opts);
  const file = path.join(OUT, `${name}.webp`);
  await fs.mkdir(path.dirname(file), { recursive: true });
  const t0 = Date.now();
  await sharp(Buffer.from(svg)).blur(0.7).webp({ quality: 80, effort: 5 }).toFile(file);
  const { size } = await fs.stat(file);
  console.log(`${name}.webp  ${(size / 1024).toFixed(0)}kB  ${Date.now() - t0}ms`);
}
