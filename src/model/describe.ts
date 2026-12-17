// A group's scores in three numbers, and Cohen's d between two groups: what the teacher's tests card shows, worked out
// on the server for a real class (server/dashboard.ts) and in the browser for the demo class (demoClass.ts).

export const mean = (xs: readonly number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
export const sd = (xs: readonly number[]) => {
  if (xs.length < 2) return null;
  const m = mean(xs)!;
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
};
export const describe = (xs: readonly number[]) => ({ n: xs.length, mean: mean(xs), sd: sd(xs) });
/** Cohen's d of a over b with the pooled SD: a first look; the planned analysis is `npm run analyse`. */
export function cohen(a: readonly number[], b: readonly number[]) {
  const [x, y] = [describe(a), describe(b)];
  if (x.n < 2 || y.n < 2) return null;
  const pooled = Math.sqrt(((x.n - 1) * x.sd! ** 2 + (y.n - 1) * y.sd! ** 2) / (x.n + y.n - 2));
  return pooled ? (x.mean! - y.mean!) / pooled : null;
}
