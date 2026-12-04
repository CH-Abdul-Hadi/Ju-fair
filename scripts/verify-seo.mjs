/**
 * Read-only SEO audit of the rendered site and its server-rendered HTML.
 * Run a local server, then: SEO_BASE_URL=http://localhost:8081 node scripts/verify-seo.mjs
 * Requires Playwright and Chromium; never submits forms or contacts external services.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";

const base = new URL(process.env.SEO_BASE_URL || "http://127.0.0.1:8081");
const output = resolve("tmp/seo");
const report = {
  generatedAt: new Date().toISOString(),
  baseUrl: base.href,
  scope: "Local SSR, browser DOM parsing, local assets and internal links; no search-engine submission or live ranking claims.",
  exclusions: ["Upcoming Exhibitions and its Chinese counterpart are unchanged at the user's request; findings are recorded as waived."],
  pages: [],
  assets: [],
  internalLinks: [],
  issues: [],
};
const waived = (path) => /^\/(?:cn\/)?upcoming-exhibitions\/?$/.test(path);
function issue(path, check, message, severity = "error") {
  report.issues.push({ path, check, message, severity: waived(path) ? "waived" : severity });
}
async function get(path, options = {}) {
  return fetch(new URL(path, base), { signal: AbortSignal.timeout(30000), ...options });
}
const browser = await chromium.launch({ headless: true, channel: process.env.SEO_BROWSER_CHANNEL || "chrome" });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
// Parse fetched HTML without running its scripts or fetching embedded third parties.
await context.route("**/*", (route) => route.abort());
const parser = await context.newPage();
const assets = new Map();
const links = new Map();
function asset(url, page, kind) {
  if (!url || url.startsWith("data:")) return;
  let parsed;
  try { parsed = new URL(url, productionOrigin); } catch { issue(page, "image-url", url); return; }
  if (parsed.origin !== productionOrigin && parsed.origin !== base.origin) return;
  const key = parsed.pathname + parsed.search;
  const item = assets.get(key) ?? { path: key, references: [] };
  item.references.push({ page, kind });
  assets.set(key, item);
}
let productionOrigin;
try {
  const sitemapResponse = await get("/sitemap.xml");
  if (sitemapResponse.status !== 200) throw new Error(`Sitemap returned ${sitemapResponse.status}`);
  const sitemap = await sitemapResponse.text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (!urls.length) throw new Error("No sitemap URLs found");
  productionOrigin = new URL(urls[0]).origin;
  report.productionOrigin = productionOrigin;
  if (new Set(urls).size !== urls.length) issue("/sitemap.xml", "duplicate-urls", "Duplicate sitemap entries");
  const robots = await get("/robots.txt");
  const robotsText = await robots.text();
  if (robots.status !== 200 || !robotsText.includes(`${productionOrigin}/sitemap.xml`)) {
    issue("/robots.txt", "robots-sitemap", "robots.txt must be available and reference the production sitemap");
  }
  if (/Disallow:\s*\/\s*(?:\r?\n|$)/i.test(robotsText)) issue("/robots.txt", "robots-block", "Sitewide crawl block found");

  for (const url of urls) {
    const path = new URL(url).pathname;
    console.log(`Checking ${path}`);
    const response = await get(path, { redirect: "manual" });
    if (response.status !== 200) issue(path, "status", `Expected 200, received ${response.status}`);
    const html = await response.text();
    const data = await parser.evaluate(({ html }) => {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const all = (selector) => [...doc.querySelectorAll(selector)];
      const text = (node) => node?.textContent?.replace(/\s+/g, " ").trim() ?? "";
      const meta = (name) => all(`meta[name="${name}"], meta[property="${name}"]`).map((node) => node.getAttribute("content"));
      const schemaErrors = [];
      const schema = all('script[type="application/ld+json"]').flatMap((node) => {
        try { const value = JSON.parse(node.textContent); return value["@graph"] ?? [value]; }
        catch (error) { schemaErrors.push(error.message); return []; }
      });
      const breadcrumb = doc.querySelector('nav[aria-label="Breadcrumb"], nav[aria-label="面包屑导航"]');
      return {
        title: text(doc.querySelector("title")), titleCount: all("title").length,
        descriptions: meta("description"), lang: doc.documentElement.lang,
        headings: all("main h1, main h2, main h3, main h4, main h5, main h6").map((node) => ({ level: Number(node.tagName[1]), text: text(node) })),
        statistics: all("main .text-stat").map(text),
        canonicals: all('link[rel="canonical"]').map((node) => node.getAttribute("href")),
        alternates: all('link[rel="alternate"][hreflang]').map((node) => ({ lang: node.getAttribute("hreflang"), href: node.getAttribute("href") })),
        og: { title: meta("og:title"), description: meta("og:description"), url: meta("og:url"), image: meta("og:image"), type: meta("og:type") },
        twitterCard: meta("twitter:card"), googleVerification: meta("google-site-verification"), robots: meta("robots"),
        schema, schemaErrors,
        breadcrumb: breadcrumb ? { current: text(breadcrumb.querySelector('li[aria-current="page"]')), home: text(breadcrumb.querySelector("a")), homeHref: breadcrumb.querySelector("a")?.getAttribute("href") } : null,
        images: all("img").map((node) => ({ src: node.getAttribute("src"), alt: node.getAttribute("alt"), width: node.getAttribute("width"), height: node.getAttribute("height"), loading: node.getAttribute("loading"), srcset: node.getAttribute("srcset") })),
        sourceSets: all("source[srcset]").map((node) => node.getAttribute("srcset")),
        links: all("a[href]").map((node) => ({ href: node.getAttribute("href"), text: text(node), ariaLabel: node.getAttribute("aria-label") })),
        ids: all("[id]").map((node) => node.id),
      };
    }, { html });
    const entry = { path, url, status: response.status, ...data };
    report.pages.push(entry);
    const h1s = data.headings.filter((heading) => heading.level === 1);
    if (h1s.length !== 1) issue(path, "h1-count", `Expected one H1, found ${h1s.length}`);
    let previous = 0;
    for (const heading of data.headings) {
      if (!heading.text) issue(path, "empty-heading", `Empty H${heading.level}`);
      if (heading.level > previous + 1) issue(path, "heading-order", `H${previous} jumps to H${heading.level}: ${heading.text}`);
      previous = heading.level;
    }
    if (data.titleCount !== 1 || !data.title) issue(path, "title", `Expected one nonempty title, found ${data.titleCount}`);
    if (data.descriptions.length !== 1 || !data.descriptions[0]) issue(path, "description", "Expected one nonempty description");
    const chinese = path === "/cn" || path.startsWith("/cn/");
    const englishPath = chinese ? path.slice(3) || "/" : path;
    if (englishPath === "/" && !h1s[0]?.text.startsWith("JU Fair Global")) {
      issue(path, "homepage-brand", "Homepage H1 must start with JU Fair Global in both languages");
    }
    if (englishPath === "/experience" && data.statistics.some((value) => /^\$?0(?:[+M]|$)/.test(value))) {
      issue(path, "ssr-statistics", "Animated achievement counters expose zero placeholders in server HTML");
    }
    const expectedEn = `${productionOrigin}${englishPath}`;
    const expectedCn = `${productionOrigin}/cn${englishPath === "/" ? "" : englishPath}`;
    if (data.lang !== (chinese ? "zh-Hans" : "en")) issue(path, "html-lang", `Unexpected document language ${data.lang}`);
    if (data.canonicals.length !== 1 || data.canonicals[0] !== url) issue(path, "canonical", `Expected ${url}; found ${data.canonicals.join(", ")}`);
    const expectedAlternates = { en: expectedEn, "zh-CN": expectedCn, "x-default": expectedEn };
    for (const [lang, href] of Object.entries(expectedAlternates)) {
      const matches = data.alternates.filter((alternate) => alternate.lang === lang);
      if (matches.length !== 1 || matches[0].href !== href) issue(path, "hreflang", `Expected one ${lang} alternate pointing to ${href}`);
    }
    if (data.alternates.length !== 3) issue(path, "hreflang-count", `Expected three alternates, found ${data.alternates.length}`);
    if (!data.googleVerification.some(Boolean)) issue(path, "google-verification", "Google verification token absent");
    if (data.robots.some((value) => /noindex|nofollow/i.test(value))) issue(path, "robots-meta", "Indexable sitemap page has noindex/nofollow");
    for (const key of ["title", "description", "url", "image"]) {
      if (data.og[key].length !== 1 || !data.og[key][0]) issue(path, "open-graph", `Expected one og:${key}`);
    }
    if (data.og.url[0] !== url) issue(path, "open-graph-url", "og:url does not match canonical");
    if (!data.twitterCard.includes("summary_large_image")) issue(path, "twitter-card", "Missing large-image card");
    for (const error of data.schemaErrors) issue(path, "schema-json", error);
    const nodes = (type) => data.schema.filter((node) => [node["@type"]].flat().includes(type));
    for (const type of ["Organization", "WebSite"]) {
      const matches = nodes(type);
      if (matches.length !== 1) issue(path, "schema-count", `Expected one ${type}, found ${matches.length}`);
      else if (matches[0].name !== "JU Fair Global") issue(path, "schema-brand", `${type} name is ${matches[0].name}`);
    }
    const webPages = data.schema.filter((node) => /(?:Web|About|Contact|FAQ)Page/.test(String(node["@type"])));
    if (webPages.length !== 1 || webPages[0].name !== data.title || webPages[0].description !== data.descriptions[0] || webPages[0].url !== url) {
      issue(path, "schema-webpage", "WebPage must occur once and match title, description and canonical");
    }
    const ids = data.schema.map((node) => node["@id"]).filter(Boolean);
    if (ids.length !== new Set(ids).size) issue(path, "schema-ids", "Duplicate entity @id");
    const crumbs = nodes("BreadcrumbList");
    if (englishPath !== "/") {
      if (crumbs.length !== 1) issue(path, "breadcrumb-schema", `Expected one BreadcrumbList, found ${crumbs.length}`);
      if (!data.breadcrumb) issue(path, "breadcrumb-visible", "No visible breadcrumb navigation");
      else if (crumbs.length === 1) {
        const items = crumbs[0].itemListElement ?? [];
        const home = chinese ? `${productionOrigin}/cn` : `${productionOrigin}/`;
        if (items.length !== 2 || items[0].name !== data.breadcrumb.home || items[1].name !== data.breadcrumb.current || items[0].item !== home || items[1].item !== url) {
          issue(path, "breadcrumb-match", "Visible breadcrumb and schema labels/URLs disagree");
        }
      }
    } else if (crumbs.length || data.breadcrumb) issue(path, "home-breadcrumb", "Homepage should not need a breadcrumb");
    if (englishPath === "/services" && nodes("Service").length !== 4) issue(path, "service-schema", "Services page must describe four services");
    if (englishPath === "/faqs" && nodes("FAQPage").length !== 1) issue(path, "faq-schema", "Existing FAQ schema must be preserved");
    for (const image of data.images) {
      asset(image.src, path, "img");
      if (image.alt === null) issue(path, "image-alt", `Missing alt attribute: ${image.src}`);
      if (image.alt === "") issue(path, "decorative-image", `Empty alt: ${image.src}; review whether decorative`, "info");
      if (!(Number(image.width) > 0 && Number(image.height) > 0)) issue(path, "image-dimensions", `Missing intrinsic width/height: ${image.src}`, "warning");
      if (/logo_(?:white|dark)\.png/.test(image.src ?? "") && image.alt !== "JU Fair Global") issue(path, "logo-alt", `Logo alt should identify JU Fair Global: ${image.alt}`);
    }
    for (const srcset of [...data.sourceSets, ...data.images.map((image) => image.srcset)].filter(Boolean)) {
      for (const candidate of srcset.split(",")) asset(candidate.trim().split(/\s+/)[0], path, "srcset");
    }
    for (const image of data.og.image) asset(image, path, "og:image");
    for (const org of nodes("Organization")) asset(org.logo?.url, path, "schema-logo");
    for (const link of data.links) {
      let target;
      try { target = new URL(link.href, url); } catch { issue(path, "link-url", `Invalid URL: ${link.href}`); continue; }
      if (target.origin !== productionOrigin && target.origin !== base.origin) continue;
      const key = target.pathname + target.search;
      const item = links.get(key) ?? { path: key, references: [] };
      item.references.push({ page: path, hash: target.hash, text: link.text });
      links.set(key, item);
      if (/^(?:read more|learn more|click here)$/i.test(link.text)) issue(path, "link-text", `Vague visible anchor: ${link.text}`);
    }
  }

  for (const field of ["title", "description"]) {
    const seen = new Map();
    for (const page of report.pages) {
      const value = field === "title" ? page.title : page.descriptions[0];
      if (seen.has(value)) issue(page.path, `duplicate-${field}`, `Same ${field} as ${seen.get(value)}`);
      else seen.set(value, page.path);
    }
  }
  const pageByUrl = new Map(report.pages.map((page) => [page.url, page]));
  for (const page of report.pages) {
    for (const alternate of page.alternates.filter((entry) => entry.lang !== "x-default")) {
      const target = pageByUrl.get(alternate.href);
      if (!target || !target.alternates.some((entry) => entry.href === page.url)) issue(page.path, "hreflang-reciprocal", `Missing reciprocal alternate from ${alternate.href}`);
    }
  }

  for (const item of links.values()) {
    const known = report.pages.find((page) => page.path === item.path);
    let status = known?.status;
    let ids = known?.ids;
    if (!known) {
      const response = await get(item.path);
      status = response.status;
      const html = await response.text();
      ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    }
    report.internalLinks.push({ path: item.path, status, referenceCount: item.references.length });
    for (const reference of item.references) {
      if (status !== 200) issue(reference.page, "broken-internal-link", `${item.path} returns ${status}`);
      if (reference.hash && !ids.includes(decodeURIComponent(reference.hash.slice(1)))) issue(reference.page, "broken-anchor", `Missing target ${item.path}${reference.hash}`);
    }
  }

  for (const item of assets.values()) {
    const response = await get(item.path);
    const type = response.headers.get("content-type") ?? "";
    const entry = { ...item, status: response.status, contentType: type };
    if (response.status !== 200 || !type.startsWith("image/")) {
      for (const reference of item.references) issue(reference.page, "broken-image", `${item.path} returned ${response.status} ${type}`);
    } else {
      const bytes = Buffer.from(await response.arrayBuffer());
      entry.bytes = bytes.length;
      entry.dimensions = await parser.evaluate(async (dataUrl) => {
        const image = new Image();
        image.src = dataUrl;
        try { await image.decode(); return { width: image.naturalWidth, height: image.naturalHeight }; }
        catch { return null; }
      }, `data:${type};base64,${bytes.toString("base64")}`);
      if (!entry.dimensions) for (const reference of item.references) issue(reference.page, "image-decode", `Cannot decode ${item.path}`);
      if (item.references.some((reference) => reference.kind === "schema-logo") && entry.dimensions?.width !== entry.dimensions?.height) issue("/", "schema-logo", `${item.path} is not square`);
    }
    report.assets.push(entry);
  }

  const notFound = await get("/__seo_verification_missing_page__", { redirect: "manual" });
  report.notFoundStatus = notFound.status;
  if (notFound.status !== 404) issue("/__seo_verification_missing_page__", "404-status", `Expected 404, received ${notFound.status}`);
  report.legacyRedirects = [];
  for (const [path, expected] of [["/about?lang=cn", "/cn/about"], ["/services?lang=en", "/services"]]) {
    const response = await get(path, { redirect: "manual" });
    const location = response.headers.get("location");
    report.legacyRedirects.push({ path, status: response.status, location });
    if (response.status !== 301 || new URL(location || "/", base).pathname !== expected) issue(path, "legacy-redirect", `Expected 301 to ${expected}, received ${response.status} to ${location}`);
  }
} catch (error) {
  issue("/", "audit-execution", error.stack || error.message);
} finally {
  await browser.close();
  report.summary = {
    pages: report.pages.length, assets: report.assets.length, internalTargets: report.internalLinks.length,
    errors: report.issues.filter((issue) => issue.severity === "error").length,
    warnings: report.issues.filter((issue) => issue.severity === "warning").length,
    waived: report.issues.filter((issue) => issue.severity === "waived").length,
  };
  await mkdir(output, { recursive: true });
  await writeFile(resolve(output, "verification.json"), JSON.stringify(report, null, 2));
  const metadata = report.pages.map((page) => ({ path: page.path, title: page.title, description: page.descriptions[0], h1: page.headings.filter((heading) => heading.level === 1).map((heading) => heading.text), canonical: page.canonicals[0], alternates: page.alternates }));
  await writeFile(resolve(output, "metadata.json"), JSON.stringify(metadata, null, 2));
  const csv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  await writeFile(resolve(output, "metadata.csv"), ["Path,Title,Description,H1,Canonical", ...metadata.map((row) => [row.path, row.title, row.description, row.h1.join(" | "), row.canonical].map(csv).join(","))].join("\n"));
  console.log(JSON.stringify(report.summary, null, 2));
  console.log(`Reports saved under ${output}`);
  if (report.summary.errors) process.exitCode = 1;
}
