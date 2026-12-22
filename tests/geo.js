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
const mkG=(tok)=>new JSDOM(html,{url:'https://ex.org/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Peer=mkPeer();w.QRCode=function(){};w.scrollTo=()=>{};if(tok)w.localStorage.setItem('juegos-mly','MLY|1|x');
  w.fetch=async(u)=>({ok:true,status:200,json:async()=>({data:[{id:'123',computed_geometry:{type:'Point',coordinates:[2.17,41.38]},is_pano:true}]})});
  w.mapillary={Viewer:class{constructor(o){this.o=o}resize(){}moveTo(){return Promise.resolve()}}};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>errs.push(a.join(' '))}}).window;
const fakeFetch=(w)=>{w.fetch=async(u)=>{const q=new URL(u).searchParams.get('term');return{ok:true,json:async()=>({results:[{trackName:q.split(' ').slice(-3).join(' '),artistName:'Artista Fake',previewUrl:'https://x/p.m4a',artworkUrl100:'https://x/a100x100.jpg',trackViewUrl:'https://music.apple.com/x'}]})}};w.HTMLMediaElement.prototype.play=function(){return Promise.resolve()};w.HTMLMediaElement.prototype.pause=function(){};w.HTMLMediaElement.prototype.load=function(){}};
const mkF=()=>new JSDOM(html,{url:'https://ex.org/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Peer=mkPeer();w.QRCode=function(){};w.scrollTo=()=>{};fakeFetch(w);w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>errs.push(a.join(' '))}}).window;
(async()=>{
 const T=mkG(false);await sleep(300);const t=T.document;const tx=id=>t.getElementById(id).textContent.replace(/\s+/g,' ').slice(0,140);const cl=s=>{const e=t.querySelector(s);if(!e)console.log('  !! falta',s);else e.click()};
 t.getElementById('cvgo').click();while(t.querySelectorAll('#plist .pin').length<2)t.getElementById('addp').click();
 cl('[data-game="geo"]');cl('[data-k=net][data-v="0"]');t.getElementById('go').click();await sleep(50);console.log('token',tx('xggt'));
 t.getElementById('ggtok').value='abc';cl('[data-gg=tok]');console.log('bad',tx('xggp'));t.getElementById('ggtok').value='MLY|123|abc';cl('[data-gg=tok]');await sleep(300);
 console.log('look',tx('xggt'),'| view off?',t.getElementById('ggview').classList.contains('off'));cl('[data-gg=guess]');
 for(let k=0;k<3;k++){cl('[data-gg=go]');const m=t.querySelector('#geo .mqm.on');m.getBoundingClientRect=()=>({left:0,top:0,width:1000,height:400});m.dispatchEvent(new T.MouseEvent('click',{bubbles:true,clientX:510+k*10,clientY:120}));cl('[data-gg=ok]')}
 await sleep(30);console.log('reveal',tx('xggt'),'|',tx('xggg').slice(-120));cl('[data-gg=next]');await sleep(300);console.log('r2',tx('xggn'),tx('xggt'));
 // net
 errs.length=0;const H=mkG(true),Ps=[mkF(),mkF()];await sleep(300);const h=H.document;h.getElementById('cvgo').click();h.querySelector('[data-game="geo"]').click();h.querySelector('[data-k=net][data-v="1"]').click();h.getElementById('go').click();await sleep(80);
 const code=h.getElementById('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});await sleep(500);h.getElementById('zstart').click();await sleep(900);
 Ps.forEach((P,i)=>{const m=P.document.querySelector('#zjbody .mqm.on');if(!m)return console.log('no map',i);m.getBoundingClientRect=()=>({left:0,top:0,width:1000,height:400});m.dispatchEvent(new P.MouseEvent('click',{bubbles:true,clientX:500+i*20,clientY:110}))});await sleep(300);
 Ps.forEach(P=>{const b=P.document.querySelector('[data-jgg]');b&&b.click()});await sleep(800);console.log('net reveal',h.getElementById('xggg').textContent.slice(-80),'| p0',P0=Ps[0].document.getElementById('zjbody').textContent.slice(0,80));
 console.log('errs',errs.filter(e=>!/Not implemented/.test(e)));process.exit(0)})();
