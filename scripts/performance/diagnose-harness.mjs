import { mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const root = 'C:/Users/adbul/AppData/Local/npm-cache/_npx/0f94ee7615faf582/node_modules';
const get = path=>import(pathToFileURL(resolve(root,path)));
const {default:lighthouse} = await get('lighthouse/core/index.js');
const {default:puppeteer} = await get('puppeteer-core/lib/puppeteer/puppeteer-core.js');
const {pageFunctions} = await get('lighthouse/core/lib/page-functions.js');
const launcher = await get('chrome-launcher/dist/index.js');
const output = 'artifacts.local/performance/harness-diagnostic';
await mkdir(output,{recursive:true});
const results = [];
const flags = ['--headless','--no-first-run','--disable-gpu'];
const launch = ()=>launcher.launch({chromeFlags:flags});
const record = async row=>{results.push(row);console.log(JSON.stringify(row));await writeFile(resolve(output,'results.json'),JSON.stringify(results,null,2));};
const inspect = async chrome=>(await(await fetch(`http://127.0.0.1:${chrome.port}/json`)).json()).filter(t=>t.type==='page').map(t=>t.url);
const audit = async (chrome,label)=>{
  const tabsBefore = await inspect(chrome);
  const {lhr,report} = await lighthouse('http://localhost:8080/',{port:chrome.port,output:'json',onlyCategories:['performance'],logLevel:'error',maxWaitForLoad:15000,pauseAfterLoadMs:1500});
  await writeFile(resolve(output,`${label}.json`),report);
  await record({label,benchmark:lhr.environment.benchmarkIndex,score:lhr.categories.performance.score*100,lcp:lhr.audits['largest-contentful-paint'].numericValue,tbt:lhr.audits['total-blocking-time'].numericValue,style:lhr.audits['mainthread-work-breakdown'].details.items.find(i=>i.group==='styleLayout')?.duration,tabsBefore,tabsAfter:await inspect(chrome)});
};
let chrome = await launch();
try {
  const browser = await puppeteer.connect({browserURL:`http://127.0.0.1:${chrome.port}`,defaultViewport:null});
  for (let i=0;i<3;i++) {
    const page = await browser.newPage();
    await page.goto('about:blank');
    const session = await page.createCDPSession();
    if (i>0) await session.send('Emulation.setCPUThrottlingRate',{rate:1});
    await record({label:`empty-${i}`,explicitCpuRate:i>0?1:'default',benchmark:await page.evaluate(pageFunctions.computeBenchmarkIndex),visibility:await page.evaluate(()=>document.visibilityState)});
    await page.close();
  }
  await browser.disconnect();
  await audit(chrome,'reused-1');
  await audit(chrome,'reused-2');
} finally {await chrome.kill();}
for (let i=0;i<2;i++) {
  chrome = await launch();
  try {await audit(chrome,`fresh-${i+1}`);} finally {await chrome.kill();}
}
