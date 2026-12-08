import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { connectParser, inspectInlineJavaScript, saveInlineJavaScript } from './inline-javascript.mjs';

const toolsRoot = process.env.LIGHTHOUSE_ROOT || 'C:/Users/adbul/AppData/Local/npm-cache/_npx/0f94ee7615faf582/node_modules';
const launcher = await import(pathToFileURL(resolve(toolsRoot,'chrome-launcher/dist/index.js')));
const chrome = await launcher.launch({chromeFlags:['--headless','--no-first-run','--disable-gpu']});
const {browser,page} = await connectParser(toolsRoot,chrome.port);
const cohorts = [
  {folder:'artifacts.local/performance/after',base:'http://localhost:8080'},
  {folder:'artifacts.local/performance/baseline',base:'http://localhost:8082'},
  {folder:'artifacts.local/performance/baseline-new',base:'http://localhost:8084'},
];
const results = [];
try {
  for (const cohort of cohorts) {
    const rows = JSON.parse(await readFile(resolve(cohort.folder,'summary.json'),'utf8'));
    const paths = [...new Set(rows.map(row=>row.path))];
    for (const path of paths) {
      const url = new URL(path,cohort.base).href;
      const response = await fetch(url,{signal:AbortSignal.timeout(15000)});
      const html = await response.text();
      if (!response.ok || /\/@vite\/client|virtual:tanstack-start-dev-client-entry/.test(html)) throw new Error(`Invalid frozen production response ${response.status} at ${url}`);
      const evidence = await inspectInlineJavaScript(page,html);
      for (const row of rows.filter(item=>item.path===path)) {
        const name = `${path==='/'?'home':path.slice(1).replaceAll('/','-')}-${row.device}`;
        await saveInlineJavaScript(cohort.folder,name,html,evidence,{url,captureScope:'Post-timing equivalent response from the same immutable build; timing reports are unchanged.'});
      }
      const result = {folder:cohort.folder,path,inlineGzipBytes:evidence.gzipBytes,fragments:evidence.fragments.length,excluded:evidence.excluded.length};
      results.push(result);
      console.log(JSON.stringify(result));
    }
  }
  await writeFile('artifacts.local/performance/inline-javascript-accounting.json',JSON.stringify(results,null,2));
} finally { await page.close(); await browser.disconnect(); await chrome.kill(); }
