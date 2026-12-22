// How a kind of exam question works, before it is met in a paper: a guide per question type, in pictures, one short
// line under each (the papers' own format), and the Zeno tools that fit an item's topic. Both are found from the
// item's topic tag, so the papers' items need no extra field. In Georgian, the language the exam is sat in.
import { C, flow, numberLine, table, verdicts, type Step } from "./kit";

export type GuideId = "sufficiency";
export type Guide = { id: GuideId; title: string; lede: string; steps: Step[] };

const SUFFICIENCY: Guide = {
  id: "sufficiency",
  title: "საკმარისობის ამოცანები",
  lede: "ამოცანა „საკმარისია თუ არა პირობები“ რაოდენობრივ და ლოგიკურ მსჯელობაში: რას გეკითხებიან, რა თანმიმდევრობით ამოწმებთ და სად არის მახე.",
  steps: [
    {
      pic: flow([
        { boxes: [{ title: "კითხვა", text: "რისი პოვნაა საჭირო? მაგალითად, მართკუთხედის ფართობის." }] },
        { label: "მოცემულია", boxes: [{ title: "I პირობა", text: "ერთი ფაქტი", color: C.orange }, { title: "II პირობა", text: "მეორე ფაქტი", color: C.purple }] },
        { label: "ვამოწმებთ", boxes: [{ text: "გამოდის თუ არა ერთადერთი პასუხი?", color: C.green }] },
      ]),
      say: "აქ პასუხის გამოთვლას არ გთხოვენ. უნდა გადაწყვიტოთ, საკმარისია თუ არა პირობები, რომ პასუხი ცალსახად ვიპოვოთ.",
    },
    {
      pic: table(
        ["I ცალკე", "II ცალკე", "I და II ერთად", "პასუხი"],
        [
          ["✓", "✗", "—", "(ა)"],
          ["✗", "✓", "—", "(ბ)"],
          ["✓", "✓", "—", "(დ)"],
          ["✗", "✗", "✓", "(გ)"],
          ["✗", "✗", "✗", "(ე)"],
        ],
        { colW: 130 },
      ),
      say: "ხუთი სავარაუდო პასუხი ყოველთვის ერთი და იგივეა. ცხრილი აჩვენებს, რომელია სწორი, იმის მიხედვით, თუ რომელი პირობაა საკმარისი.",
    },
    {
      pic: flow([
        { boxes: [{ title: "1", text: "მხოლოდ I პირობა. II დაივიწყეთ.", color: C.orange }] },
        { label: "შემდეგ", boxes: [{ title: "2", text: "მხოლოდ II პირობა. I დაივიწყეთ.", color: C.purple }] },
        { label: "მხოლოდ თუ ორივე ✗", color: C.red, boxes: [{ title: "3", text: "I და II ერთად.", color: C.green }] },
      ]),
      say: "ჯერ თითოეული პირობა ცალ-ცალკე შეამოწმეთ, მეორის გარეშე. ერთად მხოლოდ მაშინ განიხილეთ, როცა ცალ-ცალკე არცერთი არ არის საკმარისი.",
    },
    {
      pic: numberLine({
        from: -4,
        to: 4,
        spans: [{ a: 0, b: 4, color: C.green, label: "x > 0" }],
        marks: [
          { x: -3, color: C.red, label: "−3" },
          { x: 3, color: C.green, label: "3" },
        ],
      }),
      say: "„საკმარისი“ ერთ მნიშვნელობას ნიშნავს. თუ $x^2=9$, მაშინ $x=3$ ან $x=-3$: ორი პასუხია, ე.ი. საკმარისი არ არის ✗. თუ ისიც ვიცით, რომ $x>0$, რჩება მხოლოდ 3 ✓.",
    },
    {
      pic: flow([
        {
          boxes: [
            { title: "2 უცნობი, 1 განტოლება", text: "x + y = 10: უამრავი წყვილი", color: C.red, mark: "✗" },
            { title: "2 უცნობი, 2 განტოლება", text: "x + y = 10 და x − y = 2: ერთი წყვილი", color: C.green, mark: "✓" },
          ],
        },
      ]),
      say: "ბოლომდე გამოთვლა არ გჭირდებათ: საკმარისია დაინახოთ, რომ პასუხი ერთადერთია. მაგალითად, ორი უცნობის საპოვნელად, როგორც წესი, ორი განსხვავებული განტოლებაა საჭირო.",
    },
    {
      pic: table(
        ["შეამოწმეთ", "რატომ"],
        [
          ["0", "ნულზე ბევრი რამ იცვლება"],
          ["უარყოფითი რიცხვი", "−2 დადებითი არ არის"],
          ["წილადი", "½ მთელი რიცხვი არ არის"],
          ["ტოლი სიდიდეები", "a = b შეიძლება"],
        ],
        { colW: 230 },
      ),
      say: "პირობა ხშირად საკმარისი გეჩვენებათ, სანამ განსაკუთრებულ მნიშვნელობებს არ შეამოწმებთ. თუ ერთი ასეთი მნიშვნელობა მაინც სხვა პასუხს იძლევა, პირობა საკმარისი არ არის.",
    },
    {
      pic: flow([
        {
          boxes: [
            { title: "I: პერიმეტრი 20-ია", text: "5 × 5 = 25 ან 6 × 4 = 24", color: C.orange, mark: "✗" },
            { title: "II: სიგრძე 6-ია", text: "სიგანე უცნობია", color: C.purple, mark: "✗" },
          ],
        },
        { label: "ერთად", boxes: [{ title: "I და II", text: "სიგანე = 10 − 6 = 4, ფართობი = 6 × 4 = 24", color: C.green, mark: "✓" }] },
      ]),
      say: "მაგალითი: რისი ტოლია მართკუთხედის ფართობი? I: პერიმეტრი 20-ია. II: სიგრძე 6-ია. ცალ-ცალკე არცერთი არ არის საკმარისი, ერთად კი ფართობი 24 გამოდის. პასუხი (გ).",
    },
    {
      pic: verdicts([
        { l: "ა", text: "დამატების შემდეგ ორი განლაგება რჩება", tone: "bad" },
        { l: "ბ", text: "რჩება მხოლოდ ერთი განლაგება", tone: "ok" },
        { l: "გ", text: "ეწინააღმდეგება ამოცანის პირობებს", tone: "bad" },
      ]),
      say: "ლოგიკური მსჯელობის ტესტში კითხვა ასეა: რომელია საკმარისი, რომ ყველაფერი ცალსახად დადგინდეს? თითოეული ვარიანტი პირობებს დაუმატეთ და დაითვალეთ, რამდენი განლაგება რჩება. სწორია ის, რომლის შემდეგაც მხოლოდ ერთი რჩება.",
    },
  ],
};

export const GUIDES: Readonly<Record<GuideId, Guide>> = { sufficiency: SUFFICIENCY };
export const isGuide = (id: string): id is GuideId => id in GUIDES;

/** The guide for an item, from its topic tag. */
export const guideOf = (topic: string): GuideId | undefined => (topic.includes("საკმარისობა") ? "sufficiency" : undefined);

/**
 * Zeno's tools for a topic, as library paths (#/library/<path>): the first rules whose word stem is in the topic tag,
 * two at most. Stems, not whole words, since Georgian adds case endings.
 */
const TOOLS: readonly (readonly [string, readonly string[]])[] = [
  ["წრის ფართ", ["live/circleDiscover"]],
  ["წრეწირ", ["live/circleDiscover"]],
  ["წილად", ["live/fractionWall", "live/stripes"]],
  ["ფესვ", ["live/rootZoom"]],
  ["ღერძ", ["live/numberLine"]],
  ["კოორდინატ", ["tool/coord"]],
  ["გეომეტრი", ["live/geoLab"]],
  ["თანაფარდობ", ["live/doubleLine"]],
  ["კომბინატორიკ", ["tool/comb"]],
  ["პითაგორ", ["live/pythDiscover"]],
  ["მასშტაბ", ["live/scalePlan"]],
  ["ფართ", ["live/geoLab"]],
  ["პერიმეტრ", ["live/geoLab"]],
  ["სამკუთხედ", ["live/buildTriangle"]],
  ["მოცულობ", ["live/solid"]],
  ["უტოლობ", ["live/ineqFind"]],
  ["წრფივი ტოლობ", ["live/balance"]],
  ["განტოლებ", ["live/balance"]],
  ["პროცენტ", ["live/percentHand"]],
  ["საშუალო", ["live/meanBalance"]],
  ["მოძრაობ", ["live/graphStory"]],
  ["სიჩქარ", ["live/graphStory"]],
  ["გრაფიკ", ["live/graphStory"]],
  ["ჯერად", ["live/divisible"]],
  ["გაყოფად", ["live/divisible"]],
  ["ლუწობ", ["live/divisible"]],
  ["სიმრავლ", ["tool/logic"]],
  ["პირობით", ["tool/logic"]],
  ["მსჯელობ", ["tool/logic"]],
  ["ტოლფას", ["tool/logic"]],
  ["წინააღმდეგობ", ["tool/logic"]],
  ["მატყუარ", ["tool/logic"]],
];
export const TOOL_STEMS = TOOLS.map(([stem]) => stem);

export function toolsOf(topic: string): string[] {
  const paths = TOOLS.filter(([stem]) => topic.includes(stem)).flatMap(([, p]) => p);
  return [...new Set(paths)].slice(0, 2);
}
