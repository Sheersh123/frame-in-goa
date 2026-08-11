/** Deterministic builder-persona generator. Same seed -> same card, always. */

export function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return Math.abs(s >>> 0) / 4294967296;
  };
}

const CLASS_A = [
  "TERMINAL",
  "MIDNIGHT",
  "MONSOON",
  "SUNRISE",
  "LATENCY",
  "COCONUT",
  "SUSEGAD",
  "ROGUE",
  "TIDEPOOL",
  "NEON",
  "SANDBOX",
  "FENI",
];
const CLASS_B = [
  "WIZARD",
  "SHIPPER",
  "SURFER",
  "ORACLE",
  "SMITH",
  "NOMAD",
  "PILOT",
  "ALCHEMIST",
  "LIFEGUARD",
  "CARTOGRAPHER",
  "DAREDEVIL",
  "MECHANIC",
];

const BAG = [
  ["Coconut", "coconut"],
  ["VS Code", "laptop"],
  ["Lo-fi beats", "headphones"],
  ["Cold brew", "cup"],
  ["Sunscreen", "bottle"],
  ["Mech keyboard", "keyboard"],
  ["Flip-flops", "flipflop"],
  ["Sticker sheet", "sticker"],
  ["Poi camera", "camera"],
  ["Hammock", "hammock"],
] as const;

const SHIPPING = [
  "THE FUTURE",
  "TINY AGENTS",
  "WEIRD DEMOS",
  "REALTIME MAPS",
  "PIXEL PERFECT",
  "SIDE QUESTS",
  "OPEN SOURCE",
  "ZERO BUGS",
  "BEACH OPS",
  "THE NEXT BIG THING",
];

export type BagItem = { label: string; icon: string };

export type Persona = {
  builderClass: string;
  bag: BagItem[];
  shipping: string;
  passId: string;
};

export function makePersona(seed: string, salt = 0): Persona {
  const r = rng(hash32(seed) + salt * 7919);
  const builderClass = `${CLASS_A[Math.floor(r() * CLASS_A.length)]!} ${CLASS_B[Math.floor(r() * CLASS_B.length)]!}`;
  const pool = [...BAG];
  const bag: BagItem[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = Math.floor(r() * pool.length);
    const [label, icon] = pool.splice(idx, 1)[0]!;
    bag.push({ label, icon });
  }
  const shipping = SHIPPING[Math.floor(r() * SHIPPING.length)]!;
  const passId = "HH-GOA-" + (1000 + Math.floor(r() * 8999)).toString();
  return { builderClass, bag, shipping, passId };
}
