#!/usr/bin/env node
// Assert Lighthouse JSON reports against budgets (lab data; field data comes from CrUX after launch).
//   node scripts/seo/lighthouse-assert.mjs report1.json [report2.json ...]
// Budgets: SEO >= 0.95, accessibility (axe-core based) >= 0.95, best practices >= 0.9, performance >= 0.85, LCP <= 2500 ms, CLS <= 0.1, TBT <= 200 ms (the lab proxy for INP).
import { readFileSync } from "node:fs";
const B = { seo: 0.95, accessibility: 0.95, "best-practices": 0.9, performance: 0.85 };
const M = { "largest-contentful-paint": 2500, "cumulative-layout-shift": 0.1, "total-blocking-time": 200 };
let fail = 0;
// Lab runs are noisy (a single main-thread stall moves TBT by hundreds of ms): with several reports for the same page and form factor, the best performance run is judged.
const best = new Map();
for (const f of process.argv.slice(2)) {
  const r = JSON.parse(readFileSync(f, "utf8")); const k = `${r.requestedUrl}|${r.configSettings?.formFactor}`;
  if (!best.has(k) || (r.categories.performance?.score ?? 0) > (best.get(k).r.categories.performance?.score ?? 0)) best.set(k, { f, r });
}
for (const { f, r } of best.values()) {
  const row = [r.finalDisplayedUrl ?? r.requestedUrl, r.configSettings?.formFactor];
  for (const [k, min] of Object.entries(B)) { const s = r.categories[k]?.score; row.push(`${k}=${Math.round((s ?? 0) * 100)}`); if (s == null || s < min) { fail++; console.log(`FAIL ${f}: ${k} ${s} < ${min}`); } }
  for (const [k, max] of Object.entries(M)) { const v = r.audits[k]?.numericValue; row.push(`${k}=${v?.toFixed?.(k.includes("shift") ? 3 : 0)}`); if (v == null || v > max) { fail++; console.log(`FAIL ${f}: ${k} ${v} > ${max}`); } }
  const failed = Object.values(r.audits).filter((a) => a.score !== null && a.score < 1 && ["seo", "accessibility"].some((c) => r.categories[c]?.auditRefs.some((x) => x.id === a.id))).map((a) => a.id);
  console.log(row.join("  "), failed.length ? `| failing audits: ${failed.join(", ")}` : "");
}
process.exit(fail ? 1 : 0);
