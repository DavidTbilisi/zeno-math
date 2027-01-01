// The pictures of the full course deck: name, piece, the part of it to cut out (in design pixels), the state laid over its start, and training steps for the
// network. Prints them as JSON:  node --import ./scripts/ts-register.mjs scripts/zero-to-ml/course-shots.ts out.json
import { writeFileSync } from "node:fs";
import { KM_START, kmPoints, settled } from "../../src/math/kmeansLab";

/** 600 throws of a die, the same ones every time. */
const counts = [0, 0, 0, 0, 0, 0];
for (let i = 0, a = 7; i < 600; i++) {
  a = (a * 48271) % 2147483647;
  counts[Math.floor((a / 2147483647) * 6)]++;
}
const points = kmPoints({ ...KM_START, mode: "free" });
const bar = Array.from({ length: 8 }, (_, i) => Array.from({ length: 8 }, (_, j) => (j >= 3 && j <= 4 && i >= 1 && i <= 6 ? 1 : 0)));
const plot = (expr: string, xMin: number, xMax: number, yMin: number, yMax: number, more = {}) => ({ fns: [{ expr, color: "#1971c2" }], params: {}, view: { xMin, xMax, yMin, yMax }, ...more });

const eight = (second: number) => ({ cells: [1, 1, 1, 1, 1, second, second, second, ...Array(12).fill(0)] });

const SHOTS: [name: string, kind: string, crop: number[], state: object, train?: number][] = [
  ["dots", "tenFrame", [102, 53, 276, 122], eight(1)],
  ["five-three", "tenFrame", [102, 53, 276, 122], eight(2)],
  ["make-ten", "numberLine", [213, 138, 436, 160], { to: 20, marks: [8, 10, 15] }],
  ["area", "areaBlocks", [14, 64, 362, 412], { a: 14, b: 12, filled: ["tt", "to", "ot", "oo"] }],
  ["balance", "balance", [180, 106, 320, 176], {}],
  ["secant", "secantRate", [4, 12, 452, 356], { a: 0, b: 1 }],
  ["embed", "embedLab", [31, 132, 384, 250], { mode: "free", vecs: [["cat", [3, 0.9]], ["dog", [2.3, 2]], ["car", [-2.6, 1.6]]].map(([id, v]) => ({ id, v })) }],
  ["sample", "sampleField", [14, 24, 414, 264], { picked: [58, 69, 84, 33, 11, 23, 25, 71, 8, 6], samples: [20, 40, 10, 30, 50].map((v) => ({ v, hand: false })), draws: 5 }],
  ["fit-bad", "fitLine", [14, 60, 334, 322], { y0: 2, y1: 2 }],
  ["fit-good", "fitLine", [14, 60, 334, 322], { y0: 1.4, y1: 9.8 }],
  ["downhill", "descentLab", [20, 146, 626, 290], { steps: 4, eta: 0.15 }],
  ["network", "nnLab", [50, 133, 401, 401], { mode: "free", data: "circle", hidden: 6, eta: 1 }, 1500],
  ["shade", "shadeFrac", [144, 98, 312, 78], { shaded: [0] }],
  ["percent", "percentHand", [50, 122, 672, 145], { round: 1, at: 25 }],
  ["counters", "counters", [150, 170, 225, 120], {}],
  ["machine", "machine", [40, 98, 510, 190], { tried: [1, 2, 3, 4, 5] }],
  ["straight", "graph", [10, 72, 575, 328], plot("2*x+1", -1, 6, -1, 11)],
  ["bowl", "graph", [10, 72, 575, 328], plot("x^2", -4, 4, -1, 10)],
  ["tangent", "graph", [10, 72, 575, 328], plot("x^2", -3, 4, -2, 10, { tangent: true, trace: true, traceX: 1 })],
  ["growth", "growthRace", [0, 32, 660, 292], { day: 17 }],
  ["fold", "foldBox", [384, 66, 304, 322], { q: 8 }],
  ["fill4", "fillUnder", [12, 84, 370, 290], { n: 4 }],
  ["fill20", "fillUnder", [12, 84, 370, 290], { n: 20 }],
  ["gradient", "surface", [160, 108, 380, 385], { mode: "gradient" }],
  ["roll", "surface", [160, 108, 380, 385], { mode: "descent", steps: 12 }],
  ["vec", "vecFind", [182, 222, 110, 110], {}],
  ["mat", "matPlane", [190, 96, 190, 185], { round: 4, found: 2 }],
  ["tensor", "tensorLab", [225, 128, 195, 145], {}],
  ["pca", "pcaLab", [28, 130, 390, 390], { mode: "free", angle: 27 }],
  ["die", "chance", [22, 217, 640, 310], { tally: { n: 600, counts, history: [] }, last: 3 }],
  ["mean", "meanBalance", [85, 205, 570, 178], { at: 5 }],
  ["normal", "normalCut", [25, 155, 690, 310], { k: 1, tried: true }],
  ["big", "descentLab", [20, 118, 626, 320], { steps: 6, eta: 1.05 }],
  ["batch", "batchLab", [45, 117, 600, 300], { mode: "free", batch: 4, steps: 60, eta: 0.05 }],
  ["fit1", "fitLab", [28, 132, 385, 388], { mode: "free", degree: 1 }],
  ["fit3", "fitLab", [28, 132, 385, 388], { mode: "free", degree: 3 }],
  ["fit9", "fitLab", [28, 132, 385, 388], { mode: "free", degree: 9 }],
  ["knn", "knnLab", [30, 118, 425, 415], { mode: "free", regions: true, k: 5 }],
  ["tree", "treeLab", [30, 135, 422, 430], { mode: "free", depth: 2 }],
  ["roc", "rocLab", [28, 145, 610, 143], { mode: "free", t: 0.5 }],
  ["kmeans", "kmeansLab", [24, 124, 425, 410], { mode: "free", ...settled(points, 3, 1) }],
  ["backprop", "backpropLab", [140, 148, 375, 222], { mode: "free" }],
  ["softmax", "softmaxLab", [28, 122, 610, 291], { mode: "free", z: [3, 1, 0] }],
  ["conv", "convLab", [28, 134, 595, 312], { mode: "free", img: bar, kernel: "vertical", sel: [2, 1] }],
  ["attn", "attnLab", [95, 145, 298, 280], { mode: "free", q: [2.6, 0.6] }],
];
console.log("die", counts.join(" "));
writeFileSync(process.argv[2], JSON.stringify(SHOTS));
