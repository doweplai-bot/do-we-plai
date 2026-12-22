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
(async()=>{const T=mk();await sleep(300);const t=T.document;const tx=id=>t.getElementById(id).textContent.replace(/\s+/g,' ');
 t.getElementById('cvgo').click();
 console.log('fil',tx('gfil'));t.querySelector('[data-f=farol]').click();console.log('visible farol',[...t.querySelectorAll('.games .gcard:not(.hidef) h2')].map(h=>h.textContent).join(', '));
 t.querySelector('[data-f=peques]').click();console.log('peques',[...t.querySelectorAll('.games .gcard:not(.hidef) h2')].map(h=>h.textContent).join(', '));t.querySelector('[data-f=all]').click();
 console.log('meta',t.querySelector('[data-game=lobo] .gmeta').textContent);
 t.getElementById('wizb').click();t.querySelector('[data-wt="20"]').click();t.querySelector('[data-wk="1"]').click();t.getElementById('wzgo').click();console.log('wiz',[...t.querySelectorAll('#wres h3')].map(h=>h.textContent).join(', '));
 t.querySelector('#wres [data-wg]').click();await sleep(20);console.log('after wiz',[...t.querySelectorAll('section')].filter(x=>!x.classList.contains('hide')).map(x=>x.id));
 t.querySelector('#setup [data-a],[data-menu]');
 // pause in rosco
 T.document.querySelector('#setup button.ghost')&&0;
 t.querySelector('[data-game="rosco"]').click();t.getElementById('go').click();await sleep(30);t.querySelector('[data-ro=go]').click();await sleep(1100);
 const a=tx('rbarn');t.querySelector('#rosco [data-pause]').click();await sleep(2500);const b=tx('rbarn');console.log('pause visible',!t.getElementById('pausem').classList.contains('hide'),'timer',a,b);
 t.getElementById('pzgo').click();await sleep(1200);console.log('after resume',tx('rbarn'));
 t.querySelector('#rosco [data-mute]').click();console.log('mute',t.querySelector('#rosco [data-mute]').textContent);
 t.getElementById('fxb')&&console.log('big btn exists');
 console.log('errs',errs);process.exit(0)})();
