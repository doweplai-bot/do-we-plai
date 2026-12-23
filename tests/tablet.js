const {JSDOM}=require('jsdom');const fs=require('fs');
let html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace('</head>','<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script></head>');
const bus=new Map();
function Em(){const h={};return{on(e,f){(h[e]=h[e]||[]).push(f)},emit(e,...a){(h[e]||[]).forEach(f=>f(...a))}}}
function mkPeer(){return class{constructor(id){this.id=id||'anon'+Math.random();const em=Em();this.on=em.on;this._em=em;bus.set(this.id,this);setTimeout(()=>em.emit('open',this.id),5)}
 connect(id){const t=bus.get(id);const a=Em(),b=Em();const A={open:false,on:a.on,send:d=>setTimeout(()=>b.emit('data',JSON.parse(JSON.stringify(d))),1)};const B={open:false,on:b.on,send:d=>setTimeout(()=>a.emit('data',JSON.parse(JSON.stringify(d))),1)};
  setTimeout(()=>{t._em.emit('connection',B);setTimeout(()=>{A.open=B.open=true;a.emit('open');b.emit('open')},2)},2);return A}destroy(){}}}
let errs=[];
const mk=()=>new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.Peer=mkPeer();w.QRCode=function(){};w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>errs.push(a.join(' '))}}).window;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const vis=d=>[...d.querySelectorAll('section')].filter(s=>!s.classList.contains('hide')).map(s=>s.id);
(async()=>{
 const T=mk();await sleep(300);const t=T.document;
 const games=[...t.querySelectorAll('[data-game]')].map(b=>b.dataset.game);console.log('juegos:',games.length,games.join(','));
 for(const n of [2,3,5]){ // players count
  while(t.querySelectorAll('#plist .pin').length<n)t.getElementById('addp').click();
  while(t.querySelectorAll('#plist .pin').length>n)t.querySelector('[data-del]').click();
  for(const g of games){errs=[];
   t.querySelector(`[data-game="${g}"]`).click();const go=t.getElementById('go');
   if(go.disabled){console.log(`  ${n}j ${g}: botón desactivado (${t.getElementById('gowarn').textContent})`);t.getElementById('back').click();continue}
   go.click();await sleep(60);const v=vis(t);const sec=t.getElementById(g);
   const ok=v.includes(g)&&sec.textContent.trim().length>40&&!errs.length;
   console.log(`  ${n}j ${g}: ${ok?'OK':'FALLO'} visible=${v} ${errs.join('|')}`);
   if(vis(t).includes('zlobby')){t.getElementById('zlback').click();t.getElementById('back').click()} // sala de móviles: volver con los jugadores de antes
   // back to home via menu
   const m=[...t.querySelectorAll('[data-menu]')].find(b=>!b.closest('.hide'));if(m){m.click();t.querySelector('#ovb [data-a=home]')?.click()}
   t.getElementById('ov').classList.contains('hide')||t.querySelector('#ovb [data-a=home]')?.click();
   if(!vis(t).includes('home')){console.log('   no vuelve a home',vis(t))}
  }}
 // roulette
 errs=[];{const $=i=>t.getElementById(i),q=x=>t.querySelector(x);q('.games [data-game=mapa]').click();q('[data-k=net][data-v="0"]')?.click();$('go').click();q('#mapa [data-menu]').click();q('#ovb [data-a=roul]').click();}t.getElementById('rspin').click();await sleep(4500);t.getElementById('rplay').click();await sleep(60);console.log('ruleta ->',vis(t),errs);
 console.log('errs',errs);process.exit(0)})();
