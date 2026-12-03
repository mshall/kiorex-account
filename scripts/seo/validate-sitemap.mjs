#!/usr/bin/env node
// Sitemap and hreflang validator (no dependencies). Works on a running site or a built directory.
//   node scripts/seo/validate-sitemap.mjs --base https://kiorly.com [--host https://kiorly.com] [--pages 20]
//   node scripts/seo/validate-sitemap.mjs --dir apps/kiorly-site/dist --host https://kiorly.com --pages all
// Checks: sitemap index and shards parse; every <loc> is absolute https on the canonical host, unique, at most 50,000 per file; lastmod is a W3C date;
// every URL lists itself among its hreflang alternates, has x-default, and alternates are reciprocal (each alternate lists this URL back).
// With --pages: each page's <link rel=canonical> equals its loc, <html lang> matches its hreflang, robots meta is not noindex, and the head's
// hreflang set equals the sitemap's. Exit 1 on any issue. A non-indexable build (robots Disallow: /, no sitemap) is reported and exits 0 with --allow-noindex.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const flag = (k) => args.includes(k);
const base = opt("--base"); const dir = opt("--dir");
const host = (opt("--host") ?? base ?? "").replace(/\/+$/, "");
const pagesOpt = opt("--pages", "0");
if (!base && !dir) { console.error("give --base <url> or --dir <built site>"); process.exit(2); }
if (!host) { console.error("--host is required with --dir"); process.exit(2); }
const issues = [];
const bad = (where, msg) => issues.push(`${where}: ${msg}`);

/** Read a site path from the running site or the built directory (directory index for paths ending in /). */
async function get(path) {
  if (base) { const r = await fetch(base.replace(/\/+$/, "") + path, { redirect: "manual" }); return r.ok ? await r.text() : null; }
  let f = join(dir, path); if (path.endsWith("/")) f = join(f, "index.html");
  return existsSync(f) ? readFileSync(f, "utf8") : null;
}
const pathOf = (loc) => { const u = new URL(loc); return u.pathname + u.search; };
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
const W3C = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/;

const robots = await get("/robots.txt");
const root = await get("/sitemap.xml");
if (!root) {
  if (robots && /^Disallow:\s*\/\s*$/m.test(robots)) { console.log("non-indexable build: robots.txt disallows everything and there is no sitemap"); process.exit(flag("--allow-noindex") ? 0 : 1); }
  console.log("no /sitemap.xml"); process.exit(1);
}
if (robots && !new RegExp(`^Sitemap:\\s*${host.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/sitemap\\.xml\\s*$`, "m").test(robots)) bad("robots.txt", `no "Sitemap: ${host}/sitemap.xml" line`);

const urls = new Map(); // loc -> Map(hreflang -> href)
async function readUrlset(xml, where) {
  const blocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  if (blocks.length > 50000) bad(where, `${blocks.length} URLs (limit 50,000)`);
  if (Buffer.byteLength(xml) > 50 * 1024 * 1024) bad(where, "larger than 50 MB");
  for (const b of blocks) {
    const loc = decode(/<loc>([^<]+)<\/loc>/.exec(b)?.[1]?.trim() ?? "");
    if (!loc.startsWith(`${host}/`) && loc !== host) bad(where, `loc not on ${host}: ${loc}`);
    if (!/^https:\/\//.test(loc) && !flag("--allow-http")) bad(where, `loc not https: ${loc}`);
    if (urls.has(loc)) bad(where, `duplicate loc ${loc}`);
    const lm = /<lastmod>([^<]+)<\/lastmod>/.exec(b)?.[1]?.trim();
    if (lm && !W3C.test(lm)) bad(where, `lastmod not a W3C date: ${lm} (${loc})`);
    const alts = new Map([...b.matchAll(/<xhtml:link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"\s*\/>/g)].map((m) => [m[1], decode(m[2])]));
    urls.set(loc, alts);
  }
}
if (/<sitemapindex/.test(root)) {
  const shards = [...root.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1].trim()));
  if (!shards.length) bad("sitemap.xml", "index lists no shard");
  for (const s of shards) {
    if (!s.startsWith(`${host}/`)) { bad("sitemap.xml", `shard not on ${host}: ${s}`); continue; }
    const xml = await get(pathOf(s)); if (!xml) { bad("sitemap.xml", `shard not found: ${s}`); continue; }
    await readUrlset(xml, pathOf(s));
  }
} else await readUrlset(root, "/sitemap.xml");

for (const [loc, alts] of urls) {
  if (!alts.size) continue; // no hreflang on this URL: nothing to check
  if (![...alts.values()].includes(loc)) bad(loc, "its own URL is not among its hreflang alternates");
  if (!alts.has("x-default")) bad(loc, "no x-default alternate");
  for (const [lang, href] of alts) {
    if (lang === "x-default") continue;
    if (!/^[a-z]{2}(-[A-Za-z]{2})?$/.test(lang)) bad(loc, `bad hreflang code ${lang}`);
    const back = urls.get(href);
    if (back && ![...back.values()].includes(loc)) bad(loc, `not reciprocal: ${href} does not list it back`);
  }
}

const limit = pagesOpt === "all" ? Infinity : Number(pagesOpt) || 0;
let checked = 0;
for (const [loc, alts] of urls) {
  if (checked >= limit) break; checked++;
  const html = await get(pathOf(loc)); if (!html) { bad(loc, "page not found"); continue; }
  const head = html.slice(0, html.indexOf("</head>") + 1 || undefined);
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(head)?.[1];
  if (decode(canonical ?? "") !== loc) bad(loc, `canonical is ${canonical ?? "missing"}`);
  const robotsMeta = /<meta name="robots" content="([^"]+)"/.exec(head)?.[1] ?? "";
  if (/noindex/i.test(robotsMeta)) bad(loc, "listed in the sitemap but the page is noindex");
  const lang = /<html[^>]*\blang="([^"]+)"/.exec(html)?.[1];
  const self = [...alts].find(([, h]) => h === loc)?.[0];
  if (self && lang && self !== "x-default" && lang.toLowerCase().split("-")[0] !== self.split("-")[0]) bad(loc, `html lang ${lang} but hreflang ${self}`);
  const headAlts = new Map([...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], decode(m[2])]));
  if (alts.size && JSON.stringify([...headAlts].sort()) !== JSON.stringify([...alts].sort())) bad(loc, "the page's hreflang links differ from the sitemap's");
}

console.log(`${urls.size} URL(s) in the sitemap, ${checked} page(s) fetched, ${issues.length} issue(s)`);
for (const i of issues) console.log("  " + i);
process.exit(issues.length ? 1 : 0);
