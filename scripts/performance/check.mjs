import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const directory = resolve(process.env.PERF_OUTPUT || "artifacts.local/performance/after");
const budgets = JSON.parse(await readFile("performance-budget.json", "utf8"));
const rows = JSON.parse(await readFile(resolve(directory, "summary.json"), "utf8"));
const sitemap = await readFile("public/sitemap.xml", "utf8");
const paths =
  process.env.PERF_PATHS?.split(",") ||
  [...sitemap.matchAll(/<loc>([^<]+)/g)].map((m) => new URL(m[1]).pathname);
const errors = [];
const pending = [];
for (const path of paths) {
  for (const device of ["mobile", "desktop"]) {
    const row = rows.filter((item) => item.path === path && item.device === device).at(-1);
    if (!row) {
      errors.push(`${path} ${device}: audit missing`);
      continue;
    }
    const budget = budgets[device];
    if (row.error) errors.push(`${path} ${device}: ${JSON.stringify(row.error)}`);
    const limits = {
      lcpMs: budget.lcpMs,
      cls: budget.cls,
      ttfbMs: budget.ttfbMs,
      totalBytes: budget.pageBytes,
      requests: budget.requests,
      imageBytes: budget.imageBytes,
      totalJavaScriptGzipBytes: budgets.javascriptGzipBytes,
      inlineJavaScriptGzipBytes: budgets.inlineJavaScriptGzipBytes,
    };
    for (const [key, max] of Object.entries(limits)) {
      if (typeof row[key] !== "number" || row[key] > max)
        errors.push(`${path} ${device}: ${key} ${row[key] ?? "missing"}, limit ${max}`);
    }
    if (typeof row.score !== "number" || row.score < budget.lighthouse)
      errors.push(`${path} ${device}: Lighthouse ${row.score}, minimum ${budget.lighthouse}`);
    if (row.missingFiles?.length)
      errors.push(`${path} ${device}: gzip size unverified for ${row.missingFiles.join(", ")}`);
    if (row.externalJsTransferBytes > 0) {
      errors.push(
        `${path} ${device}: ${row.externalJsTransferBytes} third-party script transfer bytes require verified gzip accounting; local gzip total alone cannot pass the total JS budget`,
      );
    }
    // Transfer bytes include response headers and may use Brotli, gzip or no
    // compression. The build check separately enforces exact gzip JS size.
    if (row.renderBlockingRequests == null)
      pending.push(`${path} ${device}: render-blocking count missing`);
    else if (row.renderBlockingRequests > budgets.renderBlockingRequests)
      errors.push(`${path} ${device}: ${row.renderBlockingRequests} render-blocking requests`);
    if (row.inpMs == null)
      pending.push(
        `${path} ${device}: field INP unavailable; navigation Lighthouse cannot measure INP`,
      );
    else if (row.inpMs > budget.inpMs)
      errors.push(`${path} ${device}: INP ${row.inpMs} > ${budget.inpMs}`);
  }
}
await writeFile(
  resolve(directory, "budget-check.json"),
  JSON.stringify(
    {
      errors,
      pending,
      passedLabChecks: errors.length === 0,
      fieldInpVerified: !pending.some((item) => item.includes("INP")),
    },
    null,
    2,
  ),
);
console.log(
  `${rows.length} audit rows; ${errors.length} budget failures; ${pending.length} pending field/measurement checks.`,
);
if (errors.length) console.error(errors.join("\n"));
if (pending.length)
  console.log(
    "Field INP remains a separate RUM/CrUX release check. See budget-check.json for missing evidence.",
  );
if (errors.length || (process.argv.includes("--require-field-inp") && pending.length))
  process.exitCode = 1;
