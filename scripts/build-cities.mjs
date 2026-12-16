/**
 * Builds src/data/cities.json (state -> sorted city names) for the enquiry form.
 * Not part of the site build; re-run only to refresh the data.
 *
 *   mkdir /tmp/geonames && cd /tmp/geonames
 *   curl -LO https://download.geonames.org/export/dump/cities1000.zip && unzip cities1000.zip
 *   curl -LO https://download.geonames.org/export/dump/admin1CodesASCII.txt
 *   node scripts/build-cities.mjs /tmp/geonames
 *
 * Source: GeoNames (https://www.geonames.org), licensed CC BY 4.0 — the credit line is in the
 * site footer. Every Indian populated place with a population of 1,000 or more is included.
 *
 * Name handling:
 *  - plain-ASCII names (no diacritics);
 *  - GeoNames sometimes uses an older spelling (Chanda, Sholapur, Kamthi …). The preferred
 *    spelling is taken from the curated list in src/data/locations.ts: if a curated city is
 *    missing but GeoNames lists it under an alternate name, that entry is renamed; if GeoNames
 *    does not have it at all, it is added.
 */
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("usage: node scripts/build-cities.mjs <dir with cities1000.txt and admin1CodesASCII.txt>");

// the curated lists (preferred spellings) live in a TS file; read them without a TS toolchain
const ts = fs.readFileSync(path.join(import.meta.dirname, "../src/data/locations.ts"), "utf8");
const curated = {};
for (const m of ts.matchAll(/\{ name: "([^"]+)", cities: \[([^\]]*)\] \}/g)) {
  curated[m[1]] = [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
}
// a few district headquarters / large cities the curated list does not carry
const extra = { Maharashtra: ["Gadchiroli", "Kamptee", "Navi Mumbai", "Vasai", "Mira Bhayandar", "Chandrapur", "Solapur", "Dharashiv"] };
for (const [s, l] of Object.entries(extra)) curated[s] = [...new Set([...(curated[s] ?? []), ...l])];

const rename = { "Andaman and Nicobar": "Andaman and Nicobar Islands" };
const adm = Object.fromEntries(
  fs.readFileSync(path.join(dir, "admin1CodesASCII.txt"), "utf8").split("\n").filter((l) => l.startsWith("IN."))
    .map((l) => { const [code, name] = l.split("\t"); return [code.slice(3), rename[name] ?? name]; }),
);

const SKIP = new Set(["PPLQ", "PPLH", "PPLW", "PPLR", "PPLF"]); // abandoned / historical / destroyed / farm
const rows = fs.readFileSync(path.join(dir, "cities1000.txt"), "utf8").split("\n").filter(Boolean).map((l) => l.split("\t"))
  .filter((r) => r[8] === "IN" && !SKIP.has(r[7]))
  // "sections" of a place are neighbourhoods — keep one only when it is itself a large city (e.g. Navi Mumbai)
  .filter((r) => r[7] !== "PPLX" || Number(r[14]) >= 100000);

const by = {};
for (const r of rows) {
  const state = adm[r[10]];
  if (!state) continue;
  const name = r[2].trim();
  if (!/^[A-Za-z][A-Za-z .'()-]*$/.test(name) || name.length < 2) continue; // drops stray non-latin / odd entries
  (by[state] ??= []).push({ name, alts: r[3].split(","), pop: Number(r[14]) || 0 });
}

const out = {};
let renamed = 0, added = 0;
for (const state of Object.keys(adm).map((c) => adm[c]).filter((v, i, a) => a.indexOf(v) === i)) {
  const list = by[state] ?? [];
  const names = new Map(list.map((x) => [x.name.toLowerCase(), x.name]));
  for (const want of curated[state] ?? []) {
    if (names.has(want.toLowerCase())) { names.set(want.toLowerCase(), want); continue; } // keep the curated casing
    // GeoNames knows it under another name → use the preferred spelling
    const hit = list.filter((x) => x.alts.some((a) => a.trim().toLowerCase() === want.toLowerCase())).sort((a, b) => b.pop - a.pop)[0];
    if (hit) { names.delete(hit.name.toLowerCase()); renamed++; } else added++;
    names.set(want.toLowerCase(), want);
  }
  out[state] = [...names.values()].sort((a, b) => a.localeCompare(b, "en"));
}

fs.writeFileSync(path.join(import.meta.dirname, "../src/data/cities.json"), JSON.stringify(out));
const total = Object.values(out).reduce((n, l) => n + l.length, 0);
console.log(`states: ${Object.keys(out).length}, cities: ${total} (renamed to preferred spelling: ${renamed}, added: ${added})`);
for (const [s, l] of Object.entries(out)) console.log(s.padEnd(42), l.length);
