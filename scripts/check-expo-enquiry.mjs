import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

// Use the project's isolated browser tools without adding application dependencies.
const root =
  process.env.PLAYWRIGHT_ROOT ||
  "C:/Users/adbul/AppData/Local/npm-cache/_npx/7f247fe68897bd79/node_modules/playwright";
const { chromium } = await import(pathToFileURL(resolve(root, "index.mjs")));
const base = process.env.PERF_BASE_URL || "http://127.0.0.1:8087";
const output = "artifacts.local/justina-checks";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const results = [];
const errors = [];
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  reducedMotion: "reduce",
  hasTouch: true,
});
// No test enquiry may reach the actual service or an external email application.
await context.route("https://api.web3forms.com/**", (route) =>
  route.fulfill({ status: 200, contentType: "application/json", body: '{"success":true}' }),
);
await context.route("mailto:**", (route) => route.abort());
const page = await context.newPage();
page.setDefaultTimeout(15000);
page.on("pageerror", (error) => errors.push(error.message));
const check = async (name, fn) => {
  await fn();
  results.push({ name, passed: true });
  console.log(`PASS ${name}`);
};
const visit = async (path) => {
  const response = await page.goto(base + path, { waitUntil: "networkidle" });
  if (response) assert.equal(response.status(), 200);
  await page.waitForFunction(() => {
    const node = document.querySelector("header button[aria-expanded]");
    return (
      node &&
      Object.keys(node).some(
        (key) => key.startsWith("__reactProps$") && typeof node[key]?.onClick === "function",
      )
    );
  });
};
const dialog = () => page.getByRole("dialog");
const closed = () => dialog().waitFor({ state: "hidden" });
const fill = async () => {
  for (const [name, value] of Object.entries({
    name: "QA Example",
    company: "QA Company",
    country: "Pakistan",
    email: "qa@example.com",
    phone: "+92000000000",
    message: "QA draft only & multilingual 测试",
  })) {
    await dialog().locator(`[name="${name}"]`).fill(value);
  }
};

try {
  for (const lang of ["", "/cn"]) {
    // The desktop menu starts at 1200px (see Header.tsx); narrower widths use the drawer.
    for (const width of [1200, 1280, 1366, 1440]) {
      await check(`visible desktop menu ${lang || "en"} ${width}`, async () => {
        await page.setViewportSize({ width, height: 900 });
        await visit(`${lang}/upcoming-exhibitions`);
        const nav = page.locator("header nav");
        assert.equal(await nav.locator("a:visible").count(), 7);
        const bounds = await nav.boundingBox();
        assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width + 1);
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
          false,
        );
        await page.evaluate(() => scrollTo(0, 500));
        await page.waitForTimeout(300);
        assert.equal((await page.locator("header").boundingBox()).y, 0);
        assert.equal(await nav.locator("a:visible").count(), 7);
      });
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const lang of ["", "/cn"]) {
    await check(`retired expo redirects to replacement lineup ${lang || "en"}`, async () => {
      await visit(`${lang}/agritech-china-2027`);
      assert.equal(new URL(page.url()).pathname, `${lang}/upcoming-exhibitions`);
      assert.equal(await page.locator(".exhibition-card").count(), 6);
      assert.equal(await page.locator(".exhibition-cover-agritech").count(), 0);
    });
  }
  await visit("/upcoming-exhibitions");
  await check(
    "six replacement partner exhibitions with unconfirmed dates in Upcoming",
    async () => {
      assert.equal(
        await page.locator(".exhibitions-grid").first().locator(".exhibition-card").count(),
        6,
      );
      assert.equal(await page.locator(".exhibition-card").count(), 6);
      assert.equal(await page.locator(".exhibition-cover-agritech").count(), 0);
      assert.equal(
        await page
          .locator(".exhibition-status")
          .filter({ hasText: "Dates to be confirmed" })
          .count(),
        4,
      );
      const industry = page.locator(".exhibitions-filters select").nth(0);
      const time = page.locator(".exhibitions-filters select").nth(1);
      await industry.selectOption("trade");
      assert.equal(await page.locator(".exhibition-card").count(), 1);
      await time.selectOption("past");
      assert.equal(await page.locator(".exhibition-card").count(), 0);
      await time.selectOption("all");
      assert.equal(await page.locator(".exhibition-card").count(), 1);
      await industry.selectOption("all");
      await time.selectOption("upcoming");
      assert.equal(await page.locator(".exhibition-card").count(), 6);
    },
  );
  await check("hero preload matches image format without duplicate AVIF", async () => {
    assert.ok(
      (
        await page.locator(".exhibitions-hero-image").evaluate((image) => image.currentSrc)
      ).endsWith(".webp"),
    );
    const duplicate = await page.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some((entry) => /exhibitions-hero.*\.avif/.test(entry.name)),
    );
    assert.equal(duplicate, false);
  });
  const labels = await page.locator(".exhibitions-benefits button").allTextContents();
  assert.deepEqual(
    labels.map((s) => s.trim()),
    ["Become an Exhibitor", "Become a Buyer", "Become a Speaker"],
  );
  for (const [index, intent] of ["Exhibit", "Visit as a buyer", "Speak"].entries()) {
    await check(`hero role ${intent} / Escape / focus restoration`, async () => {
      const trigger = page.locator(".exhibitions-benefits button").nth(index);
      await trigger.focus();
      await page.keyboard.press("Enter");
      await dialog().waitFor();
      assert.equal(await dialog().locator('[name="intent"]').inputValue(), intent);
      assert.equal(new URL(page.url()).pathname, "/upcoming-exhibitions");
      for (const name of ["name", "company", "country", "email", "phone", "message", "intent"])
        assert.equal(await dialog().locator(`[name="${name}"]`).count(), 1);
      await page.keyboard.press("Escape");
      await closed();
      await page.waitForFunction(
        (index) =>
          document.activeElement ===
          document.querySelectorAll(".exhibitions-benefits button")[index],
        index,
      );
    });
  }
  await check("outside click and X dismissal", async () => {
    await page.locator(".exhibitions-hero-enquire").click();
    await dialog().waitFor();
    await page.mouse.click(3, 3);
    await closed();
    await page.locator(".exhibitions-hero-enquire").click();
    await dialog().getByRole("button", { name: "Close enquiry form", exact: true }).click();
    await closed();
  });
  for (const id of ["edrr", "data", "ciie", "yiwu", "textile", "busmetro"]) {
    await check(`card expo preset ${id}`, async () => {
      await page
        .locator(`.exhibition-card:has(.exhibition-cover-${id}) .exhibition-enquire`)
        .click();
      assert.equal(await dialog().locator('[name="expo_id"]').inputValue(), id);
      await page.keyboard.press("Escape");
      await closed();
    });
  }
  for (const lang of ["", "/cn"]) {
    for (const [hash, slug, id] of [
      ["expo-dataweek", "global-data-week-2027", "data"],
      ["expo-edrr", "edrr-2027", "edrr"],
      ["expo-ciie", "china-international-import-expo-2027", "ciie"],
      ["expo-yiwu", "yiwu-fair-2027", "yiwu"],
      ["expo-textile", "shanghai-textile-exhibition-2027", "textile"],
      ["expo-busmetro", "shanghai-bus-metro-exhibition-2027", "busmetro"],
    ]) {
      await check(`hash detail / popup / back ${lang}/${hash}`, async () => {
        await visit(`${lang}/upcoming-exhibitions#${hash}`);
        await page.waitForURL(`**${lang}/${slug}#${hash}`);
        await page.locator(".expo-detail-intro button").click();
        assert.equal(await dialog().locator('[name="expo_id"]').inputValue(), id);
        await page.keyboard.press("Escape");
        await closed();
        await page.locator(".expo-detail-back").click();
        await page.waitForURL(`**${lang}/upcoming-exhibitions#featured-exhibitions`);
        assert.equal(await page.locator(".exhibition-card").count(), 6);
      });
    }
  }
  for (const width of [320, 390, 768]) {
    await check(`mobile dialog layout and focus trap ${width}`, async () => {
      await page.setViewportSize({ width, height: 844 });
      await visit("/upcoming-exhibitions");
      await page.locator(".exhibitions-benefits button").nth(1).tap();
      const box = await dialog().boundingBox();
      assert.ok(
        box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= 845,
      );
      assert.equal(await dialog().evaluate((el) => el.scrollWidth > el.clientWidth), false);
      for (let i = 0; i < 15; i++) {
        await page.keyboard.press("Tab");
        assert.equal(await dialog().evaluate((el) => el.contains(document.activeElement)), true);
      }
      await page.screenshot({ path: `${output}/popup-${width}.png` });
      await page.keyboard.press("Escape");
      await closed();
      await page.locator(".exhibitions-benefits button").nth(1).tap();
      await dialog().waitFor();
      await page.touchscreen.tap(3, 3);
      await closed();
      await page.screenshot({ path: `${output}/listing-${width}.png` });
    });
  }
  await check("truthful email draft with full payload and editable fields", async () => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await visit("/upcoming-exhibitions");
    await page.screenshot({ path: `${output}/desktop-listing.png` });
    await visit("/edrr-2027");
    await page.locator(".expo-detail-intro button").click();
    await fill();
    await dialog().locator('[name="intent"]').selectOption("Speak");
    // If a deployment key is configured, the global route mock guarantees no real send.
    const submit = dialog().locator('button[type="submit"]');
    const usesDraft = (await submit.innerText()).includes("draft");
    await submit.click();
    const status = dialog().getByRole("status");
    await status.waitFor();
    assert.ok((await status.innerText()).includes("EDRR China Expo 2027"));
    if (usesDraft) {
      assert.ok((await status.innerText()).includes("not been sent"));
      const link = new URL(
        await status
          .getByRole("link", { name: "Open email draft", exact: true })
          .getAttribute("href"),
      );
      assert.equal(link.pathname, "info@jufairglobal.com");
      for (const text of [
        "QA Example",
        "QA Company",
        "Pakistan",
        "qa@example.com",
        "Speak",
        "QA draft only & multilingual 测试",
      ])
        assert.ok(link.searchParams.get("body").includes(text));
      await status.getByRole("button", { name: "Edit enquiry" }).click();
      assert.equal(
        await dialog().locator('[name="message"]').inputValue(),
        "QA draft only & multilingual 测试",
      );
    }
    await page.screenshot({ path: `${output}/desktop-popup.png` });
    await page.keyboard.press("Escape");
    await closed();
  });
  assert.deepEqual(errors, []);
} finally {
  await writeFile(`${output}/results.json`, JSON.stringify({ results, errors }, null, 2));
  await browser.close();
}
