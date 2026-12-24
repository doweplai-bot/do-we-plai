/* salir de la sala entre todos. node tests/salir.js */
const {JSDOM}=require('jsdom'),fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace('</head>','<script src="https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script></head>').replace('/* ---------- pintado general ---------- */','window.EV=c=>eval(c);\n/* ---------- pintado general ---------- */');
const bus=new Map();function Em(){const h={};return{on(e,f){(h[e]=h[e]||[]).push(f)},emit(e,...a){(h[e]||[]).forEach(f=>f(...a))}}}
function mkPeer(w){return class{constructor(id){this.w=w;this.id=id||'anon'+Math.random();const em=Em();this.on=em.on;this._em=em;this.cs=[];bus.set(this.id,this);setTimeout(()=>em.emit('open',this.id),5)}
 connect(id){const t=bus.get(id);const a=Em(),b=Em();const A={open:false,on:a.on,send:d=>setTimeout(()=>t.w.document&&A.open&&b.emit('data',JSON.parse(JSON.stringify(d))),1)};const B={open:false,on:b.on,send:d=>setTimeout(()=>w.document&&B.open&&a.emit('data',JSON.parse(JSON.stringify(d))),1)};
  const cut=()=>{if(!A.open)return;A.open=B.open=false;a.emit('close');b.emit('close')};this.cs.push(cut);t.cs.push(cut);setTimeout(()=>{t._em.emit('connection',B);setTimeout(()=>{A.open=B.open=true;a.emit('open');b.emit('open')},2)},2);return A}destroy(){this.cs.forEach(f=>f())}}}
let errs=[],bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'  OK    ':'  FALLO ')+n+(c?'':' → '+x))};
const mk=()=>new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.HTMLCanvasElement.prototype.getContext=()=>null;w.Peer=mkPeer(w);w.QRCode=function(){};w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno));w.console.error=(...a)=>{const m=a.join(' ');if(!/Not implemented/.test(m))errs.push(m)}}}).window;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function sala(n,yo){const H=mk(),Ps=[...Array(n)].map(()=>mk());await sleep(200);const h=H.document,$=i=>h.getElementById(i);h.querySelector('.games [data-game=concurso]').click();h.querySelector('[data-k=net][data-v="1"]').click();$('go').click();await sleep(60);
 if(yo){$('yobt').click();$('yon').value='Yo';$('yok').click()}const code=$('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});await sleep(350);
 return{H,Ps,$,hid:(w,i)=>w.document.getElementById(i).classList.contains('hide'),tap:(P,v)=>{const b=P.document.querySelector(`#zjxv [data-xq=${v}]`);b&&b.click();return!!b},door:P=>P.document.getElementById('zjexit').click()}}
(async()=>{
 let {H,Ps:[A,B,C],$,hid,tap,door}=await sala(3);
 door(C);tap(C,'l');await sleep(400);ok('en la sala de espera, cada uno sale solo',C.EV('S.screen')==='home'&&H.EV('NP.length')===2,H.EV('NP.length'));
 $('zstart').click();await sleep(300);door(A);ok('antes de proponerlo, se confirma',!hid(A,'zjxv')&&H.EV('!XV'));tap(A,'v');await sleep(80);
 ok('se pregunta a los demás y la partida se para',!hid(H,'xvm')&&H.EV('!!pauseAt')&&/Lo propone J0/.test(B.document.getElementById('zjxv').textContent)&&/Esperando/.test(A.document.getElementById('zjxv').textContent),B.document.getElementById('zjxv').textContent);
 tap(B,'n');await sleep(100);ok('con un «no», se sigue',/J1 prefiere/.test($('xvm').textContent)&&/J1 prefiere/.test(A.document.getElementById('zjxv').textContent));await sleep(2400);ok('y se quita la pausa',hid(H,'xvm')&&!H.EV('!!pauseAt')&&hid(A,'zjxv')&&hid(B,'zjxv')&&H.EV('S.screen')==='play');
 door(B);tap(B,'v');await sleep(80);ok('no basta con uno',H.EV('S.screen')==='play');tap(A,'y');await sleep(700);ok('si todos dicen que sí, se sale',[H,A,B].every(w=>w.EV('S.screen')==='home')&&H.EV('!NET&&!S.zn')&&A.EV('!NET&&!JS.want'),[H,A,B].map(w=>w.EV('S.screen')).join());ok('y los móviles no intentan volver',!A.localStorage.getItem('juegos-last')&&!H.localStorage.getItem('juegos-host'));
 [H,A,B,C].forEach(w=>w.close());
 // un móvil que ya no está no bloquea
 ({H,Ps:[A,B],$,hid,tap,door}=await sala(2));$('zstart').click();await sleep(200);B.EV('NET.close()');door(A);tap(A,'v');await sleep(300);ok('espera un poco al que falta',H.EV('S.screen')==='play');H.EV('XV.t-=7000');await sleep(900);ok('un móvil desconectado no lo impide',H.EV('S.screen')==='home'&&A.EV('S.screen')==='home');[H,A,B].forEach(w=>w.close());
 // quien dirige también juega
 ({H,Ps:[A],$,hid,tap,door}=await sala(1,1));$('zstart').click();await sleep(300);door(A);tap(A,'v');await sleep(80);const y=$('xvm').querySelector('[data-xv=y]');ok('a quien juega en la tablet se le pregunta allí',!!y);y&&y.click();await sleep(700);ok('y salen los dos',H.EV('S.screen')==='home'&&A.EV('S.screen')==='home'&&!H.EV('YO.on'));
 ok('sin errores',!errs.length,errs.join(' | ').slice(0,400));process.exit(bad?1:0)})();
