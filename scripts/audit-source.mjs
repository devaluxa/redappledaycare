import fs from 'node:fs/promises';
import path from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {load} from 'cheerio';
const exec=promisify(execFile), base='https://redappledaycareedmonton.ca';
await fs.mkdir('work/source',{recursive:true}); await fs.mkdir('src/data',{recursive:true}); await fs.mkdir('docs',{recursive:true});
async function get(url){return (await exec('curl.exe',['-sS','-L','--max-time','40',url],{maxBuffer:20*1024*1024})).stdout;}
const seed=process.argv[2];
const pages=JSON.parse(seed ? await fs.readFile(path.join(seed,'pages.json'),'utf8') : await get(base+'/wp-json/wp/v2/pages?per_page=100'));
const posts=JSON.parse(seed ? await fs.readFile(path.join(seed,'posts.json'),'utf8') : await get(base+'/wp-json/wp/v2/posts?per_page=100'));
await fs.writeFile('work/source/public-pages.json',JSON.stringify(pages,null,2)); await fs.writeFile('work/source/public-posts.json',JSON.stringify(posts,null,2));
const output=[]; const assets=new Set(); const styles=new Set();
async function audit(p,type){
 const url=p.link, route=new URL(url).pathname, html=await get(url); const $=load(html);
 await fs.writeFile('work/source/'+(route==='/'?'home':p.slug)+'.html',html);
 $('link[rel="stylesheet"]').each((_,el)=>{const u=$(el).attr('href');if(u?.includes(base)&& !u.includes('/plugins/'))styles.add(u)});
 const content=load(p.content.rendered); const images=[];
 content('img').each((_,el)=>{const e=content(el);images.push({src:e.attr('src'),alt:e.attr('alt')||'',srcset:e.attr('srcset')||''})});
 $('img').each((_,el)=>{const e=$(el);for(const v of [e.attr('src'),e.attr('data-src')])if(v?.startsWith('http'))assets.add(v); const ss=e.attr('srcset'); if(ss)ss.split(',').forEach(v=>assets.add(v.trim().split(' ')[0]));});
 for(const m of html.matchAll(/https?:[^\s"'<>\\]+\.(?:png|jpe?g|webp|svg|gif|pdf)(?:\?[^\s"'<>\\]*)?/gi))assets.add(m[0].replaceAll('&amp;','&'));
 const links=[];$('a[href]').each((_,el)=>{const e=$(el);const href=e.attr('href');links.push({text:e.text().trim(),url:href});if(/\.pdf/i.test(href))assets.add(new URL(href,url).href)});
 output.push({route,slug:p.slug,type,title:load(p.title.rendered).text(),date:p.date,modified:p.modified,description:$('meta[name="description"]').attr('content')||'',canonical:$('link[rel="canonical"]').attr('href')||'',content:p.content.rendered,images,links});
 console.log(route,html.length,images.length+' images');
}
for(let i=0;i<pages.length+posts.length;i+=4)await Promise.all([...pages.map(p=>[p,'page']),...posts.map(p=>[p,'post'])].slice(i,i+4).map(([p,t])=>audit(p,t)));
// Elementor backgrounds and theme decorative assets are part of the public rendering.
const ids=new Set(pages.map(p=>p.id));for(const id of [18,4636,...ids])styles.add(base+'/wp-content/uploads/elementor/css/post-'+id+'.css');
const css=[];for(let i=0;i<[...styles].length;i+=6)await Promise.all([...styles].slice(i,i+6).map(async url=>{try{const text=await get(url);if(text.includes('{')){css.push({url,text});for(const m of text.matchAll(/url\(["']?([^)'"\s]+)["']?\)/g)){try{const u=new URL(m[1],url).href;if(/\.(png|jpe?g|webp|svg|gif|woff2?)(\?|$)/i.test(u))assets.add(u)}catch{}}}}catch(e){console.log('CSS failed',url)}}));
await fs.writeFile('work/source/styles.json',JSON.stringify(css,null,2));
await fs.writeFile('src/data/source.json',JSON.stringify(output.sort((a,b)=>a.route.localeCompare(b.route)),null,2));
await fs.writeFile('work/source/asset-urls.json',JSON.stringify([...assets].sort(),null,2));
console.log('Audited',output.length,'routes;',assets.size,'asset URLs;',css.length,'style sheets');
