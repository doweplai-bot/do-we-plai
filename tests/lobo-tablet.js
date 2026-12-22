const {JSDOM}=require('jsdom');const fs=require('fs');
let html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace('</head>','<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script></head>');
const bus=new Map();
function Em(){const h={};return{on(e,f){(h[e]=h[e]||[]).push(f)},emit(e,...a){(h[e]||[]).forEach(f=>f(...a))}}}
function mkPeer(){return class{constructor(id){this.id=id||'anon'+Math.random();const em=Em();this.on=em.on;this._em=em;bus.set(this.id,this);setTimeout(()=>em.emit('open',this.id),5)}
 connect(id){const t=bus.get(id);const a=Em(),b=Em();const A={open:false,on:a.on,send:d=>setTimeout(()=>b.emit('data',JSON.parse(JSON.stringify(d))),1)};const B={open:false,on:b.on,send:d=>setTimeout(()=>a.emit('data',JSON.parse(JSON.stringify(d))),1)};
  setTimeout(()=>{t._em.emit('connection',B);setTimeout(()=>{A.open=B.open=true;a.emit('open');b.emit('open')},2)},2);return A}destroy(){}}}
let errs=[];
const mk=()=>new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Peer=mkPeer();w.QRCode=function(){};w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>errs.push(a.join(' '))}}).window;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const vis=d=>[...d.querySelectorAll('section')].filter(s=>!s.classList.contains('hide')).map(s=>s.id);
(async()=>{
 const T=mk();await sleep(300);const t=T.document;const tx=id=>t.getElementById(id).textContent.replace(/\s+/g,' ');
 t.getElementById('cvgo').click();while(t.querySelectorAll('#plist .pin').length<5)t.getElementById('addp').click();
 t.querySelector('[data-game="lobo"]').click();t.querySelector('[data-k=net][data-v="0"]').click();t.getElementById('go').click();await sleep(50);
 const roles=[];for(let i=0;i<5;i++){t.querySelector('[data-lw=see]').click();roles.push(t.querySelector('.lwrole b').textContent);t.querySelector('[data-lw=hide]').click()}
 console.log('roles',roles.join(','));t.querySelector('[data-lw=night]').click();
 const names=[...t.querySelectorAll('#lwlist span:nth-child(2)')].map(e=>e.textContent);
 for(let night=0;night<4;night++){
  console.log('N',tx('lwt'));
  for(let w=0;w<60;w++){await sleep(500);const g=t.querySelectorAll('#lwg [data-lwp]');const v=t.querySelector('[data-lw=vdone]');
   if(v){console.log('  seen',tx('lwt'),tx('lwg'));v.click();continue}
   if(g.length){console.log('  step',tx('lwt'),'opts',g.length);g[0].click();continue}
   if(t.querySelector('[data-lw=day]')||t.querySelector('[data-lw=fin]'))break}
  console.log(' dawn',tx('lwt'),'|',tx('lwp'));if(t.querySelector('[data-lw=fin]'))break;
  t.querySelector('[data-lw=day]').click();await sleep(20);console.log(' day',tx('lwf'));t.querySelector('[data-lw=vote]').click();
  const xs=[...t.querySelectorAll('[data-lwx]')].filter(b=>+b.dataset.lwx>=0);const wolf=xs.find(b=>roles[+b.dataset.lwx]==='Hombre lobo');(wolf||xs[0]).click();
  console.log(' result',tx('lwt'),tx('lwp'));if(t.querySelector('[data-lw=fin]'))break;t.querySelector('[data-lw=night]').click()}
 console.log('END',tx('lwt'),tx('lwg'));t.querySelector('[data-lw=fin]').click();console.log(tx('ov').slice(0,90));
 console.log('errs',errs);process.exit(0)})();
