// NAEC 2025 master's exam, quantitative reasoning, variant I (19 items, 1 h 15 min).
import { arrow, dot, lbl } from "../chart";
import { bars, C, numberLine, pale, svgOf, table, tex, txt, venn, type Paper } from "./kit";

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
    s += txt(x + 17, bottom + 22, `№${i + 1}`, C.ink, 15, "middle", 400) + txt(x + 17, bottom + 44, "საამქრო", C.ink, 14, "middle", 400);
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
  s += `<text transform="translate(20 ${(top + bottom) / 2}) rotate(-90)" font-family="Helvetica, Arial, 'Noto Sans Georgian', sans-serif" font-size="12" text-anchor="middle" fill="${C.ink}">მოსწავლეთა რაოდენობა</text>`;
  counts.forEach((c, k) => {
    const x = left + k * slot;
    s += `<rect x="${x + 14}" y="${sy(c)}" width="${slot - 28}" height="${bottom - sy(c)}" fill="${color(k)}"/>`;
    s += txt(x + slot / 2, bottom + 20, `${k} ქულა`, C.ink, 11, "middle", 400);
  });
  return svgOf(w, 260, s);
}

/** Item 14's graph: distance against time, a straight piece from O to A(10;12). */
function distanceGraph(found = false) {
  const [ox, oy, sx, sy] = [110, 250, 22, 15];
  const [ax, ay] = [ox + 10 * sx, oy - 12 * sy];
  let s = arrow(ox, oy, 460, oy, C.blue, 1.5) + arrow(ox, oy, ox, 20, C.blue, 1.5);
  s += `<text transform="translate(${ox - 70} 150) rotate(-90)" font-family="Helvetica, Arial, 'Noto Sans Georgian', sans-serif" font-size="13" text-anchor="middle" fill="${C.ink}">მანძილი კილომეტრებში</text>`;
  s += txt(400, oy + 20, "დრო წუთებში", C.ink, 13, "middle", 400);
  if (found) {
    s += line(ax, ay, ax, oy, C.green, 1.5, "5 4") + line(ax, ay, ox, ay, C.green, 1.5, "5 4");
    s += txt(ax, oy + 18, "10 წთ", C.green, 13) + txt(ox - 8, ay, "12 კმ", C.green, 13, "end");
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
  s += lbl(x0 + sh + a / 2, y0 - hh - 10, "a სმ", C.ink, "middle", 15) + lbl(x0 + a / 2, y0 + 22, "a სმ", g, "middle", 15);
  s += lbl(x0 + sh / 2 - 10, y0 - hh / 2, "b სმ", C.ink, "end", 15) + lbl(x0 + a + sh / 2 + 10, y0 - hh / 2, "b სმ", C.ink, "start", 15);
  s += lbl(x0 + sh + 8, y0 - hh / 2 + 5, "h სმ", g, "start", 15);
  return svgOf(500, 200, s);
}

const rd = (v: number) => Math.round(v * 10) / 10;

/** Seven people round a table; each seat coloured by whether the age is odd (კ) or even (ლ). */
function roundTable(parity: ("კ" | "ლ")[], clash?: [number, number]) {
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
    const color = p === "კ" ? C.orange : C.blue;
    s += `<circle cx="${rd(x)}" cy="${rd(y)}" r="20" fill="${pale(color)}" stroke="${color}" stroke-width="2.5"/>` + txt(x, y, p, color, 16);
  });
  s += txt(400, 100, "კ = კენტი", C.orange, 14, "start") + txt(400, 126, "ლ = ლუწი", C.blue, 14, "start");
  return svgOf(520, 260, s);
}

/** Item 17: where the car (from the left) and the bus (from the right) are after 1 hour, on a road L km long. */
function roadCase(y: number, L: number, title: string) {
  const k = 4.4;
  const x0 = 30;
  let s = line(x0, y, x0 + L * k, y, C.grey, 6) + txt(x0, y + 18, "0", C.grey, 12, "middle", 400) + txt(x0 + L * k, y + 18, String(L), C.grey, 12, "middle", 400);
  s += arrow(x0, y - 12, x0 + 60 * k, y - 12, C.blue, 3) + txt(x0 + 30 * k, y - 26, "მანქანა: 60 კმ", C.blue, 13);
  s += arrow(x0 + L * k, y + 12, x0 + (L - 40) * k, y + 12, C.orange, 3) + txt(x0 + (L - 20) * k, y + 30, "ავტობუსი: 40 კმ", C.orange, 13);
  const [g1, g2] = L > 100 ? [60, 70] : [50, 60];
  s += `<rect x="${x0 + g1 * k}" y="${y - 22}" width="${(g2 - g1) * k}" height="44" fill="${pale(C.green)}" fill-opacity="0.7" stroke="${C.green}"/>` + txt(x0 + ((g1 + g2) / 2) * k, y - 30, "10", C.green, 14);
  s += txt(x0 + L * k + 14, y, title, C.ink, 14, "start");
  return s;
}

const SUFFICIENCY = [
  "საკმარისია I პირობა, ხოლო II პირობა არ არის საკმარისი.",
  "საკმარისია II პირობა, ხოლო I პირობა არ არის საკმარისი.",
  "საკმარისია I და II პირობა ერთად, მაგრამ ცალ-ცალკე არცერთი არ არის საკმარისი.",
  "საკმარისია თითოეული პირობა ცალ-ცალკე.",
  "ორივე პირობა ერთად არ არის საკმარისი, საჭიროა დამატებითი პირობები.",
];

export const QUANT1: Paper = {
  id: "quant1",
  kind: "quant",
  variant: 1,
  minutes: 75,
  items: [
    {
      n: 1,
      q: "$\\sqrt{13}$-ზე მეტი და $\\sqrt{54}$-ზე ნაკლები სულ რამდენი მთელი რიცხვი არსებობს?",
      options: ["1", "2", "3", "4", "5"],
      answer: 3,
      topic: "ფესვები რიცხვით ღერძზე",
      steps: [
        {
          pic: numberLine({ from: 3, to: 8, marks: [{ x: Math.sqrt(13), label: "\\sqrt{13}", color: C.red, hollow: true }, { x: Math.sqrt(54), label: "\\sqrt{54}", color: C.red, hollow: true }] }),
          say: "ფესვები დავსვათ ღერძზე: იპოვეთ, რომელ ორ მთელს შორისაა თითოეული.",
          tex: "3^2=9<13<16=4^2,\\quad 7^2=49<54<64=8^2",
        },
        {
          pic: numberLine({
            from: 3,
            to: 8,
            spans: [{ a: Math.sqrt(13), b: Math.sqrt(54), color: C.green, label: "აქ მყოფი მთელები" }],
            marks: [4, 5, 6, 7].map((x) => ({ x, color: C.green, label: String(x) })),
          }),
          say: "მათ შორის მოხვდა 4, 5, 6, 7 — ოთხი მთელი რიცხვი. პასუხი (დ).",
        },
      ],
    },
    {
      n: 2,
      q: "ხეხილის ბაღში ატმის ხეების რაოდენობა ხეების საერთო რაოდენობის $\\frac16$ ნაწილს შეადგენს, მსხლის ხეების რაოდენობა − ხეების საერთო რაოდენობის $\\frac14$ ნაწილს, ხოლო ყველა დანარჩენი ვაშლის ხეა. ბაღში ხეების საერთო რაოდენობის რა ნაწილს შეადგენს ვაშლის ხეების რაოდენობა?",
      options: ["$\\frac{7}{12}$ ნაწილს", "$\\frac{2}{3}$ ნაწილს", "$\\frac{4}{5}$ ნაწილს", "$\\frac{13}{15}$ ნაწილს", "$\\frac{23}{24}$ ნაწილს"],
      answer: 0,
      topic: "წილადები, ზოლის მოდელი",
      steps: [
        {
          pic: bars([{ name: "მთელი ბაღი", parts: Array.from({ length: 12 }, () => ({ size: 1, color: C.grey })), under: "12 ტოლი ნაწილი" }]),
          say: "6 და 4 ორივე ყოფს 12-ს: ბაღი დავყოთ 12 ტოლ ნაწილად.",
        },
        {
          pic: bars([
            {
              name: "მთელი ბაღი",
              parts: [
                { size: 2, label: "ატამი", color: C.orange },
                { size: 3, label: "მსხალი", color: C.purple },
                { size: 7, label: "ვაშლი: 7", color: C.green },
              ],
            },
          ]),
          say: "ატამი: 12-ის მეექვსედი = 2 ნაწილი, მსხალი: მეოთხედი = 3 ნაწილი. ვაშლს რჩება 7 ნაწილი 12-დან. პასუხი (ა).",
          tex: "1-\\frac16-\\frac14=\\frac{12-2-3}{12}=\\frac{7}{12}",
        },
      ],
    },
    {
      n: 3,
      q: "კლასის თითოეული მოსწავლე ორი უცხოური ენიდან − ინგლისური, ფრანგული − სწავლობს მინიმუმ ერთს. ამასთან, ფრანგულ ენას სწავლობს კლასის 8 მოსწავლე, ხოლო ინგლისურ ენას − კლასის 15 მოსწავლე. ამ პირობებში, ქვემოთ ჩამოთვლილთაგან რომელი შეიძლება წარმოადგენდეს ამ კლასის მოსწავლეთა საერთო რაოდენობას? I. 15; II. 20; III. 23.",
      options: ["მხოლოდ III", "მხოლოდ I და II", "მხოლოდ I და III", "მხოლოდ II და III", "თითოეული"],
      answer: 4,
      topic: "სიმრავლეები, ვენის დიაგრამა",
      steps: [
        {
          pic: venn({ a: "ინგლისური 15", b: "ფრანგული 8", onlyA: "7", both: "8", onlyB: "0", outside: "სულ 15" }),
          say: "ყველაზე ცოტა მოსწავლე: ფრანგულის ყველა 8 მოსწავლე ინგლისურსაც სწავლობს. კლასში 15-ია.",
        },
        {
          pic: venn({ a: "ინგლისური 15", b: "ფრანგული 8", onlyA: "15", both: "0", onlyB: "8", outside: "სულ 23" }),
          say: "ყველაზე ბევრი: არავინ სწავლობს ორივეს. კლასში 15 + 8 = 23-ია.",
        },
        {
          pic: numberLine({ from: 14, to: 24, spans: [{ a: 15, b: 23, color: C.green, label: "შესაძლო რაოდენობები" }], marks: [15, 20, 23].map((x) => ({ x, color: C.green, label: String(x) })) }),
          say: "გადაკვეთა 0-დან 8-მდე იცვლება, ამიტომ 15-დან 23-მდე ყველა რაოდენობა შესაძლოა: 15, 20 და 23 სამივე. პასუხი (ე).",
        },
      ],
    },
    {
      n: 4,
      q: "მოცემულია ორი − I და II − წრე. ცნობილია, რომ: I წრის ფართობი 1 დმ²-ის ტოლია; II წრის რადიუსი $2\\frac13$-ჯერ მეტია I წრის რადიუსზე. იპოვეთ II წრის ფართობი.",
      options: ["$4\\frac19$ დმ²", "$5\\frac13$ დმ²", "$5\\frac49$ დმ²", "$6\\frac13$ დმ²", "$6\\frac59$ დმ²"],
      answer: 2,
      topic: "წრის ფართობი, მასშტაბი",
      steps: [
        {
          pic: svgOf(
            480,
            212,
            `<circle cx="90" cy="110" r="36" fill="${pale(C.blue)}" stroke="${C.blue}" stroke-width="2"/>` +
              line(90, 110, 126, 110, C.blue, 2.5) +
              tex("r", 108, 98, C.blue) +
              txt(90, 170, "I: 1 დმ²", C.blue, 14) +
              `<circle cx="320" cy="100" r="84" fill="${pale(C.green)}" stroke="${C.green}" stroke-width="2"/>` +
              line(320, 100, 404, 100, C.green, 2.5) +
              tex("\\frac73 r", 362, 82, C.green) +
              txt(320, 202, "II: ?", C.green, 14),
          ),
          say: "$2\\frac13 = \\frac73$: II წრის რადიუსი $\\frac73$-ჯერ გრძელია.",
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
          say: "სიგრძე $\\frac73$-ჯერ რომ იზრდება, ფართობი $\\frac73\\cdot\\frac73=\\frac{49}{9}$-ჯერ იზრდება: 9 უჯრა ხდება 49. პასუხი (გ).",
          tex: "S_{II}=1\\cdot\\left(\\frac73\\right)^2=\\frac{49}{9}=5\\frac49\\ \\text{ დმ}^2",
        },
      ],
    },
    {
      n: 5,
      q: "ოთხ საამქროში ერთი და იმავე ტიპის საავიაციო დეტალები მზადდება. დიაგრამაზე მოცემულია ამ საამქროებში ერთ-ერთი დღის განმავლობაში დამზადებული დეტალების რაოდენობათა თანაფარდობა. რამდენი დეტალით მეტი დამზადდა ამ დღეს №4 საამქროში №2 საამქროსთან შედარებით, თუ ცნობილია, რომ ამ დღეს №1 საამქროში დამზადდა 12 დეტალით მეტი, ვიდრე №3 საამქროში?",
      fig: cellChart([5, 3, 2, 8]),
      options: ["10-ით მეტი", "15-ით მეტი", "18-ით მეტი", "20-ით მეტი", "24-ით მეტი"],
      answer: 3,
      topic: "დიაგრამა, თანაფარდობა",
      steps: [
        {
          pic: cellChart([5, 3, 2, 8], { color: (i) => (i === 0 || i === 2 ? C.orange : C.grey), brace: { i: 2, lo: 2, hi: 5, label: "3 უჯრა = 12", color: C.orange } }),
          say: "№1 სვეტი 5 უჯრაა, №3 − 2 უჯრა. სხვაობა 3 უჯრაა და ეს 12 დეტალია, ე.ი. ერთი უჯრა = 4 დეტალი.",
          tex: "3\\text{ უჯრა}=12\\ \\Rightarrow\\ 1\\text{ უჯრა}=4",
        },
        {
          pic: cellChart([5, 3, 2, 8], { color: (i) => (i === 1 || i === 3 ? C.green : C.grey), brace: { i: 1, lo: 3, hi: 8, label: "5 უჯრა = 20", color: C.green } }),
          say: "№4 სვეტი 8 უჯრაა, №2 − 3 უჯრა: სხვაობა 5 უჯრა = 5 · 4 = 20 დეტალი. პასუხი (დ).",
          tex: "(8-3)\\cdot4=20",
        },
      ],
    },
    {
      n: 6,
      q: "გუნდში 7 კალათბურთელია. მათგან მხოლოდ 3 არის ორ მეტრზე მეტი სიმაღლის. გუნდის მწვრთნელმა ამ 7 კალათბურთელიდან უნდა შეარჩიოს 5 კალათბურთელი (ანუ, შეარჩიოს ე. წ. სასტარტო ხუთეული) ისე, რომ მათ შორის იყოს ორ მეტრზე მეტი სიმაღლის ზუსტად 2 კალათბურთელი. ასეთი შერჩევის სულ რამდენი ერთმანეთისაგან განსხვავებული ვარიანტი არსებობს? შენიშვნა: ორი სასტარტო ხუთეული განსხვავებულია მაშინ და მხოლოდ მაშინ, როცა ერთ-ერთ მათგანში არის ერთი მაინც ის კალათბურთელი, რომელიც არ არის მეორეში.",
      options: ["6", "10", "12", "14", "21"],
      answer: 2,
      topic: "კომბინატორიკა",
      steps: [
        {
          pic: svgOf(
            520,
            150,
            [1, 2, 3].map((k, i) => `<circle cx="${50 + i * 60}" cy="${60 - 6}" r="24" fill="${pale(C.orange)}" stroke="${C.orange}" stroke-width="2.5"/>` + txt(50 + i * 60, 54, String(k), C.orange, 16)).join("") +
              txt(110, 110, "მაღალი: 3-დან ვირჩევთ 2-ს", C.orange, 13) +
              [4, 5, 6, 7].map((k, i) => `<circle cx="${290 + i * 60}" cy="64" r="20" fill="${pale(C.blue)}" stroke="${C.blue}" stroke-width="2.5"/>` + txt(290 + i * 60, 64, String(k), C.blue, 16)).join("") +
              txt(380, 110, "დანარჩენი: 4-დან ვირჩევთ 3-ს", C.blue, 13),
          ),
          say: "ხუთეულში ზუსტად 2 მაღალია, ე.ი. დანარჩენი 3 ადგილი 4 არამაღალს ეკუთვნის.",
        },
        {
          pic: table(
            ["მაღლები", "5, 6, 7", "4, 6, 7", "4, 5, 7", "4, 5, 6"],
            [
              ["1, 2", "✓", "✓", "✓", "✓"],
              ["1, 3", "✓", "✓", "✓", "✓"],
              ["2, 3", "✓", "✓", "✓", "✓"],
            ],
            { mark: () => C.green, colW: 90 },
          ),
          say: "მაღალთა წყვილი 3 გვაქვს, არამაღალთა სამეული − 4 (ერთს ვტოვებთ). ცხრილი 3 × 4 = 12 უჯრაა. პასუხი (გ).",
          tex: "C_3^2\\cdot C_4^3=3\\cdot4=12",
        },
      ],
    },
    {
      n: 7,
      q: "სადღესასწაულო წვეულებაზე სტუმრები გადანაწილებულნი არიან რესტორნის I და II დარბაზებში. თითოეული სტუმარი ერთ მაგიდასთან ზის. ცნობილია, რომ: I დარბაზში იმდენივე მაგიდაა, რამდენიც II დარბაზში; I დარბაზის თითოეულ მაგიდასთან 4 სტუმარი ზის; II დარბაზის თითოეულ მაგიდასთან 5 სტუმარი ზის. ქვემოთ ჩამოთვლილთაგან რომელი შეიძლება წარმოადგენდეს წვეულებაზე სტუმრების საერთო რაოდენობას?",
      options: ["115", "125", "135", "145", "155"],
      answer: 2,
      topic: "გაყოფადობა",
      steps: [
        {
          pic: bars(
            [1, 2, 3].map((k) => ({
              name: `${k}-ლი წყვილი`,
              parts: [
                { size: 4, label: "I: 4", color: C.blue },
                { size: 5, label: "II: 5", color: C.orange },
              ],
            })),
            { w: 420 },
          ),
          say: "მაგიდები წყვილებად დავაწყოთ: ერთი I დარბაზიდან, ერთი II-დან. ყოველ წყვილთან 4 + 5 = 9 სტუმარია.",
        },
        {
          pic: table(
            ["სტუმარი", "÷ 9", "ნაშთი"],
            [
              ["115", "12", "7"],
              ["125", "13", "8"],
              ["135", "15", "0"],
              ["145", "16", "1"],
              ["155", "17", "2"],
            ],
            { mark: (i) => (i === 2 ? C.green : C.red) },
          ),
          say: "ამიტომ სტუმრების რაოდენობა 9-ის ჯერადია. ჩამოთვლილთაგან მხოლოდ 135 = 9 · 15 იყოფა 9-ზე. პასუხი (გ).",
        },
      ],
    },
    {
      n: 8,
      q: "სამი − A, B და C − ყუთიდან თითოეულში მინიმუმ ერთი ბურთია მოთავსებული. ამასთან, A, B და C ყუთებში მოთავსებული ბურთების რაოდენობებია, შესაბამისად, $n+3$, $n+1$ და $4-n$, სადაც $n$ გარკვეული მთელი დადებითი რიცხვია. მაქსიმუმ რამდენი ბურთი შეიძლება იყოს მოთავსებული ჯამურად სამივე ყუთში?",
      fig: svgOf(
        560,
        170,
        ["A", "B", "C"].map((name, i) => woodBox(20 + i * 180, 60, 140, 80, 26, 26) + txt(110 + i * 180 - 20, 18, name, C.ink, 15, "middle", 400) + tex(["n+3", "n+1", "4-n"][i], 90 + i * 180, 100)).join(""),
      ),
      options: ["9", "11", "24", "38", "125"],
      answer: 1,
      topic: "უტოლობები, მთელი რიცხვები",
      steps: [
        {
          pic: numberLine({ from: 0, to: 5, spans: [{ a: 1, b: 3, color: C.green, label: "n = 1, 2, 3" }], marks: [...[1, 2, 3].map((x) => ({ x, color: C.green, label: String(x) })), { x: 4, color: C.red, label: "4", above: "C = 0" }] }),
          say: "C ყუთში $4-n$ ბურთია და ის ცარიელი არ არის: $4-n\\ge1$, ე.ი. $n\\le3$. n დადებითია, ამიტომ n = 1, 2 ან 3.",
        },
        {
          pic: table(
            ["n", "A", "B", "C", "ჯამი"],
            [
              ["1", "4", "2", "3", "9"],
              ["2", "5", "3", "2", "10"],
              ["3", "6", "4", "1", "11"],
            ],
            { mark: (i) => (i === 2 ? C.green : undefined), colW: 80 },
          ),
          say: "ჯამი $(n+3)+(n+1)+(4-n)=n+8$ იზრდება n-თან ერთად, ყველაზე დიდია n = 3-ზე: 11. პასუხი (ბ).",
          tex: "n+8\\le3+8=11",
        },
      ],
    },
    {
      n: 9,
      q: "რამდენი სმ²-ით გაიზრდება 10 სმ პერიმეტრის მქონე მართკუთხედის ფართობი, თუ მის თითოეულ გვერდს 3 სმ-ით გავზრდით?",
      options: ["6 სმ²-ით", "15 სმ²-ით", "16 სმ²-ით", "24 სმ²-ით", "26 სმ²-ით"],
      answer: 3,
      topic: "ფართობი, პერიმეტრი",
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
          say: "ძველ მართკუთხედს (ლურჯი) ემატება ორი ზოლი, $3a$ და $3b$, და კუთხეში 3 × 3 კვადრატი.",
        },
        {
          pic: bars([{ name: "ნამატი", parts: [{ size: 15, label: "3a+3b=3\\cdot5=15", color: C.orange }, { size: 9, label: "9", color: C.purple }], under: "15 + 9 = 24" }]),
          say: "ნახევარპერიმეტრი $a+b=5$, ამიტომ ზოლები ერთად $3\\cdot5=15$ სმ²-ია, კვადრატთან ერთად 24 სმ². პასუხი (დ).",
          tex: "(a+3)(b+3)-ab=3(a+b)+9=15+9=24",
        },
      ],
    },
    {
      n: 10,
      q: "გვაქვს რამდენიმე ვაშლი და რამდენიმე მსხალი. მათი საერთო წონა 2,2 კგ-ს შეადგენს. ამასთან, თითოეული ვაშლი 200 გრამს იწონის, თითოეული მსხალი კი − 100 გრამს. რამდენი ვაშლი გვაქვს სულ, თუ ვაშლების რაოდენობა 4-ით ნაკლებია მსხლების რაოდენობაზე?",
      options: ["2", "3", "4", "5", "6"],
      answer: 4,
      topic: "ტექსტური ამოცანა",
      steps: [
        {
          pic: bars([{ name: "2200 გ", parts: [{ size: 18, label: "ვაშლი+მსხალი წყვილები", color: C.blue }, { size: 4, label: "4 მსხალი", color: C.orange }], under: "1800 გ + 400 გ" }]),
          say: "მსხალი 4-ით მეტია. ეს 4 ზედმეტი მსხალი (400 გ) გვერდზე გადავდოთ: დარჩა 1800 გ.",
        },
        {
          pic: bars([{ name: "1800 გ", parts: Array.from({ length: 6 }, () => ({ size: 3, label: "300", color: C.green })), under: "6 წყვილი: ვაშლი 200 + მსხალი 100" }]),
          say: "დანარჩენი ვაშლ-მსხლის წყვილებია, თითო წყვილი 300 გ: $1800:300=6$ წყვილი, ე.ი. 6 ვაშლი. პასუხი (ე).",
          tex: "200a+100(a+4)=2200\\Rightarrow 300a=1800\\Rightarrow a=6",
        },
      ],
    },
    {
      n: 11,
      q: "მრგვალი მაგიდის გარშემო 7 ადამიანი ზის. ამ ადამიანთა შესახებ გამოთქმული შემდეგი წინადადებებიდან რომელია აუცილებლად ჭეშმარიტი? შენიშვნა: იგულისხმება, რომ თითოეული ადამიანის ასაკი მთელი რიცხვით გამოისახება.",
      options: [
        "ყველა ერთი და იმავე ასაკისაა.",
        "ყოველი ორის ასაკი ერთმანეთისგან განსხვავებულია.",
        "ერთმანეთის მეზობლად მსხდომი რომელიღაც ორი ადამიანის ასაკთა ჯამი კენტია.",
        "ერთმანეთის მეზობლად მსხდომი რომელიღაც ორი ადამიანის ასაკთა ჯამი ლუწია.",
        "შვიდივე მათგანის ასაკთა ჯამი 7-ის ჯერადია.",
      ],
      answer: 3,
      topic: "ლუწობა, ლოგიკა",
      steps: [
        {
          pic: roundTable(["კ", "ლ", "კ", "ლ", "კ", "ლ", "კ"], [6, 0]),
          say: "მეზობლების ჯამი კენტია მხოლოდ მაშინ, როცა ერთი კენტია და მეორე ლუწი. 7 ადამიანი წრეზე ასე მონაცვლეობით ვერ დაჯდება: ბოლოს ორი კენტი მაინც გვერდიგვერდ აღმოჩნდება.",
        },
        {
          pic: table(
            ["ვარიანტი", "ასაკები", "?"],
            [
              ["(ა)", "20, 20, 20, 20, 20, 20, 21", "✗"],
              ["(ბ)", "ყველა 20", "✗"],
              ["(გ)", "ყველა 20", "✗"],
              ["(დ)", "ყოველთვის", "✓"],
              ["(ე)", "20, …, 20, 21: ჯამი 141", "✗"],
            ],
            { mark: (i) => (i === 3 ? C.green : C.red), colW: 190 },
          ),
          say: "დანარჩენ ოთხს მარტივი მაგალითი არღვევს. აუცილებლად ჭეშმარიტია მხოლოდ (დ).",
        },
      ],
    },
    {
      n: 12,
      q: "მართკუთხა პარალელეპიპედის დიაგონალის შუა O წერტილი (იხ. ნახაზი) ამ პარალელეპიპედის წახნაგებიდან დაშორებულია 2 სმ-ის, 3 სმ-ისა და 5 სმ-ის ტოლი მანძილებით. იპოვეთ ამ პარალელეპიპედის მოცულობა.",
      fig: (() => {
        const b = wireBox(60, 80, 130, 240, 64, 50);
        return svgOf(280, 340, b.s + dot(b.o[0], b.o[1], C.blue, 3) + txt(b.o[0] + 14, b.o[1] - 8, "O", C.ink, 15, "middle", 400));
      })(),
      options: ["120 სმ³", "150 სმ³", "180 სმ³", "210 სმ³", "240 სმ³"],
      answer: 4,
      topic: "სივრცითი ფიგურები, მოცულობა",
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
          say: "O ცენტრია: ყოველი ორი მოპირდაპირე წახნაგიდან ერთნაირად არის დაშორებული. ამიტომ წიბო = 2 · მანძილი: 4, 6 და 10 სმ.",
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
          say: "მოცულობა სამი წიბოს ნამრავლია: 4 · 6 · 10 = 240 სმ³. პასუხი (ე).",
          tex: "V=(2\\cdot2)(2\\cdot3)(2\\cdot5)=240",
        },
      ],
    },
    {
      n: 13,
      q: "კლასის უკლებლივ ყველა მოსწავლემ შეასრულა საგამოცდო ტესტი. დიაგრამაზე ყოველი შესაძლო ქულისათვის მოცემულია იმ მოსწავლეთა რაოდენობა, რომელთაც მიიღეს ეს ქულა. ტესტი ითვლება ჩაბარებულად, თუ მოსწავლემ დააგროვა სულ მცირე 5 ქულა. დიაგრამის მიხედვით დაადგინეთ, ამ კლასის მოსწავლეთა მთელი რაოდენობის რამდენმა პროცენტმა ვერ ჩააბარა ტესტი.",
      fig: scoreChart(),
      options: ["10 %-მა", "15 %-მა", "20 %-მა", "25 %-მა", "30 %-მა"],
      answer: 4,
      topic: "დიაგრამა, პროცენტები",
      steps: [
        {
          pic: scoreChart((k) => (k < 5 ? C.red : C.green)),
          say: "წითელი სვეტები (0–4 ქულა) ვერ ჩააბარეს: 1 + 1 + 1 + 3 + 6 = 12. მწვანე (5–10): 8 + 7 + 5 + 4 + 2 + 2 = 28.",
        },
        {
          pic: bars([{ name: "40 მოსწავლე", parts: [{ size: 12, label: "12 ვერ", color: C.red }, { size: 28, label: "28 ჩააბარა", color: C.green }], under: "12 : 40 = 30 %" }]),
          say: "სულ 12 + 28 = 40 მოსწავლეა, ვერ ჩააბარა 12, ანუ 30 %. პასუხი (ე).",
          tex: "\\frac{12}{40}\\cdot100\\%=30\\%",
        },
      ],
    },
    {
      n: 14,
      q: "ავტომობილმა ორ პუნქტს შორის მანძილი მუდმივი სიდიდის სიჩქარით გაიარა. ნახაზზე მართკუთხა კოორდინატთა სისტემაში გამოსახულია მოძრაობის ამ პროცესში ავტომობილის მიერ გავლილი მანძილის დროზე დამოკიდებულების გრაფიკი. ამ გრაფიკის ერთი ბოლოა კოორდინატთა სისტემის სათავე, მეორე ბოლო კი $A$ წერტილია, რომლის კოორდინატები ნახაზზეა მითითებული. იპოვეთ ავტომობილის სიჩქარე.",
      fig: distanceGraph(),
      options: ["60 კმ/სთ", "72 კმ/სთ", "80 კმ/სთ", "96 კმ/სთ", "120 კმ/სთ"],
      answer: 1,
      topic: "მოძრაობა, გრაფიკი",
      steps: [
        {
          pic: distanceGraph(true),
          say: "ღერძების ერთეულებს მივხედოთ: დრო წუთებშია, მანძილი კილომეტრებში. A: 10 წუთში 12 კმ.",
        },
        {
          pic: bars([{ name: "1 სთ = 60 წთ", parts: Array.from({ length: 6 }, () => ({ size: 1, label: "12 კმ", color: C.green })), under: "6 · 12 = 72 კმ" }]),
          say: "საათში 6-ჯერ 10 წუთია, ამიტომ საათში 6 · 12 = 72 კმ. პასუხი (ბ).",
          tex: "v=\\frac{12\\text{ კმ}}{10\\text{ წთ}}=\\frac{72\\text{ კმ}}{60\\text{ წთ}}=72\\text{ კმ/სთ}",
        },
      ],
    },
    {
      n: 15,
      q: "ნახაზზე გამოსახულია OXY მართკუთხა კოორდინატთა სისტემა და წრეწირი ცენტრით A წერტილში, რომელიც ეხება კოორდინატთა სისტემის OY ღერძს. A წერტილის კოორდინატებია $x$ და $y$ რიცხვები (იხ. ნახაზი). განვიხილოთ შემდეგი ორი პირობა $x$ და $y$ კოორდინატების შესახებ: I. $x=8$. II. $y=10$. იმისათვის, რომ დავადგინოთ, რამდენი ერთეულის ტოლია მოცემული წრეწირის სიგრძე,",
      fig: tangentCircle(),
      options: SUFFICIENCY,
      answer: 0,
      topic: "საკმარისობა, წრეწირი",
      steps: [
        {
          pic: tangentCircle({ radius: true }),
          say: "წრეწირი OY-ს ეხება, ამიტომ A-დან OY-მდე მანძილი რადიუსია: r = x. I: x = 8 ⇒ r = 8, სიგრძე $16\\pi$. საკმარისია ✓.",
          tex: "l=2\\pi r=2\\pi\\cdot8=16\\pi",
        },
        {
          pic: tangentCircle({ extra: 40 }),
          say: "II: y = 10 მხოლოდ სიმაღლეს აფიქსირებს. ორივე წრეწირი ეხება OY-ს და ცენტრის y ერთია, ზომა კი სხვა. არ არის საკმარისი ✗. პასუხი (ა).",
        },
      ],
    },
    {
      n: 16,
      q: "მას შემდეგ, რაც წილადის მრიცხველს და მნიშვნელს ერთი და იგივე $a$ რიცხვი მიუმატეს, მიიღეს ახალი წილადი, რომელიც თავდაპირველი წილადის ტოლი აღმოჩნდა. განვიხილოთ შემდეგი ორი პირობა: I. $a<3$. II. $a>1$. იმისათვის, რომ ვიპოვოთ ამ წილადის მნიშვნელობა,",
      options: SUFFICIENCY,
      answer: 1,
      topic: "საკმარისობა, წილადები",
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
          say: "თუ a = 0, ნებისმიერი წილადი თავისი თავის ტოლი რჩება. თუ $a\\ne0$, ტოლი რჩება მხოლოდ 1-ის ტოლი წილადი.",
          tex: "\\frac{p+a}{q+a}=\\frac pq\\iff a(q-p)=0\\iff a=0\\ \\text{ან}\\ p=q",
        },
        {
          pic: numberLine({ from: -2, to: 5, spans: [{ a: -2, b: 3, color: C.red, label: "I: a < 3, 0 შედის" }], marks: [{ x: 0, color: C.red, label: "0" }] }),
          say: "I: a < 3 უშვებს a = 0-ს, მაშინ წილადი ნებისმიერია. არ არის საკმარისი ✗.",
        },
        {
          pic: numberLine({ from: -2, to: 5, spans: [{ a: 1, b: 5, color: C.green, label: "II: a > 1" }], marks: [{ x: 0, color: C.grey, hollow: true, label: "0" }] }),
          say: "II: a > 1, ე.ი. $a\\ne0$, ამიტომ წილადი 1-ის ტოლია. საკმარისია ✓. პასუხი (ბ).",
        },
      ],
    },
    {
      n: 17,
      q: "სწორხაზოვანი გზის საწყისი და ბოლო პუნქტებიდან ამ გზაზე ერთდროულად, ერთმანეთის შემხვედრი მიმართულებით მოძრაობა დაიწყო ავტომობილმა და ავტობუსმა. ავტომობილი მოძრაობდა მუდმივი 60 კმ/სთ სიჩქარით, ხოლო ავტობუსი − მუდმივი 40 კმ/სთ სიჩქარით. ცნობილია, რომ მოძრაობის დაწყებიდან 1 სთ-ში აღნიშნულ გზაზე მოძრავ ამ ავტომობილსა და ავტობუსს შორის მანძილი 10 კმ-ის ტოლი იყო. განვიხილოთ შემდეგი ორი პირობა: I. ავტომობილი და ავტობუსი ერთმანეთს მოძრაობის დაწყებიდან 1 საათზე ნაკლებ დროში შეხვდა. II. ავტომობილი და ავტობუსი ერთმანეთს მოძრაობის დაწყებიდან 0,5 საათზე მეტ დროში შეხვდა. იმისათვის, რომ დავადგინოთ, რა სიგრძისაა აღნიშნული გზა,",
      options: SUFFICIENCY,
      answer: 0,
      topic: "საკმარისობა, მოძრაობა",
      steps: [
        {
          pic: svgOf(600, 210, roadCase(60, 110, "L = 110") + roadCase(160, 90, "L = 90")),
          say: "1 საათში მანქანამ 60 კმ გაიარა, ავტობუსმა 40 კმ. ან ჯერ არ შეხვედრიან (შუაში 10 კმ, L = 110), ან უკვე ასცდნენ ერთმანეთს 10 კმ-ით (L = 90).",
        },
        {
          pic: numberLine({ from: 0, to: 90, step: 10, spans: [{ a: 0, b: 60, color: C.green, label: "I: 60 წთ-ზე ადრე" }], marks: [{ x: 54, color: C.green, above: "L = 90" }, { x: 66, color: C.red, hollow: true, above: "L = 110" }] }),
          say: "ერთად საათში 100 კმ-ით უახლოვდებიან: L = 90-ზე შეხვდნენ 54 წთ-ში, L = 110-ზე 66 წთ-ში. I ტოვებს მხოლოდ 54 წთ-ს, L = 90 ✓.",
          tex: "\\frac{90}{100}\\text{ სთ}=54\\text{ წთ},\\quad \\frac{110}{100}\\text{ სთ}=66\\text{ წთ}",
        },
        {
          pic: numberLine({ from: 0, to: 90, step: 10, spans: [{ a: 30, b: 90, color: C.red, label: "II: 30 წთ-ზე გვიან" }], marks: [{ x: 54, color: C.red }, { x: 66, color: C.red }] }),
          say: "II: 30 წუთზე გვიან ორივე შემთხვევაში შეხვდნენ, L არ დგინდება ✗. პასუხი (ა).",
        },
      ],
    },
    {
      n: 18,
      q: "გვაქვს ორი − A და B − ყუთი და 12 ბურთი, რომელთაგან 5 თეთრია, 7 კი − წითელი. ამ ბურთებიდან რამდენიმე მოთავსებულია A ყუთში, დანარჩენი კი − B ყუთში. მათ შესახებ მოცემულია წინადადება, რომელშიც გამოტოვებულია ორი ფრაგმენტი: „თუ ----------, მაშინ ----------.“ შემდეგი სამი ფრაგმენტიდან: (1) A ყუთში ერთი წითელი ბურთი მაინცაა; (2) B ყუთში 7-ზე ნაკლები ბურთია; (3) A ყუთში 7-ზე ნაკლები ბურთია, აარჩიეთ ორი ფრაგმენტი და ჩასვით ისინი გამოტოვებულ ადგილებზე ისე, რომ მიღებული წინადადება ჭეშმარიტი აღმოჩნდეს.",
      options: ["$(1)\\to(2)$", "$(2)\\to(1)$", "$(1)\\to(3)$", "$(3)\\to(1)$", "$(2)\\to(3)$"],
      answer: 1,
      topic: "ლოგიკა, „თუ… მაშინ“",
      steps: [
        {
          pic: svgOf(
            560,
            150,
            `<rect x="20" y="30" width="330" height="80" rx="8" fill="#f8f9fa" stroke="${C.ink}" stroke-width="2"/>` +
              txt(185, 16, "A ყუთი: 6 ბურთი მაინც", C.ink, 14) +
              [0, 1, 2, 3, 4].map((i) => `<circle cx="${60 + i * 50}" cy="70" r="18" fill="#ffffff" stroke="${C.grey}" stroke-width="2"/>`).join("") +
              `<circle cx="310" cy="70" r="18" fill="#e03131" stroke="${C.green}" stroke-width="4"/>` +
              txt(150, 130, "თეთრი სულ 5-ია", C.grey, 13) +
              txt(310, 130, "მე-6 წითელია", C.green, 13) +
              `<rect x="380" y="30" width="160" height="80" rx="8" fill="#f8f9fa" stroke="${C.ink}" stroke-width="2"/>` +
              txt(460, 16, "B: 6 ან ნაკლები", C.ink, 14) +
              txt(460, 70, "≤ 6", C.grey, 18),
          ),
          say: "(2) ⇒ (1): B-ში 7-ზე ნაკლებია, ე.ი. A-ში 6 ბურთი მაინცაა. თეთრი სულ 5-ია, ამიტომ ერთი წითელი A-ში აუცილებლად არის ✓.",
          tex: "B\\le6\\Rightarrow A\\ge12-6=6>5",
        },
        {
          pic: table(
            ["ვარიანტი", "A ყუთში", "B ყუთში", "?"],
            [
              ["(1) → (2)", "1 წითელი", "11", "✗"],
              ["(2) → (1)", "6 მაინც", "≤ 6", "✓"],
              ["(1) → (3)", "7 წითელი", "5 თეთრი", "✗"],
              ["(3) → (1)", "1 თეთრი", "11", "✗"],
              ["(2) → (3)", "7 წითელი", "5 თეთრი", "✗"],
            ],
            { mark: (i) => (i === 1 ? C.green : C.red), colW: 110 },
          ),
          say: "დანარჩენ ოთხს ერთი განაწილება არღვევს: პირველი ნაწილი სრულდება, მეორე − არა. პასუხი (ბ).",
        },
      ],
    },
    {
      n: 19,
      q: "პარალელოგრამის გვერდების სიგრძეებია $a$ სმ და $b$ სმ, ხოლო $a$ სმ სიგრძის გვერდზე დაშვებული სიმაღლე $h$ სმ-ის ტოლია (იხ. ნახაზი). შემდეგი ოთხი − I, II, III, IV − პირობიდან რომელი ორია საკმარისი ამ პარალელოგრამის ფართობის დასადგენად? I. $3b=5h$. II. $bh=15$. III. $ab=60$. IV. $abh=180$.",
      fig: parallelogram(),
      options: ["I და II", "I და III", "I და IV", "II და III", "II და IV"],
      answer: 1,
      topic: "საკმარისობა, ფართობი",
      steps: [
        {
          pic: parallelogram(true),
          say: "ფართობი = ფუძე × სიმაღლე = $ah$. ვეძებთ წყვილს, რომელიც ზუსტად $ah$-ს ადგენს.",
          tex: "S=ah",
        },
        {
          pic: table(
            ["წყვილი", "a; b; h", "a; b; h", "ah"],
            [
              ["I, II", "1; 5; 3", "2; 5; 3", "3 ან 6 ✗"],
              ["I, III", "12; 5; 3", "6; 10; 6", "36 ✓"],
              ["I, IV", "12; 5; 3", "3; 10; 6", "36 ან 18 ✗"],
              ["II, III", "12; 5; 3", "6; 10; 1,5", "36 ან 9 ✗"],
              ["II, IV", "12; 5; 3", "12; 15; 1", "36 ან 12 ✗"],
            ],
            { mark: (i) => (i === 1 ? C.green : C.red), colW: 110 },
          ),
          say: "ყოველ წყვილს ორი პარალელოგრამი ვუძებნოთ: სადაც ორივე პირობა სრულდება, მაგრამ $ah$ სხვადასხვაა ✗. მხოლოდ I და III-ს ასეთი არ აქვს.",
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
          say: "I-დან $b=\\frac53h$; III-ში ჩავსვათ: $\\frac53ah=60$, $ah=36$. პასუხი (ბ).",
          tex: "ab=a\\cdot\\frac{5h}{3}=60\\Rightarrow ah=36",
        },
      ],
    },
  ],
};
