import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const folder = process.argv[2] || 'artifacts.local/performance/baseline';
const protocol = await readFile(resolve(folder,'protocol.json'),'utf8').then(JSON.parse,()=>null);
const publicDir = process.argv[3] || protocol?.assetDirectory || `${folder}/output/public`;
const rows = [];
for (const name of await readdir(folder)) {
  if (!/-(mobile|desktop)\.json$/.test(name)) continue;
  const r = JSON.parse(await readFile(resolve(folder,name), 'utf8'));
  if (!r.audits || r.runtimeError) continue;
  const a = r.audits;
  const requests = a['network-requests'].details.items;
  const resources = a['resource-summary']?.details?.items || [];
  const resource = type => resources.find(item=>item.resourceType===type)?.transferSize;
  let jsGzipBytes = 0;
  let externalJsTransferBytes = 0;
  const missingFiles = [];
  for (const request of requests.filter(item=>item.resourceType==='Script')) {
    const requestUrl = new URL(request.url);
    if (requestUrl.origin !== new URL(r.finalDisplayedUrl).origin) {
      externalJsTransferBytes += request.transferSize || 0;
      continue;
    }
    const path = requestUrl.pathname;
    const source = await readFile(resolve(publicDir, `.${path}`)).catch(()=>null);
    if (source) jsGzipBytes += gzipSync(source).length;
    else missingFiles.push(path);
  }
  const renderBlockers = a['render-blocking-insight']?.details?.items || [];
  const inline = await readFile(resolve(folder,name.replace('.json','-inline-javascript.json')),'utf8').then(JSON.parse,()=>null);
  const inlineJavaScriptGzipBytes = inline?.gzipBytes ?? null;
  const firstPartyJavaScriptGzipBytes = jsGzipBytes;
  const firstPartyPlusInlineJavaScriptGzipBytes = inlineJavaScriptGzipBytes !== null ? firstPartyJavaScriptGzipBytes + inlineJavaScriptGzipBytes : null;
  // A third-party transfer can use Brotli and include headers. Never invent its gzip size.
  const externalJavaScriptGzipBytes = externalJsTransferBytes === 0 ? firstPartyJavaScriptGzipBytes : null;
  const totalJavaScriptGzipBytes = externalJavaScriptGzipBytes !== null && inlineJavaScriptGzipBytes !== null ? externalJavaScriptGzipBytes + inlineJavaScriptGzipBytes : null;
  const hostBenchmarkIndex = r.environment?.benchmarkIndex;
  const mainThreadStyleMs = a['mainthread-work-breakdown']?.details?.items?.find(item=>item.group==='styleLayout')?.duration;
  rows.push({path:new URL(r.finalDisplayedUrl).pathname,device:r.configSettings.formFactor,url:r.finalDisplayedUrl,fetchTime:r.fetchTime,hostBenchmarkIndex,mainThreadStyleMs,score:r.categories.performance.score*100,lcpMs:a['largest-contentful-paint'].numericValue,cls:a['cumulative-layout-shift'].numericValue,tbtMs:a['total-blocking-time'].numericValue,ttfbMs:a['server-response-time']?.numericValue,totalBytes:a['total-byte-weight'].numericValue,jsTransferBytes:resource('script'),jsGzipBytes,firstPartyJavaScriptGzipBytes,firstPartyPlusInlineJavaScriptGzipBytes,externalJavaScriptGzipBytes,inlineJavaScriptGzipBytes,totalJavaScriptGzipBytes,inlineJavaScriptVerified:inline !== null,thirdPartyJavaScriptGzipVerified:externalJsTransferBytes===0,externalJsTransferBytes,imageBytes:resource('image'),cssBytes:resource('stylesheet'),requests:requests.length,inpMs:null,lcpNode:a['lcp-breakdown-insight']?.details?.items?.find(item=>item.type==='node'),renderBlockers,renderBlockingRequests:renderBlockers.length,missingFiles});
}
if (!rows.length) throw new Error(`No successful Lighthouse reports found in ${folder}`);
await writeFile(resolve(folder,'summary.json'),JSON.stringify(rows,null,2));
console.log(JSON.stringify({reports:rows.length,minScore:Math.min(...rows.map(row=>row.score)),maxLcp:Math.max(...rows.map(row=>row.lcpMs)),maxCls:Math.max(...rows.map(row=>row.cls)),maxExternalJsGzip:Math.max(...rows.map(row=>row.jsGzipBytes)),maxTotalJsGzip:Math.max(...rows.map(row=>row.totalJavaScriptGzipBytes ?? 0))}));
