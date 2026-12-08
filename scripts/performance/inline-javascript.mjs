import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

export async function connectParser(toolsRoot, port) {
  const requireTool = createRequire(resolve(toolsRoot,'lighthouse/package.json'));
  const {default:puppeteer} = await import(pathToFileURL(requireTool.resolve('puppeteer-core')));
  const browser = await puppeteer.connect({browserURL:`http://127.0.0.1:${port}`,defaultViewport:null});
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request',request=>request.abort().catch(()=>{}));
  return {browser,page};
}

export async function inspectInlineJavaScript(page, html) {
  const parsed = await page.evaluate(source=>{
    const document = new globalThis.DOMParser().parseFromString(source,'text/html');
    const executableTypes = new Set(['','module','text/javascript','application/javascript','text/ecmascript','application/ecmascript','application/x-javascript','text/x-javascript','text/jscript','text/livescript']);
    const fragments = [];
    const excluded = [];
    for (const script of document.querySelectorAll('script')) {
      const type = (script.getAttribute('type') || '').trim().toLowerCase().split(';')[0];
      if (script.hasAttribute('src')) { excluded.push({reason:'external script',src:script.getAttribute('src')}); continue; }
      if (!executableTypes.has(type)) { excluded.push({reason:'inert or non-JavaScript type',type}); continue; }
      if (script.hasAttribute('nomodule')) { excluded.push({reason:'nomodule is inactive in the tested modern Chrome'}); continue; }
      if (script.textContent) fragments.push({kind:'script',type,code:script.textContent});
    }
    for (const element of document.querySelectorAll('*')) {
      for (const attribute of element.attributes) {
        if (/^on[a-z]+$/i.test(attribute.name) && attribute.value) fragments.push({kind:'event handler',attribute:attribute.name,code:attribute.value});
        if (/^(?:href|src|action)$/i.test(attribute.name) && /^javascript:/i.test(attribute.value)) fragments.push({kind:'JavaScript URL',attribute:attribute.name,code:attribute.value.slice(11)});
      }
    }
    return {fragments,excluded};
  },html);
  const combined = parsed.fragments.map(item=>item.code).join('\n;\n');
  return {capturedAt:new Date().toISOString(),htmlSha256:createHash('sha256').update(html).digest('hex'),sourceBytes:Buffer.byteLength(combined),gzipBytes:combined ? gzipSync(combined).length : 0,...parsed};
}

export async function saveInlineJavaScript(folder, name, html, evidence, metadata={}) {
  await writeFile(resolve(folder,`${name}.html`),html);
  await writeFile(resolve(folder,`${name}-inline-javascript.json`),JSON.stringify({...evidence,...metadata},null,2));
}

export async function accountInlineJavaScript(toolsRoot,port,folder,name,html,metadata={}) {
  const {browser,page} = await connectParser(toolsRoot,port);
  try {
    const evidence = await inspectInlineJavaScript(page,html);
    await saveInlineJavaScript(folder,name,html,evidence,metadata);
    return evidence;
  } finally { await page.close(); await browser.disconnect(); }
}
