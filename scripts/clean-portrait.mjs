// Erases the baked-in placard text from the portrait while keeping the hands.
// Run directly to clean public/images/preshak-portrait.webp:
//   node scripts/clean-portrait.mjs
import { readFile, rename, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Encoding straight back over the file being read can fail on Windows
// (libvips reports "unable to open for write" / "Invalid argument", and virus
// scanners can briefly hold a file). Write a sibling file and swap it in.
async function replaceFile(from, to, attempts = 10) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      await rename(from, to);
      return;
    } catch (error) {
      if (attempt >= attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
}

export async function cleanPortrait(file) {
  // Read the bytes ourselves: libvips caches the source image (and its open
  // file handle), which on Windows blocks replacing the file afterwards.
  const input = await readFile(file);
  const { data, info } = await sharp(input).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const left = Math.round(width * 0.138);
  const right = Math.round(width * 0.866);
  const top = Math.round(height * 0.615);
  const bottom = Math.round(height * 0.87);
  const handsTop = Math.round(height * 0.775);
  const centreLeft = Math.round(width * 0.22);
  const centreRight = Math.round(width * 0.78);
  let changed = 0;

  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      // Leave the hands and the corners they grip untouched.
      if (y > handsTop && (x < centreLeft || x > centreRight)) continue;
      const index = (y * width + x) * channels;
      const luminance =
        0.299 * data[index] + 0.587 * data[index + 1] + 0.114 * data[index + 2];
      if (luminance > 140) {
        data[index] = 10;
        data[index + 1] = 10;
        data[index + 2] = 10;
        changed += 1;
      }
    }
  }

  if (changed > 0) {
    const temp = `${file}.${process.pid}.tmp.webp`;
    try {
      await sharp(data, { raw: { width, height, channels } })
        .webp({ quality: 84 })
        .toFile(temp);
      await replaceFile(temp, file);
    } catch (error) {
      await rm(temp, { force: true }).catch(() => {});
      throw error;
    }
  }

  return { width, height, changed };
}

const isDirect = path.basename(process.argv[1] ?? "") === "clean-portrait.mjs";

if (isDirect) {
  const file = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.resolve("public/images/preshak-portrait.webp");
  const result = await cleanPortrait(file);
  console.log(
    `${path.relative(process.cwd(), file)}: erased ${result.changed} pixels of baked placard text`,
  );
}
