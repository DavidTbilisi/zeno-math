// npm run check: the local check before a commit, in one command with short output. Typecheck (src and tests) and
// ESLint on the files changed since main run side by side, then the tests that touch what changed (test-changed.mjs).
// Each step prints one line; a failing step also prints the end of its output. Exit code 1 if any step fails.
// CI still runs the whole suite; this is the fast loop.
import { execFileSync, spawn } from "node:child_process";
import { existsSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).split("\n").filter(Boolean);
const base = git("merge-base", "HEAD", "main")[0];
const lintable = [...git("diff", "--name-only", base), ...git("ls-files", "--others", "--exclude-standard")].filter(
  (f) => /\.(ts|tsx|mjs|js)$/.test(f) && existsSync(f),
);

const run = (name, cmd, args) =>
  new Promise((done) => {
    const t0 = Date.now();
    const child = spawn(cmd, args, { shell: process.platform === "win32" });
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => {
      const secs = ((Date.now() - t0) / 1000).toFixed(0);
      console.log(`${code === 0 ? "✓" : "✗"} ${name} (${secs} s)`);
      if (code !== 0) console.log(out.trim().split("\n").slice(-40).join("\n") + "\n");
      done(code === 0);
    });
  });

const [types, lint] = await Promise.all([
  run("typecheck", "npx", ["tsc", "--noEmit"]),
  lintable.length ? run(`lint (${lintable.length} changed files)`, "npx", ["eslint", "--no-warn-ignored", ...lintable]) : (console.log("✓ lint (nothing changed)"), true),
]);
const tests = await run("tests that touch the change", "node", ["scripts/test-changed.mjs"]);
process.exit(types && lint && tests ? 0 : 1);
