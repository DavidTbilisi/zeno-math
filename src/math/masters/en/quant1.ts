// NAEC 2025 master's exam, quantitative reasoning, variant I (19 items, 1 h 15 min).
import { arrow, dot, lbl } from "../../chart";
import { bars, C, numberLine, pale, svgOf, table, tex, txt, venn, type Paper } from "../kit";

const line = (x1: number, y1: number, x2: number, y2: number, color: string = C.ink, width = 2, dash = "") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;

const WOOD = { front: "#e9c98f", top: "#f2dcb0", side: "#d2ad6a", edge: "#9c6b30" };
/** A solid box seen from the front: front face at (x, y), its depth drawn back up and to the right by (dx, dy). */
const woodBox = (x: number, y: number, w: number, h: number, dx: number, dy: number) =>
  `<path d="M${x},${y} l${dx},${-dy} h${w} l${-dx},${dy} z" fill="${WOOD.top}" stroke="${WOOD.edge}" stroke-width="1.5"/>` +
  `<path d="M${x + w},${y} l${dx},${-dy} v${h} l${-dx},${dy} z" fill="${WOOD.side}" stroke="${WOOD.edge}" stroke-width="1.5"/>` +
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${WOOD.front}" stroke="${WOOD.edge}" stroke-width="1.5"/>`;

/** A see-through box: hidden edges dashed, the main diagonal from the back top-left corner to the front bottom-right. */
function wireBox(x: number, y: number, w: number, h: number, dx: number, dy: number, color: string = C.blue) {
  const [bx, by] = [x + dx, y - dy];
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${color}" stroke-width="2"/>`;
  s += `<path d="M${x},${y} L${bx},${by} H${bx + w} V${by + h} L${x + w},${y + h} M${bx + w},${by} L${x + w},${y}" fill="none" stroke="${color}" stroke-width="2"/>`;
  s += `<path d="M${bx},${by} V${by + h} H${bx + w} M${bx},${by + h} L${x},${y + h}" fill="none" stroke="${color}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
  s += line(bx, by, x + w, y + h, color, 1.2, "4 3");
  return { s, o: [(bx + x + w) / 2, (by + y + h) / 2] as const };
}

/** Item 5's chart: columns against unnumbered grid lines, one line per unit. */
function cellChart(units: number[], o: { color?: (i: number) => string; brace?: { i: number; lo: number; hi: number; label: string; color: string } } = {}) {
  const [w, left, bottom, cell, slot] = [480, 40, 290, 27, 105];
  let s = `<rect x="2" y="2" width="${w - 4}" height="356" fill="#e7f0f8" stroke="${C.blue}"/>`;
  for (let k = 0; k <= 9; k++) s += line(left - 10, bottom - k * cell, left + 4 * slot, bottom - k * cell, C.grey, 1);
  units.forEach((u, i) => {
    const color = o.color?.(i) ?? C.blue;
    const x = left + i * slot + 34;
    s += `<rect x="${x}" y="${bottom - u * cell}" width="34" height="${u * cell}" fill="${color === C.blue ? "#4472c4" : color}"/>`;
    s += txt(x + 17, bottom + 22, `№${i + 1}`, C.ink, 15, "middle", 400) + txt(x + 17, bottom + 44, "workshop", C.ink, 14, "middle", 400);
  });
  const b = o.brace;
  if (b) {
    const x = left + b.i * slot + 80;
    s += line(left + 30, bottom - b.hi * cell, left + 4 * slot, bottom - b.hi * cell, b.color, 1.5, "5 4");
    s += arrow(x, bottom - b.lo * cell, x, bottom - b.hi * cell + 1, b.color, 2) + arrow(x, bottom - b.hi * cell, x, bottom - b.lo * cell - 1, b.color, 2);
    s += lbl(x + 6, bottom - ((b.lo + b.hi) / 2) * cell + 4, b.label, b.color, "start", 14, false);
  }
  return svgOf(w, 360, s);
}

/** Item 13's chart: how many students got each score, 0 to 10. */
function scoreChart(color: (score: number) => string = () => "#4472c4") {
  const counts = [1, 1, 1, 3, 6, 8, 7, 5, 4, 2, 2];
  const [w, left, top, bottom, slot] = [600, 62, 16, 216, 47.5];
  const sy = (v: number) => bottom - (v / 10) * (bottom - top);
  let s = `<rect x="2" y="2" width="${w - 4}" height="256" fill="#e7f0f8" stroke="${C.blue}"/>`;
  for (let v = 0; v <= 10; v += 2) s += line(left, sy(v), w - 10, sy(v), C.grey, 1) + txt(left - 12, sy(v), String(v), C.ink, 13, "end", 400);
  s += `<text transform="translate(20 ${(top + bottom) / 2}) rotate(-90)" font-family="Helvetica, Arial, 'Noto Sans Georgian', sans-serif" font-size="12" text-anchor="middle" fill="${C.ink}">Number of students</text>`;
  counts.forEach((c, k) => {
    const x = left + k * slot;
    s += `<rect x="${x + 14}" y="${sy(c)}" width="${slot - 28}" height="${bottom - sy(c)}" fill="${color(k)}"/>`;
    s += txt(x + slot / 2, bottom + 20, `${k} pts`, C.ink, 11, "middle", 400);
  });
  return svgOf(w, 260, s);
}

/** Item 14's graph: distance against time, a straight piece from O to A(10;12). */
function distanceGraph(found = false) {
  const [ox, oy, sx, sy] = [110, 250, 22, 15];
  const [ax, ay] = [ox + 10 * sx, oy - 12 * sy];
  let s = arrow(ox, oy, 460, oy, C.blue, 1.5) + arrow(ox, oy, ox, 20, C.blue, 1.5);
  s += `<text transform="translate(${ox - 70} 150) rotate(-90)" font-family="Helvetica, Arial, 'Noto Sans Georgian', sans-serif" font-size="13" text-anchor="middle" fill="${C.ink}">Distance in kilometres</text>`;
  s += txt(400, oy + 20, "Time in minutes", C.ink, 13, "middle", 400);
  if (found) {
    s += line(ax, ay, ax, oy, C.green, 1.5, "5 4") + line(ax, ay, ox, ay, C.green, 1.5, "5 4");
    s += txt(ax, oy + 18, "10 min", C.green, 13) + txt(ox - 8, ay, "12 km", C.green, 13, "end");
  }
  s += line(ox, oy, ax, ay, found ? C.green : C.blue, 2) + dot(ox, oy, C.blue) + dot(ax, ay, C.blue);
  s += lbl(ax + 8, ay - 4, "A(10;12)", C.ink, "start", 14);
  return svgOf(480, 280, s);
}

/** Item 15's figure: a circle with centre A(x; y) touching the OY axis. */
function tangentCircle(o: { r?: number; radius?: boolean; extra?: number } = {}) {
  const [ox, oy] = [50, 270];
  const r = o.r ?? 80;
  const [cx, cy] = [ox + r, 150];
  let s = arrow(ox - 30, oy, 440, oy, C.blue, 1.5) + arrow(ox, oy + 20, ox, 14, C.blue, 1.5);
  s += txt(ox - 16, 22, "Y", C.ink, 14, "middle", 400) + txt(430, oy + 16, "X", C.ink, 14, "middle", 400) + txt(ox - 14, oy + 14, "O", C.ink, 14, "middle", 400);
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.blue}" stroke-width="2"/>`;
  if (o.extra) s += `<circle cx="${ox + o.extra}" cy="${cy}" r="${o.extra}" fill="none" stroke="${C.red}" stroke-width="2" stroke-dasharray="6 4"/>` + dot(ox + o.extra, cy, C.red, 3);
  s += line(ox, cy, cx, cy, C.grey, 1, "3 3") + line(cx, cy, cx, oy, C.grey, 1, "3 3");
  if (o.radius) s += line(ox, cy, cx, cy, C.green, 3) + lbl(ox + r / 2, cy - 8, "r = x", C.green, "middle", 14);
  s += dot(cx, cy, C.blue, 3) + lbl(cx + 6, cy - 6, "A(x; y)", C.ink, "start", 14) + lbl(ox - 8, cy + 4, "y", C.ink, "end", 14) + lbl(cx, oy + 16, "x", C.ink, "middle", 14);
  return svgOf(460, 300, s);
}

/** Item 19's parallelogram; `found` colours the base a and the height h. */
function parallelogram(found = false) {
  const [x0, y0, a, sh, hh] = [90, 160, 280, 100, 80];
  const g = found ? C.green : C.blue;
  let s = `<path d="M${x0},${y0} L${x0 + sh},${y0 - hh} H${x0 + sh + a} L${x0 + a},${y0} Z" fill="${found ? pale(C.green) : "none"}" stroke="${C.blue}" stroke-width="2"/>`;
  s += line(x0, y0, x0 + a, y0, g, found ? 4 : 2) + line(x0 + sh, y0 - hh, x0 + sh, y0, g, found ? 3 : 1.5);
  s += `<path d="M${x0 + sh},${y0 - 9} h9 v9" fill="none" stroke="${C.blue}" stroke-width="1.2"/>`;
  s += lbl(x0 + sh + a / 2, y0 - hh - 10, "a cm", C.ink, "middle", 15) + lbl(x0 + a / 2, y0 + 22, "a cm", g, "middle", 15);
  s += lbl(x0 + sh / 2 - 10, y0 - hh / 2, "b cm", C.ink, "end", 15) + lbl(x0 + a + sh / 2 + 10, y0 - hh / 2, "b cm", C.ink, "start", 15);
  s += lbl(x0 + sh + 8, y0 - hh / 2 + 5, "h cm", g, "start", 15);
  return svgOf(500, 200, s);
}

const rd = (v: number) => Math.round(v * 10) / 10;

/** Seven people round a table; each seat coloured by whether the age is odd (O) or even (E). */
function roundTable(parity: ("O" | "E")[], clash?: [number, number]) {
  const [cx, cy, R] = [210, 130, 95];
  const at = (i: number) => [cx + R * Math.sin((2 * Math.PI * i) / 7), cy - R * Math.cos((2 * Math.PI * i) / 7)];
  let s = `<circle cx="${cx}" cy="${cy}" r="60" fill="#f1f3f5" stroke="${C.grey}"/>`;
  for (let i = 0; i < 7; i++) {
    const [[x1, y1], [x2, y2]] = [at(i), at((i + 1) % 7)];
    const hit = clash && clash.includes(i) && clash.includes((i + 1) % 7);
    s += line(rd(x1), rd(y1), rd(x2), rd(y2), hit ? C.green : C.grey, hit ? 5 : 1.5);
  }
  parity.forEach((p, i) => {
    const [x, y] = at(i);
    const color = p === "O" ? C.orange : C.blue;
    s += `<circle cx="${rd(x)}" cy="${rd(y)}" r="20" fill="${pale(color)}" stroke="${color}" stroke-width="2.5"/>` + txt(x, y, p, color, 16);
  });
  s += txt(400, 100, "O = odd", C.orange, 14, "start") + txt(400, 126, "E = even", C.blue, 14, "start");
  return svgOf(520, 260, s);
}

/** Item 17: where the car (from the left) and the bus (from the right) are after 1 hour, on a road L km long. */
function roadCase(y: number, L: number, title: string) {
  const k = 4.4;
  const x0 = 30;
  let s = line(x0, y, x0 + L * k, y, C.grey, 6) + txt(x0, y + 18, "0", C.grey, 12, "middle", 400) + txt(x0 + L * k, y + 18, String(L), C.grey, 12, "middle", 400);
  s += arrow(x0, y - 12, x0 + 60 * k, y - 12, C.blue, 3) + txt(x0 + 30 * k, y - 26, "car: 60 km", C.blue, 13);
  s += arrow(x0 + L * k, y + 12, x0 + (L - 40) * k, y + 12, C.orange, 3) + txt(x0 + (L - 20) * k, y + 30, "bus: 40 km", C.orange, 13);
  const [g1, g2] = L > 100 ? [60, 70] : [50, 60];
  s += `<rect x="${x0 + g1 * k}" y="${y - 22}" width="${(g2 - g1) * k}" height="44" fill="${pale(C.green)}" fill-opacity="0.7" stroke="${C.green}"/>` + txt(x0 + ((g1 + g2) / 2) * k, y - 30, "10", C.green, 14);
  s += txt(x0 + L * k + 14, y, title, C.ink, 14, "start");
  return s;
}

const SUFFICIENCY = [
  "Condition I alone is sufficient, but condition II alone is not.",
  "Condition II alone is sufficient, but condition I alone is not.",
  "Conditions I and II together are sufficient, but neither alone is.",
  "Each condition alone is sufficient.",
  "Conditions I and II together are not sufficient; more conditions are needed.",
];

export const QUANT1: Paper = {
  id: "quant1",
  kind: "quant",
  variant: 1,
  minutes: 75,
  items: [
    {
      n: 1,
      q: "How many integers are greater than $\\sqrt{13}$ and less than $\\sqrt{54}$?",
      options: ["1", "2", "3", "4", "5"],
      answer: 3,
      topic: "Roots on the number line",
      steps: [
        {
          pic: numberLine({ from: 3, to: 8, marks: [{ x: Math.sqrt(13), label: "\\sqrt{13}", color: C.red, hollow: true }, { x: Math.sqrt(54), label: "\\sqrt{54}", color: C.red, hollow: true }] }),
          say: "Put the roots on the line: find which two integers each one lies between.",
          tex: "3^2=9<13<16=4^2,\\quad 7^2=49<54<64=8^2",
        },
        {
          pic: numberLine({
            from: 3,
            to: 8,
            spans: [{ a: Math.sqrt(13), b: Math.sqrt(54), color: C.green, label: "integers in here" }],
            marks: [4, 5, 6, 7].map((x) => ({ x, color: C.green, label: String(x) })),
          }),
          say: "Between them lie 4, 5, 6, 7: four integers. Answer (D).",
        },
      ],
    },
    {
      n: 2,
      q: "In an orchard, the peach trees make up $\\frac16$ of all the trees, the pear trees make up $\\frac14$ of all the trees, and all the rest are apple trees. What fraction of all the trees in the orchard are apple trees?",
      options: ["$\\frac{7}{12}$", "$\\frac{2}{3}$", "$\\frac{4}{5}$", "$\\frac{13}{15}$", "$\\frac{23}{24}$"],
      answer: 0,
      topic: "Fractions, bar model",
      steps: [
        {
          pic: bars([{ name: "Whole orchard", parts: Array.from({ length: 12 }, () => ({ size: 1, color: C.grey })), under: "12 equal parts" }]),
          say: "Both 6 and 4 divide 12: split the orchard into 12 equal parts.",
        },
        {
          pic: bars([
            {
              name: "Whole orchard",
              parts: [
                { size: 2, label: "peach", color: C.orange },
                { size: 3, label: "pear", color: C.purple },
                { size: 7, label: "apple: 7", color: C.green },
              ],
            },
          ]),
          say: "Peach: a sixth of 12 = 2 parts. Pear: a quarter = 3 parts. Apple gets the other 7 parts of 12. Answer (A).",
          tex: "1-\\frac16-\\frac14=\\frac{12-2-3}{12}=\\frac{7}{12}",
        },
      ],
    },
    {
      n: 3,
      q: "Every student in a class studies at least one of two foreign languages, English and French. 8 students in the class study French, and 15 students study English. Under these conditions, which of the following could be the total number of students in the class? I. 15; II. 20; III. 23.",
      options: ["III only", "I and II only", "I and III only", "II and III only", "All three"],
      answer: 4,
      topic: "Sets, Venn diagram",
      steps: [
        {
          pic: venn({ a: "English 15", b: "French 8", onlyA: "7", both: "8", onlyB: "0", outside: "total 15" }),
          say: "Fewest students: all 8 French students also study English. The class has 15.",
        },
        {
          pic: venn({ a: "English 15", b: "French 8", onlyA: "15", both: "0", onlyB: "8", outside: "total 23" }),
          say: "Most students: nobody studies both. The class has 15 + 8 = 23.",
        },
        {
          pic: numberLine({ from: 14, to: 24, spans: [{ a: 15, b: 23, color: C.green, label: "possible totals" }], marks: [15, 20, 23].map((x) => ({ x, color: C.green, label: String(x) })) }),
          say: "The overlap can be anything from 0 to 8, so every total from 15 to 23 is possible: 15, 20 and 23 all work. Answer (E).",
        },
      ],
    },
    {
      n: 4,
      q: "Two circles, I and II, are given. The area of circle I is 1 dm²; the radius of circle II is $2\\frac13$ times the radius of circle I. Find the area of circle II.",
      options: ["$4\\frac19$ dm²", "$5\\frac13$ dm²", "$5\\frac49$ dm²", "$6\\frac13$ dm²", "$6\\frac59$ dm²"],
      answer: 2,
      topic: "Area of a circle, scale",
      steps: [
        {
          pic: svgOf(
            480,
            212,
            `<circle cx="90" cy="110" r="36" fill="${pale(C.blue)}" stroke="${C.blue}" stroke-width="2"/>` +
              line(90, 110, 126, 110, C.blue, 2.5) +
              tex("r", 108, 98, C.blue) +
              txt(90, 170, "I: 1 dm²", C.blue, 14) +
              `<circle cx="320" cy="100" r="84" fill="${pale(C.green)}" stroke="${C.green}" stroke-width="2"/>` +
              line(320, 100, 404, 100, C.green, 2.5) +
              tex("\\frac73 r", 362, 82, C.green) +
              txt(320, 202, "II: ?", C.green, 14),
          ),
          say: "$2\\frac13 = \\frac73$: the radius of circle II is $\\frac73$ times as long.",
        },
        {
          pic: svgOf(
            480,
            200,
            Array.from({ length: 9 }, (_, i) => `<rect x="${30 + (i % 3) * 18}" y="${70 + Math.floor(i / 3) * 18}" width="18" height="18" fill="${pale(C.blue)}" stroke="${C.blue}"/>`).join("") +
              txt(57, 40, "3 × 3 = 9", C.blue, 14) +
              Array.from({ length: 49 }, (_, i) => `<rect x="${250 + (i % 7) * 18}" y="${60 + Math.floor(i / 7) * 18}" width="18" height="18" fill="${pale(C.green)}" stroke="${C.green}"/>`).join("") +
              txt(313, 40, "7 × 7 = 49", C.green, 14) +
              arrow(110, 100, 230, 100, C.grey, 2) +
              tex("\\times\\frac{49}{9}", 170, 76, C.grey),
          ),
          say: "When lengths grow $\\frac73$ times, the area grows $\\frac73\\cdot\\frac73=\\frac{49}{9}$ times: 9 cells become 49. Answer (C).",
          tex: "S_{II}=1\\cdot\\left(\\frac73\\right)^2=\\frac{49}{9}=5\\frac49\\ \\text{ dm}^2",
        },
      ],
    },
    {
      n: 5,
      q: "Four workshops make the same type of aircraft part. The chart shows the ratio of the numbers of parts the workshops made on one day. How many more parts did workshop №4 make that day than workshop №2, if workshop №1 made 12 more parts that day than workshop №3?",
      fig: cellChart([5, 3, 2, 8]),
      options: ["10 more", "15 more", "18 more", "20 more", "24 more"],
      answer: 3,
      topic: "Chart, ratio",
      steps: [
        {
          pic: cellChart([5, 3, 2, 8], { color: (i) => (i === 0 || i === 2 ? C.orange : C.grey), brace: { i: 2, lo: 2, hi: 5, label: "3 cells = 12", color: C.orange } }),
          say: "Column №1 is 5 cells, №3 is 2 cells. The difference is 3 cells, and that is 12 parts, so one cell = 4 parts.",
          tex: "3\\text{ cells}=12\\ \\Rightarrow\\ 1\\text{ cell}=4",
        },
        {
          pic: cellChart([5, 3, 2, 8], { color: (i) => (i === 1 || i === 3 ? C.green : C.grey), brace: { i: 1, lo: 3, hi: 8, label: "5 cells = 20", color: C.green } }),
          say: "Column №4 is 8 cells, №2 is 3 cells: the difference is 5 cells = 5 · 4 = 20 parts. Answer (D).",
          tex: "(8-3)\\cdot4=20",
        },
      ],
    },
    {
      n: 6,
      q: "A team has 7 basketball players. Only 3 of them are taller than two metres. From these 7 players the coach must choose 5 (the so-called starting five) so that exactly 2 of them are taller than two metres. How many different ways of choosing are there in all? Note: two starting fives are different if and only if one of them has at least one player who is not in the other.",
      options: ["6", "10", "12", "14", "21"],
      answer: 2,
      topic: "Combinatorics",
      steps: [
        {
          pic: svgOf(
            520,
            150,
            [1, 2, 3].map((k, i) => `<circle cx="${50 + i * 60}" cy="${60 - 6}" r="24" fill="${pale(C.orange)}" stroke="${C.orange}" stroke-width="2.5"/>` + txt(50 + i * 60, 54, String(k), C.orange, 16)).join("") +
              txt(110, 110, "Tall: choose 2 of 3", C.orange, 13) +
              [4, 5, 6, 7].map((k, i) => `<circle cx="${290 + i * 60}" cy="64" r="20" fill="${pale(C.blue)}" stroke="${C.blue}" stroke-width="2.5"/>` + txt(290 + i * 60, 64, String(k), C.blue, 16)).join("") +
              txt(380, 110, "Others: choose 3 of 4", C.blue, 13),
          ),
          say: "The five has exactly 2 tall players, so the other 3 places go to the 4 who are not tall.",
        },
        {
          pic: table(
            ["Tall", "5, 6, 7", "4, 6, 7", "4, 5, 7", "4, 5, 6"],
            [
              ["1, 2", "✓", "✓", "✓", "✓"],
              ["1, 3", "✓", "✓", "✓", "✓"],
              ["2, 3", "✓", "✓", "✓", "✓"],
            ],
            { mark: () => C.green, colW: 90 },
          ),
          say: "There are 3 pairs of tall players and 4 threes of the others (leave one out). The table has 3 × 4 = 12 cells. Answer (C).",
          tex: "C_3^2\\cdot C_4^3=3\\cdot4=12",
        },
      ],
    },
    {
      n: 7,
      q: "At a party, the guests are split between halls I and II of a restaurant. Each guest sits at one table. Hall I has as many tables as hall II; 4 guests sit at each table in hall I; 5 guests sit at each table in hall II. Which of the following could be the total number of guests at the party?",
      options: ["115", "125", "135", "145", "155"],
      answer: 2,
      topic: "Divisibility",
      steps: [
        {
          pic: bars(
            [1, 2, 3].map((k) => ({
              name: `Pair ${k}`,
              parts: [
                { size: 4, label: "I: 4", color: C.blue },
                { size: 5, label: "II: 5", color: C.orange },
              ],
            })),
            { w: 420 },
          ),
          say: "Put the tables in pairs: one from hall I, one from hall II. Each pair seats 4 + 5 = 9 guests.",
        },
        {
          pic: table(
            ["Guests", "÷ 9", "Remainder"],
            [
              ["115", "12", "7"],
              ["125", "13", "8"],
              ["135", "15", "0"],
              ["145", "16", "1"],
              ["155", "17", "2"],
            ],
            { mark: (i) => (i === 2 ? C.green : C.red) },
          ),
          say: "So the number of guests is a multiple of 9. Of the options, only 135 = 9 · 15 divides by 9. Answer (C).",
        },
      ],
    },
    {
      n: 8,
      q: "Each of three boxes, A, B and C, holds at least one ball. The numbers of balls in boxes A, B and C are $n+3$, $n+1$ and $4-n$ respectively, where $n$ is some positive integer. What is the largest possible total number of balls in the three boxes?",
      fig: svgOf(
        560,
        170,
        ["A", "B", "C"].map((name, i) => woodBox(20 + i * 180, 60, 140, 80, 26, 26) + txt(110 + i * 180 - 20, 18, name, C.ink, 15, "middle", 400) + tex(["n+3", "n+1", "4-n"][i], 90 + i * 180, 100)).join(""),
      ),
      options: ["9", "11", "24", "38", "125"],
      answer: 1,
      topic: "Inequalities, integers",
      steps: [
        {
          pic: numberLine({ from: 0, to: 5, spans: [{ a: 1, b: 3, color: C.green, label: "n = 1, 2, 3" }], marks: [...[1, 2, 3].map((x) => ({ x, color: C.green, label: String(x) })), { x: 4, color: C.red, label: "4", above: "C = 0" }] }),
          say: "Box C holds $4-n$ balls and is not empty: $4-n\\ge1$, so $n\\le3$. n is positive, so n = 1, 2 or 3.",
        },
        {
          pic: table(
            ["n", "A", "B", "C", "Total"],
            [
              ["1", "4", "2", "3", "9"],
              ["2", "5", "3", "2", "10"],
              ["3", "6", "4", "1", "11"],
            ],
            { mark: (i) => (i === 2 ? C.green : undefined), colW: 80 },
          ),
          say: "The total $(n+3)+(n+1)+(4-n)=n+8$ grows with n and is largest at n = 3: 11. Answer (B).",
          tex: "n+8\\le3+8=11",
        },
      ],
    },
    {
      n: 9,
      q: "A rectangle has a perimeter of 10 cm. By how many cm² does its area grow if each of its sides is made 3 cm longer?",
      options: ["by 6 cm²", "by 15 cm²", "by 16 cm²", "by 24 cm²", "by 26 cm²"],
      answer: 3,
      topic: "Area, perimeter",
      steps: [
        {
          pic: svgOf(
            480,
            260,
            // a = 2, b = 3 drawn at 36 px a unit; the old rectangle sits bottom-left, the new strips around it
            `<rect x="60" y="122" width="72" height="108" fill="${pale(C.blue)}" stroke="${C.blue}" stroke-width="2"/>` +
              `<rect x="132" y="122" width="108" height="108" fill="${pale(C.orange)}" stroke="${C.orange}" stroke-width="2"/>` +
              `<rect x="60" y="14" width="72" height="108" fill="${pale(C.orange)}" stroke="${C.orange}" stroke-width="2"/>` +
              `<rect x="132" y="14" width="108" height="108" fill="${pale(C.purple)}" stroke="${C.purple}" stroke-width="2"/>` +
              tex("ab", 96, 176, C.blue) +
              tex("3b", 186, 176, C.orange) +
              tex("3a", 96, 68, C.orange) +
              tex("3\\cdot3=9", 186, 68, C.purple) +
              tex("a", 96, 246, C.blue) +
              tex("3", 186, 246, C.orange) +
              tex("b", 44, 176, C.blue) +
              tex("3", 44, 68, C.orange) +
              tex("a+b=\\frac{10}{2}=5", 360, 120),
          ),
          say: "The old rectangle (blue) gains two strips, $3a$ and $3b$, and a 3 × 3 square in the corner.",
        },
        {
          pic: bars([{ name: "Added", parts: [{ size: 15, label: "3a+3b=3\\cdot5=15", color: C.orange }, { size: 9, label: "9", color: C.purple }], under: "15 + 9 = 24" }]),
          say: "Half the perimeter is $a+b=5$, so the strips together are $3\\cdot5=15$ cm², and with the square 24 cm². Answer (D).",
          tex: "(a+3)(b+3)-ab=3(a+b)+9=15+9=24",
        },
      ],
    },
    {
      n: 10,
      q: "We have some apples and some pears. Together they weigh 2.2 kg. Each apple weighs 200 grams and each pear weighs 100 grams. How many apples do we have, if there are 4 fewer apples than pears?",
      options: ["2", "3", "4", "5", "6"],
      answer: 4,
      topic: "Word problem",
      steps: [
        {
          pic: bars([{ name: "2200 g", parts: [{ size: 18, label: "apple + pear pairs", color: C.blue }, { size: 4, label: "4 pears", color: C.orange }], under: "1800 g + 400 g" }]),
          say: "There are 4 more pears. Set these 4 extra pears (400 g) aside: 1800 g is left.",
        },
        {
          pic: bars([{ name: "1800 g", parts: Array.from({ length: 6 }, () => ({ size: 3, label: "300", color: C.green })), under: "6 pairs: apple 200 + pear 100" }]),
          say: "The rest are apple-and-pear pairs, 300 g a pair: $1800:300=6$ pairs, so 6 apples. Answer (E).",
          tex: "200a+100(a+4)=2200\\Rightarrow 300a=1800\\Rightarrow a=6",
        },
      ],
    },
    {
      n: 11,
      q: "7 people sit round a round table. Which of the following statements about these people must be true? Note: each person's age is assumed to be a whole number.",
      options: [
        "They are all the same age.",
        "Every two of them have different ages.",
        "For some two people sitting next to each other, the sum of their ages is odd.",
        "For some two people sitting next to each other, the sum of their ages is even.",
        "The sum of all seven ages is a multiple of 7.",
      ],
      answer: 3,
      topic: "Parity, logic",
      steps: [
        {
          pic: roundTable(["O", "E", "O", "E", "O", "E", "O"], [6, 0]),
          say: "Two neighbours' sum is odd only when one age is odd and the other even. 7 people round a table cannot alternate like that: at the end, two odd ones end up side by side.",
        },
        {
          pic: table(
            ["Option", "Ages", "?"],
            [
              ["(A)", "20, 20, 20, 20, 20, 20, 21", "✗"],
              ["(B)", "all 20", "✗"],
              ["(C)", "all 20", "✗"],
              ["(D)", "always", "✓"],
              ["(E)", "20, …, 20, 21: sum 141", "✗"],
            ],
            { mark: (i) => (i === 3 ? C.green : C.red), colW: 190 },
          ),
          say: "A simple example breaks each of the other four. Only (D) must be true.",
        },
      ],
    },
    {
      n: 12,
      q: "The midpoint O of a diagonal of a rectangular box (see the figure) is 2 cm, 3 cm and 5 cm away from the faces of the box. Find the volume of the box.",
      fig: (() => {
        const b = wireBox(60, 80, 130, 240, 64, 50);
        return svgOf(280, 340, b.s + dot(b.o[0], b.o[1], C.blue, 3) + txt(b.o[0] + 14, b.o[1] - 8, "O", C.ink, 15, "middle", 400));
      })(),
      options: ["120 cm³", "150 cm³", "180 cm³", "210 cm³", "240 cm³"],
      answer: 4,
      topic: "Solids, volume",
      steps: [
        {
          pic: svgOf(
            480,
            260,
            `<rect x="60" y="20" width="132" height="220" fill="${pale(C.blue)}" stroke="${C.blue}" stroke-width="2"/>` +
              dot(126, 130, C.ink, 4) +
              txt(138, 122, "O", C.ink, 14) +
              arrow(126, 130, 192, 130, C.orange, 2) +
              arrow(126, 130, 60, 130, C.orange, 2) +
              arrow(126, 130, 126, 20, C.purple, 2) +
              arrow(126, 130, 126, 240, C.purple, 2) +
              txt(160, 144, "3", C.orange, 14) +
              txt(92, 144, "3", C.orange, 14) +
              txt(138, 74, "5", C.purple, 14) +
              txt(138, 186, "5", C.purple, 14) +
              txt(340, 80, "3 + 3 = 6", C.orange, 16) +
              txt(340, 120, "5 + 5 = 10", C.purple, 16) +
              txt(340, 160, "2 + 2 = 4", C.blue, 16),
          ),
          say: "O is the centre: it is the same distance from each pair of opposite faces. So each edge = 2 · distance: 4, 6 and 10 cm.",
        },
        {
          pic: (() => {
            const b = wireBox(60, 80, 110, 180, 56, 44, C.green);
            return svgOf(
              480,
              290,
              b.s +
                dot(b.o[0], b.o[1], C.ink, 3) +
                txt(115, 278, "6", C.green, 16) +
                txt(44, 170, "10", C.green, 16, "end") +
                txt(80, 52, "4", C.green, 16) +
                tex("V=4\\cdot6\\cdot10=240", 350, 150, C.green),
            );
          })(),
          say: "The volume is the product of the three edges: 4 · 6 · 10 = 240 cm³. Answer (E).",
          tex: "V=(2\\cdot2)(2\\cdot3)(2\\cdot5)=240",
        },
      ],
    },
    {
      n: 13,
      q: "Every student in a class, without exception, took an exam test. For each possible score, the chart shows how many students got that score. The test counts as passed if a student scored at least 5 points. Using the chart, find what percentage of all the students in the class failed the test.",
      fig: scoreChart(),
      options: ["10 %", "15 %", "20 %", "25 %", "30 %"],
      answer: 4,
      topic: "Chart, percentages",
      steps: [
        {
          pic: scoreChart((k) => (k < 5 ? C.red : C.green)),
          say: "The red columns (0–4 points) failed: 1 + 1 + 1 + 3 + 6 = 12. Green (5–10): 8 + 7 + 5 + 4 + 2 + 2 = 28.",
        },
        {
          pic: bars([{ name: "40 students", parts: [{ size: 12, label: "12 failed", color: C.red }, { size: 28, label: "28 passed", color: C.green }], under: "12 : 40 = 30 %" }]),
          say: "There are 12 + 28 = 40 students in all, and 12 failed, that is 30 %. Answer (E).",
          tex: "\\frac{12}{40}\\cdot100\\%=30\\%",
        },
      ],
    },
    {
      n: 14,
      q: "A car drove the distance between two places at a constant speed. The figure shows, in a rectangular coordinate system, the graph of the distance the car covered against time during this trip. One end of the graph is the origin, and the other end is the point $A$, whose coordinates are given in the figure. Find the car's speed.",
      fig: distanceGraph(),
      options: ["60 km/h", "72 km/h", "80 km/h", "96 km/h", "120 km/h"],
      answer: 1,
      topic: "Motion, graph",
      steps: [
        {
          pic: distanceGraph(true),
          say: "Look at the units on the axes: time is in minutes, distance in kilometres. A: 12 km in 10 minutes.",
        },
        {
          pic: bars([{ name: "1 h = 60 min", parts: Array.from({ length: 6 }, () => ({ size: 1, label: "12 km", color: C.green })), under: "6 · 12 = 72 km" }]),
          say: "An hour holds 10 minutes 6 times, so in an hour the car covers 6 · 12 = 72 km. Answer (B).",
          tex: "v=\\frac{12\\text{ km}}{10\\text{ min}}=\\frac{72\\text{ km}}{60\\text{ min}}=72\\text{ km/h}",
        },
      ],
    },
    {
      n: 15,
      q: "The figure shows a rectangular coordinate system OXY and a circle with centre at point A that touches the OY axis. The coordinates of point A are the numbers $x$ and $y$ (see the figure). Consider the following two conditions on the coordinates $x$ and $y$: I. $x=8$. II. $y=10$. To find how many units long the circumference of the given circle is,",
      fig: tangentCircle(),
      options: SUFFICIENCY,
      answer: 0,
      topic: "Sufficiency, circle",
      steps: [
        {
          pic: tangentCircle({ radius: true }),
          say: "The circle touches OY, so the distance from A to OY is the radius: r = x. I: x = 8 ⇒ r = 8, circumference $16\\pi$. Sufficient ✓.",
          tex: "l=2\\pi r=2\\pi\\cdot8=16\\pi",
        },
        {
          pic: tangentCircle({ extra: 40 }),
          say: "II: y = 10 fixes only the height. Both circles touch OY and their centres have the same y, but their sizes differ. Not sufficient ✗. Answer (A).",
        },
      ],
    },
    {
      n: 16,
      q: "The same number $a$ was added to the numerator and to the denominator of a fraction, and the new fraction turned out to be equal to the original one. Consider the following two conditions: I. $a<3$. II. $a>1$. To find the value of this fraction,",
      options: SUFFICIENCY,
      answer: 1,
      topic: "Sufficiency, fractions",
      steps: [
        {
          pic: table(
            ["a", "2/5 → ?", "3/3 → ?"],
            [
              ["0", "2/5 = 2/5 ✓", "3/3 = 3/3 ✓"],
              ["1", "3/6 ≠ 2/5 ✗", "4/4 = 3/3 ✓"],
              ["2", "4/7 ≠ 2/5 ✗", "5/5 = 3/3 ✓"],
            ],
            { mark: (i) => (i === 0 ? C.orange : undefined), colW: 110 },
          ),
          say: "If a = 0, any fraction stays equal to itself. If $a\\ne0$, only a fraction equal to 1 stays the same.",
          tex: "\\frac{p+a}{q+a}=\\frac pq\\iff a(q-p)=0\\iff a=0\\ \\text{or}\\ p=q",
        },
        {
          pic: numberLine({ from: -2, to: 5, spans: [{ a: -2, b: 3, color: C.red, label: "I: a < 3, includes 0" }], marks: [{ x: 0, color: C.red, label: "0" }] }),
          say: "I: a < 3 allows a = 0, and then the fraction can be anything. Not sufficient ✗.",
        },
        {
          pic: numberLine({ from: -2, to: 5, spans: [{ a: 1, b: 5, color: C.green, label: "II: a > 1" }], marks: [{ x: 0, color: C.grey, hollow: true, label: "0" }] }),
          say: "II: a > 1, so $a\\ne0$, and the fraction equals 1. Sufficient ✓. Answer (B).",
        },
      ],
    },
    {
      n: 17,
      q: "A car and a bus set off at the same time from the two ends of a straight road, driving towards each other along it. The car drove at a constant 60 km/h and the bus at a constant 40 km/h. 1 h after they set off, the distance between the car and the bus on this road was 10 km. Consider the following two conditions: I. The car and the bus met less than 1 hour after setting off. II. The car and the bus met more than 0.5 hours after setting off. To find the length of the road,",
      options: SUFFICIENCY,
      answer: 0,
      topic: "Sufficiency, motion",
      steps: [
        {
          pic: svgOf(600, 210, roadCase(60, 110, "L = 110") + roadCase(160, 90, "L = 90")),
          say: "In 1 hour the car covered 60 km and the bus 40 km. Either they have not met yet (10 km between them, L = 110), or they have already passed each other by 10 km (L = 90).",
        },
        {
          pic: numberLine({ from: 0, to: 90, step: 10, spans: [{ a: 0, b: 60, color: C.green, label: "I: before 60 min" }], marks: [{ x: 54, color: C.green, above: "L = 90" }, { x: 66, color: C.red, hollow: true, above: "L = 110" }] }),
          say: "Together they close 100 km an hour: with L = 90 they met after 54 min, with L = 110 after 66 min. I leaves only 54 min, L = 90 ✓.",
          tex: "\\frac{90}{100}\\text{ h}=54\\text{ min},\\quad \\frac{110}{100}\\text{ h}=66\\text{ min}",
        },
        {
          pic: numberLine({ from: 0, to: 90, step: 10, spans: [{ a: 30, b: 90, color: C.red, label: "II: after 30 min" }], marks: [{ x: 54, color: C.red }, { x: 66, color: C.red }] }),
          say: "II: in both cases they met after more than 30 minutes, so L is not fixed ✗. Answer (A).",
        },
      ],
    },
    {
      n: 18,
      q: "There are two boxes, A and B, and 12 balls: 5 white and 7 red. Some of the balls are in box A and the rest are in box B. About them we have a sentence with two parts missing: \"If ----------, then ----------.\" From the following three parts: (1) box A holds at least one red ball; (2) box B holds fewer than 7 balls; (3) box A holds fewer than 7 balls, choose two and put them in the gaps so that the sentence is true.",
      options: ["$(1)\\to(2)$", "$(2)\\to(1)$", "$(1)\\to(3)$", "$(3)\\to(1)$", "$(2)\\to(3)$"],
      answer: 1,
      topic: "Logic, \"if… then\"",
      steps: [
        {
          pic: svgOf(
            560,
            150,
            `<rect x="20" y="30" width="330" height="80" rx="8" fill="#f8f9fa" stroke="${C.ink}" stroke-width="2"/>` +
              txt(185, 16, "Box A: at least 6 balls", C.ink, 14) +
              [0, 1, 2, 3, 4].map((i) => `<circle cx="${60 + i * 50}" cy="70" r="18" fill="#ffffff" stroke="${C.grey}" stroke-width="2"/>`).join("") +
              `<circle cx="310" cy="70" r="18" fill="#e03131" stroke="${C.green}" stroke-width="4"/>` +
              txt(150, 130, "only 5 are white", C.grey, 13) +
              txt(310, 130, "the 6th is red", C.green, 13) +
              `<rect x="380" y="30" width="160" height="80" rx="8" fill="#f8f9fa" stroke="${C.ink}" stroke-width="2"/>` +
              txt(460, 16, "B: 6 or fewer", C.ink, 14) +
              txt(460, 70, "≤ 6", C.grey, 18),
          ),
          say: "(2) ⇒ (1): B has fewer than 7, so A has at least 6 balls. Only 5 balls are white, so A must hold a red one ✓.",
          tex: "B\\le6\\Rightarrow A\\ge12-6=6>5",
        },
        {
          pic: table(
            ["Option", "In box A", "In box B", "?"],
            [
              ["(1) → (2)", "1 red", "11", "✗"],
              ["(2) → (1)", "at least 6", "≤ 6", "✓"],
              ["(1) → (3)", "7 red", "5 white", "✗"],
              ["(3) → (1)", "1 white", "11", "✗"],
              ["(2) → (3)", "7 red", "5 white", "✗"],
            ],
            { mark: (i) => (i === 1 ? C.green : C.red), colW: 110 },
          ),
          say: "One arrangement breaks each of the other four: the first part holds, the second does not. Answer (B).",
        },
      ],
    },
    {
      n: 19,
      q: "The sides of a parallelogram are $a$ cm and $b$ cm long, and the height drawn to the side of length $a$ cm is $h$ cm (see the figure). Which two of the following four conditions, I, II, III, IV, are sufficient to find the area of this parallelogram? I. $3b=5h$. II. $bh=15$. III. $ab=60$. IV. $abh=180$.",
      fig: parallelogram(),
      options: ["I and II", "I and III", "I and IV", "II and III", "II and IV"],
      answer: 1,
      topic: "Sufficiency, area",
      steps: [
        {
          pic: parallelogram(true),
          say: "Area = base × height = $ah$. We look for the pair that fixes $ah$ exactly.",
          tex: "S=ah",
        },
        {
          pic: table(
            ["Pair", "a; b; h", "a; b; h", "ah"],
            [
              ["I, II", "1; 5; 3", "2; 5; 3", "3 or 6 ✗"],
              ["I, III", "12; 5; 3", "6; 10; 6", "36 ✓"],
              ["I, IV", "12; 5; 3", "3; 10; 6", "36 or 18 ✗"],
              ["II, III", "12; 5; 3", "6; 10; 1.5", "36 or 9 ✗"],
              ["II, IV", "12; 5; 3", "12; 15; 1", "36 or 12 ✗"],
            ],
            { mark: (i) => (i === 1 ? C.green : C.red), colW: 110 },
          ),
          say: "For each pair, look for two parallelograms where both conditions hold but $ah$ differs ✗. Only I and III have no such pair.",
        },
        {
          pic: svgOf(
            520,
            110,
            tex("b=\\frac53h", 70, 55, C.blue) +
              arrow(130, 55, 170, 55, C.grey, 2) +
              tex("ab=a\\cdot\\frac53h=60", 270, 55) +
              arrow(370, 55, 410, 55, C.grey, 2) +
              tex("ah=36", 460, 55, C.green, 1.2),
          ),
          say: "From I, $b=\\frac53h$; put it into III: $\\frac53ah=60$, $ah=36$. Answer (B).",
          tex: "ab=a\\cdot\\frac{5h}{3}=60\\Rightarrow ah=36",
        },
      ],
    },
  ],
};
