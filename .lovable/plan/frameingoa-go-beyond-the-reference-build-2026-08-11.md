# FrameInGoa — go beyond the reference build

The shared entry is a single illustrated Goa poster card, hand-drawn style, one layout, one output. It wins on craft. To beat it, this build wins on craft **plus** things it structurally cannot do: personalization depth, motion, and shareability.

## 1. Craft parity: a hand-illustrated poster card

Rebuild the Builder Pass so it reads as an illustrated Goa poster, not a gradient badge:

- Warm cream paper base with subtle grain, deep-green rounded border, ticket notches.
- Devanagari accent in the wordmark ("HACKER गोवा HOUSE") using a Devanagari webfont.
- Sticker layer drawn procedurally on canvas: Goa postage stamp, "BUILD IN GOA / SHIP FROM PARADISE" circular seal, BUILD/SHIP/REPEAT signpost, palms, Portuguese house, scooter, surfboards, gulls, sparkles, sunset over water.
- Circular photo window with double ring, face-aware centering (already built) reused.
- Name plate, role ribbon, and three info columns: Builder Class, Beach Bag, Currently Shipping.
- Footer: real scannable QR (left), barcode + Builder ID (right), `#FRAMEINGOA` ribbon strip.

Illustration is vector-drawn in canvas code (no image assets), so it stays instant and infinitely re-composable.

## 2. Things the reference cannot do

- **Four theme skins**, one tap each, all same craft level: Sunset Anjuna (cream/coral), Midnight Rave (deep indigo/neon), Feni Green (retro green/mustard), Monsoon (slate/teal). Stickers recolor with the palette.
- **Builder Class engine**: pick a stack/vibe and the card generates a title, a beach-bag trio, and a "currently shipping" line, with a deterministic seed from the name so the same person always gets the same card. Dice button to reroll.
- **Animated share card**: export a short looping MP4/WebM (sun pulses, scanline drift, sparkles twinkle, stamp settles) alongside the PNG — X autoplays video, so this out-performs a static image in feed.
- **Sticker mode**: transparent-PNG export of the badge for Slack/Discord/Notion.
- **Three formats**: PFP frame (1024²), Builder Pass (1080×1350), and new X banner (1500×500) so a user brands their whole profile in one session.
- **Verifiable pass**: QR encodes the pass URL so the card is scannable, not decorative.

## 3. Polish that reads as "top entry"

- Sub-second render, no login, no server, works offline after first load.
- Mobile-first: one-thumb flow, sticky Download / Share / Copy bar, haptic-feel tap states.
- Card flip animation on the preview (front = pass, back = QR + stats).
- Keyboard shortcuts and a `?seed=` shareable link that restores a card exactly.
- OG image + head metadata so the site link itself previews as a card.

## Technical notes

- All drawing stays in `src/lib/frame-render.ts`, split into `themes.ts`, `stickers.ts` (procedural sticker primitives), `card-poster.ts`, `pfp.ts`, `banner.ts`.
- `src/lib/builder-class.ts` — seeded generator (hash name → class, bag, shipping line).
- QR via a small client-side QR lib; no network.
- Animation export via `CanvasCaptureMediaStreamTrack` + `MediaRecorder` (WebM), with graceful fallback to animated-frame GIF-less PNG if unsupported.
- Devanagari + display fonts loaded via `<link>` in `__root.tsx`, awaited with `document.fonts.ready` before first render.
- Face-aware focus and HEIC support stay as-is.

## Build order

1. Theme tokens + poster base (paper, border, notches, grain).
2. Sticker primitives library + composition pass.
3. Builder Class engine + info columns, QR, barcode.
4. Theme switcher + reroll UI.
5. PFP + banner formats reskinned to match.
6. Animated export, sticker export, seed links, metadata.
