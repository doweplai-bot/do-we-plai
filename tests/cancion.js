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
const fakeFetch=(w)=>{w.fetch=async(u)=>{const q=new URL(u).searchParams.get('term');return{ok:true,json:async()=>({results:[{trackName:q.split(' ').slice(-3).join(' '),artistName:'Artista Fake',previewUrl:'https://x/p.m4a',artworkUrl100:'https://x/a100x100.jpg',trackViewUrl:'https://music.apple.com/x'}]})}};w.HTMLMediaElement.prototype.play=function(){return Promise.resolve()};w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){}};
const mkF=()=>new JSDOM(html,{url:'https://ex.org/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Peer=mkPeer();w.QRCode=function(){};w.scrollTo=()=>{};fakeFetch(w);w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>errs.push(a.join(' '))}}).window;
(async()=>{
 console.log('match',[['despacito','Despacito'],['Waka waka','Waka Waka (Esto es África)'],['la camisa negra','La camisa negra'],['camisa negra','La camisa negra'],['bohemian rapsody','Bohemian Rhapsody'],['shape of u','Shape of You'],['all i want for christmas','All I Want for Christmas Is You'],['macarena','Despacito'],['tu me dejaste de querer','Tú me dejaste de querer'],['corazon partio','Corazón partío'],['ymca','Y.M.C.A.'],['ella','Despechá']].map(([a,b])=>a+'→'+mkF().sgMatch(a,b)).join(' | '));
 const T=mkF();await sleep(300);const t=T.document;const tx=id=>t.getElementById(id).textContent.replace(/\s+/g,' ');
 t.getElementById('cvgo').click();t.querySelector('[data-game="cancion"]').click();t.querySelector('[data-k=net][data-v="0"]').click();t.querySelector('[data-k=rounds][data-v="5"]').click();t.getElementById('go').click();await sleep(200);
 console.log('ready',tx('sgt'),'|',tx('sgp'));t.querySelector('[data-sg=go]').click();await sleep(50);console.log('play',tx('sgt'),'buzz btns',t.querySelectorAll('[data-sgb]').length);
 t.querySelector('[data-sgb="1"]').click();console.log('buzz',tx('sgt'));t.querySelector('[data-sg=no]').click();console.log('after no locked',t.querySelectorAll('[data-sgb]:disabled').length);
 t.querySelector('[data-sgb="0"]').click();t.querySelector('[data-sg=peek]').click();console.log('peek',tx('sgf'));t.querySelector('[data-sg=yes]').click();await sleep(30);console.log('reveal',tx('sgt'),'|',tx('sgp'),'|',tx('sgg'),'|',tx('scores22'));
 t.querySelector('[data-sg=next]').click();await sleep(200);console.log('r2',tx('sgn'),tx('sgt'));
 // net
 errs.length=0;const H=mkF(),Ps=[mkF(),mkF()];await sleep(300);const h=H.document;
 h.getElementById('cvgo').click();h.querySelector('[data-game="cancion"]').click();h.querySelector('[data-k=net][data-v="1"]').click();h.getElementById('go').click();await sleep(80);
 const code=h.getElementById('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});
 await sleep(400);h.getElementById('zstart').click();await sleep(800);h.querySelector('[data-sg=go]').click();await sleep(700);
 const px=P=>P.document.getElementById('zjbody').textContent.replace(/\s+/g,' ').slice(0,100);
 console.log('P0',px(Ps[0]));const title=H.eval?null:null;
 const ans=h.querySelector('#sgt').textContent;
 Ps[0].document.getElementById('jsgt').value='nada que ver';Ps[0].document.querySelector('[data-jsg]').click();await sleep(700);console.log('P0 wrong',px(Ps[0]));
 // get right title via reveal of host? use skip later; peek using host's internal not accessible -> use known fake: title is SGD title; read from host reveal after skip
 h.querySelector('[data-sg=skip]').click();await sleep(700);const right=h.getElementById('sgt').textContent;console.log('host reveal',right,'|',h.getElementById('sgg').textContent.replace(/\s+/g,' '));
 h.querySelector('[data-sgx="0"]').click();console.log('toggle',h.getElementById('sgg').textContent.replace(/\s+/g,' '));
 h.querySelector('[data-sg=next]').click();await sleep(800);h.querySelector('[data-sg=go]').click();await sleep(600);
 console.log('errs',errs);process.exit(0)})();
