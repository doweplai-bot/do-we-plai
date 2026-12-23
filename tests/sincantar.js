/* Dímelo sin cantar: partida con 3 móviles (pulsador) y con una tablet, reglas, voz, reloj y lista de canciones */
const G='sincantar';
const {JSDOM}=require('jsdom'),fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace('</head>','<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script></head>')
  .replace('const NOW=()=>(pauseAt||performance.now())-pauseAcc','const NOW=()=>((pauseAt||performance.now())-pauseAcc)*(window.VEL||1)').replace('/* ---------- pintado general ---------- */','window.T={S,JS,NOW,LCD,tgLeft,lcBuzz,lcAns,lcTime};\n/* ---------- pintado general ---------- */');
const bus=new Map();function Em(){const h={};return{on(e,f){(h[e]=h[e]||[]).push(f)},emit(e,...a){(h[e]||[]).forEach(f=>f(...a))}}}
function mkPeer(){return class{constructor(id){this.id=id||'anon'+Math.random();const em=Em();this.on=em.on;this._em=em;bus.set(this.id,this);setTimeout(()=>em.emit('open',this.id),5)}
 connect(id){const t=bus.get(id),a=Em(),b=Em();const A={open:false,on:a.on,send:d=>setTimeout(()=>b.emit('data',JSON.parse(JSON.stringify(d))),1)},B={open:false,on:b.on,send:d=>setTimeout(()=>a.emit('data',JSON.parse(JSON.stringify(d))),1)};
  setTimeout(()=>{t._em.emit('connection',B);setTimeout(()=>{A.open=B.open=true;a.emit('open');b.emit('open')},2)},2);return A}destroy(){}}}
let errs=[],bad=0;const sleep=ms=>new Promise(r=>setTimeout(r,ms)),any=a=>a[Math.random()*a.length|0];
const IMG='data:image/jpeg;base64,'+'A'.repeat(400);
const mk=v=>new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.VEL=v;w.dice=[];w.speechSynthesis={getVoices:()=>[],speak:u=>w.dice.push(u.text),cancel(){w.calla=(w.calla||0)+1},pause(){},resume(){}};w.SpeechSynthesisUtterance=function(x){this.text=x};w.Peer=mkPeer();w.QRCode=function(){};w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>errs.push(a.join(' '))}}).window;
const chk=(ok,t)=>{if(!ok)bad++;console.log(`  ${ok?'OK':'FALLO'} ${G}: ${t}`)},end=H=>!!H.T.S.ov&&/Fin de la partida/.test(H.T.S.ov.t),pts=H=>H.T.S.players.map(p=>p.score).join('/');
const abre=(T,n,o)=>{const t=T.document,$=i=>t.getElementById(i);while(+$('hn').textContent<n)$('hmore').click();while(+$('hn').textContent>n)$('hless').click();t.querySelector(`.games [data-game=${G}]`).click();for(const k in o)t.querySelector(`[data-k=${k}][data-v="${o[k]}"]`).click();$('go').click()};
const down=(w,b)=>b.dispatchEvent(new w.Event('pointerdown',{bubbles:true,cancelable:true}));
async function sala(v,o,n=3){const H=mk(v),h=H.document,Ps=[...Array(n)].map(()=>mk(1));await sleep(300);abre(H,3,{net:1,...o});await sleep(80);const code=h.getElementById('zcode').textContent;
  Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});
  for(let i=0;i<200&&Ps.some((_,j)=>!h.getElementById('zlobby').textContent.includes('J'+j));i++)await sleep(50);h.getElementById('zstart').click();return[H,h,Ps]}
const corre=async(H,f,ms=60000)=>{const t0=Date.now();while(!end(H)&&Date.now()-t0<ms){f();await sleep(25)}};
const cierra=(...w)=>w.forEach(x=>x.close());
async function moviles(){const[H,h,Ps]=await sala(4,{rounds:6,time:30});let leak=0,dos=0,otro=0;const vistas=new Set();
  await corre(H,()=>{const r=H.T.S.lc2;if(!r||r.it==null)return;vistas.add(r.it);const quien=Ps.filter(P=>P.document.querySelector('[data-jtg^="lca"]'));if(quien.length>1)dos++;
    Ps.forEach((P,i)=>{const d=P.document,st=P.T.JS.st;if(!st||st.qid!==r.qid)return;if(st.lph!=='rev'&&(st.sol||d.getElementById('zjbody').textContent.includes(H.T.LCD[r.it][3])))leak++;if(r.k===6)return;
      const b=d.querySelector('[data-jtg^="lcb"]');if(b&&(i===r.k%3||r.ans[r.k%3]!=null)){b.click();return}
      const a=[...d.querySelectorAll('[data-jtg^="lca"]')];if(a.length){if(st.players.findIndex(p=>p.id===P.T.JS.id)!==r.buzz)otro++;const g=r.opts.indexOf(r.it);a[r.k===2&&i===2?(g+1)%4:g].click()}});
    const n=h.querySelector('#sincantar [data-lc=next]');n&&n.click()});
  chk(end(H)&&H.T.S.players.reduce((a,p)=>a+p.score,0)>=1000,'móviles: partida completa '+pts(H));chk(vistas.size===6,'seis canciones distintas');chk(!leak,'el móvil no enseña ni la pista ni la solución');chk(!dos&&!otro,'solo elige quien ha pulsado primero');cierra(H,...Ps)}
async function tablet(){const T=mk(1),t=T.document,X=T.T,q=s=>t.querySelector('#sincantar '+s);await sleep(250);abre(T,3,{net:0,rounds:6,time:40,txt:1});let r=X.S.lc2;const L=X.LCD[r.it];await sleep(900);
  chk(T.dice.at(-1)===L[3],'lee la primera pista en voz alta');chk(q('.lcq').textContent.includes(L[3])&&!q('.lcq').textContent.includes(L[4]),'enseña solo la primera pista');
  q('[data-lcb="1"]').click();const rem=r.rem;chk(r.ph==='buzz'&&t.querySelectorAll('#sincantar [data-lca]').length===4&&T.calla>0,'al pulsar se calla y salen cuatro canciones');X.lcBuzz(2);chk(r.buzz===1,'el segundo en pulsar no le quita el turno');
  q('[data-lca="'+(r.opts.indexOf(r.it)+1)%4+'"]').click();chk(r.ph==='play'&&Math.abs(X.tgLeft(r)-rem)<.3&&q('[data-lcb="1"]').disabled,'si falla, sigue el reloj y queda fuera');const n=T.dice.length;await sleep(1100);chk(T.dice.length===n+1&&T.dice.at(-1)===L[3],'y se repite la pista');
  q('[data-menu]').click();const a=r.at-X.NOW();await sleep(600);chk(Math.abs(a-(r.at-X.NOW()))<200,'el menú congela el reloj');t.querySelector('#ovb [data-a=resume]').click();
  r.at=X.NOW();await sleep(500);chk(r.clue===2&&r.ph==='play'&&T.dice.at(-1)===L[4]&&q('.lcq').textContent.includes(L[4]),'a mitad de tiempo llega la segunda pista');
  q('[data-lcb="0"]').click();r.at=X.NOW();await sleep(80);chk(r.ph==='play'&&r.ans[0]===-1,'si no elige a tiempo cuenta como fallo');
  q('[data-lcb="2"]').click();q('[data-lca="'+r.opts.indexOf(r.it)+'"]').click();const s=X.S.players[2].score;chk(r.ph==='rev'&&s>=200&&s<=600&&X.S.players[0].score===0,'con la segunda pista se gana entre 200 y 600: '+s);
  q('[data-lc=next]').click();r=X.S.lc2;for(const i of[0,1,2]){q('[data-lcb="'+i+'"]').click();q('[data-lca="'+(r.opts.indexOf(r.it)+1)%4+'"]').click()}chk(r.ph==='rev'&&!Object.keys(r.pts).length,'si fallan todos se descubre');cierra(T)}
async function voz(){const T=mk(1),t=T.document,X=T.T;await sleep(250);abre(T,2,{net:0,rounds:6,time:40,txt:0,src:'nav'});const r=X.S.lc2,L=X.LCD[r.it],c=()=>t.querySelector('#sincantar .lcq').textContent;chk(L[0]==='nav'&&r.opts.every(i=>X.LCD[i][0]==='nav'),'Navidad: canción y opciones de Navidad');chk(!c().includes(L[3]),'solo voz: la pista no se escribe');cierra(T)}
function lista(L){const n=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();chk(new Set(L.map(x=>n(x[1]))).size===L.length,L.length+' canciones con títulos distintos');
  const m=L.filter(x=>n(x[3]).includes(n(x[1]))||n(x[4]).includes(n(x[1]))).map(x=>x[1]);chk(!m.length,'ninguna pista dice el título '+m);chk(L.every(x=>['es','int','tra','nav'].includes(x[0])&&x[3]&&x[4]&&(!x[5]||['tra','nav'].includes(x[0]))),'datos completos y letra solo en las populares')}
(async()=>{const T=mk(1);await sleep(200);lista(T.T.LCD);cierra(T);await Promise.all([moviles(),tablet(),voz()]);errs=errs.filter(e=>!/Not implemented/.test(e));chk(!errs.length,'sin errores '+[...new Set(errs)].slice(0,3).join(' | '));process.exit(bad?1:0)})();
