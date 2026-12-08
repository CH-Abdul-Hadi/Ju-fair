import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const playwrightRoot = process.env.PLAYWRIGHT_ROOT || 'C:/Users/adbul/AppData/Local/npm-cache/_npx/7f247fe68897bd79/node_modules/playwright';
const { chromium } = await import(pathToFileURL(resolve(playwrightRoot, 'index.mjs')));
const base = process.env.PERF_BASE_URL || 'http://localhost:8080';
const output = process.env.PERF_OUTPUT || 'artifacts.local/performance/smoke';
await mkdir(output, { recursive: true });
let browser;
const results = [];

try {
  for (const [device, width, height] of [['mobile', 390, 844], ['desktop', 1440, 1000]]) {
    if (process.env.PERF_DEVICES && !process.env.PERF_DEVICES.split(',').includes(device)) continue;
    for (const lang of ['en', 'cn']) {
      if (process.env.PERF_LANGS && !process.env.PERF_LANGS.split(',').includes(lang)) continue;
      // Fresh process per case also avoids the benchmark drift found in reused Chrome.
      browser = await chromium.launch({ headless: true, channel: 'chrome' });
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      page.setDefaultNavigationTimeout(30000);
      const cdp = await context.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const result = { device, lang, cpuSlowdown: 4, checks: [], errors: [], eventTiming: [], mockedSubmissions: 0 };
      results.push(result);
      page.on('pageerror', error => result.errors.push(error.message));
      const mapRequests = [];
      page.on('request', request => {
        if (/maps\.google\.|google\.com\/maps|maps\.gstatic\.|uri\.amap\./.test(request.url())) mapRequests.push(request.url());
      });
      // Never allow an enquiry to reach the real submission provider.
      await context.route('https://api.web3forms.com/**', async route => {
        assert.equal(route.request().method(), 'POST');
        result.mockedSubmissions++;
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) });
      });
      await page.addInitScript(() => {
        window.__labEvents = [];
        window.__labActions = [];
        if (PerformanceObserver.supportedEntryTypes.includes('event')) {
          new PerformanceObserver(list => {
            for (const event of list.getEntries()) if (event.interactionId) {
              const actionWindow = window.__labActions.findLast(item => item.startTime <= event.startTime);
              window.__labEvents.push({ action: actionWindow?.label, actionPath: actionWindow?.path, documentTimeOrigin: performance.timeOrigin, name: event.name, duration: event.duration, interactionId: event.interactionId, startTime: event.startTime, inputDelay: event.processingStart - event.startTime, processingDuration: event.processingEnd - event.processingStart, presentationDelay: Math.max(0, event.duration - (event.processingEnd - event.startTime)), target: event.target?.outerHTML.slice(0, 250) });
            }
          }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
        }
      });
      const localPath = path => lang === 'cn' ? `/cn${path === '/' ? '/' : path}` : path;
      const collect = async label => {
        await page.waitForTimeout(150);
        const entries = await page.evaluate(() => window.__labEvents?.splice(0) || []);
        result.eventTiming.push(...entries.map(entry => ({ page: entry.actionPath || new URL(page.url()).pathname, collectedDuring: label, label: entry.action || label, ...entry })));
      };
      const nextPaint = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const settleVisible = async () => {
        await page.evaluate(async () => {
          const ready = (async () => {
            await document.fonts.ready;
            const images = [...document.images].filter(image => {
              const rect = image.getBoundingClientRect();
              const style = getComputedStyle(image);
              return image.currentSrc && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth && style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
            });
            await Promise.all(images.map(image => image.decode().catch(() => {})));
          })();
          let timer;
          try { await Promise.race([ready, new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Visible images/fonts did not settle in 10s')), 10000); })]); }
          finally { clearTimeout(timer); }
        });
        await nextPaint();
      };
      const visit = async path => {
        await collect('before navigation');
        await page.goto(new URL(localPath(path), base).href, { waitUntil: 'networkidle' });
        await page.locator('h1').waitFor();
        // SSR controls can be visible before the route hydrates on a busy host.
        // Wait for React's click props, rather than treating an unbound SSR node as ready.
        await page.waitForFunction(() => {
          const button = document.querySelector('header button[aria-expanded]');
          return button && Object.keys(button).some(key => key.startsWith('__reactProps$') && typeof button[key]?.onClick === 'function');
        }, undefined, { timeout: 15000 });
        await settleVisible();
      };
      const check = async (name, run) => {
        // Settle assets from a previous operation before starting the next one.
        // Entries from that operation are retained; navigation time is never discarded.
        await settleVisible();
        await page.evaluate(label => window.__labActions.push({ label, path: location.pathname, startTime: performance.now() }), name);
        try { await run(); result.checks.push({ name, passed: true }); }
        catch (error) { result.checks.push({ name, passed: false, error: error.message }); }
        await collect(name);
      };

      await visit('/about');
      await check('navigation menu and Escape', async () => {
        const previousHeading = await page.locator('main h1').innerText();
        assert.equal(await page.locator('header img').nth(0).getAttribute('fetchpriority'), 'high');
        assert.equal(await page.locator('header img').nth(1).getAttribute('fetchpriority'), 'low');
        if (device === 'mobile') {
          const menu = page.locator('header button[aria-expanded]');
          await menu.click();
          await page.waitForFunction(el => el.getAttribute('aria-expanded') === 'true', await menu.elementHandle(), { timeout: 5000 });
          assert.equal(await page.locator('header img').nth(1).getAttribute('fetchpriority'), 'high');
          await page.keyboard.press('Escape');
          await page.waitForFunction(el => el.getAttribute('aria-expanded') === 'false', await menu.elementHandle(), { timeout: 5000 });
          await menu.click();
          await page.locator(`header a[href="${localPath('/services')}"]:visible`).click();
        } else await page.locator(`header nav a[href="${localPath('/services')}"]`).click();
        await page.waitForURL(url => url.pathname === localPath('/services'));
        await page.waitForFunction(previous => document.querySelector('main h1')?.textContent.trim() !== previous.trim(), previousHeading, { timeout: 10000 });
      });
      await check('language switch preserves current route', async () => {
        if (device === 'mobile') {
          const menu = page.locator('header button[aria-expanded]');
          if (await menu.getAttribute('aria-expanded') !== 'true') await menu.click();
          await page.waitForFunction(el => el.getAttribute('aria-expanded') === 'true', await menu.elementHandle(), { timeout: 5000 });
        }
        await page.locator('header [role="group"]:visible button').nth(lang === 'en' ? 1 : 0).click();
        await page.waitForURL(url => url.pathname === (lang === 'en' ? '/cn/services' : '/services'));
      });

      await visit('/experience');
      await check('gallery open, arrow paging, Escape and focus restoration', async () => {
        const trigger = page.locator('main button[aria-label]').first();
        await trigger.scrollIntoViewIfNeeded();
        await settleVisible();
        await trigger.click();
        const dialog = page.getByRole('dialog');
        await dialog.waitFor();
        await nextPaint();
        const before = await dialog.locator('figcaption').innerText();
        await page.keyboard.press('ArrowRight');
        await page.waitForFunction(previous => document.querySelector('[role="dialog"] figcaption')?.textContent.trim() !== previous.trim(), before, { timeout: 5000 });
        await nextPaint();
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        await page.waitForFunction(el => document.activeElement === el, await trigger.elementHandle(), { timeout: 5000 });
      });

      await visit('/upcoming-exhibitions');
      await check('exhibition filters and reset', async () => {
        const filters = page.locator('.exhibitions-filters select');
        await filters.nth(1).selectOption('all');
        await filters.nth(0).selectOption('rescue');
        assert.equal(await page.locator('.exhibition-card').count(), 1);
        await filters.nth(1).selectOption('past');
        await filters.nth(0).selectOption('all');
        await page.locator('.exhibitions-toolbar > button').click();
        assert.equal(await filters.nth(0).inputValue(), 'all');
        assert.equal(await filters.nth(1).inputValue(), 'all');
        assert.equal(await page.locator('.exhibition-card').count(), 3);
      });
      await check('exhibition details link reaches its localized page', async () => {
        const link = page.locator('.exhibition-actions > a.exhibitions-text-link').first();
        const href = await link.getAttribute('href');
        assert(href);
        await link.click();
        await page.waitForURL(url => url.pathname === new URL(href, base).pathname);
        await page.locator('main h1').waitFor();
        assert(await page.locator('main h1').innerText());
      });

      await visit('/global-network');
      await check('hub selection and deselection', async () => {
        const marker = page.locator('main div.cursor-pointer.group\\/pin').first();
        await marker.scrollIntoViewIfNeeded();
        await settleVisible();
        await page.waitForFunction(() => document.querySelectorAll('header img')[1]?.getAttribute('fetchpriority') === 'high', undefined, { timeout: 5000 });
        await marker.click();
        const card = page.locator('main .max-w-sm.z-30');
        await card.waitFor();
        assert(await card.innerText());
        await marker.click();
        await card.waitFor({ state: 'hidden' });
      });
      await visit('/faqs');
      await check('FAQ native keyboard toggle', async () => {
        const details = page.locator('main details').first();
        await details.locator('summary').focus();
        await page.keyboard.press('Enter');
        assert(await details.evaluate(el => el.open));
        await page.keyboard.press('Enter');
        assert.equal(await details.evaluate(el => el.open), false);
      });

      await visit('/contact');
      await check('deferred map, no-JS fallback and contact native validation', async () => {
        const map = page.locator('iframe[data-deferred-map]');
        assert.equal(await map.getAttribute('src'), null, 'Map must not start an external request before it is near the viewport');
        assert.equal(mapRequests.length, 0, 'No Google/AMap embed requests on initial load');
        result.initialMapRequests = mapRequests.length;
        await map.scrollIntoViewIfNeeded();
        await page.waitForFunction(() => /^https:\/\//.test(document.querySelector('iframe[data-deferred-map]')?.getAttribute('src') || ''), undefined, { timeout: 5000 });
        result.mapProviderUrl = await map.getAttribute('src');
        assert.equal(await map.getAttribute('width'), '600');
        assert.equal(await map.getAttribute('height'), '320');
        const noJsContext = await browser.newContext({ viewport: { width, height }, javaScriptEnabled: false });
        try {
          const noJsPage = await noJsContext.newPage();
          await noJsPage.goto(new URL(localPath('/contact'), base).href, { waitUntil: 'domcontentloaded' });
          const fallback = noJsPage.locator('noscript iframe');
          assert.equal(await fallback.count(), 1);
          assert.equal(await fallback.getAttribute('src'), result.mapProviderUrl);
          assert.equal(await noJsPage.locator('iframe[data-deferred-map]').isVisible(), false);
          assert(await fallback.isVisible());
          result.noJsMapFallback = true;
        } finally { await noJsContext.close(); }
        await page.locator('form button[type="submit"]').click();
        assert.equal(await page.locator('form').evaluate(form => form.checkValidity()), false);
        assert.equal(result.mockedSubmissions, 0);
      });
      await check('contact submission with intercepted provider', async () => {
        for (const [name, value] of Object.entries({ name: 'Performance Test', company: 'Automated QA', country: 'Test', email: 'qa@example.test', message: 'Intercepted automated test; no message is sent.' })) {
          await page.locator(`form [name="${name}"]`).fill(value);
        }
        await page.locator('form button[type="submit"]').click();
        await page.locator('form').waitFor({ state: 'hidden' });
        assert.equal(result.mockedSubmissions, 1);
      });
      await collect('completed');
      result.labMaxEventDurationMs = Math.max(0, ...result.eventTiming.map(event => event.duration));
      result.slowEvents = result.eventTiming.filter(event => event.duration > 200);
      const interactions = new Map();
      for (const event of result.eventTiming) {
        const key = `${event.documentTimeOrigin}:${event.interactionId}`;
        if (!interactions.has(key) || interactions.get(key).duration < event.duration) interactions.set(key, event);
      }
      result.syntheticObservedInteractions = [...interactions.values()];
      const durations = result.syntheticObservedInteractions.map(event => event.duration).sort((a, b) => a - b);
      result.syntheticObservedInteractionP75Ms = durations.length ? durations[Math.ceil(durations.length * .75) - 1] : null;
      result.syntheticObservedInteractionCount = durations.length;
      result.note = 'Trusted browser input, fresh Chrome per case, desktop CPU 4x, Event Timing entries >=16ms; faster interactions omitted. Visible images/fonts settle before operations; gallery actions wait for a paint between open/paging/close. Navigation and all qualifying slow events remain included. Synthetic p75 is across the observed interaction IDs in this small test, not field INP, a pageview/RUM p75, or a real Android result.';
      console.log(`${device}/${lang}: ${result.checks.filter(check => check.passed).length}/${result.checks.length}, synthetic observed p75 ${result.syntheticObservedInteractionP75Ms}ms, maximum ${result.labMaxEventDurationMs}ms`);
      await writeFile(resolve(output, 'results.json'), JSON.stringify(results, null, 2));
      await context.close();
      await browser.close();
      browser = undefined;
    }
  }
} finally { await browser?.close(); }
if (results.some(result => result.errors.length || result.checks.some(check => !check.passed))) process.exitCode = 1;
