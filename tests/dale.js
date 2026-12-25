/* ¡Dale al botón!: partidas completas con 3 móviles y con una sola tablet, con el reloj acelerado */
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace('</head>','<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script></head>')
  .replace('const NOW=()=>(pauseAt||performance.now())-pauseAcc','const NOW=()=>((pauseAt||performance.now())-pauseAcc)*(window.VEL||1)').replace('/* ---------- pintado general ---------- */','window.T={S,DAQ,daStep,daSum,daHit,daReveal,daGo,daSea,stDa};\n/* ---------- pintado general ---------- */');
const bus=new Map();
function Em(){const h={};return{on(e,f){(h[e]=h[e]||[]).push(f)},emit(e,...a){(h[e]||[]).forEach(f=>f(...a))}}}
function mkPeer(){return class{constructor(id){this.id=id||'anon'+Math.random();const em=Em();this.on=em.on;this._em=em;bus.set(this.id,this);setTimeout(()=>em.emit('open',this.id),5)}
 connect(id){const t=bus.get(id),a=Em(),b=Em();const A={open:false,on:a.on,send:d=>setTimeout(()=>b.emit('data',JSON.parse(JSON.stringify(d))),1)},B={open:false,on:b.on,send:d=>setTimeout(()=>a.emit('data',JSON.parse(JSON.stringify(d))),1)};
  setTimeout(()=>{t._em.emit('connection',B);setTimeout(()=>{A.open=B.open=true;a.emit('open');b.emit('open')},2)},2);return A}destroy(){}}}
let errs=[],bad=0;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const mk=v=>new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.VEL=v;w.Peer=mkPeer();w.QRCode=function(){};w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>errs.push(a.join(' '))}}).window;
const chk=(ok,t)=>{if(!ok)bad++;console.log(`  ${ok?'OK':'FALLO'} ${t}`)};
const end=H=>!!H.T.S.ov&&/Fin de la partida/.test(H.T.S.ov.t);
async function moviles(){const H=mk(4),h=H.document,Ps=[mk(1),mk(1),mk(1)];await sleep(200);h.querySelector('[data-game="dale"]').click();h.querySelector('[data-k=len][data-v=larga]').click();h.getElementById('go').click();await sleep(80);
  const code=h.getElementById('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});await sleep(400);h.getElementById('zstart').click();
  const seen=new Set(),leak=[];let neg=0;const t0=Date.now();while(!end(H)&&Date.now()-t0<240000){const r=H.T.S.da2;if(r){seen.add(r.list[r.pi]+':'+r.ph);if(H.T.S.players.some(p=>p.score<0||!Number.isFinite(p.score)))neg++;
     Ps.forEach((P,i)=>{const st=P.document,b=[...st.querySelectorAll('[data-jda]')];if(!b.length)return;if(b[0].dataset.jda.startsWith('daa')){const good=b.find(x=>x.textContent===H.T.DAQ[r.it][3]);(Math.random()<[.9,.6,.35][i]&&good?good:b[Math.random()*b.length|0]).click()}else b[Math.random()*b.length|0].click()})}
    await sleep(25)}
  const P=H.T.S.players,r=H.T.S.da2,mx=Math.max(...P.map(p=>p.score));chk(end(H),`móviles: partida completa en ${((Date.now()-t0)/1000).toFixed(0)} s (reloj ×4) ${P.map(p=>p.name+':'+p.score).join(' ')}`);
  chk(['cal:rev','rap:rev','jue:bet','jue:rev','man:pick','man:fx','glo:pick','glo:fx','pat:hot','pat:boom','mar:tide','mar:sum'].every(x=>seen.has(x)),'pasa por todas las pruebas y fases');chk(!neg,'ningún marcador negativo');chk(P[r.champ].score===mx&&P.filter(p=>p.score===mx).length===1,'gana quien aguanta en la marea');
  const med=r.qn;chk(med<=10,`la marea acaba (${med} preguntas)`);[H,...Ps].forEach(w=>w.close())}
async function tablet(n){const T=mk(30),t=T.document;await sleep(200);while(t.querySelectorAll('#plist .pin').length<n)t.getElementById('addp').click();while(t.querySelectorAll('#plist .pin').length>n)t.querySelector('[data-del]').click();
  t.querySelector('[data-game="dale"]').click();t.querySelector('[data-k=net][data-v="0"]').click();t.querySelector('[data-k=len][data-v=larga]').click();t.getElementById('go').click();const t0=Date.now();
  while(!end(T)&&Date.now()-t0<120000){const q=s=>[...t.querySelectorAll('#dale '+s)].filter(b=>!b.disabled);const b=q('[data-dab]').concat(q('[data-dao]'),q('[data-dap]'));if(b.length&&Math.random()<.8)b[Math.random()*b.length|0].click();await sleep(15)}
  chk(end(T),`tablet con ${n}: partida completa ${T.T.S.players.map(p=>p.score).join('/')}`);T.close()}
async function reloj(){const T=mk(1),t=T.document;await sleep(200);t.querySelector('[data-game="dale"]').click();t.querySelector('[data-k=net][data-v="0"]').click();t.getElementById('go').click();T.T.daStep();const r=T.T.S.da2;await sleep(100);t.querySelector('#dale [data-menu]').click();const a=r.at-T.performance.now();await sleep(1200);const b=r.at-T.performance.now();chk(Math.abs(a-b)<150,'el menú congela el reloj');
  t.querySelector('#ovb [data-a=resume]').click();t.querySelector('#dale [data-pause]').click();const q=r.ph;await sleep(600);chk(r.ph===q,'la pausa no avanza');T.close()}
/* la marea: quien antes acierta sube más y se ve subir en el dibujo */
async function marea(){const T=mk(1),t=T.document;await sleep(200);t.querySelector('[data-game="dale"]').click();t.querySelector('[data-k=net][data-v="0"]').click();t.getElementById('go').click();const S=T.T.S,r=S.da2;r.pi=r.list.length-2;r.ph='sum';T.T.daStep();T.T.daStep();const h=r.h.slice(),o=r.ok;
  r.ans={0:{o,ok:true,ms:3000},1:{o,ok:true,ms:900},2:{o:(o+1)%4,ok:false,ms:100}};T.T.daReveal(r);chk(r.h[1]-h[1]===26&&r.h[0]-h[0]===20&&r.h[2]-h[2]===-6,'marea: el más rápido en acertar es quien más sube '+r.h.map((x,i)=>x-h[i]));T.T.daStep();
  const v=[...t.querySelectorAll('.dasea .is')].map(e=>[parseFloat(e.style.getPropertyValue('--a')),parseFloat(e.style.getPropertyValue('--b'))]);chk(v[1][1]-v[1][0]>10&&v[1][1]<=90&&v[2][1]<v[2][0],'marea: se ve subir '+JSON.stringify(v));chk(/⚡/.test(t.querySelectorAll('.dasea .is')[1].textContent)&&T.T.stDa().fst===1,'marea: se marca quién ha sido');T.close()}
const M=process.argv[2]; // moviles | tablet | nada = todo
(async()=>{if(M!=='tablet')await moviles();if(M!=='moviles'){await marea();await tablet(2);await tablet(5);await tablet(12);await reloj()}errs=errs.filter(e=>!/Not implemented/.test(e));chk(!errs.length,'sin errores de JavaScript '+[...new Set(errs)].slice(0,4).join(' | '));process.exit(bad?1:0)})();
