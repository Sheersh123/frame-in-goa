import { MONO, SANS, roundRect, type Ctx } from "./draw";
import type { Theme } from "./themes";

/** Procedural Goa sticker set. Everything vector-drawn: no image assets, instant render. */

function pathStroke(ctx: Ctx, color: string, w: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
}

export function palmTree(ctx: Ctx, t: Theme, x: number, y: number, s: number, flip = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  pathStroke(ctx, t.leaf, 7);
  ctx.fillStyle = t.leaf;
  // trunk
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8, -48, -22, -92);
  ctx.stroke();
  // fronds
  const angles = [-2.9, -2.35, -1.85, -1.25, -0.6, -0.15];
  for (const a of angles) {
    ctx.save();
    ctx.translate(-22, -94);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(34, -20, 72, 2);
    ctx.quadraticCurveTo(36, -2, 0, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = t.accent2;
  ctx.beginPath();
  ctx.arc(-20, -96, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function stamp(ctx: Ctx, t: Theme, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.05);
  // perforated edge
  ctx.fillStyle = t.paper;
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  const step = 10;
  for (let i = 0; i <= w; i += step) ctx.lineTo(i, i % (step * 2) === 0 ? 0 : 4);
  for (let i = 0; i <= h; i += step) ctx.lineTo(w + (i % (step * 2) === 0 ? 0 : -4), i);
  for (let i = w; i >= 0; i -= step) ctx.lineTo(i, h + (i % (step * 2) === 0 ? 0 : -4));
  for (let i = h; i >= 0; i -= step) ctx.lineTo(i % (step * 2) === 0 ? 0 : 4, i);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // inner scene
  ctx.save();
  roundRect(ctx, 12, 12, w - 24, h - 40, 4);
  ctx.clip();
  ctx.fillStyle = t.paperAlt;
  ctx.fillRect(12, 12, w - 24, h - 40);
  ctx.fillStyle = t.sun;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.45, (w - 24) * 0.22, 0, Math.PI * 2);
  ctx.fill();
  pathStroke(ctx, t.sea, 3);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(14, h * 0.55 + i * 9);
    ctx.quadraticCurveTo(w * 0.4, h * 0.5 + i * 9, w - 14, h * 0.56 + i * 9);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 2;
  roundRect(ctx, 12, 12, w - 24, h - 40, 4);
  ctx.stroke();
  ctx.fillStyle = t.ink;
  ctx.font = `700 15px ${MONO}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GOA", w / 2, h - 16);
  ctx.textAlign = "left";
  ctx.restore();
}

export function seal(ctx: Ctx, t: Theme, cx: number, cy: number, r: number, arcFn: ArcTextFn) {
  ctx.save();
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([3, 7]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = t.ink;
  ctx.font = `700 ${Math.round(r * 0.2)}px ${MONO}`;
  arcFn(ctx, "BUILD IN GOA", cx, cy, r - 22, -Math.PI / 2, false, 2);
  arcFn(ctx, "SHIP FROM PARADISE", cx, cy, r - 22, Math.PI / 2, true, 2);
  palmTree(ctx, t, cx + r * 0.22, cy + r * 0.42, r / 190);
  ctx.restore();
}

export type ArcTextFn = (
  ctx: Ctx,
  text: string,
  cx: number,
  cy: number,
  radius: number,
  centerAngle: number,
  flip?: boolean,
  spacing?: number,
) => void;

export function signpost(ctx: Ctx, t: Theme, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = t.ink;
  ctx.fillRect(-5, 0, 10, 150);
  const signs: [string, string, number][] = [
    ["BUILD", t.accent2, 0],
    ["SHIP", t.accent, 46],
    ["REPEAT", t.paperAlt, 92],
  ];
  ctx.textBaseline = "middle";
  signs.forEach(([label, color, oy], i) => {
    const w = 108;
    const dir = i % 2 === 0 ? 1 : -1;
    ctx.save();
    ctx.translate(dir === 1 ? -w + 6 : -6, oy);
    ctx.rotate(dir === 1 ? -0.04 : 0.04);
    ctx.fillStyle = color;
    ctx.strokeStyle = t.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dir === 1 ? 0 : 16, 0);
    ctx.lineTo(dir === 1 ? w - 16 : w, 0);
    ctx.lineTo(dir === 1 ? w : w - 6, 16);
    ctx.lineTo(dir === 1 ? w - 16 : w, 32);
    ctx.lineTo(dir === 1 ? 0 : 16, 32);
    ctx.lineTo(dir === 1 ? -6 : 10, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = t.ink;
    ctx.font = `700 15px ${MONO}`;
    ctx.textAlign = "center";
    ctx.fillText(label, w / 2, 17);
    ctx.textAlign = "left";
    ctx.restore();
  });
  ctx.restore();
}

export function house(ctx: Ctx, t: Theme, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  // body
  ctx.fillStyle = t.accent2;
  ctx.fillRect(0, 0, 120, 92);
  ctx.strokeRect(0, 0, 120, 92);
  // roof
  ctx.fillStyle = t.accent;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(60, -52);
  ctx.lineTo(134, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // door + windows
  ctx.fillStyle = t.leaf;
  ctx.fillRect(48, 40, 26, 52);
  ctx.strokeRect(48, 40, 26, 52);
  ctx.fillStyle = t.paper;
  ctx.fillRect(14, 22, 24, 22);
  ctx.strokeRect(14, 22, 24, 22);
  ctx.fillRect(84, 22, 24, 22);
  ctx.strokeRect(84, 22, 24, 22);
  ctx.restore();
}

export function scooter(ctx: Ctx, t: Theme, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 3;
  ctx.fillStyle = t.accent;
  // body
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.quadraticCurveTo(26, -6, 40, -26);
  ctx.lineTo(58, -26);
  ctx.quadraticCurveTo(70, -8, 74, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // handlebar
  ctx.beginPath();
  ctx.moveTo(56, -26);
  ctx.lineTo(70, -50);
  ctx.lineTo(86, -50);
  ctx.stroke();
  // wheels
  ctx.fillStyle = t.ink;
  for (const wx of [10, 74]) {
    ctx.beginPath();
    ctx.arc(wx, 4, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = t.paper;
    ctx.beginPath();
    ctx.arc(wx, 4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = t.ink;
  }
  ctx.restore();
}

export function surfboard(
  ctx: Ctx,
  t: Theme,
  x: number,
  y: number,
  s: number,
  rot = 0,
  c?: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  ctx.fillStyle = c ?? t.accent3;
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(28, -60, 0, -140);
  ctx.quadraticCurveTo(-28, -60, 0, 0);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(0, -128);
  ctx.stroke();
  ctx.restore();
}

export function gull(ctx: Ctx, t: Theme, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  pathStroke(ctx, t.ink, 3);
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-7, -8, 0, 0);
  ctx.quadraticCurveTo(7, -8, 14, 0);
  ctx.stroke();
  ctx.restore();
}

export function sparkle(ctx: Ctx, color: string, x: number, y: number, s: number, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.quadraticCurveTo(2, -2, 10, 0);
  ctx.quadraticCurveTo(2, 2, 0, 10);
  ctx.quadraticCurveTo(-2, 2, -10, 0);
  ctx.quadraticCurveTo(-2, -2, 0, -10);
  ctx.fill();
  ctx.restore();
}

export function sunOverWater(ctx: Ctx, t: Theme, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.fillStyle = t.sun;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = t.accent;
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const y = cy - r * 0.16 - i * r * 0.18;
    const half = Math.sqrt(Math.max(0, r * r - (cy - y) * (cy - y)));
    ctx.beginPath();
    ctx.moveTo(cx - half, y);
    ctx.lineTo(cx + half, y);
    ctx.stroke();
  }
  pathStroke(ctx, t.sea, 3);
  for (let i = 0; i < 3; i++) {
    const w = r * (1.5 - i * 0.25);
    ctx.beginPath();
    ctx.moveTo(cx - w, cy + 10 + i * 11);
    ctx.quadraticCurveTo(cx, cy + 2 + i * 11, cx + w, cy + 10 + i * 11);
    ctx.stroke();
  }
  ctx.restore();
}

/** Tiny line icons used in the "beach bag" column. */
export function bagIcon(ctx: Ctx, t: Theme, icon: string, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  pathStroke(ctx, t.ink, 2.6);
  ctx.fillStyle = t.accent2;
  switch (icon) {
    case "coconut":
      ctx.fillStyle = t.leaf;
      ctx.beginPath();
      ctx.arc(0, 2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(0, -16);
      ctx.stroke();
      break;
    case "laptop":
      ctx.fillStyle = t.sea;
      ctx.beginPath();
      ctx.rect(-11, -9, 22, 14);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-15, 8);
      ctx.lineTo(15, 8);
      ctx.stroke();
      break;
    case "headphones":
      ctx.beginPath();
      ctx.arc(0, 0, 11, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = t.accent;
      ctx.beginPath();
      ctx.rect(-13, -1, 6, 12);
      ctx.rect(7, -1, 6, 12);
      ctx.fill();
      ctx.stroke();
      break;
    case "cup":
      ctx.fillStyle = t.accent;
      ctx.beginPath();
      ctx.moveTo(-9, -8);
      ctx.lineTo(9, -8);
      ctx.lineTo(6, 10);
      ctx.lineTo(-6, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case "keyboard":
      ctx.fillStyle = t.accent3;
      ctx.beginPath();
      ctx.rect(-13, -7, 26, 14);
      ctx.fill();
      ctx.stroke();
      break;
    case "flipflop":
      ctx.fillStyle = t.accent3;
      ctx.beginPath();
      ctx.ellipse(0, 1, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(-5, 2);
      ctx.moveTo(0, -6);
      ctx.lineTo(5, 2);
      ctx.stroke();
      break;
    case "sticker":
      ctx.fillStyle = t.accent2;
      ctx.beginPath();
      ctx.rect(-10, -10, 20, 20);
      ctx.fill();
      ctx.stroke();
      break;
    case "camera":
      ctx.fillStyle = t.sea;
      ctx.beginPath();
      ctx.rect(-12, -7, 24, 15);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.stroke();
      break;
    default:
      ctx.beginPath();
      ctx.moveTo(-12, 4);
      ctx.quadraticCurveTo(0, -14, 12, 4);
      ctx.stroke();
  }
  ctx.restore();
}

export function ribbon(
  ctx: Ctx,
  t: Theme,
  x: number,
  y: number,
  w: number,
  h: number,
  text: string,
  fill: string,
  ink: string,
  font = `700 26px ${SANS}`,
) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w - h * 0.42, y + h / 2);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + h * 0.42, y + h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = "left";
  ctx.restore();
}

export function barcode(ctx: Ctx, x: number, y: number, w: number, h: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  let cx = x;
  let i = 0;
  while (cx < x + w) {
    const bw = 2 + ((i * 7) % 4);
    ctx.fillRect(cx, y, bw, h);
    cx += bw + 3 + ((i * 3) % 3);
    i++;
  }
  ctx.restore();
}

export function tapeStrip(ctx: Ctx, x: number, y: number, w: number, h: number, rot: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(255,255,255,0.42)";
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 1;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}
