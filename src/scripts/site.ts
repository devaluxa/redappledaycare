import {site} from '../data/site';
import {contactPayload,sendContact,contactErrorMessage} from '../lib/contact';
document.documentElement.classList.add('js');
const menu=document.querySelector<HTMLButtonElement>('.menu-toggle');
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));document.querySelector('nav')?.classList.toggle('is-open',open);});
document.querySelectorAll<HTMLButtonElement>('.dropdown-toggle').forEach(button=>{
  const parent=button.closest('li')!;
  const set=(open:boolean)=>{button.setAttribute('aria-expanded',String(open));parent.classList.toggle('is-open',open);};
  button.addEventListener('click',()=>set(button.getAttribute('aria-expanded')!=='true'));
  parent.addEventListener('keydown',event=>{if(event.key==='Escape'){set(false);button.focus();}});
  parent.addEventListener('pointerenter',()=>{if(matchMedia('(min-width: 1100px)').matches)set(true);});
  parent.addEventListener('pointerleave',()=>{if(matchMedia('(min-width: 1100px)').matches&&!parent.contains(document.activeElement))set(false);});
  parent.addEventListener('focusout',()=>{queueMicrotask(()=>{if(!parent.contains(document.activeElement))set(false);});});
});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){menu.setAttribute('aria-expanded','false');document.querySelector('nav')?.classList.remove('is-open');menu.focus();}});
document.querySelectorAll<HTMLElement>('.gallery').forEach(gallery=>{
  gallery.querySelector<HTMLElement>('.gallery-filters')!.hidden=false;
  gallery.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
    gallery.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    let count=0;gallery.querySelectorAll<HTMLElement>('[data-category]').forEach(item=>{item.hidden=button.dataset.filter!=='all'&&item.dataset.category!==button.dataset.filter;if(!item.hidden)count++;});
    gallery.querySelector('[data-gallery-status]')!.textContent=`${count} photographs shown`;
  }));
});
const dialog=document.querySelector<HTMLDialogElement>('.lightbox')!;
const photo=dialog.querySelector<HTMLImageElement>('img')!;
let links:HTMLAnchorElement[]=[];let current=0;let returnFocus:HTMLElement|null=null;let startX=0;
function showPhoto(index:number){current=(index+links.length)%links.length;const a=links[current];photo.src=a.href;photo.alt=a.dataset.caption||'';dialog.querySelector('figcaption')!.textContent=`${a.dataset.caption||''} — ${current+1} of ${links.length}`;}
document.querySelectorAll<HTMLAnchorElement>('[data-lightbox]').forEach(a=>a.addEventListener('click',event=>{
  event.preventDefault();returnFocus=a;links=[...a.closest('.gallery')!.querySelectorAll<HTMLAnchorElement>('[data-lightbox]')].filter(a=>!a.closest<HTMLElement>('figure')!.hidden);showPhoto(links.indexOf(a));dialog.showModal();document.body.classList.add('lightbox-open');dialog.querySelector<HTMLButtonElement>('.lightbox-close')!.focus();
}));
dialog.querySelector('.lightbox-close')?.addEventListener('click',()=>dialog.close());
dialog.querySelector('.lightbox-prev')?.addEventListener('click',()=>showPhoto(current-1));
dialog.querySelector('.lightbox-next')?.addEventListener('click',()=>showPhoto(current+1));
dialog.addEventListener('close',()=>{document.body.classList.remove('lightbox-open');photo.removeAttribute('src');returnFocus?.focus({preventScroll:true});});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showPhoto(current+1);}if(e.key==='ArrowLeft'){e.preventDefault();showPhoto(current-1);}});
photo.addEventListener('touchstart',e=>{startX=e.changedTouches[0].screenX;},{passive:true});
photo.addEventListener('touchend',e=>{const distance=e.changedTouches[0].screenX-startX;if(Math.abs(distance)>60)showPhoto(current+(distance<0?1:-1));},{passive:true});
document.querySelectorAll<HTMLFormElement>('[data-contact-form]').forEach(form=>{
  const status=form.querySelector<HTMLElement>('[data-form-status]')!,submit=form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const mounted=performance.now();
  let signature:string|null=null,requestKey:string|null=null;
  let requestPayload:ReturnType<typeof contactPayload>|null=null;
  submit.disabled=false;
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(submit.disabled)return;
    const inputs=[...form.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('input,textarea')];
    inputs.forEach(i=>{i.setCustomValidity(i.value.trim()?'':'Please complete this field.');i.setAttribute('aria-invalid',String(!i.validity.valid));});
    if(!form.checkValidity()){status.textContent='Please complete the required fields and enter a valid email address.';inputs.find(i=>!i.validity.valid)?.focus();return;}
    submit.disabled=true;form.setAttribute('aria-busy','true');status.textContent='Sending your enquiry…';
    try{
      const values={name:(form.elements.namedItem('name') as HTMLInputElement).value,email:(form.elements.namedItem('email') as HTMLInputElement).value,subject:(form.elements.namedItem('subject') as HTMLInputElement).value,message:(form.elements.namedItem('message') as HTMLTextAreaElement).value};
      const payload=contactPayload(values,location.href,performance.now()-mounted);
      const nextSignature=JSON.stringify({fields:payload.fields,pageUrl:payload.pageUrl});
      // An unchanged retry must reuse both the key and the exact original body.
      if(signature!==nextSignature||!requestKey||!requestPayload){signature=nextSignature;requestKey=crypto.randomUUID();requestPayload=payload;}
      await sendContact(site.formEndpoint,requestPayload,requestKey);
      form.reset();signature=null;requestKey=null;requestPayload=null;
      inputs.forEach(input=>input.removeAttribute('aria-invalid'));
      status.textContent='Thank you. Your enquiry has been submitted.';
    }
    catch(error){status.textContent=contactErrorMessage(error);}
    finally{submit.disabled=false;form.removeAttribute('aria-busy');}
  });
  form.addEventListener('input',event=>{const input=event.target as HTMLInputElement;input.setCustomValidity('');input.removeAttribute('aria-invalid');});
});
const hero=document.querySelector('.hero');
if(hero){
  const slides=[...hero.querySelectorAll<HTMLElement>('.hero-slide')];
  const controls=hero.querySelector<HTMLElement>('.hero-controls')!;
  const buttons=[...controls.querySelectorAll<HTMLButtonElement>('[data-slide]')];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0,manuallyPaused=false,hovered=false,focused=false;
  let timer:ReturnType<typeof setInterval>|undefined;
  const pause=document.createElement('button');
  pause.type='button';pause.className='hero-pause';pause.setAttribute('aria-label','Pause welcome slideshow');pause.textContent='Ⅱ';
  controls.append(pause);controls.hidden=false;
  slides.forEach((slide,i)=>{slide.hidden=false;slide.classList.toggle('is-active',i===0);});
  function update(index:number){active=(index+slides.length)%slides.length;slides.forEach((slide,i)=>slide.classList.toggle('is-active',i===active));buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));}
  function schedule(){
    clearInterval(timer);
    const stopped=manuallyPaused||motion.matches;
    hero!.classList.toggle('is-paused',stopped);
    pause.setAttribute('aria-label',stopped?'Play welcome slideshow':'Pause welcome slideshow');
    pause.setAttribute('aria-pressed',String(stopped));pause.textContent=stopped?'▶':'Ⅱ';
    if(!stopped&&!hovered&&!focused&&!document.hidden)timer=setInterval(()=>update(active+1),5000);
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{update(i);manuallyPaused=true;schedule();}));
  pause.addEventListener('click',()=>{manuallyPaused=!manuallyPaused;schedule();});
  hero.addEventListener('pointerenter',()=>{hovered=true;schedule();});
  hero.addEventListener('pointerleave',()=>{hovered=false;schedule();});
  hero.addEventListener('focusin',()=>{focused=true;schedule();});
  hero.addEventListener('focusout',()=>{queueMicrotask(()=>{focused=hero.contains(document.activeElement);schedule();});});
  hero.addEventListener('keydown',event=>{const e=event as KeyboardEvent;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();update(active+(e.key==='ArrowRight'?1:-1));manuallyPaused=true;schedule();buttons[active].focus();}});
  document.addEventListener('visibilitychange',schedule);motion.addEventListener('change',schedule);schedule();
}
