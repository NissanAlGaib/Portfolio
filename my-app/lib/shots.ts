import { readdirSync } from "node:fs";
import path from "node:path";

/** The image files in public/projects/<id>, so adding a photo needs no code change. Server only. */
export function shots(id: string) {
  try {
    return readdirSync(path.join(process.cwd(), "public", "projects", id))
      .filter((file) => /\.(png|jpe?g|webp|avif|gif)$/i.test(file))
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
      .map((file) => `/projects/${id}/${encodeURIComponent(file)}`);
  } catch {
    return []; // no folder yet
  }
}
