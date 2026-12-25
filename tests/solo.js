/* Pasar de ronda sin tocar nada: cuenta atrás, «Esperar», pausa, ajustes, juegos lentos, velada y móviles. node tests/solo.js */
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
const hasta=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return Date.now()-t||1}catch(e){}await sleep(50)}return 0};
/* partida en la tablet, con el reloj de la cuenta adelantable: H.EV('AS.t-=ms') */
async function abre(g,ls){const H=mk(ls);await sleep(250);const h=H.document;h.querySelector('.games [data-game="'+g+'"]').click();const t=h.querySelector('[data-k=net][data-v="0"]');if(t)t.click();h.getElementById('go').click();await sleep(80);
 return{H,h,E:c=>H.EV(c),b:()=>H.EV('asBtn()'),w:()=>h.querySelector('#'+g+' .aswait')}}
const T={
async cuenta(){const o=await abre('mito'),E=o.E;E('S.fx.as=undefined');ok('sin resultado no hay cuenta',!o.b()&&!E('AS.k'));E('S.vm2.ph="drum";vmReveal()');await hasta(()=>o.b()&&o.b().dataset.as,1500);ok('la cuenta sale en el botón, de serie 5 s',o.b().dataset.as==='5'&&o.w(),o.b()&&o.b().outerHTML);
 const k=E('S.vm2.k'),ms=await hasta(()=>E('S.vm2.k')===k+1,8000);ok('pasa sola a los 5 s',ms>4300&&ms<6000,ms);await sleep(700);ok('y pasa solo una',E('S.vm2.k')===k+1);
 E('S.vm2.ph="drum";vmReveal()');await sleep(500);E('AS.t-=3000');o.h.querySelector('#mito .stage').dispatchEvent(new o.H.MouseEvent('pointerdown',{bubbles:true}));await sleep(300);ok('tocar el tablero vuelve a empezar',o.b().dataset.as==='5',o.b().dataset.as);
 o.h.querySelector('#mito [data-pause]').click();await sleep(1500);ok('en pausa no cuenta',+o.b().dataset.as===5&&E('S.vm2.k')===k+1);o.h.getElementById('pzgo').click();
 o.h.querySelector('#mito [data-help]').click();await sleep(300);E('AS.t-=9000');await sleep(500);ok('con las reglas abiertas tampoco',E('S.vm2.k')===k+1);o.h.getElementById('helpx').click();
 await sleep(300);o.w().click();E('AS.t-=9000');await sleep(700);ok('«Esperar» la para',E('S.vm2.k')===k+1&&!o.w()&&!o.b().dataset.as);o.b().click();await sleep(300);ok('y se sigue a mano',E('S.vm2.k')===k+2);
 E('S.vm2.ph="drum";vmReveal()');await sleep(500);ok('en la ronda siguiente vuelve a contar',o.b().dataset.as&&o.w());E('S.fx.as=0');await sleep(500);E('AS.t-=9000');await sleep(500);ok('se puede quitar en Ajustes',E('S.vm2.k')===k+2&&!o.w()&&!o.b().dataset.as);
 E('S.fx.as=5;S.vm2.k=+S.vm.rounds');E('renderVm()');await sleep(500);E('AS.t-=9000');await sleep(500);ok('al final, el podio, y ahí se queda',!!E('S.ov')&&!o.b());o.H.close()},
async ajustes(){const H=mk();await sleep(250);const h=H.document,p=()=>[...h.querySelectorAll('#fxa [aria-pressed=true]')].map(b=>b.dataset.fxa).join();ok('ajustes: de serie, 5 s',p()==='5',p());h.querySelector('[data-fxa="10"]').click();ok('ajustes: se cambia y se guarda',p()==='10'&&/"as":10/.test(H.localStorage.getItem('juegos-cfg')),p());H.EV("S.game='cifras'");ok('juegos con corrección a mano: 10 s más',H.EV('asSec()')===20);H.EV("S.game='bingo'");H.close()},
async prueba(){const H=mk();await sleep(250);H.EV("S.game='mito';pracGo();S.vm2.ph='drum';vmReveal()");await sleep(500);ok('en la ronda de prueba no pasa sola',!H.EV('asBtn()'));H.close()},
async voz(){const o=await abre('mito'),E=o.E;o.H.speechSynthesis={speaking:true,cancel(){},speak(){},pause(){},resume(){},getVoices:()=>[]};const k=E('S.vm2.k');E('S.vm2.ph="drum";vmReveal()');await sleep(500);E('AS.t-=9000');await sleep(600);ok('no corta a la voz',E('S.vm2.k')===k);o.H.speechSynthesis.speaking=false;ok('y sigue al callar',await hasta(()=>E('S.vm2.k')===k+1,4000)>1000);o.H.close()},
async moviles(){const H=mk(),Ps=[mk(),mk()];await sleep(250);const h=H.document,$=i=>h.getElementById(i);h.querySelector('.games [data-game="concurso"]').click();h.querySelector('[data-k=net][data-v="1"]').click();$('go').click();await sleep(60);
 Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=$('zcode').textContent;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});await sleep(350);$('zstart').click();
 /* nadie toca la tablet: solo responden los móviles */
 for(let r=1;r<=2;r++){const l=await hasta(()=>H.EV('S.q.k')===r&&Ps.every(P=>P.document.querySelector('#zjbody [data-jo]')),12000);ok('móviles: llega sola la pregunta '+r,l);Ps.forEach(P=>P.document.querySelector('#zjbody [data-jo]').click())}
 ok('móviles: y la 3',await hasta(()=>H.EV('S.q.k')===3,12000));[H,...Ps].forEach(w=>w.close())}};
(async()=>{await Promise.all(Object.keys(T).map(k=>T[k]().catch(e=>ok(k,false,e.stack))));ok('sin errores',!errs.length,errs[0]);process.exit(bad?1:0)})();
