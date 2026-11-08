// Normalises the high-resolution portfolio artwork into public/images.
// Usage: ARTWORK_DIR=/path/to/artwork node scripts/optimize-images.mjs
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { cleanPortrait } from "./clean-portrait.mjs";

const downloads = process.env.ARTWORK_DIR;
if (!downloads) {
  throw new Error("Set ARTWORK_DIR to the folder holding the source artwork.");
}
const output = path.resolve("public/images");

const jobs = [
  // Portrait: crop to the 4:5 frame used by the front page.
  {
    src: "bwpic.png",
    dest: "preshak-portrait.webp",
    width: 1086,
    height: 1375,
    fit: "cover",
    position: "center",
    quality: 84,
  },
  // Project covers: keep the native 16:9 artwork.
  { src: "Pravah_ Rasuwa River Field Report.png", dest: "pravah-cover.webp", width: 1680, quality: 82 },
  { src: "healthbridge.png", dest: "healthbridge-cover.webp", width: 1680, quality: 82 },
  { src: "mockdeu.png", dest: "mockdeu-cover.webp", width: 1680, quality: 82 },
  { src: "deffered.png", dest: "deferred-cover.webp", width: 1680, quality: 82 },
  { src: "clock.png", dest: "workclock-cover.webp", width: 1680, quality: 82 },
  // Share card: JPEG for the widest crawler support.
  { src: "edition-social.png", dest: "preshak-social.jpg", width: 1200, format: "jpeg", quality: 86 },
  // Opening backdrop.
  { src: "intro-wall-olandscape.png", dest: "intro-wall-landscape.webp", width: 1920, quality: 80 },
  { src: "intro-wall-potrait.png", dest: "intro-wall-portrait.webp", width: 1200, quality: 80 },
];

await mkdir(output, { recursive: true });

for (const job of jobs) {
  const input = path.join(downloads, job.src);
  const destination = path.join(output, job.dest);
  let image = sharp(input).rotate();
  const before = await image.metadata();

  if (job.width || job.height) {
    image = image.resize(job.width, job.height, {
      fit: job.fit ?? "inside",
      position: job.position ?? "centre",
      withoutEnlargement: true,
    });
  }

  image =
    job.format === "jpeg"
      ? image.jpeg({ quality: job.quality, mozjpeg: true })
      : image.webp({ quality: job.quality });

  const info = await image.toFile(destination);
  const size = await stat(destination);
  console.log(
    `${job.dest}: ${before.width}x${before.height} -> ${info.width}x${info.height} ` +
      `(${(size.size / 1024).toFixed(0)} KB)`,
  );
}

// Erase the baked-in placard text so the live sign can draw over it.
const cleaned = await cleanPortrait(path.join(output, "preshak-portrait.webp"));
console.log(
  `preshak-portrait.webp: erased baked placard text (${cleaned.changed} pixels)`,
);

// Browser-tab icon fallback for iOS home screens.
const icon = path.resolve("public/apple-touch-icon.png");
await sharp(path.resolve("app/icon.svg"), { density: 384 })
  .resize(180, 180, { fit: "cover" })
  .png()
  .toFile(icon);
console.log("apple-touch-icon.png: 180x180");
