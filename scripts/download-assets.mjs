import fs from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';import {execFile} from 'node:child_process';import {promisify} from 'node:util';import sharp from 'sharp';
const exec=promisify(execFile);const urls=JSON.parse(await fs.readFile('work/source/asset-urls.json','utf8'));await fs.mkdir('public/assets',{recursive:true});await fs.mkdir('work/originals',{recursive:true});const manifest=[];
async function asset(url){let u;try{u=new URL(url)}catch{return}const ext=path.extname(u.pathname).toLowerCase();if(!/\.(png|jpe?g|webp|svg|gif|pdf|woff2?)$/.test(ext))return;
 const hash=crypto.createHash('sha256').update(u.origin+u.pathname).digest('hex').slice(0,10),name=decodeURIComponent(path.basename(u.pathname)).replace(/[^a-zA-Z0-9._-]/g,'-');const original='work/originals/'+hash+'-'+name;
 try{try{await fs.access(original)}catch{await exec('curl.exe',['-f','-sS','-L','--max-time','35',url,'-o',original],{maxBuffer:1024*1024});}const buf=await fs.readFile(original);const item={source:url,bytes:buf.length,local:'/assets/'+hash+'-'+name,variants:[]};
 if(ext==='.pdf'){if(buf.subarray(0,5).toString()!=='%PDF-')throw Error('Not a PDF');item.local=u.pathname;await fs.mkdir('public'+path.dirname(u.pathname),{recursive:true});await fs.writeFile('public'+u.pathname,buf);item.optimizedBytes=buf.length;}
 else if(/\.(jpe?g|png|webp)$/.test(ext)){const m=await sharp(buf).metadata();item.width=m.width;item.height=m.height;item.local='/assets/'+hash+'-'+path.parse(name).name+'.webp';await sharp(buf).rotate().webp({quality:84}).toFile('public'+item.local);item.optimizedBytes=(await fs.stat('public'+item.local)).size;
 for(const width of [480,960,1600])if(m.width>width){const variant='/assets/'+hash+'-'+width+'.webp';await sharp(buf).rotate().resize({width,withoutEnlargement:true}).webp({quality:80}).toFile('public'+variant);item.variants.push({width,local:variant,bytes:(await fs.stat('public'+variant)).size});}}
 else{await fs.writeFile('public'+item.local,buf);item.optimizedBytes=buf.length;}
 manifest.push(item);
 }catch(e){manifest.push({source:url,error:e.message});console.log('FAILED',url,e.message.slice(0,130));}}
for(let i=0;i<urls.length;i+=8){await Promise.all(urls.slice(i,i+8).map(asset));console.log(Math.min(i+8,urls.length)+'/'+urls.length);}
await fs.writeFile('src/data/assets.json',JSON.stringify(manifest,null,2));await fs.writeFile('docs/asset-manifest.json',JSON.stringify(manifest,null,2));console.log('Saved',manifest.filter(x=>!x.error).length,'assets;',manifest.filter(x=>x.error).length,'failures');
