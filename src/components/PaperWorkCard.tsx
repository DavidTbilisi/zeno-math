// Work done on paper (a homework sheet, exercises from the book), marked by the teacher: the student, the topic and how
// hard, then a tap per exercise, right or wrong, in the sheet's order. The server stores each as an answered question
// (POST /api/classes/:code/paperwork), so the learner model and the mastery table count it like work done online.
import { useState } from "react";
import { studentName, type ClassSummary, type Dashboard, type teacherApi } from "../api";
import type { Dict } from "../locales/en";
import { fill } from "../math/text";
import { ALL_SKILLS, type SkillId } from "../math/practiceSkills";

export function PaperWorkCard({ klass, data, api, t, onSaved }: {
  klass: ClassSummary;
  data: Dashboard;
  api: ReturnType<typeof teacherApi>;
  t: Dict;
  onSaved: () => void;
}) {
  const w = t.teacher;
  const name = (k: SkillId) => t.pracWords.skills[k];
  // The class's own topics first, then every other, by name.
  const others = ALL_SKILLS.filter((k) => !klass.skills.includes(k)).sort((a, b) => name(a).localeCompare(name(b)));
  const [student, setStudent] = useState("");
  const [skill, setSkill] = useState<SkillId | "">("");
  const [level, setLevel] = useState<1 | 2 | 3>(2);
  const [marks, setMarks] = useState<boolean[]>([]);
  const [saved, setSaved] = useState<boolean[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const add = (right: boolean) => (setMarks((m) => [...m, right]), setSaved(null));
  const save = async () => {
    if (!student || !skill || !marks.length) return;
    setBusy(true);
    setFailed(false);
    try {
      await api.paperWork(klass.code, student, skill, level, marks);
      setSaved(marks);
      setMarks([]);
      onSaved();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card paper-work">
      <h3>{w.paperWork}</h3>
      <p className="hint">{w.paperWorkHint}</p>
      <div className="field-row wrap">
        <label className="field-row">
          <span>{w.paperStudent}</span>
          <select value={student} onChange={(e) => setStudent(e.target.value)}>
            <option value="">{w.paperPick}</option>
            {data.students.map((s) => <option key={s.id} value={s.code}>{studentName(s.id, s, s.code)}</option>)}
          </select>
        </label>
        <label className="field-row">
          <span>{w.paperWorkTopic}</span>
          <select value={skill} onChange={(e) => setSkill(e.target.value as SkillId)}>
            <option value="">{w.paperPick}</option>
            <optgroup label={klass.name}>{klass.skills.map((k) => <option key={k} value={k}>{name(k)}</option>)}</optgroup>
            <optgroup label={w.paperWorkOther}>{others.map((k) => <option key={k} value={k}>{name(k)}</option>)}</optgroup>
          </select>
        </label>
        <label className="field-row">
          <span>{w.paperWorkLevel}</span>
          <select value={level} onChange={(e) => setLevel(Number(e.target.value) as 1 | 2 | 3)}>
            {([1, 2, 3] as const).map((l) => <option key={l} value={l}>{t.pracWords.levels[l]}</option>)}
          </select>
        </label>
      </div>
      <div className="field-row wrap">
        <button className="btn" disabled={busy} onClick={() => add(true)}>✓ {w.paperWorkRight}</button>
        <button className="btn" disabled={busy} onClick={() => add(false)}>✗ {w.paperWorkWrong}</button>
        {marks.map((right, i) => (
          // A mark tapped again is taken back, for a slip of the finger.
          <button key={i} className={`btn paper-mark ${right ? "correct" : "wrong"}`} disabled={busy}
            aria-label={fill(w.paperWorkUndo, { n: i + 1 })} onClick={() => setMarks((m) => m.filter((_, j) => j !== i))}>
            {i + 1} {right ? "✓" : "✗"}
          </button>
        ))}
      </div>
      <button className="btn primary" disabled={busy || !student || !skill || !marks.length} onClick={() => void save()}>
        {fill(w.paperWorkSave, { n: marks.length })}
      </button>
      {saved && (
        <p className="hint" role="status">
          {fill(w.paperWorkSaved, { right: saved.filter(Boolean).length, wrong: saved.filter((r) => !r).length })}
        </p>
      )}
      {failed && <p className="error" role="alert">{w.paperOffline}</p>}
    </section>
  );
}
