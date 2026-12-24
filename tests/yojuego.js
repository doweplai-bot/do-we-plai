/* «Yo también juego en este aparato»: el que dirige es además jugador, en todos los juegos. node tests/yojuego.js [juego1,juego2]
   Sin argumentos se reparte en cuatro procesos. */
if(!process.argv[2]){const {spawn}=require('child_process'),L=[...new Set([...require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').matchAll(/data-game="(\w+)"/g)].map(m=>m[1]))];
  for(let k=0;k<4;k++){const p=spawn(process.execPath,[__filename,(k?'':'sala,')+L.filter((g,i)=>i%4===k).join(',')],{stdio:'inherit'});p.on('close',c=>{if(c)process.exitCode=1})}return}
const {JSDOM}=require('jsdom'),fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace('</head>','<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script></head>').replace('/* ---------- pintado general ---------- */','window.EV=c=>eval(c);\n/* ---------- pintado general ---------- */');
const bus=new Map();function Em(){const h={};return{on(e,f){(h[e]=h[e]||[]).push(f)},emit(e,...a){(h[e]||[]).forEach(f=>f(...a))}}}
/* no se entrega nada a una ventana ya cerrada */
function mkPeer(w){return class{constructor(id){this.w=w;this.id=id||'anon'+Math.random();const em=Em();this.on=em.on;this._em=em;bus.set(this.id,this);setTimeout(()=>em.emit('open',this.id),5)}
 connect(id){const t=bus.get(id);const a=Em(),b=Em();const A={open:false,on:a.on,send:d=>setTimeout(()=>t.w.document&&b.emit('data',JSON.parse(JSON.stringify(d))),1)};const B={open:false,on:b.on,send:d=>setTimeout(()=>w.document&&a.emit('data',JSON.parse(JSON.stringify(d))),1)};
  setTimeout(()=>{t._em.emit('connection',B);setTimeout(()=>{A.open=B.open=true;a.emit('open');b.emit('open')},2)},2);return A}destroy(){}}}
let errs=[],bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'  OK    ':'  FALLO ')+n+(c?'':' → '+x))};
const mk=ls=>new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){if(ls&&ls.pid)for(const k in ls.d)w.localStorage.setItem(k,ls.d[k]);w.HTMLCanvasElement.prototype.getContext=()=>null;w.Peer=mkPeer(w);w.QRCode=function(){};w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>{const m=a.join(' ');if(!/Not implemented/.test(m))errs.push(m)}}}).window;
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),tx=e=>e.textContent.replace(/\s+/g,' ').trim();
async function sala(g,n,name='Yo'){const H=mk(),Ps=[...Array(n)].map(()=>mk());await sleep(250);const h=H.document,$=i=>h.getElementById(i);h.querySelector(`.games [data-game="${g}"]`).click();h.querySelector('[data-k=net][data-v="1"]').click();$('go').click();await sleep(60);
 $('yobt').click();$('yon').value=name;$('yok').click();const code=$('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});await sleep(350);return{H,Ps,h,$}}
(async()=>{for(const g of process.argv[2].split(',')){errs=[];
 if(g==='sala'){const {H,Ps,h,$}=await sala('concurso',1);const see=()=>!$('zjoin').classList.contains('hide');
  ok('sala: dos jugadores con dos aparatos',/^2 jugadores/.test(tx($('zstat')))&&!$('zstart').disabled&&!see(),tx($('zstat')));
  $('yobt').click();ok('sala: se puede salir',/^1 jugador/.test(tx($('zstat'))));$('yobt').click();$('yok').click();$('ztv').click();ok('modo tele: sin mando en la pantalla grande',/^1 jugador/.test(tx($('zstat')))&&!$('yow').classList.contains('hide')&&!H.document.querySelector('#zjoin.yo:not(.hide)'));$('ztv').click();$('yobt').click();$('yok').click();
  $('zstart').click();for(let i=0;i<60&&!h.querySelector('#zjbody [data-jo]');i++)await sleep(100);await sleep(50);ok('concurso: el mando sale solo al preguntar',see()&&$('zjoin').classList.contains('yo'));
  $('yotb').click();ok('se puede volver al tablero',!see()&&/mando/.test($('yob').textContent)&&!$('yob').classList.contains('hide')&&$('yob').parentElement===h.querySelector('#concurso [data-menu]').parentElement);$('yob').click();ok('y otra vez al mando',see());
  h.querySelector('#concurso [data-pause]').click();await sleep(450);ok('en pausa, el tablero',!see());$('pzgo').click();await sleep(450);
  h.querySelector('#zjbody [data-jo]').click();await sleep(100);ok('mi respuesta llega',Object.keys(H.EV('S.q.ans')).length===1);Ps[0].document.querySelector('#zjbody [data-jo]').click();await sleep(1500);ok('al resolverse, vuelve el tablero',!see(),tx($('zjbody')).slice(0,80));
  {const L=H.localStorage,d={'juegos-pid':L.getItem('juegos-pid'),'juegos-host':L.getItem('juegos-host')},R=mk({pid:1,d});await sleep(250);R.document.getElementById('rcvgo').click();await sleep(700);ok('si se recarga la página, sigo siendo jugador',R.EV('YO.on&&yoIn()&&JS.id===YOID&&NP.length===2'));R.close()}
  h.querySelector('#concurso [data-menu]').click();await sleep(30);ok('con el menú abierto, el tablero',!see());h.querySelector('#ovb [data-a=home], .mnb [data-a=home]').click();await sleep(50);ok('al salir no queda rastro',H.EV('S.screen')==='home'&&!see()&&!H.EV('YO.on')&&H.EV('JS.id===JPID&&JS.st===null')&&$('yob').classList.contains('hide'));
  ok('sala sin errores',!errs.length,errs[0]);[H,...Ps].forEach(w=>w.close());continue}
 const n0=3,{H,Ps,h,$}=await sala(g,n0);$('zstart').click();await sleep(700);const pad=tx($('zjbody')),live=H.EV('S.screen')==='play'&&H.EV('S.game')===g;
 const sec=H.EV('YOX.test(S.game)||YOM.test(S.game)'),v0=!$('zjoin').classList.contains('hide');$('yob').click();const v1=!$('zjoin').classList.contains('hide');
 let c=0;for(let k=0;k<4;k++){const b=h.querySelector('#zjbody button:not(:disabled)');if(b){b.click();c++}await sleep(160)}
 const in4=H.EV('NP.length')===4;ok(`${g}: tablero y mando a la vez (${c} toques)`,live&&in4&&pad.length>3&&!/Ya han empezado/.test(pad)&&!(sec&&v0)&&(v1||H.EV('!!S.ov'))&&!errs.length,[live,in4,v0,v1,pad.slice(0,50),errs[0]].join(' | '));[H,...Ps].forEach(w=>w.close())}
 process.exit(bad?1:0)})();
