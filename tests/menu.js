const {JSDOM}=require('jsdom');const fs=require('fs');
let html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace('</head>','<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script></head>');
const bus=new Map();
function Em(){const h={};return{on(e,f){(h[e]=h[e]||[]).push(f)},emit(e,...a){(h[e]||[]).forEach(f=>f(...a))}}}
function mkPeer(){return class{constructor(id){this.id=id||'anon'+Math.random();const em=Em();this.on=em.on;this._em=em;bus.set(this.id,this);setTimeout(()=>em.emit('open',this.id),5)}
 connect(id){const t=bus.get(id);const a=Em(),b=Em();const A={open:false,on:a.on,send:d=>setTimeout(()=>b.emit('data',JSON.parse(JSON.stringify(d))),1)};const B={open:false,on:b.on,send:d=>setTimeout(()=>a.emit('data',JSON.parse(JSON.stringify(d))),1)};
  setTimeout(()=>{t._em.emit('connection',B);setTimeout(()=>{A.open=B.open=true;a.emit('open');b.emit('open')},2)},2);return A}destroy(){}}}
let errs=[];
let seed=null;const mk=()=>new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){if(seed)w.localStorage.setItem('juegos-cfg',JSON.stringify(seed));w.Peer=mkPeer();w.QRCode=function(){};w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>errs.push(a.join(' '))}}).window;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const vis=d=>[...d.querySelectorAll('section')].filter(s=>!s.classList.contains('hide')).map(s=>s.id);
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'  OK    ':'  FALLO ')+n+(c?'':' → '+x))};
html=html.replace('/* ---------- pintado general ---------- */','window.T={S,RK,setAp:f=>{applause=f}};\n/* ---------- pintado general ---------- */');
(async()=>{const T=mk();await sleep(300);const t=T.document,$=i=>t.getElementById(i),q=x=>t.querySelector(x);
 const S=T.T.S,get=c=>new Function('S','return '+c)(S);let ap=0;
 const jugar=async g=>{q('.games [data-game='+g+']').click();q('[data-k=net][data-v="0"]')&&q('[data-k=net][data-v="0"]').click();$('go').click();await sleep(40)},abrir=g=>q('#'+g+' [data-menu]').click();
 $('cvgo').click();await jugar('mapa');T.T.setAp(()=>ap++);S.players[0].score=100;
 abrir('mapa');ok('muestra el juego',/¿Dónde está\?/.test($('ovb').textContent)&&$('ov').classList.contains('men'));ok('abrirlo no apunta puntos',get('S.night.games')===0&&get('S.rec')===false);
 q('#ovb [data-help]').click();ok('reglas sin cerrar el menú',!$('helpm').classList.contains('hide')&&!$('ov').classList.contains('hide'));$('helpx').click();
 q('#ovb [data-a=resume]').click();ok('seguir jugando',$('ov').classList.contains('hide')&&vis(t).join()==='mapa');S.players[0].score=500;
 abrir('mapa');q('#ovb [data-a=home]').click();ok('los puntos ganados después también cuentan',get('Object.values(S.night.tot)')[0]===500&&get('S.night.games')===1,JSON.stringify(get('S.night.tot')));
 await jugar('mapa');S.players[1].score=70;abrir('mapa');q('#ovb [data-a=again]').click();ok('empezar de nuevo guarda y pone a cero',get('S.night.games')===2&&get('S.players[1].score')===0&&vis(t).join()==='mapa');
 await sleep(1200);ok('sin aplausos al abrir el menú',ap===0,ap);abrir('mapa');q('#ovb [data-a=setup]').click();ok('opciones',vis(t).join()==='setup');$('back').click();
 T.show('¡Fin!','Podio',[['Otra partida','again'],['Elegir otro juego','home']]);ok('el final de partida no usa el menú nuevo',!$('ov').classList.contains('men')&&/Podio/.test($('ovp').textContent));q('#ovb [data-a=home]').click();
 $('hauto').click();q('[data-aw=man]').click();for(const k of ['mapa','rosco'])q('#aug [data-ag='+k+']').click();$('augo').click();q('#rgrid [data-rg="0"]').click();$('rplay').click();await sleep(40);
 const g0=S.game;abrir(g0);ok('en una velada ofrece cambiar de juego',/Cambiar de juego/.test($('ovb').textContent)&&/juego 1 de 2/.test($('ovb').textContent)&&!/ruleta/.test($('ovb').textContent));q('#ovb [data-a=roul]').click();ok('vuelve al cartel sin darlo por jugado',vis(t).join()==='roul'&&t.querySelectorAll('#rgrid button:not(:disabled)').length===2);
 q('#rgrid button').click();$('rplay').click();await sleep(40);S.players[0].score=90;abrir(S.game);q('#ovb [data-a=home]').click();
 ok('terminar la velada ofrece los trofeos',vis(t).join()==='home'&&!$('ov').classList.contains('hide')&&/Fin de la velada/.test($('ovt').textContent)&&/Entrega de trofeos/.test(q('#ovb .btn').textContent)&&S.auto===null);
 q('#ovb .btn').click();await sleep(400);ok('se abren los trofeos',!$('troph').classList.contains('hide'));$('troph').classList.add('hide');ok('siguen a mano en el inicio',!$('velm').classList.contains('hide'));
 ok('sin errores',!errs.length,errs.slice(0,3).join(' | '));process.exit(bad?1:0)})();
