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
 const T=mkF();await sleep(300);const t=T.document;const tx=id=>(t.getElementById(id)||{textContent:'(no '+id+')'}).textContent.replace(/\s+/g,' ').slice(0,160);const q=s=>t.querySelector(s);const cl=s=>{const e=q(s);if(!e)console.log('   !! falta',s);else e.click()};
 t.getElementById('cvgo').click();while(t.querySelectorAll('#plist .pin').length<3)t.getElementById('addp').click();
 const start=(g,net)=>{cl(`[data-game="${g}"]`);cl(`[data-k=net][data-v="${net}"]`);t.getElementById('go').click()};
 const home=g=>{cl(`#${g} [data-menu]`);cl('#ovb [data-a=home]')};
 // PROBABLE tablet
 start('probable',0);await sleep(30);for(let v=0;v<3;v++){cl('[data-mp=go]');cl(`[data-mpv="${v===2?1:0}"]`)}await sleep(1900);console.log('MP',tx('xmpp'),'|',tx('xmpg'),'|',tx('xmpsc'));home('probable');await sleep(20);
 // EMOCION tablet
 start('emocion',0);await sleep(30);cl('[data-em=see]');console.log('EM secret',tx('xmpp')&&tx('xemp'));cl('[data-em=act]');cl('[data-em=go]');for(let k=0;k<2;k++){cl('[data-em=gg]');cl('[data-emo="0"]')}await sleep(30);console.log('EM rev',tx('xemp'),'|',tx('xemsc'));home('emocion');await sleep(20);
 // MEMORY tablet
 start('memory',0);await sleep(30);const cards=[...t.querySelectorAll('[data-mec]')];console.log('ME cards',cards.length);
 let flips=0;for(let s=0;s<80&&t.querySelector('[data-mec]:not([disabled])');s++){const a=[...t.querySelectorAll('[data-mec]:not([disabled])')];a[0].click();await sleep(5);const b=[...t.querySelectorAll('[data-mec]:not([disabled])')];if(b[0])b[0].click();flips++;await sleep(1400)}
 console.log('ME end',tx('xmen'),'|',tx('ovt'),flips);cl('#ovb [data-a=home]');await sleep(20);
 // EMOJI tablet
 start('emoji',0);await sleep(30);cl('[data-ej=go]');console.log('EJ',tx('xejic'),tx('xejt'));cl('[data-ejb="1"]');cl('[data-ej=no]');cl('[data-ejb="0"]');cl('[data-ej=peek]');cl('[data-ej=yes]');console.log('EJ rev',tx('xejt'),'|',tx('xejp'));home('emoji');await sleep(20);
 // BINGO tablet
 start('bingo',0);await sleep(30);console.log('BG',tx('xbgt'),tx('xbgf'));cl('[data-bg=run]');await sleep(50);console.log('BG ball',tx('xbgic'),tx('xbgn'));cl('[data-bgl="0"]');console.log('BG claim',tx('xbgp'));
 T.eval||0;home('bingo');await sleep(20);
 // SOPA tablet
 start('sopa',0);await sleep(30);cl('[data-sp=go]');const L=[...t.querySelectorAll('[data-spc]')].map(b=>b.textContent).join('');console.log('SP grid',L);
 cl('[data-spc="0"]');cl('[data-spc="1"]');cl('[data-spc="2"]');cl('[data-sp=add]');console.log('SP add',tx('xspp'));cl('[data-sp=end]');for(let k=0;k<2;k++){cl('[data-sp=go]');cl('[data-sp=end]')}await sleep(20);console.log('SP rev',tx('xspsc'),'|',tx('xspg').slice(-120));home('sopa');await sleep(20);
 // TELEFONO tablet
 start('telefono',0);await sleep(30);for(let s=0;s<3;s++){cl('[data-tf=go]');await sleep(10);const inp=t.getElementById('tftx');if(inp)inp.value='Un gato astronauta';cl('[data-tf=send]');await sleep(10)}
 console.log('TF show',tx('xtfn'),'|',tx('xtfp'),'|',tx('xtfg'));cl('[data-tf=nx]');cl('[data-tf=nx]');console.log('TF last',tx('xtfp'),tx('xtff'));home('telefono');await sleep(20);
 // MAPA tablet
 start('mapa',0);await sleep(30);for(let k=0;k<3;k++){cl('[data-mq=go]');const m=q('#mapa .mqm.on');m.getBoundingClientRect=()=>({left:0,top:0,width:662,height:600});m.dispatchEvent(new T.MouseEvent('click',{bubbles:true,clientX:300,clientY:250}));cl('[data-mq=ok]')}
 await sleep(20);console.log('MQ rev',tx('xmqt'),'|',tx('xmqg').slice(0,200));home('mapa');
 console.log('errs',errs.filter(e=>!/Not implemented/.test(e)));process.exit(0)})();
