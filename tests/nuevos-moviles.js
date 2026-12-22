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
 const H=mkF(),Ps=[mkF(),mkF(),mkF()];await sleep(300);const h=H.document;const px=P=>P.document.getElementById('zjbody').textContent.replace(/\s+/g,' ').slice(0,120);const hx=id=>h.getElementById(id).textContent.replace(/\s+/g,' ').slice(0,150);
 const pq=(i,s)=>Ps[i].document.querySelector(s);const pc=(i,s)=>{const e=pq(i,s);if(!e)console.log('   !! P'+i+' falta',s);else e.click()};const hc=s=>{const e=h.querySelector(s);if(!e)console.log('   !! host falta',s);else e.click()};
 h.getElementById('cvgo').click();
 async function lobby(g){hc(`[data-game="${g}"]`);hc('[data-k=net][data-v="1"]');h.getElementById('go').click();await sleep(80);const code=h.getElementById('zcode').textContent;
   Ps.forEach((P,i)=>{const d=P.document;if(d.getElementById('zjc')&&!P.joined){d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click();}});await sleep(500);h.getElementById('zstart').click();await sleep(700)}
 async function leave(g){hc(`#${g} [data-menu]`);hc('#ovb [data-a=home]');await sleep(300);Ps.forEach(P=>{const b=P.document.getElementById('zjback');b&&b.click()});await sleep(100)}
 // probable
 await lobby('probable');console.log('MP p0',px(Ps[0]));for(let i=0;i<3;i++)pc(i,'[data-jx^="mpv:1"]');await sleep(2600);console.log('MP host',hx('xmpp'),'| p2',px(Ps[2]));await leave('probable');
 // emocion
 await lobby('emocion');const actor=Ps.findIndex(P=>/Te toca actuar/.test(px(P)));console.log('EM actor',actor,px(Ps[actor]));pc(actor,'[data-jx^="ego"]');await sleep(500);
 Ps.forEach((P,i)=>{if(i!==actor)pc(i,'[data-jx="emo:0"]')});await sleep(800);console.log('EM host',hx('xemp'),'| p',px(Ps[(actor+1)%3]));await leave('emocion');
 // memory
 await lobby('memory');const cur=Ps.findIndex(P=>/Te toca/.test(px(P)));console.log('ME cur',cur);pc(cur,'[data-jx="mec:0"]');await sleep(300);pc(cur,'[data-jx="mec:1"]');await sleep(400);console.log('ME host',hx('xmep'));await sleep(1500);console.log('ME next turn',Ps.map(px).map(x=>x.slice(0,22)).join(' | '));await leave('memory');
 // emoji
 await lobby('emoji');hc('[data-ej=go]');await sleep(500);const ans=H.EJD?null:null;
 Ps[0].document.getElementById('jejt').value='nada';pc(0,'[data-jxt^="ejt"]');await sleep(500);console.log('EJ p0',px(Ps[0]));hc('[data-ej=rev]');await sleep(500);console.log('EJ host',hx('xejt'),'| p1',px(Ps[1]));await leave('emoji');
 // bingo
 await lobby('bingo');console.log('BG p0',px(Ps[0]));hc('[data-bg=run]');await sleep(600);console.log('BG p0 run',px(Ps[0]));pc(0,'[data-jx="bgc:l"]');await sleep(500);console.log('BG host',hx('xbgp'));await leave('bingo');
 // sopa
 await lobby('sopa');hc('[data-sp=go]');await sleep(600);const g=[...Ps[0].document.querySelectorAll('[data-jsp]')].filter(b=>/^\d+$/.test(b.dataset.jsp));console.log('SP letters',g.map(b=>b.textContent).join(''));
 pc(0,'[data-jsp="0"]');pc(0,'[data-jsp="1"]');pc(0,'[data-jsp="2"]');pc(0,'[data-jsp="ok"]');await sleep(600);console.log('SP p0',px(Ps[0]));hc('[data-sp=end]');await sleep(500);console.log('SP host',hx('xspsc'));await leave('sopa');
 // telefono
 await lobby('telefono');for(let st=0;st<3;st++){Ps.forEach((P,i)=>{const x=P.document.getElementById('jtftx');if(x)x.value='Frase '+st+i;const b=P.document.querySelector('[data-jtf]');b&&b.click()});await sleep(700);console.log('TF step',st,hx('xtfn'),'|',px(Ps[0]).slice(0,60))}
 console.log('TF host',hx('xtft'),'|',hx('xtfp'));hc('[data-tf=nx]');hc('[data-tf=nx]');hc('[data-tf=nc]');console.log('TF host2',hx('xtft'));await leave('telefono');
 // mapa
 await lobby('mapa');Ps.forEach((P,i)=>{const m=P.document.querySelector('#zjbody .mqm.on');if(!m)return;m.getBoundingClientRect=()=>({left:0,top:0,width:662,height:600});m.dispatchEvent(new P.MouseEvent('click',{bubbles:true,clientX:200+i*50,clientY:200}))});await sleep(200);
 Ps.forEach((P,i)=>{const b=P.document.querySelector('[data-jmq]');b&&b.click()});await sleep(800);console.log('MQ host',hx('xmqt'),'|',hx('xmqg').slice(-150),'| p0',px(Ps[0]).slice(-60));
 console.log('errs',errs.filter(e=>!/Not implemented/.test(e)));process.exit(0)})();
