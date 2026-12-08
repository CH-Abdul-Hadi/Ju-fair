import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Run only when baseline and optimized production previews are both stable.
// PERF_BEFORE_URL=http://localhost:8082 PERF_AFTER_URL=http://localhost:8081
// PERF_PATHS=/,/cn optional; default: every URL in the sitemap, both viewports.
const root = process.env.LIGHTHOUSE_ROOT || "C:/Users/adbul/AppData/Local/npm-cache/_npx/0f94ee7615faf582/node_modules";
const requireTools = createRequire(pathToFileURL(resolve(root, "visual.cjs")));
const { default: puppeteer } = await import(pathToFileURL(requireTools.resolve("puppeteer-core")));
const before = process.env.PERF_BEFORE_URL || "http://localhost:8082";
const after = process.env.PERF_AFTER_URL || "http://localhost:8081";
const output = resolve(process.env.PERF_VISUAL_OUTPUT || "artifacts.local/performance/visual");
const sitemap = await readFile("public/sitemap.xml", "utf8");
const paths = process.env.PERF_PATHS?.split(",") || [...sitemap.matchAll(/<loc>([^<]+)/g)].map((match) => new URL(match[1]).pathname);
const manifestSource = await readFile("src/lib/content/image-manifest.ts", "utf8");
const manifest = JSON.parse(manifestSource.match(/export const imageManifest = ([\s\S]+) as const;/)[1]);
const mediaPaths = Object.fromEntries(Object.entries(manifest).flatMap(([original, image]) => [image.src, ...[600, 1200].map((width) => original.replace(/\.[^.]+$/, `-${width}.webp`)), ...`${image.avif}, ${image.webp}`.split(",").map((part) => part.trim().split(" ")[0])].filter(Boolean).map((url) => [url, original])));
for (const [variant, original] of Object.entries(mediaPaths)) if (original === "/images/exhibitions-hero-mobile") mediaPaths[variant] = "/images/exhibitions-hero.jpg";
for (const [variant, original] of Object.entries(mediaPaths)) if (original === "/images/home-hero-mobile") mediaPaths[variant] = "/hero.webp";
let sharp;
try { sharp = createRequire(new URL("../../artifacts.local/performance/tools-media/tool.cjs", import.meta.url))("sharp"); } catch { /* Pixel artifacts remain available for visual review. */ }
await mkdir(output, { recursive: true });
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--no-first-run", "--disable-gpu"] });
const results = [];
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

async function capture(base, path, device, viewport, label) {
  const page = await browser.newPage();
  await page.bringToFront();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewport({ ...viewport, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  try {
    const response = await page.goto(new URL(path, base).href, { waitUntil: "networkidle2", timeout: 45000 });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.evaluate(async () => {
      // Trigger the real reveal/lazy-load behavior without suppressing animations.
      for (let y = 0; y < document.documentElement.scrollHeight; y += Math.max(200, innerHeight * 0.75)) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise((done) => setTimeout(done, 100));
      }
      await Promise.all([...document.images].map((img) => Promise.race([
        img.decode().catch(() => {}), new Promise((done) => setTimeout(done, 2500)),
      ])));
      await document.fonts.ready;
    });
    await pause(2500); // Longest existing count-up is 1800ms, reveal rail 1200ms.
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await pause(600); // Let sticky-header and finite entrance transitions finish.
    await page.evaluate(async () => {
      // Only stabilize loops (logo marquee/pulses), after normal entrances finish.
      for (const animation of document.getAnimations()) {
        if (animation.effect?.getTiming().iterations === Infinity) {
          animation.pause();
          await animation.ready;
          animation.currentTime = 0;
        }
      }
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
    });
    const snapshot = await page.evaluate((mediaPaths) => {
      const clean = (value) => value?.replace(/\s+/g, " ").trim() || "";
      const text = (element) => {
        const clone = element.cloneNode(true);
        for (const hidden of clone.querySelectorAll("noscript,script,style")) hidden.remove();
        return clean(clone.textContent);
      };
      const url = (value) => { if (!value) return ""; try { const u = new URL(value, location.href); return u.origin === location.origin ? u.pathname + u.search + u.hash : u.href; } catch { return value; } };
      const rect = (element) => { const r = element.getBoundingClientRect(); return { x: +r.x.toFixed(2), y: +(r.y + scrollY).toFixed(2), width: +r.width.toFixed(2), height: +r.height.toFixed(2) }; };
      const media = [];
      const painted = (element) => {
        const r = element.getBoundingClientRect();
        let left = Math.max(0, r.left), right = Math.min(innerWidth, r.right);
        let top = r.top + scrollY, bottom = r.bottom + scrollY;
        for (let parent = element.parentElement; parent && parent !== document.body && parent !== document.documentElement; parent = parent.parentElement) {
          const css = getComputedStyle(parent), box = parent.getBoundingClientRect();
          if (css.overflowX !== "visible") { left = Math.max(left, box.left); right = Math.min(right, box.right); }
          if (css.overflowY !== "visible") { top = Math.max(top, box.top + scrollY); bottom = Math.min(bottom, box.bottom + scrollY); }
        }
        return right > left && bottom > top;
      };
      for (const element of document.querySelectorAll("img, [style], .exhibitions-contact")) {
        const style = getComputedStyle(element);
        if (element instanceof HTMLImageElement) {
          media.push({ source: mediaPaths[url(element.currentSrc || element.src)] || url(element.currentSrc || element.src), alt: element.alt, rect: rect(element), fit: style.objectFit, position: style.objectPosition, naturalWidth: element.naturalWidth, naturalHeight: element.naturalHeight, loading: element.loading, decoded: element.complete && element.naturalWidth > 0, painted: painted(element) });
        } else {
          const background = style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
          if (background && !background[1].startsWith("data:")) media.push({ source: url(background[1]), alt: "", rect: rect(element), fit: style.backgroundSize.split(",").at(-1).trim(), position: style.backgroundPosition.split(",").at(-1).trim(), background: true });
        }
      }
      return {
        lang: document.documentElement.lang,
        title: document.title,
        text: clean(document.body.innerText),
        headings: [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((element) => ({ tag: element.tagName, text: clean(element.textContent), rect: rect(element), family: getComputedStyle(element).fontFamily, weight: getComputedStyle(element).fontWeight, size: getComputedStyle(element).fontSize })),
        links: [...document.querySelectorAll("a")].map((element) => ({ text: text(element), href: url(element.getAttribute("href")), target: element.target, rel: element.rel, label: element.getAttribute("aria-label"), rect: rect(element) })),
        forms: [...document.forms].map((form) => ({ action: url(form.getAttribute("action")), method: form.method, fields: [...form.elements].map((element) => ({ tag: element.tagName, name: element.name, type: element.type, required: element.required, disabled: element.disabled, placeholder: element.getAttribute("placeholder"), label: clean([...element.labels || []].map((label) => label.textContent).join(" ")), options: element.options ? [...element.options].map((option) => ({ value: option.value, text: clean(option.textContent) })) : undefined, rect: rect(element) })) })),
        layout: [...document.querySelectorAll("main,section,header,footer,button,[role=button],iframe")].map((element) => ({ tag: element.tagName, role: element.getAttribute("role"), text: element.matches("button,[role=button]") ? clean(element.textContent) : undefined, rect: rect(element) })),
        media,
        page: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, viewportWidth: innerWidth, viewportHeight: innerHeight },
      };
    }, mediaPaths);
    const name = `${path === "/" ? "home" : path.slice(1).replaceAll("/", "-")}-${device}`;
    const screenshot = resolve(output, `${name}-${label}.png`);
    await page.screenshot({ path: screenshot, fullPage: true });
    const result = { ...snapshot, status: response?.status(), errors, screenshot };
    await writeFile(resolve(output, `${name}-${label}.json`), JSON.stringify(result, null, 2));
    return result;
  } finally { await page.close(); }
}

function compare(a, b) {
  const differences = [];
  const check = (label, x, y) => { if (JSON.stringify(x) !== JSON.stringify(y)) differences.push({ field: label, before: x, after: y }); };
  for (const key of ["lang", "title", "text", "status", "errors", "page"]) check(key, a[key], b[key]);
  const noRect = (items) => items.map(({ rect, ...rest }) => rest);
  check("headings", noRect(a.headings), noRect(b.headings));
  check("links", noRect(a.links), noRect(b.links));
  check("forms", a.forms.map((f) => ({ ...f, fields: noRect(f.fields) })), b.forms.map((f) => ({ ...f, fields: noRect(f.fields) })));
  check("layout-content", noRect(a.layout), noRect(b.layout));
  // Image URLs/dimensions may change with responsive encoding. Content and crop must match.
  const normalizeMedia = (items) => items.map((m) => ({ source: m.source, alt: m.alt, fit: m.fit, position: m.position.replace("center top", "50% 0%").replace("top", "50% 0%") }));
  check("media-content-and-crop", normalizeMedia(a.media), normalizeMedia(b.media));
  for (const key of ["headings", "links", "layout", "media"]) {
    if (a[key].length !== b[key].length) continue;
    a[key].forEach((old, i) => {
      const next = b[key][i];
      for (const axis of ["x", "y", "width", "height"]) if (Math.abs(old.rect[axis] - next.rect[axis]) > 1) differences.push({ field: `${key}[${i}].${axis}`, before: old.rect[axis], after: next.rect[axis] });
    });
  }
  if (a.forms.length === b.forms.length) a.forms.forEach((form, formIndex) => {
    if (form.fields.length !== b.forms[formIndex].fields.length) return;
    form.fields.forEach((field, fieldIndex) => {
      for (const axis of ["x", "y", "width", "height"]) if (Math.abs(field.rect[axis] - b.forms[formIndex].fields[fieldIndex].rect[axis]) > 1) differences.push({ field: `forms[${formIndex}].fields[${fieldIndex}].${axis}`, before: field.rect[axis], after: b.forms[formIndex].fields[fieldIndex].rect[axis] });
    });
  });
  for (const key of ["before", "after"]) for (const media of (key === "before" ? a : b).media) if (media.decoded === false && media.painted !== false) differences.push({ field: `${key}.broken-image`, source: media.source });
  return differences;
}

try {
  for (const [device, viewport] of [["mobile", { width: 390, height: 844 }], ["desktop", { width: 1440, height: 1000 }]]) {
    if (process.env.PERF_DEVICES && !process.env.PERF_DEVICES.split(",").includes(device)) continue;
    for (const path of paths) {
      // Foreground sequential tabs let native lazy loading and animations run
      // identically; Chromium throttles background-tab rendering and observers.
      const a = await capture(before, path, device, viewport, "before");
      const b = await capture(after, path, device, viewport, "after");
      const differences = compare(a, b);
      let pixels;
      if (sharp && a.page.width === b.page.width && a.page.height === b.page.height) {
        const old = await sharp(a.screenshot).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        const next = await sharp(b.screenshot).removeAlpha().raw().toBuffer();
        let changed = 0, totalDelta = 0;
        const diff = Buffer.alloc(old.data.length);
        for (let i = 0; i < old.data.length; i += 3) {
          let max = 0;
          for (let channel = 0; channel < 3; channel++) { const delta = Math.abs(old.data[i + channel] - next[i + channel]); max = Math.max(max, delta); totalDelta += delta; }
          if (max > 24) { changed++; diff[i] = 255; } else { diff[i] = diff[i + 1] = diff[i + 2] = Math.round((old.data[i] + old.data[i + 1] + old.data[i + 2]) / 9); }
        }
        const name = `${path === "/" ? "home" : path.slice(1).replaceAll("/", "-")}-${device}`;
        const diffPath = resolve(output, `${name}-diff.png`);
        await sharp(diff, { raw: old.info }).png().toFile(diffPath);
        pixels = { changedFractionAbove24: changed / (old.info.width * old.info.height), meanChannelDelta: totalDelta / old.data.length, diffPath, note: "Compression creates expected pixel differences; inspect image regions before classifying failures." };
      }
      results.push({ path, device, differences, pixels, screenshots: { before: a.screenshot, after: b.screenshot } });
      await writeFile(resolve(output, "comparison.json"), JSON.stringify(results, null, 2));
      console.log(`${path} ${device}: ${differences.length} DOM/layout differences; pixel fraction ${pixels?.changedFractionAbove24 ?? "not compared"}`);
    }
  }
} finally { await browser.close(); }
if (results.some((result) => result.differences.length)) process.exitCode = 1;
