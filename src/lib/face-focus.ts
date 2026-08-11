/**
 * Face-aware focal point detection.
 *
 * Returns a normalized point (0..1) inside the image that should be pinned to
 * the frame's focal anchor, so heads stay centered without manual nudging.
 *
 * Strategy:
 *  1. Native FaceDetector (Chrome/Android, Safari behind flag) when available.
 *  2. Skin-tone cluster heuristic (works everywhere, no dependencies).
 *  3. Rule-of-thirds fallback.
 */

export type Focus = { x: number; y: number; source: "face" | "skin" | "default" };

export const DEFAULT_FOCUS: Focus = { x: 0.5, y: 0.42, source: "default" };

const clamp01 = (n: number) => (n < 0.06 ? 0.06 : n > 0.94 ? 0.94 : n);

type Box = { x: number; y: number; width: number; height: number };

async function viaFaceDetector(img: ImageBitmap): Promise<Focus | null> {
  const Ctor = (globalThis as unknown as { FaceDetector?: new (o?: unknown) => unknown })
    .FaceDetector;
  if (!Ctor) return null;
  try {
    const detector = new Ctor({ fastMode: true, maxDetectedFaces: 8 }) as {
      detect: (s: ImageBitmap) => Promise<{ boundingBox: Box }[]>;
    };
    const faces = await detector.detect(img);
    if (!faces?.length) return null;

    // Weight by face area so the subject wins over background bystanders.
    let wsum = 0;
    let cx = 0;
    let cy = 0;
    for (const f of faces) {
      const b = f.boundingBox;
      const w = Math.max(1, b.width * b.height);
      wsum += w;
      cx += (b.x + b.width / 2) * w;
      // Eye line sits a little above the box center; framing there reads better.
      cy += (b.y + b.height * 0.42) * w;
    }
    return {
      x: clamp01(cx / wsum / img.width),
      y: clamp01(cy / wsum / img.height),
      source: "face",
    };
  } catch {
    return null;
  }
}

function isSkin(r: number, g: number, b: number) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max < 60 || max > 250) return false;
  if (max - min < 14) return false;
  if (r <= g || r <= b) return false;
  if (r - g < 12) return false;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return cb > 76 && cb < 130 && cr > 132 && cr < 178;
}

function viaSkinCluster(img: ImageBitmap): Focus | null {
  try {
    const W = 96;
    const H = Math.max(1, Math.round((img.height / img.width) * W));
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, W, H);
    const { data } = ctx.getImageData(0, 0, W, H);

    const ys: number[] = [];
    const pts: { x: number; y: number }[] = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        if (data[i + 3]! < 200) continue;
        if (isSkin(data[i]!, data[i + 1]!, data[i + 2]!)) {
          pts.push({ x, y });
          ys.push(y);
        }
      }
    }
    const total = W * H;
    // Too little = no subject; too much = skin-toned wall or heavy warm filter.
    if (pts.length < total * 0.004 || pts.length > total * 0.45) return null;

    ys.sort((a, b) => a - b);
    const q = (p: number) => ys[Math.min(ys.length - 1, Math.floor(ys.length * p))]!;
    const top = q(0.08);
    const band = q(0.34);
    // Head band: the upper slice of the skin mass, which excludes arms/torso.
    const inBand = pts.filter((p) => p.y >= top && p.y <= band + 1);
    const use = inBand.length > pts.length * 0.08 ? inBand : pts;

    let sx = 0;
    let sy = 0;
    for (const p of use) {
      sx += p.x;
      sy += p.y;
    }
    return {
      x: clamp01(sx / use.length / W),
      y: clamp01(sy / use.length / H),
      source: "skin",
    };
  } catch {
    return null;
  }
}

export async function detectFocus(img: ImageBitmap): Promise<Focus> {
  return (await viaFaceDetector(img)) ?? viaSkinCluster(img) ?? DEFAULT_FOCUS;
}
