/**
 * Upscale a raster image to a 4K-wide JPEG with a clean, artefact-free resample.
 * usage: node scripts/upscale-4k.mjs <input> <output> [width=3840]
 *
 * This is a high-quality classical resample (Lanczos3) with light JPEG-block smoothing, edge
 * sharpening and a fine film grain. It removes the blocky/blurry look of a stretched small image,
 * but it cannot invent real detail. For a sharper result use scripts/upscale-ai.py first, or supply a larger original.
 */
import sharp from "sharp";

const [input, output, w = "3840"] = process.argv.slice(2);
if (!input || !output) { console.error("usage: node scripts/upscale-4k.mjs <input> <output> [width]"); process.exit(1); }
const width = Number(w);

const meta = await sharp(input).metadata();
const height = Math.round((meta.height / meta.width) * width);

// 1. smooth JPEG block noise, 2. resample, 3. restore edge contrast
const base = await sharp(input)
  .median(3)
  .resize(width, height, { kernel: "lanczos3" })
  .sharpen({ sigma: 1.1, m1: 0.9, m2: 2.2 })
  .toBuffer();

// fine monochrome grain so large smooth areas don't look plasticky
const raw = Buffer.alloc(width * height * 3);
let s = 1234567;
for (let i = 0; i < raw.length; i += 3) {
  s = (s * 1664525 + 1013904223) >>> 0;
  const v = 128 + (((s >>> 24) - 128) * 0.18) | 0;
  raw[i] = raw[i + 1] = raw[i + 2] = v;
}
const grain = await sharp(raw, { raw: { width, height, channels: 3 } }).png().toBuffer();

await sharp(base)
  .composite([{ input: grain, blend: "soft-light" }])
  .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: "4:4:4" })
  .toFile(output);

console.log(`${input} (${meta.width}×${meta.height}) → ${output} (${width}×${height})`);
