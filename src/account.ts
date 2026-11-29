// The learner's account in this browser (#605): who is signed in, as the server last said, and the calls that change
// it. The session itself is a cookie scripts can't read (server/accounts.ts); what is kept here is only the name and
// email to show, so the top bar has them before the server answers. Every page reads it through useAccount, and a
// change in one tab (signing out) reaches the others through the storage event.
import { useSyncExternalStore } from "react";
import { ApiError, req } from "./api";
import { loadStudent, saveStudent, type Student } from "./learner";
import { seen } from "./usage";
import { clearProgress, flushProgress, freshPages, hasWorkHere, progressOwner, startSync, stopSync } from "./sync";

/** role: what the account may do (#687): a student practises, a teacher has classes, an admin has every class and sets roles. */
export type Role = "student" | "teacher" | "admin";
/** wantsTeach: a student asked to be a teacher (#873) and no admin has answered yet; missing in an older cached copy. */
export type Account = { email: string; name: string; verified: boolean; role: Role; wantsTeach?: boolean };
/**
 * student: the class record the account practises under (#606), null for none or when signed out. mail: whether the
 * server can mail a link for a forgotten password. known: the server has answered on this page. google: the server
 * signs in with Google; googleFailed: a trip to Google just came back without signing anyone in. password: the account
 * has one of its own (one made through Google has none until it sets one; its email stands in for it).
 */
export type AccountState = {
  account: Account | null;
  student: Student | null;
  mail: boolean;
  known: boolean;
  google: boolean;
  googleFailed: boolean;
  password: boolean;
};
/** The shortest password the server takes (MIN_PASSWORD in server/accounts.ts). */
export const MIN_PASSWORD = 8;
/** What the server takes as an email address, near enough to say so before sending it. */
export const looksLikeEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

// teacherMode.ts reads the role from here too.
const KEY = "zeno.account.v1";
function cached(): Account | null {
  try {
    const a = JSON.parse(localStorage.getItem(KEY) ?? "null") as Account | null;
    return a && typeof a.email === "string" && typeof a.name === "string" ? a : null;
  } catch {
    return null;
  }
}

let state: AccountState = { account: cached(), student: null, mail: false, known: false, google: false, googleFailed: false, password: true };
const listeners = new Set<() => void>();
function set(next: Partial<AccountState>, keep = true) {
  state = { ...state, ...next };
  if (keep && "account" in next) {
    try {
      if (state.account) localStorage.setItem(KEY, JSON.stringify(state.account));
      else localStorage.removeItem(KEY);
    } catch {
      // private mode: the name isn't remembered between pages; the session still is
    }
  }
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) set({ account: cached() }, false);
  });

export const accountState = () => state;
export const useAccount = (): AccountState => useSyncExternalStore(subscribe, accountState);

const signedIn = (account: Account) => {
  set({ account, known: true });
  return account;
};

/**
 * Who has been practising on this browser, to ask about before someone signs in: the student whose code it holds, or
 * someone with no code (free practice, games: #607), or null when it holds nobody's work. On a shared tablet that may
 * not be the one signing in.
 */
export const whoIsHere = (): { code: string | null } | null => {
  const s = loadStudent();
  return s ? { code: s.code } : hasWorkHere() ? { code: null } : null;
};

/** Asks the server who is signed in and under which class record; signed in, that record is this browser's student. */
async function refresh() {
  const r = await req<{ account: Account | null; student: Student | null; mail: boolean; google?: boolean; password?: boolean }>("GET", "/api/account");
  if (r.account) saveStudent(r.student);
  set({ account: r.account, student: r.account ? r.student : null, mail: r.mail, google: !!r.google, password: r.password !== false, known: true });
  return r;
}
/**
 * A session has just started on a browser that may hold someone's practice. `mine`: it is the new owner's, so the
 * student code joins their account (unless it is another account's already: then it stays that account's) and the
 * progress is merged into theirs; otherwise the progress is taken off the browser first. Either way the browser goes
 * on with the account's own record and progress, and the pages open afresh on them.
 */
async function settle(mine: boolean) {
  set({ googleFailed: false });
  const here = loadStudent();
  if (here && mine) {
    try {
      await req<Student>("POST", "/api/account/student", { code: here.code });
    } catch (e) {
      if (!(e instanceof ApiError && (e.status === 404 || e.status === 409))) throw e;
    }
  }
  if (!mine) clearProgress();
  const me = (await refresh()).account!;
  await startSync(me.email);
  freshPages();
  return me;
}
/** Signed out (or the account is gone): its class record and its progress leave the browser with it. */
function left() {
  stopSync();
  clearProgress();
  saveStudent(null);
  set({ account: null, student: null });
  freshPages();
}

/**
 * Signing in with Google leaves the page and comes back to it, so what the form was told (whose practice this browser
 * holds) and where the learner was wait here meanwhile, for this tab only.
 */
const GOOGLE_KEY = "zeno.google.v1";
type Trip = { mine: boolean; hash: string; teach?: boolean; lang?: string };
function takeGoogle(): (Trip & { said: string | null }) | null {
  // Only a landing the server marked (?google) is a return from Google: a trip left by pressing Back there stays unread.
  const url = new URL(location.href);
  const said = url.searchParams.get("google");
  if (said === null) return null;
  url.searchParams.delete("google");
  history.replaceState(history.state, "", url);
  try {
    const trip = JSON.parse(sessionStorage.getItem(GOOGLE_KEY) ?? "null") as Trip | null;
    sessionStorage.removeItem(GOOGLE_KEY);
    // No trip kept (no storage): as account.google says, the browser's practice is taken as the account's.
    return { mine: true, hash: "#/account", ...trip, said };
  } catch {
    return { mine: true, hash: "#/account", said };
  }
}

/** The account calls (server/accounts.ts). Each rejects with an ApiError whose status says why. */
export const account = {
  /**
   * Called once as the app starts: who is signed in, and then their progress. What the browser holds is theirs (it
   * was merged in, or cleared, when they signed in), so it is sent; if the account brings anything new, the pages
   * open afresh on it.
   */
  refresh: async () => {
    const trip = takeGoogle();
    const me = (await refresh()).account;
    // Back from Google: settled as a sign-in on the form is, before any progress is sent.
    if (trip && me) {
      seen("step", "signed in with Google");
      await settle(trip.mine);
      // An ask to teach ticked on the "new account" face comes along (a confirmed address, so the admins are mailed).
      if (trip.teach) await account.askTeach(trip.lang ?? "en").catch(() => undefined);
      location.hash = trip.hash;
      return state.account ?? me;
    }
    if (trip && trip.said !== "no") set({ googleFailed: true });
    if (me) void startSync(me.email).then((news) => news && freshPages());
    else stopSync();
    return me;
  },
  /** mine: whether what this browser holds (whoIsHere) is the new owner's. */
  /** teach: asks to be a teacher (#873); an admin gives the role. */
  signUp: async (email: string, name: string, password: string, lang: string, mine = false, teach = false) => {
    await req<Account>("POST", "/api/account", { email, name, password, lang, teach });
    seen("step", "account made");
    return settle(mine);
  },
  signIn: async (email: string, password: string, mine = false) => {
    await req<Account>("POST", "/api/account/session", { email, password });
    seen("step", "signed in");
    return settle(mine);
  },
  /** Off to Google and back (server/accounts.ts); account.refresh finishes it as the app starts again. */
  google: (mine = false, teach = false, lang = "en") => {
    set({ googleFailed: false });
    try {
      sessionStorage.setItem(GOOGLE_KEY, JSON.stringify({ mine, hash: location.hash, teach, lang } satisfies Trip));
    } catch {
      // No storage, so no trip: back from Google the browser's practice is merged in, unless it goes now.
      if (!mine) clearProgress();
    }
    location.assign("/api/account/google");
  },
  signOut: async () => {
    // The last few seconds of practice go to the account first: signing out takes the progress off this browser.
    await flushProgress();
    await req<void>("DELETE", "/api/account/session");
    left();
  },
  askTeach: async (lang: string) => signedIn(await req<Account>("POST", "/api/account/teach", { lang })),
  rename: async (name: string) => signedIn(await req<Account>("PUT", "/api/account", { name })),
  /** current: the password, or for an account without one, its email. */
  changePassword: async (current: string, password: string) => {
    const me = signedIn(await req<Account>("PUT", "/api/account", { current, password }));
    set({ password: true });
    return me;
  },
  remove: async (password: string) => {
    await req<void>("DELETE", "/api/account", { password });
    left();
  },
  /** Adds a record from before the account to it, by its code (409: it is another account's). */
  addCode: async (code: string) => {
    const student = await req<Student>("POST", "/api/account/student", { code });
    saveStudent(student);
    set({ student });
    return student;
  },
  /** The practice dialog has changed the browser's student (joined a class, deleted the record): the account's too. */
  noteStudent: (student: Student | null) => {
    if (state.account) set({ student });
  },
  /** Mails a link for a new password, if the address has an account (the answer is the same either way). */
  askReset: (email: string, lang: string) => req<unknown>("POST", "/api/account/reset", { email, lang }),
  /** The link's page: sets the password and signs in. */
  setPassword: async (token: string, password: string, lang: string) => {
    const me = await req<Account>("PUT", "/api/account/reset", { token, password, lang });
    // Nobody can be asked whose practice this browser holds: it is kept only if it was this account's all along.
    return settle(progressOwner() === me.email);
  },
  /** The confirming link's page. lang: the admins' mail is in it, when this account asked to teach. */
  confirm: async (token: string, lang: string) => {
    await req<unknown>("POST", "/api/account/verify", { token, lang });
    if (state.account) set({ account: { ...state.account, verified: true } });
  },
  /** Mails the confirming link again. */
  resend: (lang: string) => req<unknown>("POST", "/api/account/verify", { lang }),
};
