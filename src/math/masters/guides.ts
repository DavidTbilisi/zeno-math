// How a kind of exam question works, before it is met in a paper: a guide per question type, in pictures, one short
// line under each (the papers' own format), and the Zeno tools that fit an item's topic. Both are found from the
// item's topic tag, so the papers' items need no extra field. In Georgian, the language the exam is sat in.
import type { BoardSpec } from "../logicPuzzles";
import { GUIDES_EN } from "./en/guides";
import { C, flow, numberLine, table, verdicts, type ExamItem, type Step } from "./kit";

export type GuideId = "sufficiency" | "games" | "conds";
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

const GAMES: Guide = {
  id: "games",
  title: "განრიგი, დაჯგუფება, რიგი",
  lede: "ერთი სცენარი და მასზე სამი-ოთხი კითხვა: ვინ სად არის, ვინ ვისთან ერთად, ვინ ვის შემდეგ. ჯერ დაფას ვხატავთ და წესებს მოკლედ ვწერთ, მერე კითხვებს ვპასუხობთ.",
  steps: [
    {
      pic: table(["ჭველფი (3)", "კალა (3)", "ლატფარი (1)"], [["", "", ""], ["", "", "—"], ["", "", "—"]], { colW: 150 }),
      say: "ჯერ დახატეთ დაფა: ადგილები ზემოთ, რამდენი ეტევა თითოეულში, ქვემოთ კი ვინ უნდა განთავსდეს (A B C D E F G). რიგის ამოცანაში ადგილები დანომრილი უჯრებია.",
    },
    {
      pic: table(
        ["პირობაში", "მოკლედ"],
        [
          ["A ჭველფის სექციაშია", "A@ჭველფი"],
          ["C და G ერთად არიან", "C = G"],
          ["A და B ერთად არ არიან", "A ≠ B"],
          ["ბორჯომი წყალტუბომდეა", "ბორჯომი < წყალტუბო"],
          ["აბასთუმანს მაშინვე მოსდევს ბორჯომი", "[აბასთუმანი·ბორჯომი]"],
          ["თუ F კალაშია, E ჭველფშია", "F@კალა → E@ჭველფი"],
        ],
        { colW: 250 },
      ),
      say: "თითოეული წესი მოკლედ ჩაწერეთ. ასე ერთ შეხედვაზე ჩანს ყველა წესი და აღარ გიწევთ ტექსტის ხელახლა კითხვა.",
    },
    {
      pic: flow([
        { boxes: [{ title: "წესი", text: "F კალაშია → E ჭველფშია", color: C.blue }] },
        { label: "ამოტრიალებული, იგივე წესია", color: C.green, boxes: [{ title: "კონტრაპოზიცია", text: "E ჭველფში არ არის → F კალაში არ არის", color: C.green, mark: "✓" }] },
        { label: "ეს კი არ გამომდინარეობს", color: C.red, boxes: [{ title: "შებრუნება", text: "E ჭველფშია → F კალაშია", color: C.red, mark: "✗" }] },
      ]),
      say: "„თუ … მაშინ“ წესს გვერდით მისი კონტრაპოზიციაც მიუწერეთ. კითხვა ხშირად გეუბნებათ, სად არ არის ვინმე, და მაშინ მხოლოდ ამოტრიალებული წესი მუშაობს. შებრუნებული წესი კი არ გამომდინარეობს.",
    },
    {
      pic: flow([
        { boxes: [{ title: "A@ჭველფი", text: "A უკვე თავის ადგილასაა", color: C.green, mark: "✓" }] },
        { label: "A ≠ B", boxes: [{ title: "B", text: "ჭველფში ვერ იქნება: კალა ან ლატფარი", color: C.orange }] },
        { label: "C = G", boxes: [{ title: "C და G", text: "ერთად ორი ადგილი სჭირდებათ: ლატფარში ვერ მოხვდებიან", color: C.purple }] },
      ]),
      say: "კითხვებამდე იპოვეთ, რა არის უკვე იძულებული. A ჭველფშია, B მასთან ვერ იქნება. C და G-ს ორი ადგილი სჭირდებათ ერთად, ლატფარში კი ერთი ადგილია. ამიტომ ხშირად ერთადერთი ადგილი რჩება.",
    },
    {
      pic: table(
        ["კითხვა", "რას აკეთებთ"],
        [
          ["რომელი შეიძლება იყოს განაწილება?", "ყოველ ვარიანტს წესებით გადახედეთ, პირველ დარღვევაზე გადახაზეთ"],
          ["თუ X, რომელია აუცილებლად მართალი?", "X დაფაზე დასვით და ნახეთ, რა გახდა იძულებული"],
          ["რომელი შეიძლება იყოს მართალი?", "მოძებნეთ ერთი განლაგება, სადაც ასეა"],
          ["რომელია აუცილებლად მცდარი?", "ის, რისთვისაც ვერცერთ განლაგებას ვერ პოულობთ"],
          ["რომელია საკმარისი?", "ის, რის შემდეგაც ერთადერთი განლაგება რჩება"],
        ],
        { colW: 300 },
      ),
      say: "კითხვის სიტყვები გეუბნებათ, რა უნდა გააკეთოთ. ყურადღება მიაქციეთ სიტყვებს „აუცილებლად“, „შეიძლება“ და „გარდა“.",
    },
    {
      pic: flow([
        {
          boxes: [
            { title: "შემთხვევა 1", text: "ლატფარში B: დანარჩენს ვალაგებთ", color: C.blue },
            { title: "შემთხვევა 2", text: "ლატფარში სხვა ვინმე: ისევ ვალაგებთ", color: C.purple },
          ],
        },
        { label: "„თუ“ კითხვაზე", boxes: [{ text: "ორი-სამი შესაძლო დაფა გვერდიგვერდ დახატეთ და შეადარეთ: რაც ყველაში ერთნაირია, ის აუცილებლად მართალია", color: C.green }] },
      ]),
      say: "როცა დაფა ცალსახა არ არის, დაყავით შემთხვევებად: ვინ შეიძლება იყოს ერთადგილიან ლატფარში? ზოგ შემთხვევაში წესი მალე ირღვევა და აღარ გჭირდებათ.",
    },
  ],
};

const CONDS: Guide = {
  id: "conds",
  title: "„თუ … მაშინ“ წინადადებები",
  lede: "ტოლფასი წინადადება, პირობითი დასკვნა, პირობების ჯაჭვი: ყოველი წესი ისრად ჩაწერეთ, მერე ისრებს ამოაბრუნებთ და გადააბამთ. მახე ყოველთვის ერთია: ისარი უკან არ მიდის.",
  steps: [
    {
      pic: table(
        ["A", "B", "A → B"],
        [
          ["✓", "✓", "✓"],
          ["✓", "✗", "✗"],
          ["✗", "✓", "✓"],
          ["✗", "✗", "✓"],
        ],
        { mark: (r) => (r === 1 ? C.red : undefined), colW: 120 },
      ),
      say: "„თუ A, მაშინ B“ ისარია $A \\to B$. ის მცდარია მხოლოდ ერთ შემთხვევაში: A მოხდა, B კი არა. როცა A არ მომხდარა, წესი არაფერს ამბობს. ამიტომ წინადადების უარსაყოფად ერთი მაგალითი გჭირდებათ: A სრულდება, B არა.",
    },
    {
      pic: flow([
        { boxes: [{ title: "წესი", text: "მედალი აქვს → სინჯი სავალდებულო არ არის", f: "m \\to \\lnot o", color: C.blue }] },
        {
          label: "ოთხი წაკითხვა",
          boxes: [
            { title: "კონტრაპოზიცია", text: "იგივე წესია", f: "o \\to \\lnot m", color: C.green, mark: "✓" },
            { title: "შებრუნება", text: "არ გამომდინარეობს", f: "\\lnot o \\to m", color: C.red, mark: "✗" },
            { title: "უარყოფა", text: "არ გამომდინარეობს", f: "\\lnot m \\to o", color: C.red, mark: "✗" },
          ],
        },
      ]),
      say: "ისრის ამობრუნება: ორივე მხარე უარყავით და ადგილები გაუცვალეთ. ეს იგივე წესია. მხოლოდ შებრუნება, ან მხოლოდ უარყოფა ახალი წინადადებაა და არ გამომდინარეობს: ესაა ტესტის მთავარი მახე.",
    },
    {
      pic: table(
        ["პირობაში", "ისარი"],
        [
          ["თუ A, მაშინ B", "A → B"],
          ["A მხოლოდ მაშინ, თუ B", "A → B"],
          ["მხოლოდ B-ები არიან A", "A → B"],
          ["A არ ხდება B-ს გარეშე", "A → B"],
          ["A, თუ არა B", "¬B → A"],
          ["არცერთი A არ არის B", "A → ¬B"],
          ["A სავალდებულო არ არის B-სთვის", "B → ¬(A სავალდებულოა)"],
        ],
        { colW: 270 },
      ),
      say: "„მხოლოდ“ ისრის ბოლოს აჩვენებს: „სტიპენდიას მხოლოდ დავალიანების არმქონენი იღებენ“ ნიშნავს $s \\to \\lnot d$, და არა პირიქით. „თუ არა“ (თუ არ) ერთ მხარეს უარყოფს.",
    },
    {
      pic: flow([
        { boxes: [{ title: "1", text: "სწრაფი ჩამკეტი და სპორტსმენი → გაყინული", f: "s \\land a \\to z", color: C.blue }, { title: "2", text: "გადღაბნილი → არ არის გაყინული", f: "b \\to \\lnot z", color: C.purple }] },
        { label: "2 ამოვაბრუნოთ", color: C.purple, boxes: [{ title: "2′", text: "გაყინული → არ არის გადღაბნილი", f: "z \\to \\lnot b", color: C.purple }] },
        { label: "1-ის ბოლო = 2′-ის დასაწყისი", color: C.green, boxes: [{ title: "ჯაჭვი", text: "სწრაფი ჩამკეტი და სპორტსმენი → არ არის გადღაბნილი", f: "s \\land a \\to \\lnot b", color: C.green, mark: "✓" }] },
      ]),
      say: "ჯაჭვი: ერთი ისრის ბოლო მეორის დასაწყისი უნდა იყოს. თუ არ ემთხვევა, ერთ-ერთი ამოაბრუნეთ. „თუ s, მაშინ, თუ a, მაშინ z“ იგივეა, რაც $s \\land a \\to z$: ორივე პირობა ისრის წინ დგას.",
    },
    {
      pic: flow([
        { boxes: [{ title: "ჯაჭვი", text: "მატარებელი იგვიანებს და გადაჯდომაა → სასტუმროს უნაზღაურებენ", f: "l \\land t \\to h", color: C.blue }] },
        { label: "ამოვაბრუნოთ მხოლოდ t-ის გარშემო", color: C.green, boxes: [{ title: "იგივე წესი", text: "მატარებელი იგვიანებს და სასტუმროს არ უნაზღაურებენ → გადაჯდომა არ ჰქონია", f: "l \\land \\lnot h \\to \\lnot t", color: C.green, mark: "✓" }] },
      ]),
      say: "როცა ისრის წინ ორი პირობაა, ამობრუნება ერთ-ერთის გარშემო შეიძლება: ის და ბოლო ადგილს იცვლის, ორივე უარყოფილი, მეორე პირობა კი ადგილზე რჩება. ვარიანტებში ხშირად ზუსტად ეს ფორმა გხვდებათ.",
    },
    {
      pic: flow([
        { boxes: [{ title: "განცხადება", text: "s: დაარღვია, რადგან სრულად არ მიაწოდა", f: "s \\leftrightarrow (b \\land \\lnot d)", color: C.purple }, { title: "წესი", text: "სრულად არ მიაწოდა → დაარღვია", f: "\\lnot d \\to b", color: C.blue }] },
        { label: "b ზედმეტია", boxes: [{ text: "განცხადება მართალია ზუსტად მაშინ, როცა სრულად არ მიაწოდა", f: "s \\leftrightarrow \\lnot d", color: C.green }] },
        { label: "ამოვაბრუნოთ", color: C.green, boxes: [{ text: "განცხადება ტყუილია → სრულად მიაწოდა", f: "\\lnot s \\to d", color: C.green, mark: "✓" }] },
      ]),
      say: "„X-ის მტკიცებით, მოხდა A, რადგან B“: განცხადება მართალია, როცა ორივე მართალია. თუ წესი ამბობს, რომ B თავისთავად იწვევს A-ს, A ზედმეტია და განცხადება ზუსტად B-ს ტოლფასია.",
    },
    {
      pic: table(
        ["წინადადება", "მისი უარყოფა"],
        [
          ["ყველა A არის B", "ზოგი A არ არის B"],
          ["ზოგი A არის B", "არცერთი A არ არის B"],
          ["თუ A, მაშინ B", "A და არა B"],
          ["A და B", "არა A ან არა B"],
        ],
        { colW: 260 },
      ),
      say: "„არ არის მართალი, რომ ყველა…“ არ ნიშნავს „არცერთი“: საკმარისია ერთი გამონაკლისი. ისრის უარყოფა ისარი არ არის: ესაა ერთი შემთხვევა, სადაც A სრულდება, B კი არა.",
    },
  ],
};

export const GUIDES: Readonly<Record<GuideId, Guide>> = { sufficiency: SUFFICIENCY, games: GAMES, conds: CONDS };
/** A guide in the reader's language: English where written, otherwise the exam's Georgian. */
export const guideIn = (id: GuideId, lang: string): Guide => (lang === "en" ? GUIDES_EN[id] : undefined) ?? GUIDES[id];
export const isGuide = (id: string): id is GuideId => id in GUIDES;

/** The guide for an item, from its topic tag. */
export const guideOf = (topic: string): GuideId | undefined =>
  topic.includes("საკმარისობა") ? "sufficiency" : /განრიგ|დაჯგუფ|განლაგ|მიმდევრ/.test(topic) ? "games" : /პირობით|ტოლფას|„თუ/.test(topic) ? "conds" : undefined;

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

/**
 * The logic game an item is about, to work by hand: its solution draws the board a step at a time, so the board with
 * the most rules is the whole game, and the question's "if …" and options come from whichever step has them.
 */
export function boardOf(item: ExamItem): BoardSpec | undefined {
  const specs = [item.fig, ...item.steps.map((s) => s.pic)].flatMap((p) => (p && "logic" in p && p.logic.board ? [p.logic.board] : []));
  if (!specs.length) return undefined;
  const size = (b: BoardSpec) => b.rules.split("\n").filter((r) => r.trim()).length;
  const best = specs.reduce((a, b) => (size(b) > size(a) ? b : a));
  return { ...best, ask: best.ask || (specs.find((b) => b.ask)?.ask ?? ""), options: best.options || (specs.find((b) => b.options)?.options ?? "") };
}

export function toolsOf(topic: string): string[] {
  const paths = TOOLS.filter(([stem]) => topic.includes(stem)).flatMap(([, p]) => p);
  return [...new Set(paths)].slice(0, 2);
}
