/* Dibuja y adivina: «Borrar todo» borra el dibujo, en la tablet y desde el móvil. node tests/dibuja.js */
const {JSDOM}=require('jsdom'),fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace('</head>','<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script></head>').replace('/* ---------- pintado general ---------- */','window.EV=c=>eval(c);\n/* ---------- pintado general ---------- */');
const bus=new Map();function Em(){const h={};return{on(e,f){(h[e]=h[e]||[]).push(f)},emit(e,...a){(h[e]||[]).forEach(f=>f(...a))}}}
/* no se entrega nada a una ventana ya cerrada */
function mkPeer(w){return class{constructor(id){this.w=w;this.id=id||'anon'+Math.random();const em=Em();this.on=em.on;this._em=em;bus.set(this.id,this);setTimeout(()=>em.emit('open',this.id),5)}
 connect(id){const t=bus.get(id);const a=Em(),b=Em();const A={open:false,on:a.on,send:d=>setTimeout(()=>t.w.document&&b.emit('data',JSON.parse(JSON.stringify(d))),1)};const B={open:false,on:b.on,send:d=>setTimeout(()=>w.document&&a.emit('data',JSON.parse(JSON.stringify(d))),1)};
  setTimeout(()=>{t._em.emit('connection',B);setTimeout(()=>{A.open=B.open=true;a.emit('open');b.emit('open')},2)},2);return A}destroy(){}}}
let errs=[],bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'  OK    ':'  FALLO ')+n+(c?'':' → '+x))};
const mk=ls=>new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){if(ls&&ls.pid)for(const k in ls.d)w.localStorage.setItem(k,ls.d[k]);w.HTMLCanvasElement.prototype.getContext=()=>null;w.Peer=mkPeer(w);w.QRCode=function(){};w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>{const m=a.join(' ');if(!/Not implemented/.test(m))errs.push(m)}}}).window;
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),tx=e=>e.textContent.replace(/\s+/g,' ').trim();
const raya=(w,cv)=>{cv.getBoundingClientRect=()=>({left:0,top:0,width:100,height:100});[['pointerdown',10],['pointermove',50],['pointerup',50]].forEach(([t,x])=>cv.dispatchEvent(new w.MouseEvent(t,{bubbles:true,cancelable:true,clientX:x,clientY:x})))};
const borrar=(d,z)=>[...d.querySelectorAll(z+' .pal button')].find(b=>tx(b)==='Borrar todo').click();
(async()=>{
 {const H=mk();await sleep(250);const h=H.document,n=()=>H.EV('S.db2.strokes.length');h.querySelector('.games [data-game="dibuja"]').click();h.querySelector('[data-k=net][data-v="0"]').click();h.getElementById('go').click();await sleep(60);
  h.querySelector('[data-db=go]').click();raya(H,h.getElementById('dbcv'));ok('tablet: se dibuja',n()===1,n());borrar(h,'#dbbody');ok('tablet: se borra todo',n()===0,n());raya(H,h.getElementById('dbcv'));ok('tablet: se puede seguir dibujando',n()===1,n());H.close()}
 {const H=mk(),Ps=[mk(),mk()];await sleep(250);const h=H.document,$=i=>h.getElementById(i),n=()=>H.EV('S.db2.strokes.length');h.querySelector('.games [data-game="dibuja"]').click();h.querySelector('[data-k=net][data-v="1"]').click();$('go').click();await sleep(60);
  const code=$('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});await sleep(350);$('zstart').click();await sleep(700);
  const P=Ps[H.EV('S.db2.who')],d=P.document;d.querySelector('[data-ja=dgo]').click();await sleep(700);
  raya(P,d.getElementById('jdcv'));await sleep(300);ok('móvil: el dibujo llega a la tablet',n()===1&&P.EV('JS.jd.length')===1,n());
  borrar(d,'#zjbody');await sleep(300);ok('móvil: se borra en el móvil',P.EV('JS.jd.length')===0,P.EV('JS.jd.length'));ok('móvil: se borra en la tablet',n()===0,n());
  raya(P,d.getElementById('jdcv'));borrar(d,'#zjbody');await sleep(300);ok('móvil: borrar nada más dibujar',n()===0&&P.EV('JS.jd.length')===0,n());
  raya(P,d.getElementById('jdcv'));await sleep(300);ok('móvil: se puede seguir dibujando',n()===1,n());[H,...Ps].forEach(w=>w.close())}
 ok('sin errores',!errs.length,errs[0]);process.exit(bad?1:0)})();
