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
const mkU=(pre)=>new JSDOM(html,{url:'https://ex.org/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.Peer=mkPeer();w.QRCode=function(){};w.scrollTo=()=>{};if(pre)pre(w);w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>errs.push(a.join(' '))}}).window;
(async()=>{
 // read + auto
 const T=mkU();await sleep(300);const t=T.document;const tx=id=>t.getElementById(id).textContent.replace(/\s+/g,' ');
 t.getElementById('cvgo').click();
 t.querySelector('[data-game="concurso"]').click();t.querySelector('[data-k=net][data-v="0"]').click();t.getElementById('go').click();await sleep(30);
 console.log('read btn visible',!!t.querySelector('#concurso.rd [data-read]'),'|',T.readTxt('concurso').slice(0,140));
 t.querySelector('#concurso [data-menu]').click();t.querySelector('#ovb [data-a=home]').click();await sleep(20);
 t.getElementById('hauto').click();while(+t.querySelector('#aun output').textContent>3)t.querySelector('#aun [data-an]').click();const azar=async()=>{t.getElementById('rspin').classList.contains('hide')?t.querySelector('#rgrid button:not(:disabled)').click():t.getElementById('rspin').click();await sleep(2600)};t.getElementById('augo').click();await azar();
 console.log('roul',tx('rtitle'),'| velada',tx('rkick'));t.getElementById('rplay').click();await sleep(50);
 const g1=[...t.querySelectorAll('section')].find(x=>!x.classList.contains('hide')&&x.classList.contains('play')||(!x.classList.contains('hide')&&x.id==='toca'));console.log('playing',g1&&g1.id);
 T.show('¡Fin!','Podio',[['Otra partida','again'],['Elegir otro juego','home']]);console.log('ov btns',[...t.querySelectorAll('#ovb button')].map(b=>b.textContent).join(' | '));
 t.querySelector('#ovb [data-a=roul]').click();await azar();console.log('roul2',tx('rtitle'));t.getElementById('rplay').click();await sleep(50);
 T.show('¡Fin!','Podio',[['Otra partida','again'],['Elegir otro juego','home']]);t.querySelector('#ovb [data-a=roul]').click();await azar();t.getElementById('rplay').click();await sleep(50);
 T.show('¡Fin!','Podio',[['Otra partida','again'],['Elegir otro juego','home']]);console.log('final btns',[...t.querySelectorAll('#ovb button')].map(b=>b.textContent).join(' | '));
 t.querySelector('#ovb [data-a=autotro]').click();await sleep(500);console.log('trophies open',!t.getElementById('troph').classList.contains('hide'));
 // host restore
 errs.length=0;const H=mkU(),Ps=[mkU(),mkU()];await sleep(300);const h=H.document;
 h.getElementById('cvgo').click();h.querySelector('[data-game="concurso"]').click();h.querySelector('[data-k=net][data-v="1"]').click();h.getElementById('go').click();await sleep(80);
 const code=h.getElementById('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});
 await sleep(400);h.getElementById('zstart').click();await sleep(2000);
 const saved=H.localStorage.getItem('juegos-host');console.log('saved',!!saved,saved&&saved.length);
 const H2=mkU(w=>{w.localStorage.setItem('juegos-host',saved)});await sleep(400);const h2=H2.document;
 console.log('prompt',!h2.getElementById('rcvm').classList.contains('hide'),h2.getElementById('rcvp').textContent);
 h2.getElementById('rcvgo').click();await sleep(800);console.log('restored',[...h2.querySelectorAll('section')].filter(x=>!x.classList.contains('hide')).map(x=>x.id),'|',h2.getElementById('ovt').textContent,'|',h2.getElementById('rcvst').textContent);
 const pid=Ps[0].localStorage.getItem('juegos-pid');const P3=mkU(w=>{w.localStorage.setItem('juegos-pid',pid);w.localStorage.setItem('juegos-last',JSON.stringify({code,name:'J0',av:'🦊',t:Date.now()}))});await sleep(300);
 P3.document.getElementById('tojoin').click();await sleep(50);console.log('last btn',P3.document.getElementById('zjlast').textContent);P3.document.getElementById('zjlast').click();await sleep(800);
 console.log('P3 pad',P3.document.getElementById('zjbody').textContent.replace(/\s+/g,' ').slice(0,90));
 console.log('errs',errs);process.exit(0)})();
