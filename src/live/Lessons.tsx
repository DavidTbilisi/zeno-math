// Under a sandbox piece: the "what is this?" box, what happened last with every rule broken (a picture with the numbers,
// why the rule exists, what to do next time), and the rulebook that fills in with the rules the player has broken.
import type { ReactNode } from "react";
import { BLUE, GREEN, MUTED, RED } from "./hand";
import { fill, FONT, INK } from "./ui";

export type RuleWords = { title: string; pic: string; why: string; next: string; rule: string };
export type LessonWords = { happened: string; nothingYet: string; nextTime: string; why: string; rulebook: string; times: string; locked: string };
/** One rule broken, with the values its words are filled from. */
export type Lesson<R extends string> = { rule: R; v: Record<string, string | number> };
/** The last thing that happened: its line, its colour and a name for tests. */
export type Head = { what: string; text: string; tone: "good" | "bad" | "plain" };

export function Lessons<R extends string>({ w, rules, all, learned, broken, info, head, lessons, older }: {
  w: LessonWords;
  rules: Record<R, RuleWords>;
  all: readonly R[];
  learned: readonly R[];
  broken: Partial<Record<R, number>>;
  /** The open "what is this?" box: the part's name and what it is. */
  info: { part: string; name: string; text: string } | null;
  head: Head | null;
  lessons: Lesson<R>[];
  older: string[];
}) {
  const box = (children: ReactNode) => (
    <code style={{ display: "inline-block", background: "#fff5f5", border: "1px solid #ffc9c9", borderRadius: 6, padding: "2px 8px", margin: "2px 0" }}>{children}</code>
  );
  return (
    <div className="lesson-notes" style={{ fontFamily: FONT, color: INK, maxHeight: 400, overflowY: "auto", padding: "4px 12px", fontSize: 14, lineHeight: 1.45, textAlign: "left" }}>
      {info && (
        <div data-info={info.part} style={{ background: "#e7f5ff", border: `1px solid ${BLUE}`, borderRadius: 8, padding: "8px 10px", marginBottom: 10 }}>
          <b>{info.name}.</b> {info.text}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "3fr 2fr", gap: 16, alignItems: "start" }}>
        {!head ? (
          <div style={{ color: MUTED }}>{w.nothingYet}</div>
        ) : (
          <div data-happened={head.what} style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{w.happened}</div>
            <div style={{ color: head.tone === "bad" ? RED : head.tone === "good" ? GREEN : INK, fontWeight: 600 }}>{head.text}</div>
            {lessons.map((m, k) => (
              <div key={k} data-mistake={m.rule} style={{ borderLeft: `3px solid ${RED}`, padding: "4px 0 4px 10px", margin: "6px 0" }}>
                <div style={{ fontWeight: 700 }}>{`✗ ${rules[m.rule].title}`}</div>
                {box(fill(rules[m.rule].pic, m.v))}
                <div><b>{w.nextTime}</b> {fill(rules[m.rule].next, m.v)}</div>
                {/* The reason is there for whoever asks: shown always, it was a wall of text. */}
                <details>
                  <summary style={{ cursor: "pointer", color: BLUE }}>{w.why}</summary>
                  {fill(rules[m.rule].why, m.v)}
                </details>
              </div>
            ))}
            {older.slice(0, 2).map((t, k) => (
              <div key={k} style={{ color: MUTED, fontSize: 12 }}>{t}</div>
            ))}
          </div>
        )}
        <div data-rulebook={learned.length}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>{fill(w.rulebook, { k: learned.length, all: all.length })}</div>
          <ol style={{ margin: 0, paddingLeft: 22 }}>
            {learned.map((r) => (
              <li key={r} data-rule={r}>{rules[r].rule} <span style={{ color: MUTED, fontSize: 12 }}>{fill(w.times, { n: broken[r] ?? 0 })}</span></li>
            ))}
          </ol>
          {learned.length < all.length && <div style={{ color: MUTED, marginTop: 4 }}>{fill(w.locked, { n: all.length - learned.length })}</div>}
        </div>
      </div>
    </div>
  );
}
