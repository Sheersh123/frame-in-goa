export type Theme = {
  id: string;
  name: string;
  /** page/paper */
  paper: string;
  paperAlt: string;
  /** outer frame */
  border: string;
  borderInk: string;
  /** primary ink for type */
  ink: string;
  /** accents */
  accent: string;
  accent2: string;
  accent3: string;
  sun: string;
  sea: string;
  leaf: string;
  /** plate behind name */
  plate: string;
  plateInk: string;
  grain: number;
  dark: boolean;
};

export const THEMES: Theme[] = [
  {
    id: "anjuna",
    name: "Sunset Anjuna",
    paper: "#FDF3E3",
    paperAlt: "#F7E7CE",
    border: "#14452F",
    borderInk: "#0C2C1E",
    ink: "#14452F",
    accent: "#E8402A",
    accent2: "#F5B921",
    accent3: "#E2557F",
    sun: "#F6A020",
    sea: "#2E8FA8",
    leaf: "#2F7A48",
    plate: "#14452F",
    plateInk: "#FDF3E3",
    grain: 9,
    dark: false,
  },
  {
    id: "midnight",
    name: "Midnight Rave",
    paper: "#12102A",
    paperAlt: "#1B1740",
    border: "#2DE0C2",
    borderInk: "#0A0820",
    ink: "#F3ECFF",
    accent: "#FF3D81",
    accent2: "#FFD84D",
    accent3: "#8A6BFF",
    sun: "#FF7A3C",
    sea: "#2DE0C2",
    leaf: "#3AF0A0",
    plate: "#2DE0C2",
    plateInk: "#0A0820",
    grain: 12,
    dark: true,
  },
  {
    id: "feni",
    name: "Feni Green",
    paper: "#F2EFD8",
    paperAlt: "#E6E1C0",
    border: "#1F5137",
    borderInk: "#123024",
    ink: "#1B4030",
    accent: "#D9552B",
    accent2: "#E0A81B",
    accent3: "#8C6A2F",
    sun: "#E0A81B",
    sea: "#3C7A6B",
    leaf: "#2E6B45",
    plate: "#1F5137",
    plateInk: "#F6F3E0",
    grain: 11,
    dark: false,
  },
  {
    id: "monsoon",
    name: "Monsoon",
    paper: "#E9EFF1",
    paperAlt: "#D6E1E6",
    border: "#1E3944",
    borderInk: "#132630",
    ink: "#1B3A46",
    accent: "#0E7C86",
    accent2: "#F2A65A",
    accent3: "#5C7C99",
    sun: "#F2A65A",
    sea: "#0E7C86",
    leaf: "#3C6E5A",
    plate: "#1E3944",
    plateInk: "#EAF2F4",
    grain: 8,
    dark: false,
  },
];

export function themeById(id: string): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0]!;
}
