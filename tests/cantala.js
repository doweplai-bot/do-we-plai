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
 const T=mkF();await sleep(300);const t=T.document;const tx=id=>t.getElementById(id).textContent.replace(/\s+/g,' ');
 t.getElementById('cvgo').click();t.querySelector('[data-game="canta"]').click();t.querySelector('[data-k=net][data-v="0"]').click();t.querySelector('[data-k=pista][data-v="clue"]').click();t.getElementById('go').click();await sleep(200);
 console.log('ready',tx('ctt'));t.querySelector('[data-ct=go]').click();await sleep(30);console.log('show',tx('ctt'),'|',tx('ctp'));
 t.querySelector('[data-ctb="2"]').click();t.querySelector('[data-ctb="0"]').click();console.log('sing',tx('ctt'),'|',tx('ctf'));
 t.querySelector('[data-ct=no]').click();console.log('next singer',tx('ctt'));t.querySelector('[data-ct=yes]').click();await sleep(800);console.log('reveal',tx('ctt'),'|',tx('ctp'),'|',tx('scores23'));
 t.querySelector('[data-ct=next]').click();await sleep(200);t.querySelector('[data-ct=go]').click();t.querySelector('[data-ct=skip]').click();console.log('skip',tx('ctp'));
 errs.length=0;const H=mkF(),Ps=[mkF(),mkF(),mkF()];await sleep(300);const h=H.document;
 h.getElementById('cvgo').click();h.querySelector('[data-game="canta"]').click();h.getElementById('go').click();await sleep(80);
 const code=h.getElementById('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});
 await sleep(400);h.getElementById('zstart').click();await sleep(800);h.querySelector('[data-ct=go]').click();await sleep(600);
 const px=P=>P.document.getElementById('zjbody').textContent.replace(/\s+/g,' ').slice(0,110);
 console.log('P0',px(Ps[0]));Ps[1].document.querySelector('[data-jct=buzz]').click();await sleep(300);Ps[0].document.querySelector('[data-jct=buzz]').click();await sleep(600);
 Ps.forEach((P,i)=>console.log(i,px(P)));console.log('host',h.getElementById('ctt').textContent,h.getElementById('ctp').textContent);
 Ps[0].document.querySelector('[data-jct=n]').click();Ps[2].document.querySelector('[data-jct=n]').click();await sleep(700);console.log('after no host',h.getElementById('ctt').textContent);
 Ps[1].document.querySelector('[data-jct=y]').click();Ps[2].document.querySelector('[data-jct=y]').click();await sleep(1200);console.log('reveal host',h.getElementById('ctp').textContent);Ps.forEach((P,i)=>console.log(i,px(P)));
 console.log('errs',errs.filter(e=>!/Not implemented/.test(e)));process.exit(0)})();
