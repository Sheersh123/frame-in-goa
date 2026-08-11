import { DEFAULT_FOCUS, type Focus } from "./face-focus";

export type Ctx = CanvasRenderingContext2D;

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function drawCover(
  ctx: Ctx,
  img: ImageBitmap,
  x: number,
  y: number,
  w: number,
  h: number,
  o: { zoom?: number; offX?: number; offY?: number; focus?: Focus; anchorY?: number } = {},
) {
  const { zoom = 1, offX = 0, offY = 0, focus = DEFAULT_FOCUS, anchorY = 0.5 } = o;
  const scale = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * scale;
  const dh = img.height * scale;
  let dx = x + w / 2 - focus.x * dw + offX;
  let dy = y + h * anchorY - focus.y * dh + offY;
  if (dw >= w) dx = Math.min(x, Math.max(x + w - dw, dx));
  else dx = x + (w - dw) / 2;
  if (dh >= h) dy = Math.min(y, Math.max(y + h - dh, dy));
  else dy = y + (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

export function arcText(
  ctx: Ctx,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  centerAngle: number,
  flip = false,
  spacing = 1,
) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0);
  const totalAngle = total / radius;
  let angle = centerAngle + (flip ? totalAngle / 2 : -totalAngle / 2);
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < chars.length; i++) {
    const step = widths[i]! / radius;
    const a = angle + (flip ? -step / 2 : step / 2);
    ctx.save();
    ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    ctx.rotate(a + (flip ? -Math.PI / 2 : Math.PI / 2));
    ctx.fillText(chars[i]!, 0, 0);
    ctx.restore();
    angle += flip ? -step : step;
  }
  ctx.restore();
}

export function fitText(
  ctx: Ctx,
  text: string,
  maxWidth: number,
  start: number,
  weight: string,
  family: string,
  min = 16,
) {
  let size = start;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > min) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

export function grain(ctx: Ctx, w: number, h: number, amount = 10) {
  if (amount <= 0) return;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * amount;
    d[i] = (d[i] ?? 0) + n;
    d[i + 1] = (d[i + 1] ?? 0) + n;
    d[i + 2] = (d[i + 2] ?? 0) + n;
  }
  ctx.putImageData(img, 0, 0);
}

export function textCentered(ctx: Ctx, text: string, cx: number, y: number) {
  const prev = ctx.textAlign;
  ctx.textAlign = "center";
  ctx.fillText(text, cx, y);
  ctx.textAlign = prev;
}

export const DISPLAY = '"Fraunces", "Archivo Black", serif';
export const DEVA = '"Tiro Devanagari Hindi", "Fraunces", serif';
export const SANS = '"Space Grotesk", sans-serif';
export const MONO = '"JetBrains Mono", monospace';
export const HEAVY = '"Archivo Black", "Space Grotesk", sans-serif';
