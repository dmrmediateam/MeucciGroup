import "server-only";
import fs from "node:fs";
import path from "node:path";

/* ==========================================================================
   Natural size of a local image in public/, read from the file header.

   Lets galleries lay photos out at their true proportions (no cropping)
   without shipping an image library. JPEG and PNG only; anything else, or a
   remote URL, returns null and callers fall back to a 3:2 frame.
   ========================================================================== */

const cache = new Map<string, { width: number; height: number } | null>();

function readJpeg(buf: Buffer): { width: number; height: number } | null {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    // SOF0-SOF15 carry the frame size, except DHT (C4), JPG (C8) and DAC (CC)
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

export function localImageSize(src: string): { width: number; height: number } | null {
  if (!src.startsWith("/")) return null;
  if (cache.has(src)) return cache.get(src)!;
  let size: { width: number; height: number } | null = null;
  try {
    const buf = fs.readFileSync(path.join(process.cwd(), "public", src));
    if (buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") {
      size = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    } else if (buf[0] === 0xff && buf[1] === 0xd8) {
      size = readJpeg(buf);
    }
  } catch {
    size = null;
  }
  cache.set(src, size);
  return size;
}

/** Width / height, defaulting to 3:2 when unknown */
export function localImageRatio(src: string): number {
  const size = localImageSize(src);
  return size && size.height > 0 ? size.width / size.height : 1.5;
}
