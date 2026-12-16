/** Uploaded pictures live in the database, so they work on any host and are part of its backups. */
import "server-only";
import sharp from "sharp";
import { one } from "./db";

export class BadImage extends Error {}
const MAX = 8 * 1024 * 1024;

/** Re-encodes the file, so only a real picture is kept, without its hidden data such as location. */
export async function saveImage(file: File, size = 1800) {
  if (file.size > MAX) throw new BadImage(`${file.name} is over 8 MB. Choose a smaller picture.`);
  const input = Buffer.from(await file.arrayBuffer());
  try {
    const { format } = await sharp(input, { limitInputPixels: 50_000_000 }).metadata();
    if (!["jpeg", "png", "webp", "heif", "gif"].includes(format ?? "")) throw new Error();
    const { data, info } = await sharp(input, { limitInputPixels: 50_000_000 }).rotate().resize({ width: size, height: size, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true });
    const row = await one<{ id: string }>("INSERT INTO images (data, width, height) VALUES ($1, $2, $3) RETURNING id", [data, info.width, info.height]);
    return `/images/${row!.id}`;
  } catch (error) {
    if (error instanceof Error && "code" in error) throw error;
    throw new BadImage(`${file.name} could not be read. Use a JPG, PNG or WebP picture.`);
  }
}
