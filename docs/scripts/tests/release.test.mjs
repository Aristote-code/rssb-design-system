// Version, changelog and status: the system's version has one source (the root package.json), the
// docs show it, CHANGELOG.md and RELEASING.md exist and agree with it, the sidebar and the page header
// show a badge for every component that is not approved (and nothing for approved ones), and the
// Status and Changelog pages are generated from spec-meta and CHANGELOG.md, with markdown twins.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { DOCS, ROOT, base, check, components, done, loadPlaywright, open, section } from "./_lib.mjs";

const VERSION = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8")).version;
const read = (...p) => readFileSync(path.join(...p), "utf8");

section("ONE VERSION");
check(/RSSB_VERSION: version/.test(read(DOCS, "next.config.ts")) && /readFileSync\(path\.join\(__dirname, "\.\.", "package\.json"\)/.test(read(DOCS, "next.config.ts")), "next.config.ts passes the root package.json version to the site");
check(/version: `v\$\{process\.env\.RSSB_VERSION\}`/.test(read(DOCS, "lib", "nav.ts")), "SITE.version (lib/nav.ts) reads it; no hand-typed version");
check(/VERSION = JSON\.parse\(readFileSync\(path\.join\(ROOT, "package\.json"\)/.test(read(ROOT, "checker", "src", "version.mjs")), "the rssb tool reads the same version (checker/src/version.mjs)");
const log = existsSync(path.join(ROOT, "CHANGELOG.md")) ? read(ROOT, "CHANGELOG.md") : "";
const releases = [...log.matchAll(/^## \[([^\]]+)\](?: - (\d{4}-\d{2}-\d{2}))?/gm)].map((m) => ({ version: m[1], date: m[2] }));
check(releases[0]?.version === "Unreleased", `CHANGELOG.md starts with [Unreleased] (${releases[0]?.version})`);
const latest = releases.find((r) => r.version !== "Unreleased");
check(latest?.version === VERSION && !!latest.date, `the newest release in CHANGELOG.md is the root package.json version, dated (${latest?.version} - ${latest?.date}; package ${VERSION})`);
const rel = existsSync(path.join(ROOT, "RELEASING.md")) ? read(ROOT, "RELEASING.md") : "";
check(["CHANGELOG.md", "package.json", "npm run verify", "git tag vX.Y.Z", "git push origin vX.Y.Z", "Breaking", "Deprecat"].every((w) => rel.includes(w)), "RELEASING.md gives the steps (changelog, version, verify, commit, tag, push), what is breaking and how deprecation works");

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();

section("VERSION LABEL");
{
  const { ctx, page } = await open(browser, "/introduction");
  const label = await page.evaluate(() => [...document.querySelectorAll("span")].map((s) => s.textContent.trim()).find((t) => /^v\d+\.\d+\.\d+$/.test(t)));
  check(label === `v${VERSION}`, `the sidebar shows the version v${VERSION} (${label})`);
  const started = await page.evaluate(() => {
    const g = document.querySelector('[data-nav-group="getting-started"]');
    return [...(g?.querySelectorAll("a") ?? [])].map((a) => a.getAttribute("href"));
  });
  check(started.join(" ") === "/introduction /installation /status /changelog", `Getting started: Introduction, Installation, Status, Changelog (${started.join(" ")})`);
  await ctx.close();
}

section("STATUS IN THE SIDEBAR AND PAGE HEADER");
// Components with a built page (Icon's page is /foundations/icons); the Status page lists all of them.
const listed = components().filter(({ meta }) => typeof meta.page === "string" && existsSync(path.join(DOCS, "app", ...meta.page.split("/").filter(Boolean), "page.tsx")));
const all = listed.filter(({ meta }) => meta.page.startsWith("/components/"));
const notApproved = all.filter(({ meta }) => (meta.status ?? "draft") !== "approved");
check(notApproved.length > 0, `at least one component is not approved, so the badge is tested (${notApproved.map((c) => c.id).join(", ")})`);
{
  const { ctx, page } = await open(browser, "/components/button");
  // The desktop sidebar only (the mobile drawer holds the same nav).
  const badges = await page.evaluate(() =>
    [...(document.querySelector('nav[aria-label="Documentation"]')?.querySelectorAll("a") ?? [])]
      .filter((a) => a.querySelector("[data-doc-status]"))
      .map((a) => ({ href: a.getAttribute("href"), status: a.querySelector("[data-doc-status]").getAttribute("data-doc-status"), text: a.querySelector("[data-doc-status]").textContent.trim(), rssb: a.querySelector("[data-doc-status]").getAttribute("data-rssb"), size: a.querySelector("[data-doc-status]").getAttribute("data-size") })),
  );
  const want = notApproved.map(({ meta }) => `${meta.page}:${meta.status}`).sort().join(" ");
  check(badges.map((b) => `${b.href}:${b.status}`).sort().join(" ") === want, `the sidebar badges exactly the components that are not approved (${badges.map((b) => b.href).join(", ")})`);
  check(badges.every((b) => b.rssb === "badge" && b.size === "sm"), "each is the RSSB Badge at sm");
  check(badges.filter((b) => b.status === "draft").every((b) => b.text === "Draft"), "a draft reads Draft");
  const header = await page.evaluate(() => [...document.querySelectorAll("header")].find((h) => h.querySelector("h1"))?.querySelector("[data-doc-status]") != null);
  check(!header, "an approved component's header shows no status");
  await ctx.close();
}
for (const { meta } of notApproved) {
  const { ctx, page } = await open(browser, meta.page);
  const h = await page.evaluate(() => {
    const header = [...document.querySelectorAll("header")].find((h) => h.querySelector("h1"));
    const row = header?.querySelector("h1")?.parentElement;
    return { badge: row?.querySelector("[data-rssb=badge][data-doc-status]")?.textContent.trim(), line: header?.querySelector("p[data-doc-status]")?.textContent.trim() };
  });
  check(h.badge === (meta.status === "draft" ? "Draft" : h.badge) && !!h.badge, `${meta.page}: the badge sits beside the title (${h.badge})`);
  if (meta.status === "draft") check(h.line === "Draft: not for products until it is approved.", `${meta.page}: one line under the title (${h.line})`);
  const md = await (await fetch(`${base}${meta.page}.md`)).text();
  check(md.includes(`**Status:** \`${meta.status}\``), `${meta.page}.md names the status`);
  await ctx.close();
}

section("STATUS PAGE");
{
  const nav = read(DOCS, "lib", "nav.ts");
  const guides = [...nav.matchAll(/href: "(\/components\/[\w-]+)",\s*group: "(\w+)"/g)].length;
  const { ctx, page } = await open(browser, "/status");
  const rows = await page.evaluate(() => {
    const t = document.querySelector('[aria-label="Every component and pattern with its status"] table');
    return [...(t?.querySelectorAll("tbody tr") ?? [])].map((tr) => ({ href: tr.querySelector("a")?.getAttribute("href"), status: tr.querySelector("[data-doc-status]")?.getAttribute("data-doc-status") }));
  });
  check(rows.length === listed.length + guides && guides > 0, `one row per component and pattern (${rows.length}; ${listed.length} components with a page + ${guides} patterns, guides and messages)`);
  const wrong = listed.filter(({ meta }) => rows.find((r) => r.href === meta.page)?.status !== (meta.status ?? "draft")).map(({ id }) => id);
  check(!wrong.length, "each component's status is its spec-meta status", wrong);
  const md = await (await fetch(`${base}/status.md`)).text();
  check(notApproved.every(({ meta }) => md.includes(`(${meta.page}.md) |`) && md.includes(`\`${meta.status}\` |`)), "/status.md lists the status of each component as a value");
  await ctx.close();
}

section("CHANGELOG PAGE");
{
  const { ctx, page } = await open(browser, "/changelog");
  const heads = await page.evaluate(() => [...document.querySelectorAll("main h2, article h2")].map((h) => h.textContent.trim()));
  const want = releases.map((r) => (r.date ? `${r.version} · ${r.date}` : r.version));
  check(JSON.stringify(heads.filter((h) => want.includes(h))) === JSON.stringify(want), `one heading per release in CHANGELOG.md, in its order (${want.join(" | ")})`);
  const items = (log.match(/^- /gm) ?? []).length;
  const lis = await page.evaluate(() => document.querySelectorAll(".prose-ul li").length);
  check(lis === items, `every change line of the file is on the page (${lis} of ${items})`);
  const md = await (await fetch(`${base}/changelog.md`)).text();
  check(want.every((w) => md.includes(`## ${w}`)), "/changelog.md has every release");
  await ctx.close();
}

section("LLMS.TXT");
{
  const llms = await (await fetch(`${base}/llms.txt`)).text();
  check(llms.includes("(/status.md)") && llms.includes("(/changelog.md)") && llms.includes(`Version v${VERSION}.`), "llms.txt lists Status and Changelog and names the version");
}

await browser.close();
done("release");
