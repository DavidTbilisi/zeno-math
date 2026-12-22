// The papers' "if … then" items as condChain pieces: the rules and the five options as formulas, the letters named in
// the exam's Georgian and in English. Kept apart from the papers so their items need no extra field, keyed by paper
// and item number; the solutions use the same letters.
import type { CondSpec } from "../condChain";
import type { PaperId } from "./kit";

type Preset = { rules: string; claims: string; same?: boolean; ka: string; en: string };

const PRESETS: Partial<Record<`${PaperId}:${number}`, Preset>> = {
  "logic1:1": {
    same: true,
    rules: "m -> ~o",
    claims: "m -> ~o\n~o -> m\no -> m\n~m -> ~o\n~o -> ~m",
    ka: "m = სპორტსმენს საერთაშორისო ასპარეზობის მედალი აქვს\no = სინჯის ჩაბარება მისთვის სავალდებულოა",
    en: "m = the athlete has an international medal\no = the athlete must give a sample",
  },
  "logic1:2": {
    rules: "~d -> b\ns <-> (b & ~d)",
    claims: "b -> s\n~d -> ~s\n~s -> b\ns -> ~b\n~s -> d",
    ka: "d = მოპასუხემ ნედლეული სრულად მიაწოდა\nb = მოპასუხემ ხელშეკრულება დაარღვია\ns = მოსარჩელის განცხადება სიმართლეა",
    en: "d = the defendant supplied all the raw material\nb = the defendant broke the contract\ns = the claimant's statement is true",
  },
  "logic1:7": {
    rules: "s -> (a -> z)\nb -> ~z",
    claims: "s -> (a -> (~b -> ~z))\ns -> (a -> ~b)\n~s -> (a -> b)\n~s -> (a -> z)\n~s -> (a -> (b -> z))",
    ka: "s = ფოტოგრაფი სწრაფ ჩამკეტს იყენებს\na = ფოტო სპორტსმენისაა\nz = ფოტოზე მოძრაობა „გაყინულია“\nb = ფოტო გადღაბნილია",
    en: "s = the photographer uses a fast shutter\na = the photo is of a sportsman\nz = the motion in the photo is “frozen”\nb = the photo is blurred",
  },
  "logic2:1": {
    same: true,
    rules: "c -> ~o",
    claims: "o -> c\n~o -> c\nc -> ~o\n~c -> ~o\n~o -> ~c",
    ka: "c = თანამშრომელს C დონის სერტიფიკატი აქვს\no = ტრენინგზე დასწრება მისთვის სავალდებულოა",
    en: "c = the employee has a level C certificate\no = the employee must attend the training",
  },
  "logic2:2": {
    rules: "a <-> (~f & v)\n~f -> v",
    claims: "v -> a\n~f -> ~a\n~a -> v\n~a -> f\na -> ~v",
    ka: "f = ქარხანამ ფილტრი ყველა ობიექტზე განაახლა\nv = ქარხანამ რეგულაციები დაარღვია\na = აქტივისტის მტკიცება სიმართლეა",
    en: "f = the factory renewed the filters at every site\nv = the factory broke the regulations\na = the activist's claim is true",
  },
  "logic2:7": {
    rules: "s -> (l -> d)\nm -> ~d",
    claims: "s -> (l -> (~m -> ~d))\n~s -> (l -> (m -> d))\n~s -> (l -> m)\n~s -> (l -> d)\ns -> (l -> ~m)",
    ka: "s = მხატვარი მკვეთრ ფერებს იყენებს\nl = ის პეიზაჟს ხატავს\nd = პეიზაჟი დინამიკურია\nm = პეიზაჟი პირქუშად გამოიყურება",
    en: "s = the painter uses bright colours\nl = the painting is a landscape\nd = the landscape is dynamic\nm = the landscape looks gloomy",
  },
  "logic3:1": {
    same: true,
    rules: "s -> ~d",
    claims: "d -> s\n~d -> s\n~s -> d\nd -> ~s\n~s -> ~d",
    ka: "s = სტუდენტი სტიპენდიას იღებს\nd = სტუდენტს აკადემიური დავალიანება აქვს",
    en: "s = the student gets a grant\nd = the student has an academic debt",
  },
  "logic3:2": {
    rules: "s -> t\ne <-> (s & t)",
    claims: "t -> e\n~e -> ~t\n~e -> ~s\ne -> ~s\n~t -> e",
    ka: "s = ხიდი უსაფრთხოა\nt = ყველა საყრდენმა ტესტი გაიარა\ne = ექსპერტის დასკვნა სიმართლეა",
    en: "s = the bridge is safe\nt = every support passed the load test\ne = the expert's finding is true",
  },
  "logic3:7": {
    rules: "l -> (t -> m)\nm -> h",
    claims: "l -> (~h -> ~t)\nl -> h\n~l -> (t -> ~h)\nl -> (h -> t)\n~h -> ~l",
    ka: "l = მატარებელი იგვიანებს\nt = მგზავრს გადაჯდომა აქვს\nm = მგზავრი მეორე მატარებელს ვერ ასწრებს\nh = კომპანია სასტუმროს ხარჯს უნაზღაურებს",
    en: "l = the train is late\nt = the passenger has a change\nm = the passenger misses the second train\nh = the company pays for the hotel",
  },
};

/** The item as a condChain spec, its letters named in the reader's language (the exam's Georgian unless English). */
export function condOf(paper: PaperId, n: number, lang: string): CondSpec | undefined {
  const p = PRESETS[`${paper}:${n}`];
  return p && { rules: p.rules, claims: p.claims, same: p.same, names: lang === "en" ? p.en : p.ka };
}

/** Every item that has one, for the library piece to step through. */
export const COND_ITEMS = Object.keys(PRESETS).map((k) => {
  const [paper, n] = k.split(":");
  return { paper: paper as PaperId, n: Number(n) };
});
