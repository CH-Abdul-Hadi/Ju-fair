import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { accountInlineJavaScript } from './inline-javascript.mjs';

// Keep audit tooling isolated from the application's dependencies.
const localTools = resolve('artifacts.local/performance/tools/node_modules');
const tools = process.env.LIGHTHOUSE_ROOT || (await access(resolve(localTools,'lighthouse/core/index.js')).then(()=>localTools,()=>null)) || 'C:/Users/adbul/AppData/Local/npm-cache/_npx/0f94ee7615faf582/node_modules';
const { default: lighthouse } = await import(pathToFileURL(resolve(tools, 'lighthouse/core/index.js')));
const { default: desktopConfig } = await import(pathToFileURL(resolve(tools, 'lighthouse/core/config/desktop-config.js')));
const chromeLauncher = await import(pathToFileURL(resolve(tools, 'chrome-launcher/dist/index.js')));
const base = process.env.PERF_BASE_URL || 'http://localhost:8080';
const output = process.env.PERF_OUTPUT || 'artifacts.local/performance/after';
const sitemap = await readFile('public/sitemap.xml', 'utf8');
let paths = [...sitemap.matchAll(/<loc>([^<]+)/g)].map(m => new URL(m[1]).pathname);
if (process.env.PERF_PATHS) paths = process.env.PERF_PATHS.split(',');
await mkdir(output, { recursive: true });
const chromeFlags = ['--headless', '--no-first-run', ...(process.env.PERF_ENABLE_GPU === '1' ? [] : ['--disable-gpu']), ...(process.env.PERF_NO_SANDBOX === '1' ? ['--no-sandbox'] : [])];
await writeFile(resolve(output, 'protocol.json'), JSON.stringify({baseUrl:base,paths,devices:process.env.PERF_DEVICES?.split(',') || ['mobile','desktop'],freshBrowserPerAudit:process.env.PERF_REUSE_CHROME !== '1',chromeFlags,assetDirectory:process.env.PERF_ASSETS_DIR || '.output/public',throttling:'Unmodified Lighthouse mobile Slow 4G / 4x CPU simulation and desktop defaults'},null,2));
let chrome;
const startChrome = async () => {
  const profile = resolve(output, `chrome-${Date.now()}`);
  await mkdir(profile, { recursive: true });
  return chromeLauncher.launch({...(process.env.CHROME_PATH ? {chromePath:process.env.CHROME_PATH} : {}), chromeFlags, userDataDir:profile});
};
const summaries = await readFile(resolve(output, 'summary.json'), 'utf8').then(JSON.parse,()=>[]);
try {
  for (const path of paths) {
    for (const device of (process.env.PERF_DEVICES?.split(',') || ['mobile', 'desktop'])) {
      let paused = false;
      while (process.env.PERF_IGNORE_PAUSE !== '1' && await access('artifacts.local/performance/pause-audits').then(()=>true,()=>false)) {
        if (!paused) console.log('AUDITS PAUSED: remove artifacts.local/performance/pause-audits to resume.');
        paused = true;
        await new Promise(resolve=>setTimeout(resolve,1000));
      }
      const name = `${path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')}-${device}`;
      const html = await fetch(new URL(path, base), {signal:AbortSignal.timeout(15000)}).then(response=>{
        if (!response.ok) throw new Error(`Refusing to audit HTTP ${response.status} at ${base}${path}.`);
        return response.text();
      });
      if (/\/@vite\/client|virtual:tanstack-start-dev-client-entry/.test(html)) {
        throw new Error(`Refusing to audit development output at ${base}${path}; start a production preview first.`);
      }
      const prior = await readFile(resolve(output, `${name}.json`), 'utf8').then(JSON.parse,()=>null);
      if (process.env.PERF_RESUME === '1' && prior?.configSettings?.formFactor === device && !prior.runtimeError) {
        console.log(`SKIP ${name}: existing successful audit`);
        continue;
      }
      // A fresh process avoids the measured browser-reuse benchmark drift.
      // Throttling and mobile/desktop profiles remain Lighthouse's defaults.
      if (!chrome) chrome = await startChrome();
      const options = {port: chrome.port, output:'json', onlyCategories:['performance'], logLevel:'error', maxWaitForLoad:15000, pauseAfterLoadMs:1500};
      const { lhr, report } = await lighthouse(new URL(path,base).href, options, device === 'desktop' ? desktopConfig : undefined);
      await writeFile(resolve(output,`${name}.json`),report);
      if (process.env.PERF_GPU_DIAGNOSTICS === '1') {
        const version = await fetch(`http://127.0.0.1:${chrome.port}/json/version`).then(response=>response.json());
        const socket = new WebSocket(version.webSocketDebuggerUrl);
        await new Promise(resolve=>socket.addEventListener('open',resolve,{once:true}));
        const gpu = await new Promise((resolve,reject)=>{
          socket.addEventListener('message',event=>{
            const message=JSON.parse(event.data);
            if (message.id===1) message.error ? reject(message.error) : resolve(message.result);
          });
          socket.send(JSON.stringify({id:1,method:'SystemInfo.getInfo'}));
        });
        socket.close();
        await writeFile(resolve(output, `${name}-gpu-info.json`),JSON.stringify(gpu,null,2));
      }
      await accountInlineJavaScript(tools,chrome.port,output,name,html,{url:new URL(path,base).href,captureScope:'Production guard HTML captured immediately before this navigation audit; parsed inertly only after timing completed.'});
      if (process.env.PERF_REUSE_CHROME !== '1') {
        await chrome.kill();
        chrome = undefined;
      }
      const a = lhr.audits;
      const resources = a['resource-summary']?.details?.items || [];
      const resource = kind => resources.find(r=>r.resourceType===kind)?.transferSize;
      const row = {path,device,url:lhr.finalDisplayedUrl,fetchTime:lhr.fetchTime,score:lhr.categories.performance.score*100,lcpMs:a['largest-contentful-paint'].numericValue,cls:a['cumulative-layout-shift'].numericValue,tbtMs:a['total-blocking-time'].numericValue,ttfbMs:a['server-response-time']?.numericValue,totalBytes:a['total-byte-weight'].numericValue,jsBytes:resource('script'),imageBytes:resource('image'),cssBytes:resource('stylesheet'),requests:a['network-requests'].details.items.length,inpMs:null,error:lhr.runtimeError};
      const previousIndex = summaries.findIndex(item=>item.path===path && item.device===device);
      if (previousIndex >= 0) summaries.splice(previousIndex,1);
      summaries.push(row);
      await writeFile(resolve(output,'summary.json'),JSON.stringify(summaries,null,2));
      console.log(JSON.stringify(row));
    }
  }
} finally { await chrome?.kill(); }
const summary = spawnSync(process.execPath, ['scripts/performance/summarize.mjs', output, process.env.PERF_ASSETS_DIR || '.output/public'], {stdio:'inherit'});
if (summary.status !== 0) process.exitCode = summary.status || 1;
