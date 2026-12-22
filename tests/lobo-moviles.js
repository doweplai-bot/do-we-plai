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
(async()=>{const H=mk(),Ps=[mk(),mk(),mk(),mk(),mk()];await sleep(200);const h=H.document;const tx=P=>P.document.getElementById('zjbody').textContent.replace(/\s+/g,' ').slice(0,100);
 h.getElementById('cvgo').click();h.querySelector('[data-game="lobo"]').click();h.querySelector('[data-k=net][data-v="1"]').click();h.getElementById('go').click();await sleep(60);
 const code=h.getElementById('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});
 await sleep(400);h.getElementById('zstart').click();await sleep(600);
 const role=P=>P.document.querySelector('.lwrole b').textContent;const R=Ps.map(role);console.log('roles',R.join(','));
 Ps.forEach(P=>P.document.querySelector('[data-jlw^="lok"]').click());await sleep(700);
 console.log('host',h.getElementById('lwt').textContent,'|',tx(Ps[0]));
 for(let n=0;n<4;n++){
 Ps.forEach((P,i)=>{if(!P.document.querySelector('[data-jlw]'))return;const bs=[...P.document.querySelectorAll('[data-jlw]')];const b=bs[0];b.click()});
 await sleep(3500);console.log('dawn host',h.getElementById('lwt').textContent);
 if(h.querySelector('[data-lw=fin]'))break;
 h.querySelector('[data-lw=day]').click();await sleep(500);h.querySelector('[data-lw=vote]').click();await sleep(600);
 Ps.forEach((P,i)=>{const b=P.document.querySelector('[data-jlw^="lvv:"]');if(b){const w=[...P.document.querySelectorAll('[data-jlw^="lvv:"]')].find(x=>R[+x.dataset.jlw.split(':')[1]]==='Hombre lobo')||b;w.click()}});
 await sleep(700);console.log('result host',h.getElementById('lwt').textContent,'|',tx(Ps[1]));
 if(h.querySelector('[data-lw=fin]'))break;h.querySelector('[data-lw=night]').click();await sleep(600)}
 console.log('END',h.getElementById('lwt').textContent);Ps.forEach((P,i)=>console.log(i,tx(P)));
 console.log('errs',errs);process.exit(0)})();
