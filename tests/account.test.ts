// Accounts (server/accounts.ts, issue #605): sign up, sign in on another device, sign out, a new password by mail
// (against a stand-in SMTP server), confirming the address, the admins told of an ask to teach, and deleting the
// account; and what is refused.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { createServer, type Server } from "node:net";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { addressOf, compose, encodeHeader, mailSettings } from "../server/mail.ts";
import { hashPassword, passwordMatches } from "../server/accounts.ts";

const PORT = 20000 + Math.floor(Math.random() * 20000);
const BASE = `http://127.0.0.1:${PORT}`;
const dir = mkdtempSync(join(tmpdir(), "zeno-account-"));
const servers: ChildProcess[] = [];

/** What the stand-in mail server was handed: who signed in, and each message as sent. */
type Got = { auth: string | null; from: string; to: string; data: string };
const inbox: Got[] = [];
let smtp: Server;
let smtpPort = 0;
/** A mail server that speaks just enough SMTP: no TLS (it is on this machine), AUTH PLAIN, one message a connection. */
function startSmtp(): Promise<number> {
  smtp = createServer((socket) => {
    const got: Got = { auth: null, from: "", to: "", data: "" };
    let inData = false;
    let buffer = "";
    socket.write("220 stand-in ESMTP\r\n");
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      for (;;) {
        if (inData) {
          const end = buffer.indexOf("\r\n.\r\n");
          if (end < 0) return;
          got.data = buffer.slice(0, end);
          buffer = buffer.slice(end + 5);
          inData = false;
          inbox.push(got);
          socket.write("250 queued\r\n");
          continue;
        }
        const i = buffer.indexOf("\r\n");
        if (i < 0) return;
        const line = buffer.slice(0, i);
        buffer = buffer.slice(i + 2);
        if (/^EHLO /i.test(line)) socket.write("250-stand-in\r\n250-AUTH PLAIN LOGIN\r\n250 8BITMIME\r\n");
        else if (/^AUTH PLAIN /i.test(line)) (got.auth = Buffer.from(line.slice(11), "base64").toString()), socket.write("235 welcome\r\n");
        else if (/^MAIL FROM:/i.test(line)) (got.from = line.slice(10)), socket.write("250 ok\r\n");
        else if (/^RCPT TO:/i.test(line)) (got.to = line.slice(8)), socket.write("250 ok\r\n");
        else if (/^DATA$/i.test(line)) (inData = true), socket.write("354 go on\r\n");
        else if (/^QUIT$/i.test(line)) socket.end("221 bye\r\n");
        else socket.write("500 what?\r\n");
      }
    });
    socket.on("error", () => {});
  });
  return new Promise((ok) => smtp.listen(0, "127.0.0.1", () => ok((smtp.address() as { port: number }).port)));
}

async function start(port: number, name: string, env: Record<string, string> = {}) {
  const server = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", "server/index.ts"], {
    env: { ...process.env, PORT: String(port), DATA_DIR: join(dir, name), STATIC_DIR: join(dir, "dist"), APP_PASSWORD: "", TEACHER_PASSWORD: "", BACKUP_KEEP: "0", ...env },
    stdio: "pipe",
  });
  servers.push(server);
  await new Promise<void>((ok, fail) => {
    server.stdout!.on("data", (d) => String(d).includes("listening") && ok());
    server.on("exit", (code) => fail(new Error(`server exited with ${code}`)));
  });
}

before(async () => {
  mkdirSync(join(dir, "dist"), { recursive: true });
  writeFileSync(join(dir, "dist", "index.html"), "<!doctype html><title>Zeno</title>");
  smtpPort = await startSmtp();
  await start(PORT, "data", {
    SMTP_HOST: "127.0.0.1", SMTP_PORT: String(smtpPort), SMTP_USER: "zeno", SMTP_PASSWORD: "s3cret", MAIL_FROM: "Zeno <zeno@school.example>", PUBLIC_URL: "https://zeno.school.example/",
  });
});
after(async () => {
  for (const server of servers) if (server.exitCode === null) await new Promise((ok) => (server.once("exit", ok), server.kill()));
  await new Promise((ok) => smtp.close(ok));
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

/** A browser as far as the server can tell: it keeps the cookie it is given and sends it back. */
function device(base = BASE) {
  let cookie = "";
  const call = async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...(cookie ? { Cookie: cookie } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const set = res.headers.get("set-cookie");
    if (set) cookie = /Max-Age=0/.test(set) ? "" : set.split(";")[0];
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : undefined, setCookie: set };
  };
  return { call, cookie: () => cookie, me: async () => (await call("GET", "/api/account")).body.account as { email: string; name: string; verified: boolean } | null };
}
/** Waits for the next mail to an address and returns its text, decoded. */
async function mailTo(address: string, after = 0) {
  for (let i = 0; i < 100; i++) {
    const m = inbox.slice(after).find((x) => x.to === `<${address}>`);
    if (m) {
      const [head, body] = m.data.split("\r\n\r\n");
      return { ...m, head, text: Buffer.from(body.replace(/\r\n/g, ""), "base64").toString("utf8") };
    }
    await new Promise((ok) => setTimeout(ok, 50));
  }
  throw new Error(`no mail to ${address}`);
}
const linkToken = (text: string, kind: string) => new RegExp(`https://zeno\\.school\\.example/\\?lang=\\w+#/account/${kind}/([\\w-]+)`).exec(text)?.[1];

test("a password is stored as a salted hash and checked against it", async () => {
  const a = await hashPassword("correct horse");
  const b = await hashPassword("correct horse");
  assert.match(a, /^scrypt\$16384\$[\w-]+\$[\w-]+$/);
  assert.notEqual(a, b, "its own salt each time");
  assert.equal(await passwordMatches("correct horse", a), true);
  assert.equal(await passwordMatches("correct horsf", a), false);
  assert.equal(await passwordMatches("correct horse", "plain"), false);
  // The same letters, composed or not, are the same password.
  assert.equal(await passwordMatches("café au lait", await hashPassword("café au lait")), true);
});

test("mail needs a host, a sender and the site's own address", () => {
  assert.equal(mailSettings({}), null);
  assert.equal(mailSettings({ SMTP_HOST: "mail", MAIL_FROM: "z@x.org" }), null, "no PUBLIC_URL: links would have to trust the request");
  assert.equal(mailSettings({ SMTP_HOST: "mail", MAIL_FROM: "z@x.org", PUBLIC_URL: "zeno.x.org" }), null);
  assert.deepEqual(mailSettings({ SMTP_HOST: "mail", MAIL_FROM: "z@x.org", PUBLIC_URL: "https://zeno.x.org/" }),
    { host: "mail", port: 587, user: "", password: "", from: "z@x.org", site: "https://zeno.x.org" });
  assert.equal(addressOf("Zeno <zeno@x.org>"), "zeno@x.org");
  assert.equal(addressOf("zeno@x.org"), "zeno@x.org");
});

test("a message's headers stay ASCII and on their own lines", () => {
  assert.equal(encodeHeader("A new password"), "A new password");
  const ka = encodeHeader("ახალი პაროლი Zeno-სთვის");
  assert.ok(ka.split("\r\n ").every((w) => /^=\?UTF-8\?B\?[A-Za-z0-9+/=]+\?=$/.test(w) && w.length <= 75), ka);
  assert.equal(ka.split("\r\n ").map((w) => Buffer.from(w.slice(10, -2), "base64").toString()).join(""), "ახალი პაროლი Zeno-სთვის");
  const m = compose("Zeno <zeno@x.org>", { to: "a@b.org\r\nBcc: evil@x.org", subject: "Hi\r\nBcc: evil@x.org", text: "one\n.two\n" });
  assert.ok(!/^Bcc:/m.test(m), "a line break in a header can't add a header");
  assert.match(m, /^Message-ID: <[0-9a-f]+@x\.org>$/m);
});

test("sign up, then sign in on another device; the name and password can be changed", async () => {
  const laptop = device();
  assert.equal(await laptop.me(), null);
  const made = await laptop.call("POST", "/api/account", { email: " Nino@School.Example ", name: "  Nino   K. ", password: "long enough" });
  assert.equal(made.status, 201);
  assert.deepEqual(made.body, { email: "nino@school.example", name: "Nino K.", verified: false, role: "student", wantsTeach: false });
  assert.match(made.setCookie!, /^zeno_session=[\w-]{40,}; Path=\/; HttpOnly; SameSite=Lax; Max-Age=31536000$/);
  assert.deepEqual(await laptop.me(), made.body);

  // The same address again, however it is typed.
  assert.equal((await device().call("POST", "/api/account", { email: "NINO@school.example", name: "Other", password: "long enough" })).status, 409);

  const phone = device();
  assert.equal((await phone.call("POST", "/api/account/session", { email: "nino@school.example", password: "wrong one" })).status, 401);
  assert.equal((await phone.call("POST", "/api/account/session", { email: "nobody@school.example", password: "long enough" })).status, 401);
  assert.equal(await phone.me(), null);
  const signedIn = await phone.call("POST", "/api/account/session", { email: "Nino@school.example", password: "long enough" });
  assert.equal(signedIn.status, 200);
  assert.equal((await phone.me())?.name, "Nino K.");

  assert.equal((await phone.call("PUT", "/api/account", { name: "Nino Kapanadze" })).body.name, "Nino Kapanadze");
  assert.equal((await laptop.me())?.name, "Nino Kapanadze", "the other device sees the new name");

  // A new password needs the current one, and signs the other devices out.
  assert.equal((await phone.call("PUT", "/api/account", { password: "another long one", current: "nope" })).status, 403);
  assert.equal((await phone.call("PUT", "/api/account", { password: "short", current: "long enough" })).status, 400);
  assert.equal((await phone.call("PUT", "/api/account", { password: "another long one", current: "long enough" })).status, 200);
  assert.equal(await laptop.me(), null);
  assert.equal((await phone.me())?.email, "nino@school.example");
  assert.equal((await laptop.call("POST", "/api/account/session", { email: "nino@school.example", password: "long enough" })).status, 401);
  assert.equal((await laptop.call("POST", "/api/account/session", { email: "nino@school.example", password: "another long one" })).status, 200);

  // Signing out ends this device's session only.
  assert.equal((await phone.call("DELETE", "/api/account/session")).status, 204);
  assert.equal(phone.cookie(), "");
  assert.equal((await laptop.me())?.email, "nino@school.example");
});

test("what a sign-up must have", async () => {
  const d = device();
  const base = { email: "ok@school.example", name: "Ok", password: "long enough" };
  for (const bad of [{ email: "not an address" }, { email: "a@b" }, { email: `${"a".repeat(250)}@b.org` }, { name: "" }, { name: "   " }, { name: "x".repeat(61) }, { password: "1234567" }, { password: 12345678 }])
    assert.equal((await d.call("POST", "/api/account", { ...base, ...bad })).status, 400, JSON.stringify(bad));
  assert.equal(await d.me(), null);
  // Signed out, there is nothing to change or delete.
  assert.equal((await d.call("PUT", "/api/account", { name: "X" })).status, 401);
  assert.equal((await d.call("DELETE", "/api/account", { password: "long enough" })).status, 401);
  // A cookie nobody was given signs nobody in.
  assert.equal((await (await fetch(`${BASE}/api/account`, { headers: { Cookie: "zeno_session=made-up" } })).json()).account, null);
});

test("the cookie is marked Secure behind an HTTPS proxy", async () => {
  const d = device();
  const made = await d.call("POST", "/api/account", { email: "secure@school.example", name: "S", password: "long enough" }, { "X-Forwarded-Proto": "https" });
  assert.match(made.setCookie!, /; Secure$/);
});

test("the address is confirmed from the mailed link, which works once", async () => {
  const d = device();
  const before = inbox.length;
  await d.call("POST", "/api/account", { email: "gio@school.example", name: "გიო", password: "long enough", lang: "ka" });
  const mail = await mailTo("gio@school.example", before);
  assert.equal(mail.auth, "\0zeno\0s3cret");
  assert.equal(mail.from, "<zeno@school.example>");
  assert.match(mail.head, /^From: Zeno <zeno@school\.example>$/m);
  assert.match(mail.head, /^Subject: =\?UTF-8\?B\?/m);
  assert.match(mail.text, /^გამარჯობა, გიო!/);
  const token = linkToken(mail.text, "verify");
  assert.ok(token, mail.text);
  // The link confirms on any device, signed in or not.
  assert.deepEqual((await device().call("POST", "/api/account/verify", { token })).body, { verified: true });
  assert.equal((await d.me())?.verified, true);
  assert.equal((await device().call("POST", "/api/account/verify", { token })).status, 410);
  assert.equal((await device().call("POST", "/api/account/verify", { token: "made-up" })).status, 410);
  // Asking again once confirmed sends nothing.
  const sent = inbox.length;
  assert.deepEqual((await d.call("POST", "/api/account/verify", {})).body, { verified: true });
  assert.equal(inbox.length, sent);
  assert.equal((await device().call("POST", "/api/account/verify", {})).status, 401);
});

test("a forgotten password: the mailed link sets a new one, once, and signs the other devices out", async () => {
  const old = device();
  await old.call("POST", "/api/account", { email: "luka@school.example", name: "Luka", password: "first password" });
  await mailTo("luka@school.example");
  const before = inbox.length;
  const anyone = device();
  assert.equal((await anyone.call("GET", "/api/account")).body.mail, true);
  assert.equal((await anyone.call("POST", "/api/account/reset", { email: "luka@school.example", lang: "ru" })).status, 202);
  // An address with no account gets the same answer and no mail.
  assert.equal((await anyone.call("POST", "/api/account/reset", { email: "nobody@school.example" })).status, 202);
  const mail = await mailTo("luka@school.example", before);
  assert.match(mail.text, /^Здравствуйте, Luka!/);
  const token = linkToken(mail.text, "reset")!;
  await new Promise((ok) => setTimeout(ok, 200));
  assert.equal(inbox.slice(before).length, 1);

  const fresh = device();
  // A password too short doesn't use the link up.
  assert.equal((await fresh.call("PUT", "/api/account/reset", { token, password: "short" })).status, 400);
  const set = await fresh.call("PUT", "/api/account/reset", { token, password: "second password" });
  assert.equal(set.status, 200);
  assert.deepEqual(set.body, { email: "luka@school.example", name: "Luka", verified: true, role: "student", wantsTeach: false });
  assert.equal((await fresh.me())?.email, "luka@school.example", "signed in by the link");
  assert.equal(await old.me(), null, "the old sessions are gone");
  assert.equal((await device().call("PUT", "/api/account/reset", { token, password: "third password" })).status, 410);
  assert.equal((await device().call("POST", "/api/account/session", { email: "luka@school.example", password: "first password" })).status, 401);
  assert.equal((await device().call("POST", "/api/account/session", { email: "luka@school.example", password: "second password" })).status, 200);

  // A second link stops the first; an address is mailed at most three times an hour.
  // The mails go out side by side and can reach the inbox in either order, so each request asks for its own language
  // and the links are told apart by it: the first request's (English) is the older link.
  const n = inbox.length;
  for (const lang of ["en", "ka", "en", "ka"]) assert.equal((await anyone.call("POST", "/api/account/reset", { email: "luka@school.example", lang })).status, 202);
  for (let i = 0; i < 100 && inbox.length < n + 2; i++) await new Promise((ok) => setTimeout(ok, 50));
  await new Promise((ok) => setTimeout(ok, 300));
  const mails = inbox.slice(n).map((m) => Buffer.from(m.data.split("\r\n\r\n")[1].replace(/\r\n/g, ""), "base64").toString());
  assert.equal(mails.length, 2, "three mails this hour, one of them above");
  const [older, newer] = ["Hello Luka", "გამარჯობა, Luka"].map((hi) => {
    const mail = mails.find((m) => m.startsWith(hi));
    assert.ok(mail, `a mail starting "${hi}"`);
    return linkToken(mail, "reset")!;
  });
  assert.equal((await device().call("PUT", "/api/account/reset", { token: older, password: "fourth password" })).status, 410);
  assert.equal((await device().call("PUT", "/api/account/reset", { token: newer, password: "fourth password" })).status, 200);
});

test("deleting the account needs the password and removes it", async () => {
  const d = device();
  await d.call("POST", "/api/account", { email: "leaver@school.example", name: "Leaver", password: "long enough" });
  assert.equal((await d.call("DELETE", "/api/account", { password: "wrong one" })).status, 403);
  assert.equal((await d.call("DELETE", "/api/account", { password: "long enough" })).status, 204);
  assert.equal(await d.me(), null);
  assert.equal((await device().call("POST", "/api/account/session", { email: "leaver@school.example", password: "long enough" })).status, 401);
  const db = new DatabaseSync(join(dir, "data", "boards.db"), { readOnly: true });
  const count = (sql: string) => (db.prepare(sql).get() as { n: number }).n;
  assert.equal(count("SELECT COUNT(*) AS n FROM accounts WHERE email = 'leaver@school.example'"), 0);
  assert.equal(count("SELECT COUNT(*) AS n FROM sessions s WHERE NOT EXISTS (SELECT 1 FROM accounts a WHERE a.id = s.account_id)"), 0);
  // Nothing readable is stored: no password, no session token as the browser holds it.
  const stored = db.prepare("SELECT password FROM accounts WHERE email = 'nino@school.example'").get() as { password: string };
  assert.match(stored.password, /^scrypt\$/);
  assert.equal(count(`SELECT COUNT(*) AS n FROM sessions WHERE length(token) <> 64`), 0);
  db.close();
});

// ---------- classes (#606) ----------

const newClass = async (name = "7B") => (await device().call("POST", "/api/classes", { name, skills: ["linear"] })).body.code as string;
const signUp = async (email: string, name: string) => {
  const d = device();
  assert.equal((await d.call("POST", "/api/account", { email, name, password: "long enough" })).status, 201);
  return d;
};
const whoAmI = async (d: ReturnType<typeof device>) => (await d.call("GET", "/api/account")).body as { account: { name: string } | null; student: { code: string; class: string } | null };

test("joined signed in, the record is the account's: any device finds it, and joining again gives the same one", async () => {
  const klass = await newClass();
  const tablet = await signUp("mari@school.example", "Mari Beridze");
  assert.equal((await whoAmI(tablet)).student, null);
  const joined = await tablet.call("POST", "/api/students", { class: klass });
  assert.equal(joined.status, 201);
  assert.deepEqual(Object.keys(joined.body).sort(), ["arm", "class", "code", "condition", "feature"]);
  assert.deepEqual((await whoAmI(tablet)).student, joined.body);

  // At home: signing in brings the same record, and joining the class again makes no second one.
  const home = device();
  await home.call("POST", "/api/account/session", { email: "mari@school.example", password: "long enough" });
  assert.deepEqual((await whoAmI(home)).student, joined.body);
  const again = await home.call("POST", "/api/students", { class: klass.toLowerCase() });
  assert.equal(again.status, 200);
  assert.deepEqual(again.body, joined.body);

  // A second class: the account practises under the one joined last, and keeps the first.
  const next = await newClass("8B");
  const second = (await home.call("POST", "/api/students", { class: next })).body;
  assert.equal((await whoAmI(tablet)).student?.code, second.code);
  assert.equal((await tablet.call("POST", "/api/students", { class: klass })).body.code, joined.body.code);

  // The teacher sees the name; a student who joined without an account has none.
  const plain = (await device().call("POST", "/api/students", { class: klass, number: 7 })).body;
  const dash = (await device().call("GET", `/api/research/dashboard?class=${klass}`)).body;
  const rows = dash.students as { code: string; name: string | null; number: number | null }[];
  assert.equal(rows.length, 2);
  assert.equal(rows.find((r) => r.code === joined.body.code)?.name, "Mari Beridze");
  assert.deepEqual(rows.find((r) => r.code === plain.code), { ...rows.find((r) => r.code === plain.code), name: null, number: 7, placed: null });

  // The grade a placement found reaches the teacher's row (the parent report's, #1097) once the account keeps it.
  const progress = { stats: {}, mistakes: [], answered: 4, placed: 7 };
  await tablet.call("PUT", "/api/account/state", { since: 0, items: { "zeno.practice.v1": JSON.stringify(progress) } });
  const after = (await device().call("GET", `/api/research/dashboard?class=${klass}`)).body.students as { code: string; placed: number | null }[];
  assert.equal(after.find((r) => r.code === joined.body.code)?.placed, 7);
});

test("a record from before the account is added to it by its code, once", async () => {
  const klass = await newClass();
  const old = (await device().call("POST", "/api/students", { class: klass, number: 3 })).body;
  const d = await signUp("sandro@school.example", "Sandro");
  assert.equal((await device().call("POST", "/api/account/student", { code: old.code })).status, 401);
  assert.equal((await d.call("POST", "/api/account/student", { code: "ZZZZ-ZZZZ" })).status, 404);
  const added = await d.call("POST", "/api/account/student", { code: old.code.toLowerCase().replace("-", " ") });
  assert.equal(added.status, 200);
  assert.deepEqual(added.body, old);
  assert.deepEqual((await whoAmI(d)).student, old);
  assert.equal((await d.call("POST", "/api/account/student", { code: old.code })).status, 200, "its own already");

  // Nobody else can take it, and an account holds one record in a class.
  const other = await signUp("thief@school.example", "Other");
  assert.equal((await other.call("POST", "/api/account/student", { code: old.code })).status, 409);
  assert.equal((await whoAmI(other)).student, null);
  const twin = (await device().call("POST", "/api/students", { class: klass, number: 4 })).body;
  assert.equal((await d.call("POST", "/api/account/student", { code: twin.code })).status, 409);
});

test("no export holds a name or an email, and deleting the account deletes its records", async () => {
  const klass = await newClass();
  const d = await signUp("ana.unmistakable@school.example", "Ana Unmistakable");
  const me = (await d.call("POST", "/api/students", { class: klass })).body;
  const posted = await d.call("POST", "/api/attempts", {
    clientId: `acct-${Date.now()}`, student: me.code, skill: "linear", level: 2, seed: 12345, review: false, outcome: "revealed", solutionViewed: true,
    msTotal: 9000, shownAt: Date.now() - 9000, answers: [{ input: "12345", verdict: "wrong", ms: 9000 }], policy: "free",
  });
  assert.equal(posted.status, 201);
  await d.call("POST", "/api/boards", { title: "Ana's board" }, { "X-Student-Code": me.code });
  const text = async (path: string) => (await fetch(BASE + path)).text();
  for (const path of [`/api/research/attempts.csv?class=${klass}`, `/api/research/tests.csv?class=${klass}`, "/api/research/attempts.csv", "/api/research/tests.csv", "/api/export"]) {
    const body = await text(path);
    assert.ok(body.length > 20, path);
    assert.ok(!/unmistakable/i.test(body), `${path} names the student`);
  }
  assert.equal((await text(`/api/research/attempts.csv?class=${klass}`)).trim().split("\n").length, 2);
  // The teacher's list of the class's boards does carry the name: it never leaves the teacher's page.
  assert.equal((await device().call("GET", `/api/boards?class=${klass}`)).body[0].name, "Ana Unmistakable");

  assert.equal((await d.call("DELETE", "/api/account", { password: "long enough" })).status, 204);
  assert.equal((await device().call("GET", `/api/students/${me.code}`)).status, 404);
  assert.equal((await text(`/api/research/attempts.csv?class=${klass}`)).trim().split("\n").length, 1, "only the header is left");
  assert.deepEqual((await device().call("GET", `/api/boards?class=${klass}`)).body, []);
});

// ---------- progress that follows the account (#607) ----------

test("two devices keep one progress: each sends what changed and gets what it lacks, merged", async () => {
  const phone = await signUp("two.devices@school.example", "Two Devices");
  const laptop = device();
  await laptop.call("POST", "/api/account/session", { email: "two.devices@school.example", password: "long enough" });
  const ladder = (stars: number[]) => JSON.stringify({ stars, found: [], best: 0, runs: [0, 0, 0], misses: stars.map(() => 0), pace: [0, 0, 0] });
  const put = async (d: ReturnType<typeof device>, since: number, items: Record<string, string>, replace?: string[]) =>
    (await d.call("PUT", "/api/account/state", { since, items, replace })).body as { rev: number; items: Record<string, string> };

  assert.deepEqual((await phone.call("GET", "/api/account/state")).body, { rev: 0, items: {} });
  // The phone plays; nothing comes back, for the server kept what was sent.
  const first = await put(phone, 0, { "zeno.kakooma.v1": ladder([3, 0, 0]), "zeno.goal": "exam" });
  assert.deepEqual(first, { rev: 1, items: {} });
  // The laptop, which has played too, sends its own: it gets the merged ladder and the goal it lacked.
  const second = await put(laptop, 0, { "zeno.kakooma.v1": ladder([1, 2, 0]) });
  assert.equal(second.rev, 2);
  assert.deepEqual(JSON.parse(second.items["zeno.kakooma.v1"]).stars, [3, 2, 0]);
  assert.equal(second.items["zeno.goal"], "exam");
  // The phone asks what is new since it last looked: the ladder only.
  const news = (await phone.call("GET", "/api/account/state?since=1")).body;
  assert.equal(news.rev, 2);
  assert.deepEqual(Object.keys(news.items), ["zeno.kakooma.v1"]);
  assert.deepEqual((await phone.call("GET", "/api/account/state?since=2")).body, { rev: 2, items: {} });
  // Sending what the server already has changes nothing: no new revision, nothing back.
  assert.deepEqual(await put(phone, 2, { "zeno.kakooma.v1": news.items["zeno.kakooma.v1"] }), { rev: 2, items: {} });

  // Free practice: the copy that has answered more is the one kept, whoever sends last.
  const practice = (answered: number) => JSON.stringify({ stats: {}, mistakes: [], answered });
  await put(laptop, 2, { "zeno.practice.v1": practice(40) });
  const stale = await put(phone, 2, { "zeno.practice.v1": practice(12) });
  assert.equal(stale.items["zeno.practice.v1"], practice(40));
  // A reset is meant: it replaces the account's copy, and the other device hears of it.
  const reset = await put(phone, stale.rev, { "zeno.practice.v1": practice(0) }, ["zeno.practice.v1"]);
  assert.deepEqual(reset.items, {});
  assert.equal((await laptop.call("GET", `/api/account/state?since=${stale.rev}`)).body.items["zeno.practice.v1"], practice(0));

  // Only the account's own devices, and only keys that follow an account.
  assert.equal((await device().call("GET", "/api/account/state")).status, 401);
  assert.equal((await device().call("PUT", "/api/account/state", { since: 0, items: {} })).status, 401);
  const other = await signUp("someone.else@school.example", "Someone Else");
  assert.deepEqual((await other.call("GET", "/api/account/state")).body, { rev: 0, items: {} });
  for (const items of [{ "zeno.student.v1": "{}" }, { "zeno.sound.v1": "off" }, { other: "x" }, { "zeno.kakooma.v1": 5 }, { "zeno.kakooma.v1": "x".repeat(256 * 1024 + 1) }])
    assert.equal((await phone.call("PUT", "/api/account/state", { since: 0, items })).status, 400, Object.keys(items)[0]);
  assert.equal((await phone.call("PUT", "/api/account/state", { since: 0, items: ["zeno.goal"] })).status, 400);
  // An account keeps a bounded number of keys, and a refused request keeps none of its own.
  const many = Object.fromEntries(Array.from({ length: 400 }, (_, i) => [`zeno.flood${i}.v1`, "1"]));
  assert.equal((await phone.call("PUT", "/api/account/state", { since: 0, items: many })).status, 413);
  assert.ok(!Object.keys((await phone.call("GET", "/api/account/state")).body.items).some((k) => k.startsWith("zeno.flood")));

  // The progress goes with the account.
  await phone.call("DELETE", "/api/account", { password: "long enough" });
  const db = new DatabaseSync(join(dir, "data", "boards.db"), { readOnly: true });
  assert.equal((db.prepare("SELECT COUNT(*) AS n FROM account_state s WHERE NOT EXISTS (SELECT 1 FROM accounts a WHERE a.id = s.account_id)").get() as { n: number }).n, 0);
  db.close();
});

// ---------- boards (#608) ----------

test("a signed-in learner has boards of their own, in a class or not, and nobody else reaches them", async () => {
  const d = await signUp("boards@school.example", "Board Owner");
  // In no class: the session alone says whose board it is.
  const made = await d.call("POST", "/api/boards", { title: "Before any class" });
  assert.equal(made.status, 201);
  const own = made.body.id as string;
  assert.deepEqual((await d.call("GET", "/api/boards")).body.map((b: { title: string }) => b.title), ["Before any class"]);
  assert.equal((await d.call("PUT", `/api/boards/${own}`, { scene: { elements: [] } })).status, 200);

  // Another device of theirs finds it; another account, and a teacher, don't: by the list or by its address.
  const second = device();
  await second.call("POST", "/api/account/session", { email: "boards@school.example", password: "long enough" });
  assert.equal((await second.call("GET", `/api/boards/${own}`)).body.title, "Before any class");
  const stranger = await signUp("stranger@school.example", "Stranger");
  assert.deepEqual((await stranger.call("GET", "/api/boards")).body, []);
  assert.equal((await stranger.call("GET", `/api/boards/${own}`)).status, 404);
  assert.equal((await stranger.call("PUT", `/api/boards/${own}`, { title: "Mine now" })).status, 404);
  assert.equal((await stranger.call("DELETE", `/api/boards/${own}`)).status, 404);
  const teacher = { "X-Teacher-Password": "" };
  assert.ok(!(await device().call("GET", "/api/boards", undefined, teacher)).body.some((b: { id: string }) => b.id === own));
  assert.equal((await device().call("GET", `/api/boards/${own}`, undefined, teacher)).status, 404, "no teacher has this learner in a class");
  // A teacher's tab is a teacher's even when its browser is signed in to an account.
  const shared = (await d.call("POST", "/api/boards", { title: "The teachers'" }, teacher)).body.id as string;
  assert.ok(!(await d.call("GET", "/api/boards")).body.some((b: { id: string }) => b.id === shared));
  assert.equal((await d.call("GET", `/api/boards/${shared}`)).status, 404);

  // In a class: a new board is made under the class record too, so the teacher opens it, read only, by name.
  const klass = await newClass("Boards class");
  const me = (await d.call("POST", "/api/students", { class: klass })).body;
  const inClass = (await d.call("POST", "/api/boards", { title: "In class" }, { "X-Student-Code": me.code })).body.id as string;
  assert.deepEqual((await d.call("GET", "/api/boards")).body.map((b: { title: string }) => b.title).sort(), ["Before any class", "In class"]);
  const seen = (await device().call("GET", `/api/boards?class=${klass}`, undefined, teacher)).body;
  assert.deepEqual(seen.map((b: { title: string; name: string }) => [b.title, b.name]), [["In class", "Board Owner"]]);
  assert.equal((await device().call("GET", `/api/boards/${inClass}`, undefined, teacher)).body.readOnly, true);
  assert.equal((await device().call("PUT", `/api/boards/${inClass}`, { title: "Marked" }, teacher)).status, 403);

  // A record from before the account brings its boards with it, and they stay when the account moves to another class.
  const old = (await device().call("POST", "/api/students", { class: await newClass("Old class"), number: 2 })).body;
  await device().call("POST", "/api/boards", { title: "From the old code" }, { "X-Student-Code": old.code });
  await d.call("POST", "/api/account/student", { code: old.code });
  await d.call("POST", "/api/students", { class: await newClass("Next year") });
  assert.deepEqual((await second.call("GET", "/api/boards")).body.map((b: { title: string }) => b.title).sort(), ["Before any class", "From the old code", "In class"]);

  // Deleting the account deletes them all.
  await d.call("DELETE", "/api/account", { password: "long enough" });
  for (const id of [own, inClass]) assert.equal((await device().call("GET", `/api/boards/${id}`, undefined, teacher)).status, 404);
  const db = new DatabaseSync(join(dir, "data", "boards.db"), { readOnly: true });
  assert.equal((db.prepare("SELECT COUNT(*) AS n FROM boards WHERE title IN ('Before any class', 'In class', 'From the old code')").get() as { n: number }).n, 0);
  db.close();
});

test("guessing at one account's password runs into a wait", async () => {
  const owner = device();
  await owner.call("POST", "/api/account", { email: "target@school.example", name: "Target", password: "long enough" });
  const guesser = device();
  for (let i = 0; i < 8; i++) assert.equal((await guesser.call("POST", "/api/account/session", { email: "target@school.example", password: `guess number ${i}` })).status, 401);
  const refused = await guesser.call("POST", "/api/account/session", { email: "target@school.example", password: "long enough" });
  assert.equal(refused.status, 429);
  // Other accounts are not held up by it.
  assert.equal((await guesser.call("POST", "/api/account/session", { email: "luka@school.example", password: "fourth password" })).status, 200);
});

test("without mail settings accounts still work, and a link comes from the command line", async () => {
  const port = PORT + 1;
  await start(port, "nomail");
  const d = device(`http://127.0.0.1:${port}`);
  assert.equal((await d.call("POST", "/api/account", { email: "solo@home.example", name: "Solo", password: "long enough" })).status, 201);
  assert.equal((await d.call("GET", "/api/account")).body.mail, false);
  assert.equal((await d.call("POST", "/api/account/reset", { email: "solo@home.example" })).status, 503);
  assert.equal((await d.call("POST", "/api/account/verify", {})).status, 503);
  const run = (email: string) =>
    new Promise<{ code: number | null; out: string }>((ok) => {
      const p = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", "server/resetPassword.ts", email], {
        env: { ...process.env, DATA_DIR: join(dir, "nomail"), PUBLIC_URL: "https://zeno.home.example", PORT: String(port) },
      });
      let out = "";
      p.stdout.on("data", (c) => (out += c));
      p.on("exit", (code) => ok({ code, out }));
    });
  assert.equal((await run("nobody@home.example")).code, 1);
  const { code, out } = await run("Solo@home.example");
  assert.equal(code, 0);
  const token = /^https:\/\/zeno\.home\.example\/#\/account\/reset\/([\w-]+)\s*$/.exec(out)?.[1];
  assert.ok(token, out);
  assert.equal((await device(`http://127.0.0.1:${port}`).call("PUT", "/api/account/reset", { token, password: "a new long one" })).status, 200);
  assert.equal(await d.me(), null);
});

test("an ask to teach mails the admins, once, and only from a confirmed address (#873)", async () => {
  const port = PORT + 2;
  await start(port, "admins", {
    SMTP_HOST: "127.0.0.1", SMTP_PORT: String(smtpPort), MAIL_FROM: "Zeno <zeno@school.example>", PUBLIC_URL: "https://zeno.school.example/", ADMIN_EMAILS: "boss@school.example",
  });
  const base = `http://127.0.0.1:${port}`;
  const toBoss = () => inbox.filter((m) => m.to === "<boss@school.example>").length;

  // Asked at sign-up: the admin hears of it once the address is confirmed, in the language it was confirmed in.
  const ana = device(base);
  const start0 = inbox.length;
  await ana.call("POST", "/api/account", { email: "ana@school.example", name: "Ana", password: "long enough", teach: true, lang: "ru" });
  const token = linkToken((await mailTo("ana@school.example", start0)).text, "verify");
  assert.equal(toBoss(), 0, "an unconfirmed address tells nobody");
  const before = inbox.length;
  await device(base).call("POST", "/api/account/verify", { token, lang: "en" });
  const mail = await mailTo("boss@school.example", before);
  assert.match(mail.text, /^Ana \(ana@school\.example\) asks to be a teacher on Zeno\./);
  assert.match(mail.text, /https:\/\/zeno\.school\.example\/#\/teacher\/people/);
  // Asking again tells nobody again.
  assert.equal((await ana.call("POST", "/api/account/teach", {})).body.wantsTeach, true);

  // Asked later, from a confirmed address: at once.
  const lev = device(base);
  const start1 = inbox.length;
  await lev.call("POST", "/api/account", { email: "lev@school.example", name: "Lev", password: "long enough" });
  await device(base).call("POST", "/api/account/verify", { token: linkToken((await mailTo("lev@school.example", start1)).text, "verify") });
  const start2 = inbox.length;
  await lev.call("POST", "/api/account/teach", { lang: "ka" });
  assert.match((await mailTo("boss@school.example", start2)).text, /^Lev \(lev@school\.example\) Zeno-ზე მასწავლებლის როლს ითხოვს\./);
  assert.equal(toBoss(), 2, "Ana's second ask sent nothing");

  // Asked at sign-up, then confirmed by a new-password link (which confirms the address too): told then.
  const mia = device(base);
  const signed = inbox.length;
  await mia.call("POST", "/api/account", { email: "mia@school.example", name: "Mia", password: "long enough", teach: true });
  await mailTo("mia@school.example", signed); // the confirming mail, left unused
  const start3 = inbox.length;
  await device(base).call("POST", "/api/account/reset", { email: "mia@school.example" });
  const reset = linkToken((await mailTo("mia@school.example", start3)).text, "reset");
  const start4 = inbox.length;
  assert.equal((await device(base).call("PUT", "/api/account/reset", { token: reset, password: "another long one", lang: "ru" })).status, 200);
  assert.match((await mailTo("boss@school.example", start4)).text, /^Mia \(mia@school\.example\) просит роль учителя в Zeno\./);

  // The admin's yes is mailed to the one who asked, in the language of the ask (Ana's at sign-up, Lev's later).
  const boss = device(base);
  const start5 = inbox.length;
  await boss.call("POST", "/api/account", { email: "boss@school.example", name: "Boss", password: "long enough" });
  await device(base).call("POST", "/api/account/verify", { token: linkToken((await mailTo("boss@school.example", start5)).text, "verify") });
  // Nia asks but never confirms her address; Tom never asks.
  for (const [name, teach] of [["nia", true], ["tom", false]] as const) {
    const start = inbox.length;
    await device(base).call("POST", "/api/account", { email: `${name}@school.example`, name, password: "long enough", teach });
    const { text } = await mailTo(`${name}@school.example`, start);
    if (!teach) await device(base).call("POST", "/api/account/verify", { token: linkToken(text, "verify") });
  }
  const people = (await boss.call("GET", "/api/people")).body.accounts as { id: number; email: string }[];
  const setRole = async (name: string, role: string) =>
    assert.equal((await boss.call("POST", `/api/people/${people.find((a) => a.email === `${name}@school.example`)!.id}`, { role })).status, 200);
  const start6 = inbox.length;
  // A no, an unconfirmed address and an account that never asked get nothing; nor does a second change of role.
  await setRole("mia", "student");
  await setRole("nia", "teacher");
  await setRole("tom", "teacher");
  await setRole("ana", "teacher");
  const yes = await mailTo("ana@school.example", start6);
  assert.match(yes.text, /^Здравствуйте, Ana!/);
  assert.match(yes.text, /https:\/\/zeno\.school\.example\/\?lang=ru#\/teacher\r\n/);
  await setRole("ana", "student");
  await setRole("ana", "teacher");
  await setRole("lev", "teacher");
  assert.match((await mailTo("lev@school.example", start6)).text, /\?lang=ka#\/teacher\r\n/);
  assert.deepEqual(inbox.slice(start6).map((m) => m.to).sort(), ["<ana@school.example>", "<lev@school.example>"]);
});

test("signing in with Google: a confirmed address signs in to its account or makes one, and takes over an unconfirmed one", async () => {
  // A stand-in for Google's token endpoint: the code says whose token comes back.
  const tokens: Record<string, object> = {
    gio: { aud: "cid", iss: "https://accounts.google.com", email: "Gio@Example.com", email_verified: true, name: "Gio M." },
    pre: { aud: "cid", iss: "accounts.google.com", email: "pre@example.com", email_verified: true, name: "Pre" },
    unconfirmed: { aud: "cid", iss: "accounts.google.com", email: "u@example.com", email_verified: false },
    stranger: { aud: "another app", iss: "accounts.google.com", email: "s@example.com", email_verified: true },
  };
  const { createServer: createHttp } = await import("node:http");
  const google = createHttp((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const form = new URLSearchParams(body);
      const claims = form.get("client_secret") === "sec" && form.get("redirect_uri") === "https://zeno.school.example/api/account/google" ? tokens[form.get("code") ?? ""] : undefined;
      if (!claims) return res.writeHead(400).end("{}");
      res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ id_token: `h.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.sig` }));
    });
  });
  await new Promise<void>((ok) => google.listen(0, "127.0.0.1", ok));
  const port = PORT + 3;
  const base = `http://127.0.0.1:${port}`;
  try {
    await start(port, "google", {
      GOOGLE_CLIENT_ID: "cid", GOOGLE_CLIENT_SECRET: "sec", PUBLIC_URL: "https://zeno.school.example",
      GOOGLE_TOKEN_URL: `http://127.0.0.1:${(google.address() as { port: number }).port}/token`,
    });
    /** The round trip a browser makes; state: what it sends back instead of the one it was given. Returns its session cookie. */
    const trip = async (code: string, state?: string) => {
      const go = await fetch(`${base}/api/account/google`, { redirect: "manual" });
      assert.equal(go.status, 302);
      const to = new URL(go.headers.get("location")!);
      assert.equal(to.origin + to.pathname, "https://accounts.google.com/o/oauth2/v2/auth");
      assert.equal(to.searchParams.get("redirect_uri"), "https://zeno.school.example/api/account/google");
      const kept = go.headers.getSetCookie()[0].split(";")[0];
      const sent = state ?? to.searchParams.get("state")!;
      const back = await fetch(`${base}/api/account/google?code=${code}&state=${sent}`, { redirect: "manual", headers: { Cookie: kept } });
      assert.equal(back.status, 302);
      assert.equal(back.headers.get("location"), "/?google#/account");
      return back.headers.getSetCookie().find((c) => c.startsWith("zeno_session=") && !/Max-Age=0/.test(c))?.split(";")[0] ?? null;
    };
    const me = async (cookie: string | null) => (await (await fetch(`${base}/api/account`, { headers: cookie ? { Cookie: cookie } : {} })).json()) as { account: { email: string; name: string; verified: boolean } | null; google: boolean };

    assert.equal((await me(null)).google, true);
    assert.equal((await device().call("GET", "/api/account")).body.google, false, "the main test server has no Google client");
    assert.equal((await fetch(`${BASE}/api/account/google`, { redirect: "manual" })).status, 404);

    // A new address makes a confirmed account; the second trip signs in to the same one.
    const first = (await trip("gio"))!;
    assert.deepEqual((await me(first)).account, { email: "gio@example.com", name: "Gio M.", verified: true, role: "student", wantsTeach: false });
    assert.equal((await me(await trip("gio"))).account?.email, "gio@example.com");

    // Made through Google, the account has no password: none signs in to it, its email stands in to set one or to delete it.
    const as = (cookie: string, method: string, body: unknown) =>
      fetch(`${base}/api/account`, { method, headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    assert.equal(((await (await fetch(`${base}/api/account`, { headers: { Cookie: first } })).json()) as { password: boolean }).password, false);
    assert.equal((await device(base).call("POST", "/api/account/session", { email: "gio@example.com", password: "" })).status, 401);
    assert.equal((await as(first, "DELETE", { password: "someone@else.com" })).status, 403);
    assert.equal((await as(first, "PUT", { current: "gio@example.com", password: "a password now" })).status, 200);
    assert.equal(((await (await fetch(`${base}/api/account`, { headers: { Cookie: first } })).json()) as { password: boolean }).password, true);
    assert.equal((await device(base).call("POST", "/api/account/session", { email: "gio@example.com", password: "a password now" })).status, 200);
    const once = (await trip("gio"))!;
    assert.equal((await as(once, "DELETE", { password: "gio@example.com" })).status, 403, "with a password, the email no longer stands in");

    // Saying no at Google lands back on the app marked so, with no error to show.
    const go = await fetch(`${base}/api/account/google`, { redirect: "manual" });
    const st = new URL(go.headers.get("location")!).searchParams.get("state")!;
    const no = await fetch(`${base}/api/account/google?error=access_denied&state=${st}`, { redirect: "manual", headers: { Cookie: go.headers.getSetCookie()[0].split(";")[0] } });
    assert.equal(no.headers.get("location"), "/?google=no#/account");

    // A state not from this browser, an address Google hasn't confirmed, a token for another app: nobody.
    assert.equal(await trip("gio", "forged"), null);
    assert.equal(await trip("unconfirmed"), null);
    assert.equal(await trip("stranger"), null);

    // Someone made an account with this address and never confirmed it: Google's sign-in takes it from them.
    const squatter = device(base);
    assert.equal((await squatter.call("POST", "/api/account", { email: "pre@example.com", name: "Squatter", password: "long enough", teach: true })).status, 201);
    const owner = await trip("pre");
    assert.deepEqual((await me(owner)).account, { email: "pre@example.com", name: "Pre", verified: true, role: "student", wantsTeach: false }, "Google's name, no ask to teach");
    assert.equal(await squatter.me(), null, "the squatter's session is gone");
    assert.equal((await device(base).call("POST", "/api/account/session", { email: "pre@example.com", password: "long enough" })).status, 401, "and so is their password");

    // A confirmed account keeps its password and its other sessions.
    assert.equal((await me(first)).account?.email, "gio@example.com");
  } finally {
    await new Promise((ok) => google.close(ok));
  }
});
