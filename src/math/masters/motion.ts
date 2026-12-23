// The papers' motion items as graphs to work by hand (src/math/motion.ts), keyed by paper and item number like
// venn.ts. Times in minutes and distances in km, as the papers' axes have them. The answer line comes from the item's
// own options and answer, passed in; a probe's label is its option's text.
import type { MotionSpec, Mover } from "../motion";
import { lettersIn, type PaperId } from "./kit";

type Words = { ask: string; names: string[] };
type Preset = Omit<MotionSpec, "ask" | "movers" | "probes" | "answer"> & { pts: [number, number][][]; probes?: [number, number][]; ka: Words; en: Words };

const PRESETS: Partial<Record<`${PaperId}:${number}`, Preset>> = {
  "quant1:14": {
    pts: [[[0, 0], [10, 12]]],
    tMax: 12, dMax: 14, tStep: 2, dStep: 2,
    ka: { ask: "ავტომობილი მუდმივი სიჩქარით მიდის: A(10; 12). რისი ტოლია სიჩქარე კმ/სთ-ში?", names: ["ავტომობილი"] },
    en: { ask: "A car goes at a constant speed: A(10; 12). What is its speed in km/h?", names: ["car"] },
  },
  "quant2:14": {
    pts: [[[0, 0], [15, 20]]],
    probes: [[10, 8], [10, 12], [12, 8], [12, 16], [15, 12]],
    tMax: 16, dMax: 22, tStep: 3, dStep: 4,
    ka: { ask: "ავტომობილი 80 კმ/სთ სიჩქარით მიდის. რომელი წერტილი შეიძლება იყოს A? შეეხეთ წერტილებს.", names: ["80 კმ/სთ"] },
    en: { ask: "A car goes at 80 km/h. Which point can be A? Tap the points.", names: ["80 km/h"] },
  },
  "quant3:14": {
    pts: [[[0, 0], [20, 6], [30, 6], [50, 10]]],
    tMax: 55, dMax: 11, tStep: 10, dStep: 2,
    ka: { ask: "ველოსიპედისტი ერთხელ გაჩერდა. რისი ტოლია საშუალო სიჩქარე მთელ გზაზე, გაჩერების ჩათვლით?", names: ["ველოსიპედისტი"] },
    en: { ask: "The cyclist stopped once. What is the average speed over the whole trip, the stop included?", names: ["cyclist"] },
  },
};

export function motionSpecOf(paper: string, n: number, lang: string, options: string[], answer: number): MotionSpec | undefined {
  const p = PRESETS[`${paper}:${n}` as `${PaperId}:${number}`];
  if (!p) return undefined;
  const w = lang === "en" ? p.en : p.ka;
  const movers: Mover[] = p.pts.map((pts, i) => ({ name: w.names[i], pts }));
  const bare = (s: string) => s.replace(/\$/g, "");
  return {
    ask: w.ask,
    movers,
    tMax: p.tMax, dMax: p.dMax, tStep: p.tStep, dStep: p.dStep,
    probes: (p.probes ?? []).map(([t, d], i) => ({ t, d, label: bare(options[i]) })),
    answer: `(${lettersIn(lang)[answer]}) ${bare(options[answer])}`,
  };
}

export const MOTION_ITEMS = Object.keys(PRESETS);
