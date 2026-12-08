import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Run against a production build with a dummy VITE_WEB3FORMS_KEY. All POSTs
// are intercepted locally; this check must never submit a real enquiry.
const root =
  process.env.PLAYWRIGHT_ROOT ||
  "C:/Users/adbul/AppData/Local/npm-cache/_npx/7f247fe68897bd79/node_modules/playwright";
const { chromium } = await import(pathToFileURL(resolve(root, "index.mjs")));
const base = process.env.PERF_BASE_URL || "http://127.0.0.1:8087";
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
let requests = 0;
let release;
const failureGate = new Promise((resolve) => {
  release = resolve;
});
await context.route("https://api.web3forms.com/**", async (route) => {
  requests++;
  const payload = route.request().postDataBuffer().toString();
  for (const text of [
    "QA Example",
    "qa@example.com",
    "QA draft only",
    "EDRR China Expo 2027",
    "Speak",
  ])
    assert.ok(payload.includes(text), `missing ${text}`);
  if (requests === 1) {
    await failureGate;
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: '{"success":false}',
    });
  } else {
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"success":true}' });
  }
});
try {
  await page.goto(base + "/edrr-2027", { waitUntil: "networkidle" });
  await page.waitForFunction(() =>
    Object.keys(document.querySelector(".expo-detail-intro button")).some((key) =>
      key.startsWith("__reactProps$"),
    ),
  );
  await page.locator(".expo-detail-intro button").click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  const submit = dialog.locator('button[type="submit"]');
  assert.equal(
    (await submit.innerText()).trim(),
    "Send Message",
    "This test needs a dummy key build, never a real key.",
  );
  for (const [name, value] of Object.entries({
    name: "QA Example",
    company: "QA Company",
    country: "Pakistan",
    email: "qa@example.com",
    phone: "+92000000000",
    message: "QA draft only",
  }))
    await dialog.locator(`[name="${name}"]`).fill(value);
  await dialog.locator('[name="intent"]').selectOption("Speak");
  await submit.click();
  await page.waitForFunction(
    () => document.querySelector('[role="dialog"] button[type="submit"]')?.disabled,
  );
  // A second programmatic submit must not send a duplicate while pending.
  await dialog
    .locator("form")
    .evaluate((form) =>
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
    );
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.locator(".expo-detail-intro button").click();
  await dialog.waitFor();
  assert.equal(await dialog.locator('[name="message"]').inputValue(), "QA draft only");
  assert.equal(await dialog.locator('[name="intent"]').inputValue(), "Speak");
  assert.equal(await submit.isDisabled(), true);
  release();
  await dialog.getByRole("alert").waitFor();
  assert.ok((await dialog.getByRole("alert").innerText()).includes("could not confirm"));
  assert.equal(await dialog.locator('[name="message"]').inputValue(), "QA draft only");
  assert.equal(await dialog.getByRole("status").count(), 0);
  assert.equal(requests, 1);
  await submit.click();
  await dialog.getByRole("status").waitFor();
  assert.ok((await dialog.getByRole("status").innerText()).includes("EDRR China Expo 2027"));
  assert.ok((await dialog.getByRole("status").innerText()).includes("submitted successfully"));
  assert.equal(requests, 2);
  assert.deepEqual(errors, []);
  await mkdir("artifacts.local/justina-checks", { recursive: true });
  await writeFile(
    "artifacts.local/justina-checks/submission.json",
    JSON.stringify(
      {
        mockedPosts: requests,
        payload: true,
        duplicateGuard: true,
        pendingReopenPreservesFields: true,
        errorRetainsFields: true,
        expoConfirmation: true,
        errors,
      },
      null,
      2,
    ),
  );
  console.log(
    "PASS mocked POST payload, duplicate prevention, pending close/reopen, error retention and expo-specific success. No real messages sent.",
  );
} finally {
  release();
  await browser.close();
}
