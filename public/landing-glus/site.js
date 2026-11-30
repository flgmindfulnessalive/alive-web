(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};

/* cápsula: clara cuando sale del héroe oscuro */
const cap=$('.cap'), dark=$('.hero,.phero');
const onScroll=()=>{if(!cap)return;const lim=dark?dark.getBoundingClientRect().bottom-70:-1;cap.classList.toggle('light',lim<0);};
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* menú móvil */
const mb=$('.cap .menu'), dr=$('.drawer');
if(mb&&dr){mb.addEventListener('click',()=>{const o=dr.classList.toggle('open');mb.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':'';});
 $$('a',dr).forEach(a=>a.addEventListener('click',()=>{dr.classList.remove('open');document.body.style.overflow='';}));}

/* aparición al hacer scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');io.unobserve(e.target);}}),{threshold:.22});
$$('.rv,.mani,.chain,.report,.share').forEach(e=>io.observe(e));

/* héroe por capítulos: el celular cuenta la historia y el fondo cambia con él */
const hero=$('.hero[data-chapters]');
if(hero){
  const btns=$$('.chap button',hero), ph=$('.phone video',hero), bgs=$$('.bg video',hero);
  let i=0, raf=0;
  const go=n=>{
    i=(n+btns.length)%btns.length;
    btns.forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-selected',k===i);b.style.setProperty('--p','0%');});
    bgs.forEach((v,k)=>{const on=k===i;v.classList.toggle('on',on);if(on){v.currentTime=0;v.play().catch(()=>{});}else setTimeout(()=>{if(!v.classList.contains('on'))v.pause()},1200);});
    ph.src=btns[i].dataset.src;ph.poster=btns[i].dataset.poster;ph.play().catch(()=>{});
  };
  const tick=()=>{if(ph.duration)btns[i].style.setProperty('--p',(ph.currentTime/ph.duration*100)+'%');raf=requestAnimationFrame(tick);};
  ph.addEventListener('ended',()=>go(i+1));
  btns.forEach((b,k)=>b.addEventListener('click',()=>go(k)));
  go(0);tick();
}

/* video principal */
$$('.film').forEach(f=>{const v=$('video',f);
  const start=()=>{if(f.classList.contains('playing'))return;f.classList.add('playing');v.controls=true;v.muted=false;v.currentTime=0;v.play();};
  f.addEventListener('click',start);f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();start();}});
  v.addEventListener('ended',()=>{f.classList.remove('playing');v.controls=false;});});

/* videos que solo corren cuando se ven */
const vio=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting)v.play().catch(()=>{});else v.pause();}),{threshold:.15});
$$('video[data-auto]').forEach(v=>vio.observe(v));

/* formulario → WhatsApp */
const fm=$('#form-contacto');
if(fm)fm.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(fm);
  const t=`Hola Eduardo, soy ${d.get('nombre')}${d.get('empresa')?' de '+d.get('empresa'):''}. Me interesa GLUS como ${d.get('perfil')}. ${d.get('mensaje')||''} Mi correo: ${d.get('correo')}`;
  location.href=fm.dataset.wa+'?text='+encodeURIComponent(t.trim());});

/* aviso de cookies (solo cookies necesarias) */
const ck=$('.ck');
if(ck&&store.get('glus-ck')!=='ok'){ck.classList.add('show');$('button',ck).addEventListener('click',()=>{store.set('glus-ck','ok');ck.classList.remove('show');});}
})();
