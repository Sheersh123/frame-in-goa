import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { DEFAULT_FOCUS, detectFocus, type Focus } from "@/lib/face-focus";
import { makePersona } from "@/lib/builder-class";
import { THEMES, themeById } from "@/lib/themes";
import { canRecord, recordLoop } from "@/lib/animate";
import {
  canvasToBlob,
  ensureFonts,
  fileToImage,
  renderBanner,
  renderCard,
  renderPfp,
  type CardFields,
  type Format,
} from "@/lib/frame-render";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "FrameInGoa — HH Goa 2026 Builder Pass, PFP Frame & Banner" },
      {
        name: "description",
        content:
          "Upload a photo and get an illustrated HH Goa 2026 builder pass, PFP frame or X banner in seconds. Four themes, animated share card, #FrameInGoa.",
      },
      { property: "og:title", content: "FrameInGoa — HH Goa 2026 Builder Pass Generator" },
      {
        property: "og:description",
        content:
          "Illustrated Goa builder passes, PFP frames and banners. Instant, client-side, no login.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://frame-in-goa-buddy.lovable.app/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "FrameInGoa — HH Goa 2026 Builder Pass Generator" },
      {
        name: "twitter:description",
        content: "Upload a photo. Get your HH Goa 2026 pass. Share with #FrameInGoa.",
      },
    ],
    links: [{ rel: "canonical", href: "https://frame-in-goa-buddy.lovable.app/" }],
  }),
});

const CAPTION = (cls: string) =>
  `Locked in for Hacker House Goa 2026 🌴🌇\n${cls ? `Builder class: ${cls}.\n` : ""}Made mine in 10 seconds — go grab yours.\n\n#FrameInGoa`;

const FORMATS: [Format, string][] = [
  ["card", "Builder Pass"],
  ["pfp", "PFP Frame"],
  ["banner", "X Banner"],
];

function Index() {
  const [format, setFormat] = useState<Format>("card");
  const [themeId, setThemeId] = useState("anjuna");
  const [img, setImg] = useState<ImageBitmap | null>(null);
  const [focus, setFocus] = useState<Focus>(DEFAULT_FOCUS);
  const [autoFrame, setAutoFrame] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [offX, setOffX] = useState(0);
  const [offY, setOffY] = useState(0);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [handle, setHandle] = useState("");
  const [salt, setSalt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const theme = useMemo(() => themeById(themeId), [themeId]);
  const persona = useMemo(
    () => makePersona(`${name || "builder"}|${role || "goa"}`, salt),
    [name, role, salt],
  );

  // Restore a shared card from ?seed=
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("n")) setName(p.get("n")!);
    if (p.get("r")) setRole(p.get("r")!);
    if (p.get("h")) setHandle(p.get("h")!);
    if (p.get("t")) setThemeId(p.get("t")!);
    if (p.get("s")) setSalt(Number(p.get("s")) || 0);
    void ensureFonts().then(() => setUrl((u) => u));
  }, []);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "https://frame-in-goa-buddy.lovable.app/";
    const p = new URLSearchParams();
    if (name) p.set("n", name);
    if (role) p.set("r", role);
    if (handle) p.set("h", handle);
    p.set("t", themeId);
    if (salt) p.set("s", String(salt));
    return `${window.location.origin}/?${p.toString()}`;
  }, [name, role, handle, themeId, salt]);

  const onFile = useCallback(async (file: File | undefined | null) => {
    if (!file) return;
    setBusy(true);
    try {
      await ensureFonts();
      const bmp = await fileToImage(file);
      const f = await detectFocus(bmp);
      setImg(bmp);
      setFocus(f);
      setAutoFrame(true);
      setZoom(1);
      setOffX(0);
      setOffY(0);
    } catch {
      toast.error("Couldn't read that photo. Try a JPG or PNG.");
    } finally {
      setBusy(false);
    }
  }, []);

  const activeFocus = autoFrame ? focus : DEFAULT_FOCUS;

  const render = useCallback(
    (transparent = false) => {
      const fields: CardFields = {
        name: name.trim(),
        role: role.trim(),
        handle: handle.trim(),
        persona,
        theme,
        shareUrl,
      };
      const adj = { zoom, offX, offY, focus: activeFocus };
      if (format === "pfp") return renderPfp(img, theme, adj);
      if (format === "banner") return renderBanner(img, fields, adj);
      return renderCard(img, fields, adj, { transparent });
    },
    [format, img, theme, persona, name, role, handle, shareUrl, zoom, offX, offY, activeFocus],
  );

  useEffect(() => {
    let alive = true;
    void ensureFonts().then(() => {
      if (!alive) return;
      const c = render();
      canvasRef.current = c;
      setUrl(c.toDataURL("image/png"));
    });
    return () => {
      alive = false;
    };
  }, [render]);

  const filename = (ext = "png") =>
    `hhgoa2026-${format}-${(name || "builder").toLowerCase().replace(/\s+/g, "-")}.${ext}`;

  const saveBlob = (blob: Blob, fn: string) => {
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = u;
    a.download = fn;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 5000);
  };

  const download = async () => {
    if (!canvasRef.current) return;
    saveBlob(await canvasToBlob(canvasRef.current), filename());
    toast.success("Saved. Now go post it.");
  };

  const downloadSticker = async () => {
    const c = render(true);
    saveBlob(await canvasToBlob(c), filename("sticker.png"));
    toast.success("Transparent sticker saved — drop it in Slack or Discord.");
  };

  const downloadVideo = async () => {
    if (!canvasRef.current || !canRecord()) {
      toast.error("Your browser can't record video — grab the PNG instead.");
      return;
    }
    setRecording(true);
    try {
      const blob = await recordLoop(canvasRef.current, 3000);
      saveBlob(blob, filename(blob.type.includes("mp4") ? "mp4" : "webm"));
      toast.success("Animated card saved — video posts autoplay on X.");
    } catch {
      toast.error("Recording failed. The PNG still works.");
    } finally {
      setRecording(false);
    }
  };

  const shareToX = async () => {
    if (!canvasRef.current) return;
    const caption = CAPTION(format === "pfp" ? "" : persona.builderClass);
    const blob = await canvasToBlob(canvasRef.current);
    const file = new File([blob], filename(), { type: "image/png" });
    const nav = navigator as Navigator & {
      canShare?: (d: ShareData) => boolean;
      share?: (d: ShareData) => Promise<void>;
    };
    if (nav.canShare?.({ files: [file] }) && nav.share) {
      try {
        await nav.share({ files: [file], text: caption });
        return;
      } catch {
        /* cancelled — fall through */
      }
    }
    saveBlob(blob, filename());
    try {
      await navigator.clipboard.write?.([new ClipboardItem({ "image/png": blob })]);
      toast.success("Image copied — paste it into the tweet with ⌘V");
    } catch {
      toast.message("Image downloaded — attach it in the tweet composer");
    }
    window.open(
      `https://x.com/intent/post?text=${encodeURIComponent(caption)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Card link copied — it restores this exact pass.");
    } catch {
      toast.error("Couldn't copy the link.");
    }
  };

  return (
    <main className="min-h-screen px-4 pb-24 pt-8 sm:px-6">
      <Toaster position="top-center" />
      <header className="mx-auto max-w-5xl text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-mint sm:text-xs">
          Hacker House · गोवा · 28–31 Oct 2026
        </p>
        <h1 className="mt-3 font-display text-4xl leading-[0.95] sm:text-6xl">
          <span className="text-gradient-sunset">FRAME IN GOA</span>
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-sm text-muted-foreground sm:text-base">
          Drop a photo, get an illustrated Goa builder pass, PFP frame or X banner. Four themes,
          a generated builder class, an animated share card. No login, no waiting.
        </p>
      </header>

      <div className="mx-auto mt-8 grid max-w-5xl gap-6 lg:grid-cols-[1fr_1.05fr]">
        {/* Controls */}
        <section className="surface-panel order-2 p-5 sm:p-6 lg:order-1">
          <div className="flex gap-1 rounded-full bg-secondary p-1">
            {FORMATS.map(([k, label]) => (
              <button
                key={k}
                onClick={() => setFormat(k)}
                className={`flex-1 rounded-full px-2 py-2.5 font-mono text-[10px] uppercase tracking-widest transition-colors sm:text-xs ${
                  format === k ? "bg-coral text-ink" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Theme
            </p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setThemeId(t.id)}
                  title={t.name}
                  className={`rounded-xl border p-2 transition-colors ${
                    themeId === t.id ? "border-sun" : "border-border hover:border-muted-foreground"
                  }`}
                >
                  <span className="flex h-6 overflow-hidden rounded-md">
                    {[t.paper, t.border, t.accent, t.accent2].map((cc, i) => (
                      <span key={i} className="flex-1" style={{ background: cc }} />
                    ))}
                  </span>
                  <span className="mt-1.5 block truncate font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {t.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void onFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className={`mt-4 cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
              dragging ? "border-mint bg-mint/10" : "border-border hover:border-sun"
            }`}
          >
            <p className="font-display text-base">
              {busy ? "Developing…" : img ? "Swap photo" : "Upload your photo"}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              JPG · PNG · HEIC · WEBP
            </p>
            <input
              ref={inputRef}
              type="file"
              accept="image/*,.heic,.heif"
              className="hidden"
              onChange={(e) => void onFile(e.target.files?.[0])}
            />
          </div>

          {img && (
            <div className="mt-5 space-y-4">
              <button
                type="button"
                onClick={() => {
                  setAutoFrame((v) => !v);
                  setOffX(0);
                  setOffY(0);
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition-colors ${
                  autoFrame
                    ? "border-primary/50 bg-primary/10"
                    : "border-border bg-transparent hover:bg-muted/40"
                }`}
              >
                <span>
                  <span className="block font-mono text-xs tracking-[0.18em] text-muted-foreground">
                    AUTO-FRAME
                  </span>
                  <span className="block text-sm font-semibold text-foreground">
                    {autoFrame
                      ? focus.source === "face"
                        ? "Face detected · centered"
                        : focus.source === "skin"
                          ? "Subject detected · centered"
                          : "Balanced crop"
                      : "Off · manual crop"}
                  </span>
                </span>
                <span
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${autoFrame ? "bg-primary" : "bg-muted"}`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-background transition-all ${autoFrame ? "left-[22px]" : "left-0.5"}`}
                  />
                </span>
              </button>
              <Slider label="Zoom" value={zoom} min={1} max={2.6} step={0.02} onChange={setZoom} />
              <Slider
                label="Nudge X"
                value={offX}
                min={-0.6}
                max={0.6}
                step={0.01}
                onChange={setOffX}
              />
              <Slider
                label="Nudge Y"
                value={offY}
                min={-0.6}
                max={0.6}
                step={0.01}
                onChange={setOffY}
              />
            </div>
          )}

          {format !== "pfp" && (
            <div className="mt-5 space-y-3">
              <Field label="Name" value={name} onChange={setName} placeholder="Madhavan Singh" />
              <Field
                label="Stack / Role"
                value={role}
                onChange={setRole}
                placeholder="Full Stack Developer"
              />
              <Field label="X handle" value={handle} onChange={setHandle} placeholder="@builder" />
              <div className="rounded-xl border border-border bg-secondary/60 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      Builder class · beach bag · shipping
                    </p>
                    <p className="mt-1 font-display text-lg text-sun">{persona.builderClass}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {persona.bag.map((b) => b.label).join(" · ")} → {persona.shipping}
                    </p>
                  </div>
                  <button
                    onClick={() => setSalt((s) => s + 1)}
                    className="shrink-0 rounded-full border border-border px-3 py-2 font-mono text-[10px] uppercase tracking-widest hover:bg-muted"
                  >
                    Reroll
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="sticky bottom-3 z-20 mt-6 grid gap-2 rounded-3xl bg-card/85 p-2 backdrop-blur sm:static sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => void download()}
                className="rounded-full border border-border bg-secondary px-4 py-3 font-mono text-[11px] uppercase tracking-widest transition-colors hover:bg-muted"
              >
                Download PNG
              </button>
              <button
                onClick={() => void shareToX()}
                className="rounded-full bg-coral px-4 py-3 font-mono text-[11px] uppercase tracking-widest text-ink shadow-[var(--shadow-glow)] transition-transform hover:scale-[1.02]"
              >
                Share to X
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => void downloadVideo()}
                disabled={recording}
                className="rounded-full border border-border px-2 py-2.5 font-mono text-[10px] uppercase tracking-widest transition-colors hover:bg-muted disabled:opacity-50"
              >
                {recording ? "Recording…" : "Animated"}
              </button>
              <button
                onClick={() => void downloadSticker()}
                className="rounded-full border border-border px-2 py-2.5 font-mono text-[10px] uppercase tracking-widest transition-colors hover:bg-muted"
              >
                Sticker
              </button>
              <button
                onClick={() => void copyLink()}
                className="rounded-full border border-border px-2 py-2.5 font-mono text-[10px] uppercase tracking-widest transition-colors hover:bg-muted"
              >
                Copy link
              </button>
            </div>
          </div>
          <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Caption pre-filled with #FrameInGoa
          </p>
        </section>

        {/* Preview */}
        <section className="order-1 lg:order-2">
          <div className="surface-panel flex min-h-[320px] items-center justify-center p-4 sm:p-6">
            <div
              className="w-full max-w-[420px] [perspective:1600px]"
              onClick={() => format === "card" && setFlipped((v) => !v)}
            >
              <div
                className="relative transition-transform duration-500 [transform-style:preserve-3d]"
                style={{ transform: flipped ? "rotateY(180deg)" : undefined }}
              >
                {url ? (
                  <img
                    src={url}
                    alt={
                      format === "pfp"
                        ? "Generated HH Goa 2026 profile picture frame"
                        : format === "banner"
                          ? "Generated HH Goa 2026 X banner"
                          : "Generated HH Goa 2026 illustrated builder pass"
                    }
                    className="w-full rounded-2xl [backface-visibility:hidden]"
                  />
                ) : (
                  <div className="py-16 text-center">
                    <div className="mx-auto h-28 w-28 rounded-full bg-[image:var(--gradient-sunset)] opacity-70" />
                    <p className="mt-5 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                      Your pass renders here
                    </p>
                  </div>
                )}
                {format === "card" && (
                  <div
                    className="absolute inset-0 flex flex-col justify-center gap-3 rounded-2xl border border-border bg-card p-6 [backface-visibility:hidden]"
                    style={{ transform: "rotateY(180deg)" }}
                  >
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      Pass details
                    </p>
                    <Stat k="Builder ID" v={persona.passId} />
                    <Stat k="Class" v={persona.builderClass} />
                    <Stat k="Beach bag" v={persona.bag.map((b) => b.label).join(", ")} />
                    <Stat k="Shipping" v={persona.shipping} />
                    <Stat k="Theme" v={theme.name} />
                    <p className="mt-2 font-mono text-[10px] text-muted-foreground">
                      The QR on the front opens this exact pass.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
          {format === "card" && (
            <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Tap the pass to flip it
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{k}</p>
      <p className="text-sm font-semibold text-foreground">{v}</p>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-secondary accent-[oklch(0.68_0.2_32)]"
      />
    </label>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={40}
        className="mt-1.5 w-full rounded-xl border border-input bg-secondary/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-sun"
      />
    </label>
  );
}
