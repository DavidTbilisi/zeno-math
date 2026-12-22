// The papers' data-sufficiency items as case hunts (src/math/suffHunt.ts), keyed by paper and item number like
// sets.ts. Each case is one world the story allows; `fits` says which conditions it meets (one digit per condition,
// I first), and the value is the answer to the question in that world. The rows and what is sufficient come from
// the item itself (its options and answer, passed in), so they are not written twice.
import { enoughOf, STANDARD_ROWS, type SuffSpec } from "../suffHunt";
import type { PaperId } from "./kit";

type Words = { ask: string; conds: string[]; cases: string[]; values: string[]; why: string[] };
type Preset = { fits: string[]; ka: Words; en: Words };

const PRESETS: Partial<Record<`${PaperId}:${number}`, Preset>> = {
  "quant1:15": {
    fits: ["11", "10", "01", "00"],
    ka: {
      ask: "წრეწირის სიგრძე (წრეწირი OY-ს ეხება, ამიტომ r = x)",
      conds: ["I. x = 8", "II. y = 10"],
      cases: ["ცენტრი A(8; 10), r = 8", "ცენტრი A(8; 3), r = 8", "ცენტრი A(5; 10), r = 5", "ცენტრი A(4; 2), r = 4"],
      values: ["16π", "16π", "10π", "8π"],
      why: ["r = x = 8, ამიტომ სიგრძე 2π·8 = 16π, ერთადერთი პასუხი.", "", ""],
    },
    en: {
      ask: "the circumference (the circle touches OY, so r = x)",
      conds: ["I. x = 8", "II. y = 10"],
      cases: ["centre A(8; 10), r = 8", "centre A(8; 3), r = 8", "centre A(5; 10), r = 5", "centre A(4; 2), r = 4"],
      values: ["16π", "16π", "10π", "8π"],
      why: ["r = x = 8, so the circumference is 2π·8 = 16π, one answer.", "", ""],
    },
  },
  "quant1:16": {
    fits: ["10", "10", "11", "01"],
    ka: {
      ask: "წილადის მნიშვნელობა (მრიცხველსა და მნიშვნელს a მიუმატეს, წილადი არ შეიცვალა)",
      conds: ["I. a < 3", "II. a > 1"],
      cases: ["2/5, a = 0: 2/5 = 2/5", "3/7, a = 0: 3/7 = 3/7", "3/3, a = 2: 5/5 = 3/3", "5/5, a = 4: 9/9 = 5/5"],
      values: ["2/5", "3/7", "1", "1"],
      why: ["", "a > 1, ე.ი. a ≠ 0, და მაშინ უცვლელი რჩება მხოლოდ 1-ის ტოლი წილადი.", ""],
    },
    en: {
      ask: "the value of the fraction (a was added to top and bottom and the fraction stayed the same)",
      conds: ["I. a < 3", "II. a > 1"],
      cases: ["2/5, a = 0: 2/5 = 2/5", "3/7, a = 0: 3/7 = 3/7", "3/3, a = 2: 5/5 = 3/3", "5/5, a = 4: 9/9 = 5/5"],
      values: ["2/5", "3/7", "1", "1"],
      why: ["", "a > 1 means a ≠ 0, and then only a fraction equal to 1 stays the same.", ""],
    },
  },
  "quant1:17": {
    fits: ["11", "01"],
    ka: {
      ask: "გზის სიგრძე (1 საათში მათ შორის 10 კმ-ია)",
      conds: ["I. შეხვდნენ 1 საათზე ადრე", "II. შეხვდნენ 0,5 საათზე გვიან"],
      cases: ["გზა 90 კმ: შეხვდნენ 54 წთ-ში, საათზე 10 კმ-ით ასცდნენ", "გზა 110 კმ: საათზე ჯერ 10 კმ აშორებთ, შეხვდნენ 66 წთ-ში"],
      values: ["90 კმ", "110 კმ"],
      why: ["საათზე ადრე შეხვედრა ტოვებს მხოლოდ 90 კმ-იან გზას (54 წთ).", "", ""],
    },
    en: {
      ask: "the length of the road (after 1 hour they are 10 km apart)",
      conds: ["I. They met within 1 hour", "II. They met after more than 0.5 hours"],
      cases: ["road 90 km: they met after 54 min and are 10 km past each other at the hour", "road 110 km: still 10 km apart at the hour, they met after 66 min"],
      values: ["90 km", "110 km"],
      why: ["Meeting within the hour leaves only the 90 km road (54 min).", "", ""],
    },
  },
  "quant1:19": {
    fits: ["1111", "1100", "1100", "1010", "1001", "0110", "0101"],
    ka: {
      ask: "პარალელოგრამის ფართობი S = ah",
      conds: ["I. 3b = 5h", "II. bh = 15", "III. ab = 60", "IV. abh = 180"],
      cases: ["a = 12, b = 5, h = 3", "a = 1, b = 5, h = 3", "a = 2, b = 5, h = 3", "a = 6, b = 10, h = 6", "a = 3, b = 10, h = 6", "a = 6, b = 10, h = 1,5", "a = 12, b = 15, h = 1"],
      values: ["S = 36", "S = 3", "S = 6", "S = 36", "S = 18", "S = 9", "S = 12"],
      why: ["", "I-დან b = 5h/3; III-ში ჩასმით a·5h/3 = 60, ე.ი. ah = 36.", "", "", ""],
    },
    en: {
      ask: "the area of the parallelogram S = ah",
      conds: ["I. 3b = 5h", "II. bh = 15", "III. ab = 60", "IV. abh = 180"],
      cases: ["a = 12, b = 5, h = 3", "a = 1, b = 5, h = 3", "a = 2, b = 5, h = 3", "a = 6, b = 10, h = 6", "a = 3, b = 10, h = 6", "a = 6, b = 10, h = 1.5", "a = 12, b = 15, h = 1"],
      values: ["S = 36", "S = 3", "S = 6", "S = 36", "S = 18", "S = 9", "S = 12"],
      why: ["", "From I, b = 5h/3; put it into III: a·5h/3 = 60, so ah = 36.", "", "", ""],
    },
  },
  "quant2:15": {
    fits: ["11", "10"],
    ka: {
      ask: "ტურისტის გავლილი მთლიანი მანძილი (+1, −5, ბოლოს მარჯვნივ, B A-დან 2 კმ-შია)",
      conds: ["I. მთლიანი მანძილი 7 კმ-ზე მეტია", "II. მთლიანი მანძილი 9 კმ-ზე ნაკლებია"],
      cases: ["B = −2: ბოლოს 2 კმ მარჯვნივ, 1 + 5 + 2", "B = 2: ბოლოს 6 კმ მარჯვნივ, 1 + 5 + 6"],
      values: ["8 კმ", "12 კმ"],
      why: ["", "9 კმ-ზე ნაკლებია მხოლოდ 8 კმ-იანი გზა.", ""],
    },
    en: {
      ask: "the total distance walked (+1, −5, then right again, B is 2 km from A)",
      conds: ["I. The total is more than 7 km", "II. The total is less than 9 km"],
      cases: ["B = −2: 2 km right at the end, 1 + 5 + 2", "B = 2: 6 km right at the end, 1 + 5 + 6"],
      values: ["8 km", "12 km"],
      why: ["", "Only the 8 km walk is under 9 km.", ""],
    },
  },
  "quant2:16": {
    fits: ["11", "01", "01"],
    ka: {
      ask: "მართკუთხედის ფართობი (AB = 4, უცნობია მხოლოდ AD)",
      conds: ["I. ∠COD = 60°", "II. ∠AOB = 90°"],
      cases: ["AD = 2 + 2√3: ∠COD = 60°, ∠AOB = 90°", "AD = 4: ∠COD = 90°, ∠AOB = 90°", "AD = 6: ∠COD ≈ 53°, ∠AOB = 90°"],
      values: ["8 + 8√3", "16", "24"],
      why: ["COD ტოლგვერდაა, გვერდით 4, ამიტომ AD = 2 + 2√3 და S = 4(2 + 2√3).", "", ""],
    },
    en: {
      ask: "the area of the rectangle (AB = 4, only AD is unknown)",
      conds: ["I. ∠COD = 60°", "II. ∠AOB = 90°"],
      cases: ["AD = 2 + 2√3: ∠COD = 60°, ∠AOB = 90°", "AD = 4: ∠COD = 90°, ∠AOB = 90°", "AD = 6: ∠COD ≈ 53°, ∠AOB = 90°"],
      values: ["8 + 8√3", "16", "24"],
      why: ["COD is equilateral with side 4, so AD = 2 + 2√3 and S = 4(2 + 2√3).", "", ""],
    },
  },
  "quant2:17": {
    fits: ["11", "10", "01"],
    ka: {
      ask: "რამდენით მეტია ბურთი მეორე ყუთში (x პირველში, y მეორეში, y ≥ 50)",
      conds: ["I. x = 150", "II. y − 50 = x + 50"],
      cases: ["x = 150, y = 250", "x = 150, y = 200", "x = 20, y = 120"],
      values: ["100-ით", "50-ით", "100-ით"],
      why: ["", "y − 50 = x + 50, ე.ი. y − x = 100, რაც არ უნდა იყოს x.", ""],
    },
    en: {
      ask: "how many more balls the second box holds (x in the first, y in the second, y ≥ 50)",
      conds: ["I. x = 150", "II. y − 50 = x + 50"],
      cases: ["x = 150, y = 250", "x = 150, y = 200", "x = 20, y = 120"],
      values: ["100 more", "50 more", "100 more"],
      why: ["", "y − 50 = x + 50, so y − x = 100 whatever x is.", ""],
    },
  },
  "quant2:19": {
    fits: ["1111", "1110", "0101", "0110", "0011", "1010"],
    ka: {
      ask: "P წერტილის კოორდინატები (A(1; 2))",
      conds: ["I. P A-დან 1 ერთეულზეა", "II. P-ს კოორდინატების ჯამი 2-ია", "III. P OX ღერძზე არ არის", "IV. P ერთ-ერთ ღერძზეა"],
      cases: ["P(0; 2)", "P(1; 1)", "P(2; 0)", "P(3; −1)", "P(0; 5)", "P(2; 2)"],
      values: ["(0; 2)", "(1; 1)", "(2; 0)", "(3; −1)", "(0; 5)", "(2; 2)"],
      why: ["", "A-ს გარშემო 1 რადიუსის წრეწირი OY-ს ეხება მხოლოდ (0; 2)-ში და OX-მდე ვერ აღწევს.", "", "", ""],
    },
    en: {
      ask: "the coordinates of point P (A is (1; 2))",
      conds: ["I. P is 1 unit from A", "II. P's coordinates add up to 2", "III. P is not on the OX axis", "IV. P is on one of the axes"],
      cases: ["P(0; 2)", "P(1; 1)", "P(2; 0)", "P(3; −1)", "P(0; 5)", "P(2; 2)"],
      values: ["(0; 2)", "(1; 1)", "(2; 0)", "(3; −1)", "(0; 5)", "(2; 2)"],
      why: ["", "The circle of radius 1 round A touches OY only at (0; 2) and never reaches OX.", "", "", ""],
    },
  },
  "quant3:15": {
    fits: ["10", "01", "00"],
    ka: {
      ask: "ორი რიცხვიდან უდიდესი (საშუალო 12, ჯამი 24)",
      conds: ["I. ერთი მეორეზე 5-ით მეტია", "II. ერთ-ერთი რიცხვი 9-ია"],
      cases: ["9,5 და 14,5", "9 და 15", "10 და 14"],
      values: ["14,5", "15", "14"],
      why: ["24 − 5 = 19, ნახევარი 9,5-ია, უდიდესი 14,5.", "მეორე რიცხვია 24 − 9 = 15, ის არის უდიდესი.", ""],
    },
    en: {
      ask: "the larger of the two numbers (mean 12, sum 24)",
      conds: ["I. One is 5 more than the other", "II. One of the numbers is 9"],
      cases: ["9.5 and 14.5", "9 and 15", "10 and 14"],
      values: ["14.5", "15", "14"],
      why: ["24 − 5 = 19, half is 9.5, the larger is 14.5.", "The other number is 24 − 9 = 15, the larger one.", ""],
    },
  },
  "quant3:16": {
    fits: ["11", "10", "01"],
    ka: {
      ask: "ABC მართკუთხა სამკუთხედის ფართობი (∠C = 90°)",
      conds: ["I. AB = 10 სმ", "II. ∠A = 30°"],
      cases: ["AB = 10, ∠A = 30°: კათეტები 5 და 5√3", "AB = 10, ∠A = 45°: კათეტები 5√2 და 5√2", "AB = 20, ∠A = 30°: კათეტები 10 და 10√3"],
      values: ["25√3/2", "25", "50√3"],
      why: ["", "", "30°-ის პირდაპირ მდებარე კათეტი 10-ის ნახევარია: BC = 5, AC = 5√3, S = 25√3/2."],
    },
    en: {
      ask: "the area of right triangle ABC (∠C = 90°)",
      conds: ["I. AB = 10 cm", "II. ∠A = 30°"],
      cases: ["AB = 10, ∠A = 30°: legs 5 and 5√3", "AB = 10, ∠A = 45°: legs 5√2 and 5√2", "AB = 20, ∠A = 30°: legs 10 and 10√3"],
      values: ["25√3/2", "25", "50√3"],
      why: ["", "", "The leg opposite 30° is half of 10: BC = 5, AC = 5√3, S = 25√3/2."],
    },
  },
  "quant3:17": {
    fits: ["11", "10"],
    ka: {
      ask: "რამდენი გოგოა კლასში (28 მოსწავლე, სხვაობა 4)",
      conds: ["I. გოგოების რაოდენობა ლუწია", "II. ბიჭების რაოდენობა 3-ის ჯერადია"],
      cases: ["16 გოგო, 12 ბიჭი", "12 გოგო, 16 ბიჭი"],
      values: ["16", "12"],
      why: ["", "16 ბიჭი 3-ის ჯერადი არ არის, 12 კი არის, ამიტომ გოგო 16-ია.", ""],
    },
    en: {
      ask: "how many girls are in the class (28 pupils, differing by 4)",
      conds: ["I. The number of girls is even", "II. The number of boys is a multiple of 3"],
      cases: ["16 girls, 12 boys", "12 girls, 16 boys"],
      values: ["16", "12"],
      why: ["", "16 boys is not a multiple of 3 and 12 is, so there are 16 girls.", ""],
    },
  },
  "quant3:19": {
    fits: ["1100", "1111", "1010", "1001", "0110", "0101"],
    ka: {
      ask: "x + y + z: 1 კგ ვაშლის, მსხლისა და ატმის ფასი ერთად",
      conds: ["I. x + 2y + 3z = 20", "II. 3x + 2y + z = 16", "III. x + y = 5", "IV. z = 2x"],
      cases: ["x = 1, y = 5, z = 3", "x = 2, y = 3, z = 4", "x = 0,5, y = 4,5, z = 3,5", "x = 1, y = 6,5, z = 2", "x = 1, y = 4, z = 5", "x = 1, y = 5,5, z = 2"],
      values: ["9 ლარი", "9 ლარი", "8,5 ლარი", "9,5 ლარი", "10 ლარი", "8,5 ლარი"],
      why: ["I და II შევკრიბოთ: 4x + 4y + 4z = 36, ე.ი. x + y + z = 9.", "", "", "", ""],
    },
    en: {
      ask: "x + y + z: 1 kg of apples, pears and peaches together",
      conds: ["I. x + 2y + 3z = 20", "II. 3x + 2y + z = 16", "III. x + y = 5", "IV. z = 2x"],
      cases: ["x = 1, y = 5, z = 3", "x = 2, y = 3, z = 4", "x = 0.5, y = 4.5, z = 3.5", "x = 1, y = 6.5, z = 2", "x = 1, y = 4, z = 5", "x = 1, y = 5.5, z = 2"],
      values: ["9 GEL", "9 GEL", "8.5 GEL", "9.5 GEL", "10 GEL", "8.5 GEL"],
      why: ["Add I and II: 4x + 4y + 4z = 36, so x + y + z = 9.", "", "", "", ""],
    },
  },
};

export const SUFF_ITEMS = Object.keys(PRESETS);

const ROMAN = ["I", "II", "III", "IV"];
/** "I and III" / "I და III" → [0, 2]. */
const pairOf = (label: string) => (label.match(/\b(IV|III|II|I)\b/g) ?? []).map((r) => ROMAN.indexOf(r));

/** The case hunt for an item, or undefined if it has none; a "which two" item's rows are its options. */
export function suffSpecOf(paper: string, n: number, lang: string, options: string[], answer: number): SuffSpec | undefined {
  const p = PRESETS[`${paper}:${n}` as `${PaperId}:${number}`];
  if (!p) return undefined;
  const w = lang === "en" ? p.en : p.ka;
  const pair = w.conds.length > 2;
  return {
    ask: w.ask,
    conds: w.conds,
    rows: pair ? options.map(pairOf) : STANDARD_ROWS,
    labels: pair ? options : [],
    enough: pair ? options.map((_, i) => i === answer) : enoughOf(answer),
    why: w.why,
    cases: w.cases.map((show, i) => ({ show, value: w.values[i], fits: [...p.fits[i]].map((d) => d === "1") })),
  };
}
