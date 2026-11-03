import fs from 'node:fs/promises';import path from 'node:path';import assert from 'node:assert/strict';import {load} from 'cheerio';
const pages=JSON.parse(await fs.readFile('src/data/pages.json'));const errors=[];let imageCount=0,linkCount=0;
async function exists(file){try{await fs.access(file);return true}catch{return false}}
for(const page of pages){const file=path.join('dist',page.route,'index.html');const html=await fs.readFile(file,'utf8');const $=load(html);
 if($('h1').length!==1)errors.push(page.route+' has '+$('h1').length+' h1 headings');
 const ids=new Set();$('[id]').each((_,e)=>{const id=$(e).attr('id');if(ids.has(id))errors.push(page.route+' duplicate id '+id);ids.add(id);});
 for(const e of $('a[href],img[src],script[src],link[href]').toArray()){const element=$(e),url=element.attr('href')||element.attr('src');if(!url)continue;
 if(element.is('img'))imageCount++;if(element.is('a'))linkCount++;
 if(/^https?:/.test(url)){if(/redappledaycareedmonton\.(ca|com)\//.test(url))errors.push(page.route+' old-host request '+url);continue;}if(!url.startsWith('/')&&!url.startsWith('#'))continue;
 const u=new URL(url,'http://localhost'+page.route),target=u.pathname;
 const targetFile='dist'+decodeURIComponent(target)+(target.endsWith('/')?'index.html':'');
 if(!await exists(targetFile))errors.push(page.route+' missing '+url);
 if(u.hash&&await exists(targetFile)&&targetFile.endsWith('.html')){const targetHtml=load(await fs.readFile(targetFile,'utf8'));if(!targetHtml('[id]').toArray().some(e=>targetHtml(e).attr('id')===decodeURIComponent(u.hash.slice(1))))errors.push(page.route+' missing anchor '+url);}
 }
 if(/wp-content\/plugins|wp-includes|googletagmanager|google-analytics|admin-ajax/.test(html))errors.push(page.route+' runtime dependency');
 if(!$('meta[name="robots"]').attr('content')?.includes('noindex'))errors.push(page.route+' review indexing enabled');
}
assert.equal(errors.length,0,errors.join('\n'));console.log(`Verified ${pages.length} routes, ${imageCount} image references, ${linkCount} links, one h1 per page, local assets/anchors, no WordPress runtime, and noindex review metadata.`);
await fs.writeFile('docs/build-verification.json',JSON.stringify({routes:pages.length,imageCount,linkCount,errors,checkedAt:new Date().toISOString()},null,2));
