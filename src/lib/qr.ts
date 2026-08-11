import QRCode from "qrcode";
import type { Ctx } from "./draw";

/** Draws a real, scannable QR code. Client-side, no network. */
export function drawQR(ctx: Ctx, text: string, x: number, y: number, size: number, fg: string) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const data = qr.modules.data;
  const cell = size / n;
  ctx.save();
  ctx.fillStyle = fg;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (data[r * n + c]) ctx.fillRect(x + c * cell, y + r * cell, cell + 0.6, cell + 0.6);
    }
  }
  ctx.restore();
}
