// Work done on paper, marked by the teacher (POST /api/classes/:code/paperwork): each mark is an answered question, so
// the student's level on the topic moves; only the class's teacher may send it, and only for the class's students.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startServer } from "../scripts/dry-run-study.ts";

const dir = mkdtempSync(join(tmpdir(), "zeno-paperwork-"));
let server: Awaited<ReturnType<typeof startServer>>;
before(async () => (server = await startServer(join(dir, "data"), "chalk")));
after(async () => {
  await server.stop();
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

const call = async (method: string, path: string, body?: unknown, teacher = true) => {
  const res = await fetch(server.base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(teacher ? { "X-Teacher-Password": "chalk" } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : undefined };
};

test("a homework sheet marked on paper moves the student's level on its topic", async () => {
  const klass = (await call("POST", "/api/classes", { name: "Tutoring" })).body.code as string;
  const enc = encodeURIComponent(klass);
  const nia = (await call("POST", `/api/classes/${enc}/students`, { name: "Nia" })).body as { id: string; code: string };
  const mastery = async () => ((await call("GET", `/api/research/dashboard?class=${klass}`)).body.students[0].mastery.fractions as { n: number; p: number });
  const ema = async () => (await call("GET", `/api/students/${nia.code}/plan`, undefined, false)).body.ema.fractions as number | undefined;
  assert.equal((await mastery()).n, 0);
  assert.equal(await ema(), undefined);

  const sheet = { student: nia.code, skill: "fractions", level: 2, marks: [true, false, true, true, true] };
  assert.equal((await call("POST", `/api/classes/${enc}/paperwork`, sheet, false)).status, 403);
  for (const bad of [{ ...sheet, skill: "nope" }, { ...sheet, level: 4 }, { ...sheet, marks: [] }, { ...sheet, marks: ["yes"] }])
    assert.equal((await call("POST", `/api/classes/${enc}/paperwork`, bad)).status, 400);
  const other = (await call("POST", "/api/classes", { name: "Other" })).body.code as string;
  assert.equal((await call("POST", `/api/classes/${encodeURIComponent(other)}/paperwork`, sheet)).status, 404);

  assert.deepEqual((await call("POST", `/api/classes/${enc}/paperwork`, sheet)).body, { stored: 5 });
  const m = await mastery();
  assert.equal(m.n, 5);
  assert.ok((await ema())! > 0.5, "four of five right reads as more right than wrong");
  // A second sheet, all wrong, pulls it down again.
  await call("POST", `/api/classes/${enc}/paperwork`, { ...sheet, marks: [false, false, false] });
  assert.equal((await mastery()).n, 8);
  assert.ok((await mastery()).p < m.p);
});
