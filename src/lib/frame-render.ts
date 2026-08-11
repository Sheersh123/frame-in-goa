/**
 * Canvas renderers for the HH Goa 2026 poster card, PFP frame and X banner.
 * Fully client-side: upload -> artwork is instant, works offline.
 */

import { DEFAULT_FOCUS, type Focus } from "./face-focus";
import { makePersona, type Persona } from "./builder-class";
import { drawQR } from "./qr";
import { THEMES, themeById, type Theme } from "./themes";
import {
  DEVA,
  DISPLAY,
  HEAVY,
  MONO,
  SANS,
  arcText,
  drawCover,
  fitText,
  grain,
  roundRect,
  type Ctx,
} from "./draw";
import {
  bagIcon,
  barcode,
  gull,
  house,
  palmTree,
  ribbon,
  scooter,
  seal,
  signpost,
  sparkle,
  stamp,
  sunOverWater,
  surfboard,
  tapeStrip,
} from "./stickers";

export type Format = "pfp" | "card" | "banner";
export { THEMES, themeById };
export type { Theme, Persona };

const HEIC_RE = /(heic|heif)/i;

export async function fileToImage(file: File): Promise<ImageBitmap> {
  let blob: Blob = file;
  if (HEIC_RE.test(file.type) || HEIC_RE.test(file.name)) {
    const heic2any = (await import("heic2any")).default as (o: {
      blob: Blob;
      toType?: string;
      quality?: number;
    }) => Promise<Blob | Blob[]>;
    const out = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.92 });
    blob = Array.isArray(out) ? out[0]! : out;
  }
  try {
    return await createImageBitmap(blob);
  } catch {
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.decoding = "async";
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error("Could not read that image"));
        img.src = url;
      });
      return await createImageBitmap(img);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

export async function ensureFonts() {
  if (typeof document === "undefined" || !document.fonts) return;
  await Promise.all([
    document.fonts.load('900 100px "Fraunces"'),
    document.fonts.load('900 100px "Archivo Black"'),
    document.fonts.load('700 40px "Space Grotesk"'),
    document.fonts.load('500 40px "JetBrains Mono"'),
    document.fonts.load('400 60px "Tiro Devanagari Hindi"'),
  ]).catch(() => undefined);
  await document.fonts.ready.catch(() => undefined);
}

export type Adjust = { zoom: number; offX: number; offY: number; focus?: Focus };

export type CardFields = {
  name: string;
  role: string;
  handle: string;
  persona: Persona;
  theme: Theme;
  shareUrl: string;
};

export { makePersona };

function paperBase(ctx: Ctx, t: Theme, x: number, y: number, w: number, h: number) {
  const g = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
  g.addColorStop(0, t.paper);
  g.addColorStop(1, t.paperAlt);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

function vertLabel(ctx: Ctx, t: Theme, text: string, x: number, y: number, up: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(up ? -Math.PI / 2 : Math.PI / 2);
  ctx.fillStyle = t.ink;
  ctx.font = `700 22px ${MONO}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Builder Pass — the illustrated Goa poster card (1080 x 1350)        */
/* ------------------------------------------------------------------ */

export function renderCard(
  img: ImageBitmap | null,
  f: CardFields,
  o: Adjust,
  opts: { transparent?: boolean } = {},
): HTMLCanvasElement {
  const W = 1080;
  const H = 1350;
  const t = f.theme;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.textBaseline = "alphabetic";

  const P = 26;
  const ix = P;
  const iy = P;
  const iw = W - P * 2;
  const ih = H - P * 2;

  if (!opts.transparent) {
    ctx.fillStyle = t.borderInk;
    ctx.fillRect(0, 0, W, H);
  }
  // green frame
  ctx.fillStyle = t.border;
  roundRect(ctx, 8, 8, W - 16, H - 16, 40);
  ctx.fill();

  ctx.save();
  roundRect(ctx, ix, iy, iw, ih, 28);
  ctx.clip();
  paperBase(ctx, t, ix, iy, iw, ih);

  const cx = W / 2;

  /* --- ambient background art --- */
  ctx.save();
  ctx.globalAlpha = t.dark ? 0.5 : 0.32;
  palmTree(ctx, t, ix + 74, iy + 330, 1.15, true);
  palmTree(ctx, t, ix + iw - 62, iy + 300, 1.25);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.85;
  gull(ctx, t, ix + 250, iy + 92, 1.1);
  gull(ctx, t, ix + 300, iy + 66, 0.8);
  gull(ctx, t, ix + iw - 300, iy + 108, 0.9);
  ctx.restore();

  /* --- top row: stamp, plaque, seal --- */
  stamp(ctx, t, ix + 26, iy + 26, 104, 122);

  const plW = 150;
  const plH = 118;
  const plX = cx - plW / 2;
  const plY = iy + 8;
  ctx.save();
  ctx.fillStyle = t.ink;
  roundRect(ctx, plX + 6, plY + 10, plW - 12, plH, 14);
  ctx.fill();
  ctx.fillStyle = t.accent;
  roundRect(ctx, plX, plY, plW, plH, 14);
  ctx.fill();
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 3;
  roundRect(ctx, plX, plY, plW, plH, 14);
  ctx.stroke();
  ctx.fillStyle = t.paper;
  ctx.textAlign = "center";
  ctx.font = `900 40px ${HEAVY}`;
  ctx.fillText("HH", cx, plY + 46);
  ctx.fillText("GOA", cx, plY + 84);
  ctx.font = `700 22px ${MONO}`;
  ctx.fillText("2026", cx, plY + 108);
  ctx.textAlign = "left";
  ctx.restore();
  tapeStrip(ctx, cx, plY + plH + 8, 210, 26, 0.02);

  seal(ctx, t, ix + iw - 104, iy + 100, 78, arcText);

  /* --- wordmark --- */
  const wordY = iy + 250;
  ctx.textAlign = "center";
  ctx.fillStyle = t.ink;
  const left = "HACKER";
  const mid = "गोवा";
  const right = "HOUSE";
  ctx.font = `900 74px ${DISPLAY}`;
  const wl = ctx.measureText(left).width;
  const wr = ctx.measureText(right).width;
  ctx.font = `400 74px ${DEVA}`;
  const wm = ctx.measureText(mid).width;
  const gap = 22;
  const total = wl + wm + wr + gap * 2;
  let wx = cx - total / 2;
  ctx.textAlign = "left";
  ctx.font = `900 74px ${DISPLAY}`;
  ctx.fillText(left, wx, wordY);
  wx += wl + gap;
  ctx.fillStyle = t.accent;
  ctx.font = `400 74px ${DEVA}`;
  ctx.fillText(mid, wx, wordY);
  wx += wm + gap;
  ctx.fillStyle = t.ink;
  ctx.font = `900 74px ${DISPLAY}`;
  ctx.fillText(right, wx, wordY);

  /* --- photo medallion --- */
  const pcy = iy + 500;
  const R = 188;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, pcy, R, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = t.paperAlt;
  ctx.fillRect(cx - R, pcy - R, R * 2, R * 2);
  if (img) {
    drawCover(ctx, img, cx - R, pcy - R, R * 2, R * 2, {
      zoom: o.zoom,
      offX: o.offX * R,
      offY: o.offY * R,
      focus: o.focus ?? DEFAULT_FOCUS,
      anchorY: 0.5,
    });
  }
  ctx.restore();
  ctx.lineWidth = 16;
  ctx.strokeStyle = t.accent2;
  ctx.beginPath();
  ctx.arc(cx, pcy, R + 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = t.accent;
  ctx.beginPath();
  ctx.arc(cx, pcy, R + 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.setLineDash([5, 12]);
  ctx.strokeStyle = t.ink;
  ctx.beginPath();
  ctx.arc(cx, pcy, R + 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  /* --- flanking stickers --- */
  signpost(ctx, t, ix + 108, pcy - 130, 0.86);
  house(ctx, t, ix + iw - 218, pcy - 42, 0.82);
  scooter(ctx, t, ix + iw - 196, pcy + 92, 0.8);
  surfboard(ctx, t, ix + 46, pcy + 240, 0.62, -0.16, t.accent2);
  surfboard(ctx, t, ix + 92, pcy + 244, 0.58, 0.12, t.sea);
  sparkle(ctx, t.accent2, ix + 214, iy + 196, 1.5);
  sparkle(ctx, t.accent, ix + iw - 236, iy + 210, 1.2);
  sparkle(ctx, t.accent3, cx + 232, pcy - 168, 1.3);

  // speech sticker
  ctx.save();
  ctx.translate(ix + iw - 132, pcy - 168);
  ctx.rotate(0.12);
  ctx.fillStyle = t.accent2;
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 3;
  roundRect(ctx, -66, -34, 132, 68, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = t.ink;
  ctx.font = `700 24px ${SANS}`;
  ctx.textAlign = "center";
  ctx.fillText("LET'S", 0, -4);
  ctx.fillText("BUILD!", 0, 24);
  ctx.textAlign = "left";
  ctx.restore();

  vertLabel(ctx, t, "28 – 31 OCT 2026", ix + 30, pcy - 40, true);
  vertLabel(ctx, t, "GOA · INDIA", ix + iw - 30, pcy - 40, false);

  /* --- name plate --- */
  const npY = pcy + R + 62;
  const npX = ix + 96;
  const npW = iw - 192;
  ctx.fillStyle = t.plate;
  roundRect(ctx, npX, npY, npW, 70, 14);
  ctx.fill();
  ctx.strokeStyle = t.ink;
  ctx.lineWidth = 3;
  roundRect(ctx, npX, npY, npW, 70, 14);
  ctx.stroke();
  ctx.fillStyle = t.accent2;
  for (const dx of [npX + 22, npX + npW - 22]) sparkle(ctx, t.accent2, dx, npY + 35, 1.05);
  const nameTxt = (f.name || "YOUR NAME").toUpperCase();
  const nameSize = fitText(ctx, nameTxt, npW - 96, 42, "900", HEAVY, 20);
  ctx.fillStyle = t.plateInk;
  ctx.font = `900 ${nameSize}px ${HEAVY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(nameTxt, npX + npW / 2, npY + 37);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  /* --- role ribbon --- */
  const roleTxt = (f.role || "BUILDER").toUpperCase();
  ctx.font = `700 26px ${SANS}`;
  const rbW = Math.min(iw - 240, ctx.measureText(roleTxt).width + 150);
  ribbon(ctx, t, cx - rbW / 2, npY + 88, rbW, 56, roleTxt, t.accent2, t.accent, `700 26px ${SANS}`);

  /* --- three info columns --- */
  const colY = npY + 186;
  const colW = (iw - 120) / 3;
  const colX = [ix + 60, ix + 60 + colW, ix + 60 + colW * 2];
  ctx.strokeStyle = t.ink;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 2;
  for (const dx of [colX[1]!, colX[2]!]) {
    ctx.beginPath();
    ctx.moveTo(dx - 4, colY - 34);
    ctx.lineTo(dx - 4, colY + 150);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const heads = ["BUILDER CLASS", "BEACH BAG", "CURRENTLY SHIPPING"];
  heads.forEach((hd, i) => {
    ctx.fillStyle = t.accent;
    ctx.font = `700 17px ${MONO}`;
    ctx.textAlign = "center";
    ctx.fillText(`✦ ${hd} ✦`, colX[i]! + colW / 2, colY - 4);
    ctx.textAlign = "left";
  });

  // column 1 — class, two lines
  const [c1, c2] = f.persona.builderClass.split(" ");
  ctx.textAlign = "center";
  ctx.fillStyle = t.accent;
  const csize = Math.min(
    34,
    fitText(ctx, c2 ?? "", colW - 24, 34, "900", HEAVY, 18),
    fitText(ctx, c1 ?? "", colW - 24, 34, "900", HEAVY, 18),
  );
  ctx.font = `900 ${csize}px ${HEAVY}`;
  ctx.fillText(c1 ?? "", colX[0]! + colW / 2, colY + 46);
  ctx.fillText(c2 ?? "", colX[0]! + colW / 2, colY + 46 + csize + 6);

  // column 2 — bag items
  ctx.textAlign = "left";
  f.persona.bag.forEach((b, i) => {
    const by = colY + 34 + i * 44;
    bagIcon(ctx, t, b.icon, colX[1]! + 32, by, 0.95);
    ctx.fillStyle = t.ink;
    ctx.font = `500 21px ${MONO}`;
    ctx.fillText(b.label.toUpperCase(), colX[1]! + 58, by + 7);
  });

  // column 3 — shipping
  ctx.textAlign = "center";
  ctx.fillStyle = t.sea;
  const shipWords = f.persona.shipping.split(" ");
  const lines: string[] = [];
  let line = "";
  ctx.font = `900 30px ${HEAVY}`;
  for (const wd of shipWords) {
    const next = line ? `${line} ${wd}` : wd;
    if (ctx.measureText(next).width > colW - 30 && line) {
      lines.push(line);
      line = wd;
    } else line = next;
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, colX[2]! + colW / 2, colY + 46 + i * 34);
  });
  // wave underline
  ctx.strokeStyle = t.leaf;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const wy = colY + 60 + lines.length * 34 + i * 12;
    ctx.beginPath();
    for (let dx = -colW / 2 + 24; dx < colW / 2 - 24; dx += 16) {
      ctx.quadraticCurveTo(
        colX[2]! + colW / 2 + dx + 4,
        wy - 5,
        colX[2]! + colW / 2 + dx + 16,
        wy,
      );
    }
    ctx.stroke();
  }
  ctx.textAlign = "left";

  /* --- footer: QR + barcode --- */
  const fy = colY + 168;
  drawQR(ctx, f.shareUrl, ix + 62, fy, 112, t.ink);
  ctx.fillStyle = t.ink;
  ctx.font = `700 15px ${MONO}`;
  ctx.fillText("SCAN TO", ix + 190, fy + 50);
  ctx.fillText("MAKE YOURS", ix + 190, fy + 72);

  ctx.textAlign = "center";
  ctx.fillStyle = t.ink;
  ctx.font = `700 19px ${MONO}`;
  ctx.fillText("BUILDER ID", ix + iw - 210, fy + 16);
  ctx.font = `500 19px ${MONO}`;
  ctx.fillText(f.persona.passId, ix + iw - 210, fy + 42);
  ctx.textAlign = "left";
  barcode(ctx, ix + iw - 320, fy + 58, 220, 50, t.ink);

  /* --- bottom ribbon --- */
  const brY = iy + ih - 74;
  ctx.fillStyle = t.plate;
  roundRect(ctx, ix + 150, brY, iw - 300, 54, 10);
  ctx.fill();
  ctx.fillStyle = t.accent2;
  ctx.font = `700 30px ${MONO}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✦  #FRAMEINGOA  ✦", cx, brY + 28);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  if (f.handle) {
    ctx.fillStyle = t.ink;
    ctx.font = `500 18px ${MONO}`;
    ctx.textAlign = "center";
    ctx.fillText("@" + f.handle.replace(/^@/, ""), cx, brY - 14);
    ctx.textAlign = "left";
  }

  ctx.restore();
  grain(ctx, W, H, t.grain);
  return c;
}

/* ------------------------------------------------------------------ */
/* PFP frame (1024²)                                                    */
/* ------------------------------------------------------------------ */

export function renderPfp(img: ImageBitmap | null, t: Theme, o: Adjust): HTMLCanvasElement {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d")!;

  paperBase(ctx, t, 0, 0, S, S);
  ctx.save();
  ctx.globalAlpha = 0.5;
  sunOverWater(ctx, t, S / 2, S * 0.68, S * 0.36);
  ctx.restore();

  const R = S * 0.34;
  ctx.save();
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = t.paperAlt;
  ctx.fillRect(S / 2 - R, S / 2 - R, R * 2, R * 2);
  if (img) {
    drawCover(ctx, img, S / 2 - R, S / 2 - R, R * 2, R * 2, {
      zoom: o.zoom,
      offX: o.offX * R,
      offY: o.offY * R,
      focus: o.focus ?? DEFAULT_FOCUS,
      anchorY: 0.5,
    });
  }
  ctx.restore();

  ctx.lineWidth = 18;
  ctx.strokeStyle = t.accent2;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, R + 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.strokeStyle = t.accent;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, R + 26, 0, Math.PI * 2);
  ctx.stroke();

  const bandR = R + 74;
  ctx.save();
  ctx.lineWidth = 64;
  ctx.strokeStyle = t.plate;
  ctx.beginPath();
  ctx.arc(S / 2, S / 2, bandR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = t.plateInk;
  ctx.font = `900 42px ${HEAVY}`;
  arcText(ctx, "HACKER HOUSE · गोवा 2026", S / 2, S / 2, bandR, -Math.PI / 2, false, 5);
  ctx.fillStyle = t.accent2;
  ctx.font = `700 38px ${MONO}`;
  arcText(ctx, "#FrameInGoa", S / 2, S / 2, bandR, Math.PI / 2, true, 5);

  palmTree(ctx, t, 96, S - 40, 1.0, true);
  palmTree(ctx, t, S - 96, S - 40, 1.1);
  sparkle(ctx, t.accent, 150, 160, 2);
  sparkle(ctx, t.accent2, S - 170, 190, 1.6);
  gull(ctx, t, 250, 120, 1.2);
  gull(ctx, t, S - 300, 150, 0.9);

  grain(ctx, S, S, t.grain);
  return c;
}

/* ------------------------------------------------------------------ */
/* X banner (1500 x 500)                                                */
/* ------------------------------------------------------------------ */

export function renderBanner(
  img: ImageBitmap | null,
  f: Pick<CardFields, "name" | "role" | "persona" | "theme">,
  o: Adjust,
): HTMLCanvasElement {
  const W = 1500;
  const H = 500;
  const t = f.theme;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  paperBase(ctx, t, 0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.4;
  sunOverWater(ctx, t, W * 0.5, H * 0.86, 190);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.5;
  palmTree(ctx, t, 120, H + 20, 1.7, true);
  palmTree(ctx, t, W - 110, H + 24, 1.9);
  ctx.restore();
  gull(ctx, t, 420, 78, 1.2);
  gull(ctx, t, 470, 54, 0.9);
  sparkle(ctx, t.accent2, 330, 120, 1.6);
  sparkle(ctx, t.accent, W - 330, 380, 1.4);

  // photo disc, left third
  const R = 150;
  const dx = 300;
  const dy = H / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(dx, dy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = t.paperAlt;
  ctx.fillRect(dx - R, dy - R, R * 2, R * 2);
  if (img) {
    drawCover(ctx, img, dx - R, dy - R, R * 2, R * 2, {
      zoom: o.zoom,
      offX: o.offX * R,
      offY: o.offY * R,
      focus: o.focus ?? DEFAULT_FOCUS,
      anchorY: 0.5,
    });
  }
  ctx.restore();
  ctx.lineWidth = 14;
  ctx.strokeStyle = t.accent2;
  ctx.beginPath();
  ctx.arc(dx, dy, R + 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = t.accent;
  ctx.beginPath();
  ctx.arc(dx, dy, R + 22, 0, Math.PI * 2);
  ctx.stroke();

  // type block
  const tx = 520;
  ctx.fillStyle = t.ink;
  ctx.font = `900 62px ${DISPLAY}`;
  ctx.fillText("HACKER", tx, 190);
  const w1 = ctx.measureText("HACKER").width;
  ctx.fillStyle = t.accent;
  ctx.font = `400 62px ${DEVA}`;
  ctx.fillText("गोवा", tx + w1 + 18, 190);
  const w2 = ctx.measureText("गोवा").width;
  ctx.fillStyle = t.ink;
  ctx.font = `900 62px ${DISPLAY}`;
  ctx.fillText("HOUSE", tx + w1 + w2 + 36, 190);

  ctx.fillStyle = t.ink;
  const nm = (f.name || "YOUR NAME").toUpperCase();
  const ns = fitText(ctx, nm, W - tx - 120, 54, "900", HEAVY, 24);
  ctx.font = `900 ${ns}px ${HEAVY}`;
  ctx.fillText(nm, tx, 268);

  ribbon(
    ctx,
    t,
    tx,
    300,
    Math.min(560, 200 + f.persona.builderClass.length * 16),
    52,
    f.persona.builderClass,
    t.accent2,
    t.accent,
    `700 24px ${SANS}`,
  );

  ctx.fillStyle = t.ink;
  ctx.font = `700 24px ${MONO}`;
  ctx.fillText(`28–31 OCT 2026  ·  ANJUNA, GOA  ·  #FRAMEINGOA`, tx, 400);

  stamp(ctx, t, W - 170, 40, 100, 118);

  grain(ctx, W, H, t.grain);
  return c;
}

export function canvasToBlob(c: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) =>
    c.toBlob((b) => (b ? res(b) : rej(new Error("export failed"))), "image/png", 0.95),
  );
}
