/** Records a short looping animated version of the artwork as WebM (X autoplays video). */

export function canRecord(): boolean {
  return (
    typeof MediaRecorder !== "undefined" &&
    typeof HTMLCanvasElement !== "undefined" &&
    typeof HTMLCanvasElement.prototype.captureStream === "function"
  );
}

function pickMime(): string | undefined {
  const list = [
    "video/mp4;codecs=avc1",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  return list.find((m) => MediaRecorder.isTypeSupported?.(m));
}

/**
 * Animates the static artwork: light sweep across the card, twinkling sparkles,
 * and a gentle breathing scale. 3 seconds, seamless loop.
 */
export async function recordLoop(base: HTMLCanvasElement, ms = 3000): Promise<Blob> {
  const w = base.width;
  const h = base.height;
  const stage = document.createElement("canvas");
  stage.width = w;
  stage.height = h;
  const ctx = stage.getContext("2d")!;
  const stream = stage.captureStream(30);
  const mime = pickMime();
  const rec = new MediaRecorder(
    stream,
    mime ? { mimeType: mime, videoBitsPerSecond: 8e6 } : undefined,
  );
  const chunks: BlobPart[] = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

  const sparks = Array.from({ length: 26 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 3 + Math.random() * 7,
    p: Math.random(),
  }));

  const start = performance.now();
  let raf = 0;
  const draw = () => {
    const el = performance.now() - start;
    const k = (el % ms) / ms;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(base, 0, 0);

    // diagonal light sweep
    const sx = -w + k * (w * 2.6);
    const g = ctx.createLinearGradient(sx, 0, sx + w * 0.42, h);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, "rgba(255,255,255,0.16)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // twinkles
    for (const s of sparks) {
      const a = 0.5 + 0.5 * Math.sin((k + s.p) * Math.PI * 2 * 2);
      ctx.save();
      ctx.globalAlpha = a * 0.75;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * (0.4 + a * 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    raf = requestAnimationFrame(draw);
  };

  draw();
  rec.start();
  await new Promise((r) => setTimeout(r, ms + 120));
  const done = new Promise<Blob>((res) => {
    rec.onstop = () => res(new Blob(chunks, { type: mime?.split(";")[0] ?? "video/webm" }));
  });
  rec.stop();
  cancelAnimationFrame(raf);
  return done;
}
