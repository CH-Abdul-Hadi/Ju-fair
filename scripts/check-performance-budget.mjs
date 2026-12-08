import { access, readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve, dirname, extname } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import ts from "typescript";

const budget = JSON.parse(await readFile("performance-budget.json", "utf8"));
const vercelBuild = process.env.NITRO_PRESET?.startsWith("vercel") || process.env.VERCEL === "1";

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

// Known build layouts: nitro's default (.output), Vercel (.vercel/output) and
// the Lovable sandbox, where @lovable.dev/vite-tanstack-config writes dist/.
const layouts = [
  { output: ".output", public: "public", server: "server" },
  { output: ".vercel/output", public: "static", server: "functions" },
  { output: "dist", public: "client", server: "server" },
];
if (vercelBuild) layouts.unshift(layouts.splice(1, 1)[0]);

// Explicit paths and CI runs are strict: missing output is an error there.
// Elsewhere (e.g. Lovable's sandbox build) an unrecognised layout only warns,
// so the budget check can never block a publish it cannot measure.
const explicit =
  process.env.PERFORMANCE_OUTPUT ||
  process.env.PERFORMANCE_PUBLIC_DIR ||
  process.env.PERFORMANCE_SERVER_DIR;
const strict = Boolean(explicit) || process.env.CI === "true";

let layout;
if (process.env.PERFORMANCE_OUTPUT) {
  layout = layouts.find(
    (item) => resolve(item.output) === resolve(process.env.PERFORMANCE_OUTPUT),
  ) ?? { ...layouts[0], output: process.env.PERFORMANCE_OUTPUT };
} else {
  for (const item of layouts) {
    if (await exists(resolve(item.output, item.public))) {
      layout = item;
      break;
    }
  }
  layout ??= layouts[0];
}
const output = resolve(layout.output);
const publicDir = resolve(process.env.PERFORMANCE_PUBLIC_DIR || resolve(output, layout.public));
const serverDir = resolve(process.env.PERFORMANCE_SERVER_DIR || resolve(output, layout.server));

if (!strict && !((await exists(publicDir)) && (await exists(serverDir)))) {
  console.warn(
    `Skipping build budgets: no build output at ${publicDir}. Run performance:budget after a build to check them.`,
  );
  process.exit(0);
}
const errors = [];
const cache = new Map();

async function findManifest(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isFile() && /^_tanstack-start-manifest.*\.mjs$/.test(entry.name)) return path;
    if (entry.isDirectory()) {
      const match = await findManifest(path);
      if (match) return match;
    }
  }
}

async function asset(url) {
  const path = resolve(publicDir, `.${url}`);
  if (cache.has(path)) return cache.get(path);
  const source = await readFile(path);
  const item = { url, bytes: source.length, gzipBytes: gzipSync(source).length, imports: [] };
  cache.set(path, item);
  if (extname(path) === ".js") {
    const ast = ts.createSourceFile(
      path,
      source.toString(),
      ts.ScriptTarget.Latest,
      false,
      ts.ScriptKind.JS,
    );
    for (const statement of ast.statements) {
      if (
        (ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) &&
        statement.moduleSpecifier
      ) {
        const specifier = statement.moduleSpecifier.text;
        if (!specifier.startsWith(".")) continue;
        const dependency = resolve(dirname(path), specifier);
        const relative = dependency.slice(publicDir.length).replaceAll("\\", "/");
        item.imports.push(relative);
      }
    }
  }
  return item;
}

async function closure(urls, visited = new Set()) {
  for (const url of urls) {
    if (!url.startsWith("/assets/") || visited.has(url)) continue;
    visited.add(url);
    const item = await asset(url);
    await closure(item.imports, visited);
  }
  return visited;
}

await access(publicDir);
const manifestPath = await findManifest(serverDir);
if (!manifestPath) {
  if (strict) throw new Error("Cannot verify initial route budgets: TanStack manifest missing.");
  console.warn(`Skipping build budgets: no TanStack manifest under ${serverDir}.`);
  process.exit(0);
}
const { tsrStartManifest } = await import(pathToFileURL(manifestPath).href);
const manifest = tsrStartManifest();
const root = manifest.routes.__root__;
const pages = [];
for (const [route, data] of Object.entries(manifest.routes)) {
  if (route === "__root__") continue;
  const initial = await closure([
    ...(root.preloads || []),
    ...(data.preloads || []),
    ...(root.css || []),
    ...(data.css || []),
    ...(root.scripts || []).map((script) => script.attrs?.src).filter(Boolean),
  ]);
  const assets = await Promise.all([...initial].map(asset));
  const javascriptGzipBytes = assets
    .filter((file) => file.url.endsWith(".js"))
    .reduce((sum, file) => sum + file.gzipBytes, 0);
  const cssGzipBytes = assets
    .filter((file) => file.url.endsWith(".css"))
    .reduce((sum, file) => sum + file.gzipBytes, 0);
  const page = {
    route,
    javascriptGzipBytes,
    cssGzipBytes,
    assetRequests: assets.length,
    assets: [...initial],
  };
  pages.push(page);
  // Reserve the separately enforced inline-script allowance at build time.
  // The browser check verifies actual external + inline bytes, not this estimate.
  const javascriptWithInlineReserve = javascriptGzipBytes + budget.inlineJavaScriptGzipBytes;
  if (javascriptWithInlineReserve > budget.javascriptGzipBytes) {
    errors.push(
      `${route}: JavaScript ${javascriptGzipBytes} + inline reserve ${budget.inlineJavaScriptGzipBytes} > ${budget.javascriptGzipBytes}`,
    );
  }
  if (cssGzipBytes > budget.cssGzipBytes)
    errors.push(`${route}: cssGzipBytes ${cssGzipBytes} > ${budget.cssGzipBytes}`);
}

// Originals remain available for social cards and existing URLs; only the
// generated responsive assets are subject to the per-image delivery budget.
const optimizedDir = resolve(publicDir, "media");
try {
  for (const entry of await readdir(optimizedDir)) {
    if (!/\.(avif|webp)$/.test(entry)) continue;
    const bytes = (await readFile(resolve(optimizedDir, entry))).length;
    if (bytes > budget.optimizedImageBytes)
      errors.push(`${entry}: ${bytes} image bytes > ${budget.optimizedImageBytes}`);
  }
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
await mkdir("artifacts.local/performance", { recursive: true });
await writeFile(
  "artifacts.local/performance/build-budget.json",
  JSON.stringify({ output, publicDir, serverDir, budget, pages, errors }, null, 2),
);
console.table(
  pages.map(({ route, javascriptGzipBytes, cssGzipBytes }) => ({
    route,
    "JS gzip KB": (javascriptGzipBytes / 1000).toFixed(1),
    "CSS gzip KB": (cssGzipBytes / 1000).toFixed(1),
  })),
);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    "Build budgets passed. Run performance:measure and performance:check for browser delivery and lab metrics; field INP requires RUM.",
  );
}
