import fs from 'node:fs/promises';import path from 'node:path';
const pages=JSON.parse(await fs.readFile('src/data/pages.json'));const assets=JSON.parse(await fs.readFile('src/data/assets.json'));const used=new Set();
for(const p of pages){for(const match of p.body.matchAll(/\/assets\/[a-zA-Z0-9._-]+/g))used.add(match[0]);}
for(const ending of ['/logo-cm.png','/logo-cm-300x68-removebg-preview.png','/alberta-logo-300x115-1.png','/accreditation-early-learning-care-services.png','/bg-h-1-1.jpeg'])used.add(assets.find(a=>a.source.endsWith(ending)).local);
const folder=path.resolve('public/assets');const files=await fs.readdir(folder);const removed=[];
for(const name of files){const local='/assets/'+name;if(!used.has(local)){const target=path.resolve(folder,name);if(path.dirname(target)!==folder)throw Error('Asset outside project folder');await fs.unlink(target);removed.push(local);}}
let imageOriginalBytes=0,imageLocalBytes=0,renderedBytes480=0;const kept=[];
for(const a of assets){const included=used.has(a.local)||(a.variants||[]).some(v=>used.has(v.local));a.included=included;if(included){kept.push(a);if(a.width){imageOriginalBytes+=a.bytes;imageLocalBytes+=a.optimizedBytes;renderedBytes480+=(a.variants||[]).find(v=>v.width===480)?.bytes||a.optimizedBytes;}}}
await fs.writeFile('docs/asset-manifest.json',JSON.stringify(assets,null,2));
await fs.writeFile('docs/asset-measurements.json',JSON.stringify({publiclyObservedAssetUrls:assets.length,retainedAssets:kept.length,removedUnusedFiles:removed.length,retainedPhotos:kept.filter(a=>a.width).length,imageOriginalBytes,imageLocalBytes,renderedBytes480,fullSizeDifferenceBytes:imageOriginalBytes-imageLocalBytes,notes:'Actual byte counts. Responsive 480px figure counts one 480px variant (or original for smaller assets) per retained image; it is a comparable asset-set measurement, not a claimed page transfer total. All exported photos omit EXIF metadata.'},null,2));
console.log({retainedAssets:kept.length,removedUnusedFiles:removed.length,imageOriginalBytes,imageLocalBytes,renderedBytes480});
