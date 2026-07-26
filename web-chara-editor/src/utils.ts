import mime from "mime/lite";

export function mimeFor(name: string): string {
  return mime.getType(name) || "application/octet-stream";
}

export function validFileName(str: string): string {
  return (
    (str || "character")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "character"
  );
}

export function randBetween(a: number, b: number): number {
  return a + Math.random() * (b - a);
}

export function pickWeighted<T extends { weight: number }>(list: T[]): T | undefined {
  const total = list.reduce((sum, s) => sum + (Number(s.weight) || 0), 0);
  if (total <= 0) return list[Math.floor(Math.random() * list.length)];
  let r = Math.random() * total;
  for (const s of list) {
    const w = Number(s.weight) || 0;
    if (r < w) return s;
    r -= w;
  }
  return list[list.length - 1];
}

export function revokeUrl(url: string) {
  if (url) URL.revokeObjectURL(url);
}
