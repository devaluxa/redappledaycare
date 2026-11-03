import fs from 'node:fs/promises';import {load} from 'cheerio';
const source=JSON.parse(await fs.readFile('src/data/source.json','utf8'));
const assets=JSON.parse(await fs.readFile('src/data/assets.json','utf8'));const byUrl=new Map(assets.filter(a=>!a.error).map(a=>[a.source.split('?')[0],a]));
const base='https://redappledaycareedmonton.ca';const omitted=new Set(['/pricing/','/registration/','/our-teachers/']);
const retained=source.filter(p=>p.type==='page'||p.type==='post').filter(p=>!omitted.has(p.route));const routes=new Set(retained.map(p=>p.route));const changes=[];
const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const local=url=>byUrl.get((url||'').split('?')[0])?.local||url;
function img(url,alt='',cls='',priority=false){let a=byUrl.get((url||'').split('?')[0]);if(!a)throw Error('Unmigrated image '+url);const original=byUrl.get((url||'').replace(/-\d+x\d+(\.[a-z]+)$/i,'$1'));if(original&&original.width>a.width&&Math.abs(original.width/original.height-a.width/a.height)<.03)a=original;const variants=[...(a.variants||[]),{width:a.width,local:a.local}].sort((a,b)=>a.width-b.width);return `<img src="${esc(a.local)}" ${a.width?`width="${a.width}" height="${a.height}"`:''} ${a.variants?.length?`srcset="${variants.map(v=>`${esc(v.local)} ${v.width}w`).join(', ')}" sizes="${cls==='hero-photo'?'100vw':'(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 600px'}"`:''} alt="${esc(alt)}" class="${cls}" ${priority?'fetchpriority="high" loading="eager"':'loading="lazy"'} decoding="async">`;}
function link(href,text=''){
 if(!href||href==='#'){if(/tour/i.test(text))return '/contact/#contact';if(/Daily Routine/i.test(text))return '#daily-routine';return null;}
 if(href.startsWith('#'))return href;
 if(href==='http://info')return '#info';
 if(/^tel:/.test(href))return href.includes('780')?'tel:+17804432789':null;
 if(href.includes('/cdn-cgi/l/email-protection'))return 'mailto:redapple.edmonton@gmail.com';
 try{const u=new URL(href,base);if(u.hostname==='redappledaycareedmonton.ca'||u.hostname==='redappledaycareedmonton.com'){
 if(byUrl.has((u.origin+u.pathname)))return local(u.origin+u.pathname);
 if(u.pathname==='/')return '/'+u.hash;
 if(u.pathname.startsWith('/all-teachers/')||omitted.has(u.pathname)||u.pathname.startsWith('/all-events/'))return null;
 if(routes.has(u.pathname))return u.pathname+u.hash;
 if(u.pathname.startsWith('/wp-content/'))return local(u.href);
 if(/^\/(author|tag|category|2024)\//.test(u.pathname))return '/blog/';
 return u.pathname+u.search+u.hash;
 }return href;}catch{return href;}
}
function clean(html){const $=load(html||'',null,false);$('script,style,iframe,form,svg,i,button,.sec-btns,.category-bg1,.category-bg2,.category-bg3,.vs-circle,.shape-mockup,.table-icon,.testi-rating').remove();
 $('.__cf_email__').each((_,e)=>$(e).replaceWith('redapple.edmonton@gmail.com'));
 $('img').each((_,e)=>{const n=$(e);n.replaceWith(img(n.attr('src'),n.attr('alt')==='FAQ'?'Daycare learning and activities':n.attr('alt')||'', 'content-photo'))});
 $('a').each((_,e)=>{const a=$(e),href=link(a.attr('href'),a.text());if(href)a.attr('href',href);else a.replaceWith(a.html()||'');});
 $('table').each((_,e)=>{$(e).attr('class','schedule');$(e).find('th').attr('scope','col');$(e).wrap('<div class="table-wrap"></div>')});
 const map={'title-area':'section-heading','sec-subtitle':'eyebrow','sec-title':'section-title','sec-text':'intro','vs-btn':'button','checklist':'checklist','feature-style2':'feature-card','feature-style1':'feature-card'};
 $('*').each((_,e)=>{const n=$(e);const cls=(n.attr('class')||'').split(/\s+/).flatMap(c=>map[c]?[map[c]]:['content-photo','schedule','table-wrap'].includes(c)?[c]:[]).join(' ');for(const key of Object.keys(e.attribs||{})){if(!['href','src','srcset','sizes','alt','width','height','loading','decoding','fetchpriority','class','scope','colspan','rowspan','id','target'].includes(key))n.removeAttr(key);}if(cls)n.attr('class',cls);else n.removeAttr('class');if(n.attr('target'))n.attr('rel','noopener noreferrer');});
 return $.html();}
const form=`<form class="contact-form" data-contact-form method="dialog" novalidate><div class="form-grid"><label>Name <span aria-hidden="true">*</span><input name="name" autocomplete="name" required maxlength="100"></label><label>Email <span aria-hidden="true">*</span><input name="email" type="email" autocomplete="email" required maxlength="200"></label><label class="full">Subject <span aria-hidden="true">*</span><input name="subject" required maxlength="200"></label><label class="full">Message <span aria-hidden="true">*</span><textarea name="message" rows="5" required maxlength="5000"></textarea></label></div><p data-form-status role="status" aria-live="polite"></p><button class="button" type="submit" disabled>SEND</button><noscript><p>Please enable JavaScript to send your enquiry, or use the phone or email links to contact the daycare.</p></noscript></form>`;
function gallery($,selector='.ekit_gallery_grid_item'){
 const seen=new Set();const items=$(selector).map((_,e)=>{const n=$(e),i=n.find('img').first(),url=n.find('a[href]').first().attr('href')||i.attr('src');if(!url||seen.has(url))return null;seen.add(url);return {src:url,title:n.find('.elementskit-gallery-title').text().trim()||i.attr('alt')||'Daycare gallery',category:n.find('.elementskit-gallery-label').text().trim()||'Gallery'};}).get();
 const cats=[...new Set(items.map(i=>i.category))];return `<div class="gallery" data-gallery><div class="gallery-filters" aria-label="Filter gallery" hidden><button type="button" aria-pressed="true" data-filter="all">All</button>${cats.map(c=>`<button type="button" aria-pressed="false" data-filter="${esc(c)}">${esc(c)}</button>`).join('')}</div><p class="sr-only" aria-live="polite" data-gallery-status></p><div class="gallery-grid">${items.map((i,k)=>`<figure data-category="${esc(i.category)}"><a href="${esc(local(i.src))}" data-lightbox data-caption="${esc(i.title)}" aria-label="View ${esc(i.title)} — photo ${k+1}">${img(i.src,i.title,'gallery-photo')}<span class="gallery-overlay"><strong>${esc(i.title)}</strong><span>${esc(i.category)}</span><span aria-hidden="true">⊕</span></span></a></figure>`).join('')}</div></div>`;
}
function widget(w,page){const $=load(w.html()||'',null,false), type=(w.attr('data-widget_type')||'').split('.')[0];let html='';
 if(type==='slides')return '';
 if(type==='form'){if(/newsletter/i.test(w.parent().text()))return `<div class="newsletter"><p>Newsletter signup is unavailable in local preview.</p></div>`;return form;}
 if(type==='template')return '';
 if(type==='elementskit-gallery')return gallery($);
 if(type==='toggle'||type==='kiddinofaq'){
 const items=$('.elementor-toggle-item,.accordion-item');return `<div class="accordions">${items.map((i,e)=>{let n=$(e),title=n.find('.elementor-tab-title,.accordion-button').first().text().trim(),content=n.find('.elementor-tab-content,.accordion-body').first().html();return `<details ${type==='kiddinofaq'&&i===0?'open':''}><summary>${esc(title)}</summary><div>${clean(content)}</div></details>`}).get().join('')}</div>`;
 }
 if(type==='kiddinotestimonialslider'){
 const seen=new Set();return `<div class="section-heading"><span class="eyebrow">${esc($('.sec-subtitle').first().text().trim())}</span><h2>${esc($('.sec-title').first().text().trim())}</h2></div><div class="testimonials">${$('[class*="testi-style"]').map((_,e)=>{const n=$(e),text=n.find('.testi-text').text().trim(),name=n.find('.testi-name').text().trim();if(!text||seen.has(text))return '';seen.add(text);return `<blockquote><p>${esc(text)}</p><cite>${esc(name)}</cite></blockquote>`}).get().join('')}</div>`;
 }
 if(type==='kiddinoserviceslider')return `<div class="services">${$('.service-style1').map((_,e)=>{const n=$(e);return `<article class="service-card">${img(n.find('.service-img img').attr('src'),n.find('.service-title').text().trim(),'service-photo')}<div>${img(n.find('.service-icon img').attr('src'),'','service-icon')}<h3>${esc(n.find('.service-title').text().trim())}</h3><p>${esc(n.find('.service-text').text().trim())}</p></div></article>`}).get().join('')}</div>`;
 if(type==='categoryslider')return `<div class="section-heading"><span class="eyebrow">${esc($('.sec-subtitle').text().trim())}</span><h2>${esc($('.sec-title').text().trim())}</h2></div><div class="program-cards">${$('.category-style1').map((i,e)=>{const n=$(e),routes=['/infants-and-toddlers-program/','/pre-school-program/','/school-age-program/'];return `<a class="program-card" href="${routes[i]}"><span>${esc(n.find('.grade-label').text().trim())}</span><h3>${esc(n.find('.category-name').text().trim())}</h3><p>${esc(n.find('.category-label').text().trim())}</p></a>`}).get().join('')}</div>`;
 if(type==='kiddinotablelist')return `<div class="session-table"><h2>${esc($('.sec-title').text().trim())}</h2><p>${esc($('.sec-text').text().trim())}</p><div class="table-wrap"><table class="schedule"><tbody>${$('.tr').map((_,e)=>`<tr><th scope="row">${esc($(e).find('.th').text())}</th><td>${esc($(e).find('.td').text())}</td></tr>`).get().join('')}</tbody></table></div><p class="review-note">Source schedule retained for review. These session times differ from the operating hours and program routines; please confirm with the daycare.</p></div>`;
 if(type==='kiddinoteachers')return `<div class="team-grid">${$('.team-style1').map((_,e)=>{const n=$(e),name=n.find('.team-name').text().trim();if(!['Vijayalakshmi Arunkumar','Kalaivani Ravikumar'].includes(name))return '';const i=n.find('img').first();return `<article>${i.length?img(i.attr('src'),'Published image accompanying '+name,'team-photo'):''}<h3>${esc(name)}</h3><p>${esc(n.find('.team-degi').text().trim())}</p></article>`}).get().join('')}</div>`;
 if(type==='kiddinobutton'){
 const a=$('a').first();let text=a.text().trim();let href=link(a.attr('href'),text);if(/Book a Tour/i.test(text)){text='Contact us to request a tour';changes.push({route:page.route,source:'Book a Tour → #',replacement:'/contact/#contact'});}return href?`<a class="button" href="${esc(href)}">${esc(text)}</a>`:'';
 }
 if(type==='kiddinoimagebox'||type==='image')return `<div class="photo-composition">${$('img').map((_,e)=>{const n=$(e);return img(n.attr('src'),n.attr('alt')==='FAQ'?'Daycare activities':n.attr('alt')||'','content-photo')}).get().join('')}</div>`;
 if(type==='elementskit-icon-box'){const href=link($('a').first().attr('href'));const body=clean($('.box-body').html());return `<div class="contact-card">${href?`<a href="${esc(href)}">${body}</a>`:body}</div>`;}
 if(type==='google_maps')return `<div class="map-placeholder"><p>Suite 101-8944 182 St NW, Edmonton, AB T5T 2E3</p><a href="https://www.google.com/maps/search/?api=1&amp;query=8944+182+St+NW+Edmonton">Open directions in Google Maps</a></div>`;
 if(type==='kiddinomasonrygallery')return gallery($,'.gallery-style1');
 if(type==='kiddinosalidergallerytab')return '';
 if(type==='menu-anchor')return `<span id="${esc($('.elementor-menu-anchor').attr('id')||w.attr('id'))}"></span>`;
 html=clean($.html());
 if(type==='html'&&html.includes('<table'))html=`<div id="daily-routine">${html}</div>`;
 if(type==='heading'&&html.match(/Infants and Toddlers Program/)&&page.route==='/pre-school-program/')html+=`<p class="review-note">The source uses this infant/toddler heading on the preschool routine. Retained pending owner correction.</p>`;
 return html;
}
const heroUrls=['little-boy-creatively-expresses-himself-through-playing-with-his-mother-with-building-blocks-happy-male-child-smiling-while-his-mother-holds-his-cute-baby-sibling_76964-262669-transformed.webp','DeWatermark.ai_1726697743079.webp','DeWatermark.ai_1726697726286.webp'].map(n=>base+'/wp-content/uploads/2024/09/'+n);
const hero=`<section class="hero" aria-label="Welcome to Red Apple Daycare"><div class="hero-images">${heroUrls.map((u,i)=>`<div class="hero-slide" ${i?'hidden':''}>${img(u,'','hero-photo',i===0)}</div>`).join('')}</div><div class="hero-inner"><div class="hero-copy"><h1>We Prepare Your Child<br>For Life</h1><p>Montessori Is A Nurturing And Holistic Approach To Learning</p><a class="button yellow" href="https://web.timesavr.net/registration.php?cid=2974" target="_blank" rel="noopener noreferrer">Register Now</a></div></div><div class="hero-controls" hidden>${heroUrls.map((_,i)=>`<button type="button" aria-label="Show welcome photograph ${i+1}" aria-pressed="${i===0}" data-slide="${i}"></button>`).join('')}</div></section>`;
const pages=[];
for(const p of retained){
 if(p.route==='/gallery/'){const program=source.find(x=>x.route==='/programs/');const $=load(program.content);pages.push({...p,title:'Gallery',body:`<section class="content-section"><div class="container">${gallery($)}</div></section>`,galleryCount:$('.ekit_gallery_grid_item').length});continue;}
 const $=load(p.content);let sections=$('[data-elementor-type="wp-page"]').first().children().toArray();if(!sections.length)sections=$('body').children().toArray();let body='';
 for(const [index,s] of sections.entries()){
 const el=$(s);let widgets=el.is('[data-widget_type]')?el:el.find('[data-widget_type]').filter((_,w)=>$(w).attr('data-widget_type')!=='template.default'&&($(w).parents('[data-widget_type]').length===0||$(w).parents('[data-widget_type]').toArray().every(a=>$(a).attr('data-widget_type')==='template.default')));
 let content=widgets.length?widgets.map((_,w)=>widget($(w),p)).get().map((h,i)=>h?`<div class="content-block type-${(widgets.eq(i).attr('data-widget_type')||'').split('.')[0]}">${h}</div>`:'').join(''):clean(el.html());
 if(!content.trim())continue;
 const id=el.attr('data-id')||index;const isSplit=(el.find('[data-widget_type="kiddinoimagebox.default"]').length>0)&&!el.find('[data-widget_type="elementskit-gallery.default"]').length;const isContact=el.attr('id')==='contact'||content.includes('data-contact-form');
 body+=`<section class="content-section section-${id} ${isSplit?'split-section':''}" ${isContact?'id="contact"':''}><div class="container section-content">${content}</div></section>`;
 }
 if(p.route==='/')body=hero+body;
 if(p.route==='/blog/')body=`<section class="content-section"><div class="container blog-grid">${retained.filter(p=>p.type==='post').map(p=>`<article><time datetime="${p.date.split('T')[0]}">${new Date(p.date).toLocaleDateString('en-CA',{year:'numeric',month:'long',day:'numeric'})}</time><h2><a href="${p.route}">${esc(p.title)}</a></h2><a class="button" href="${p.route}">Read article</a></article>`).join('')}</div></section>`;
 if(p.route==='/school-age-program/')body+=`<section class="content-section"><div class="container"><a class="button" href="/for-parents/">Information and routines for parents</a></div></section>`;
 body=body.replaceAll('<h1','<h2').replaceAll('</h1>','</h2>');
 if(p.route==='/')body=body.replace('<h2>We Prepare Your Child','<h1>We Prepare Your Child').replace('For Life</h2>','For Life</h1>');
 let routine=0;body=body.replaceAll('id="daily-routine"',()=>`id="daily-routine${routine++?'-'+routine:''}"`);
 if(p.route==='/school-age-program/')body=body.replaceAll('href="#daily-routine"','href="/for-parents/"');
 const galleryCount=load(p.content)('.ekit_gallery_grid_item').length;
 pages.push({route:p.route,slug:p.slug,title:p.route==='/'?'Red Apple Daycare':p.title.replace('Faq’s','Frequently Asked Questions'),type:p.type,date:p.date,description:p.description,body,galleryCount});
}
await fs.writeFile('src/data/pages.json',JSON.stringify(pages,null,2));await fs.writeFile('docs/integration-changes.json',JSON.stringify(changes,null,2));
const excluded=source.filter(p=>omitted.has(p.route)||!['page','post'].includes(p.type)).map(p=>({route:p.route,title:p.title,reason:'Public template/demo material excluded under owner instructions; no live deletion performed.'}));
let previouslyExcluded=[];try{previouslyExcluded=JSON.parse(await fs.readFile('docs/excluded-template-content.json','utf8'));}catch{}
await fs.writeFile('docs/excluded-template-content.json',JSON.stringify([...new Map([...previouslyExcluded,...excluded].map(p=>[p.route,p])).values()],null,2));
console.log('Prepared',pages.length,'routes;',pages.find(p=>p.route==='/programs/').galleryCount,'program gallery photos');
