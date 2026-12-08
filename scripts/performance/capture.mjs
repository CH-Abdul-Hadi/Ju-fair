import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const playwrightRoot = process.env.PLAYWRIGHT_ROOT || 'C:/Users/adbul/AppData/Local/npm-cache/_npx/7f247fe68897bd79/node_modules/playwright';
const { chromium } = await import(pathToFileURL(resolve(playwrightRoot,'index.mjs')));
const base = process.env.PERF_BASE_URL || 'http://localhost:8080';
const output = process.env.PERF_OUTPUT || 'artifacts.local/performance/baseline/screenshots';
await mkdir(output,{recursive:true});
const sitemap = await readFile('public/sitemap.xml','utf8');
const paths = process.env.PERF_PATHS?.split(',') || [...sitemap.matchAll(/<loc>([^<]+)/g)].map(m=>new URL(m[1]).pathname);
const browser = await chromium.launch({headless:true,channel:'chrome'});
const results = [];
try {
  for (const [device,width,height] of [['mobile',390,844],['desktop',1440,1000]]) {
    const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
    const page = await context.newPage();
    for (const path of paths) {
      const errors=[];
      const onError = error=>errors.push(error.message);
      page.on('pageerror',onError);
      await page.goto(new URL(path,base).href,{waitUntil:'networkidle'});
      // Best-effort hydration signal: a page without this header toggle (or a
      // slow one) is still captured rather than aborting the whole run.
      await page.waitForFunction(() => {
        const button = document.querySelector('header button[aria-expanded]');
        return button && Object.keys(button).some(key => key.startsWith('__reactProps$'));
      }, null, {timeout:5000}).catch(()=>errors.push('hydration signal not seen within 5s'));
      await page.evaluate(()=>document.fonts.ready);
      // Visit each image after hydration so a fast full-page capture does not
      // mistake intentionally deferred, unobserved placeholders for broken files.
      for (const img of await page.locator('main img').all()) {
        if (!(await img.isVisible())) continue;
        await img.scrollIntoViewIfNeeded();
        // Wait for the load to settle, not succeed: a failed image is reported
        // under brokenImages below instead of timing out the run.
        // A deferred placeholder has no source (and reports complete) until its
        // IntersectionObserver fires, so wait for a source to be chosen first.
        await page.waitForFunction(image => Boolean(image.currentSrc) && image.complete, await img.elementHandle(), {timeout:10000})
          .catch(()=>errors.push(`image still loading after 10s: ${img}`));
      }
      await page.evaluate(()=>scrollTo(0,0));
      await page.waitForTimeout(300);
      const name = `${path==='/'?'home':path.slice(1).replaceAll('/','-')}-${device}`;
      await page.screenshot({path:resolve(output,`${name}.png`),fullPage:true,animations:'disabled'});
      results.push({path,device,errors,...await page.evaluate(()=>({heading:document.querySelector('h1')?.textContent,text:document.querySelector('main')?.innerText,overflow:document.documentElement.scrollWidth>innerWidth,links:[...document.querySelectorAll('a')].map(a=>({text:a.textContent,href:a.getAttribute('href')})),forms:[...document.forms].map(f=>({action:f.getAttribute('action'),fields:[...f.elements].map(e=>({name:e.name,type:e.type,required:e.required}))})),brokenImages:[...document.images].filter(i=>i.currentSrc&&i.complete&&i.naturalWidth===0).map(i=>i.currentSrc)}))});
      page.off('pageerror',onError);
      await writeFile(resolve(output,'dom.json'),JSON.stringify(results,null,2));
      console.log(name);
    }
    await context.close();
  }
} finally { await browser.close(); }
