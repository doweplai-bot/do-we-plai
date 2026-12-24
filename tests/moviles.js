/* sin argumentos reparte todos los juegos entre cuatro procesos: en uno solo no caben en memoria */
if(!process.argv[2]){const {spawn}=require('child_process'),L=[...new Set([...require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').matchAll(/data-game="(\w+)"/g)].map(m=>m[1]))];
  for(let k=0;k<4;k++){const p=spawn(process.execPath,[__filename,L.filter((g,i)=>i%4===k).join(',')],{stdio:'inherit'});p.on('close',c=>{if(c)process.exitCode=1})}return}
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
 const games=process.argv[2]?process.argv[2].split(','):[...html.matchAll(/data-game="(\w+)"/g)].map(m=>m[1]).filter((g,i,a)=>a.indexOf(g)===i);
 // net mode for every game
 for(const g of games){errs=[];const H=mk(),Ps=[mk(),mk(),mk()];await sleep(200);const h=H.document;
  h.querySelector(`[data-game="${g}"]`).click();h.querySelector('[data-k=net][data-v="1"]').click();h.getElementById('go').click();await sleep(60);
  const code=h.getElementById('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});
  await sleep(300);h.getElementById('zstart').click();await sleep(600);
  const pad=Ps[0].document.getElementById('zjbody').textContent.replace(/\s+/g,' ').slice(0,60);
  const okv=vis(h).includes(g);[H,...Ps].forEach(w=>w.close());console.log(`  móviles ${g}: ${okv&&!errs.length?'OK':'FALLO'} | móvil: ${pad} ${errs.join('|')}`);}
 process.exit(0)})();
