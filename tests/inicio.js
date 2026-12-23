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
(async()=>{const T=mk();await sleep(300);const t=T.document,$=i=>t.getElementById(i),q=x=>t.querySelector(x),qa=x=>[...t.querySelectorAll(x)];
 const off=k=>{const e=q('#hrows [data-gv='+k+'].off small');return e?e.textContent:''};
 const todos=()=>new Set(qa('#hrows [data-gv]').map(x=>x.dataset.gv)).size,shown=()=>new Set(qa('#hrows [data-gv]:not(.off)').map(x=>x.dataset.gv)),open=()=>qa('.sheet:not(.hide)').map(x=>x.id).join();
 $('cvgo').click();while(+$('hn').textContent<4)$('hmore').click();
 const all=qa('.games [data-game]').length;ok('4 jugadores sin prisa: salen los '+all,shown().size===all,shown().size);
 q('[data-ht="10"]').click();const d=shown();ok('10 min: siguen saliendo todos, con el motivo',todos()===all&&off('lobo')==='Dura 30 min',off('lobo'));ok('10 min filtra',d.size>0&&d.size<all&&d.has('basta')&&!d.has('lobo'),[...d]);
 $('hk').click();const k=shown();ok('peques: todos y con el motivo',todos()===all&&off('mom')==='Desde 8 años',off('mom'));ok('peques filtra',k.has('basta')&&!k.has('mom'),[...k]);ok('destacado cumple el filtro',k.has($('hero').dataset.k),$('hero').dataset.k);
 ok('se guarda la elección',T.localStorage.getItem('juegos-filtro')==='{"t":10,"k":1}',T.localStorage.getItem('juegos-filtro'));
 $('hk').click();q('[data-ht="99"]').click();const a=$('hero').dataset.k;$('hnext').click();ok('«Otro» cambia el destacado',$('hero').dataset.k!==a);
 q('[data-hc=preguntas]').click();ok('ver la categoría entera',qa('.hall .gv').length>5&&!qa('.hrow').length);q('[data-hc=""]').click();ok('botón sin número',q('[data-hc=all]').textContent==='Ver todos los juegos');q('[data-hc=all]').click();ok('ver todos juntos',qa('.hall .gv').length===all);q('[data-hc=""]').click();ok('volver a las filas',qa('.hrow').length===7,qa('.hrow').length);
 $('hpl').click();ok('avatares abren jugadores',open()==='shp',open());const inp=$('pn3');inp.value='Abuela';inp.dispatchEvent(new T.Event('input',{bubbles:true}));q('#shp [data-shx]').click();ok('se cierra',open()==='');
 ok('los jugadores van antes que los juegos',!!($('hctl').compareDocumentPosition($('hero'))&4)&&!!($('hero').compareDocumentPosition($('hrows'))&4));ok('sin identificadores repetidos',(L=>L.length===new Set(L).size)(qa('[id]').map(x=>x.id)),qa('[id]').map(x=>x.id).filter((x,i,a)=>a.indexOf(x)!==i).join());ok('subtítulo junto al logo',/Do we plAI\?.*Juegos para reír/.test(q('.hlogo').textContent));ok('créditos en el pie',/Ignacio Gómez del Agua/.test($('hcred').textContent)&&/sin relación con ninguna marca/.test($('hcred').textContent));$('hless').click();ok('− quita',$('hn').textContent==='3');$('hmore').click();ok('+ devuelve a la misma persona',$('pn3').value==='Abuela',$('pn3').value);
 for(let i=0;i<14;i++)$('hmore').click();ok('máximo 12',$('hn').textContent==='12'&&$('hmore').disabled);for(let i=0;i<14;i++)$('hless').click();ok('mínimo 1',$('hn').textContent==='1'&&$('hless').disabled);ok('uno solo: Hombre lobo apagado y con aviso',off('lobo')==='Desde 4 jugadores'&&todos()===all&&!off('mapa'),off('lobo'));ok('el destacado nunca está apagado',!off($('hero').dataset.k));{const r=[...q('.hrow').querySelectorAll('.gv')].map(x=>x.classList.contains('off'));ok('los apagados van al final',r.join()===[...r].sort((a,b)=>a-b).join())}
 q('#hrows [data-gv=lobo]').click();q('[data-gn="0"]')&&q('[data-gn="0"]').click();ok('ficha de un apagado: avisa y no arranca en tablet',q('[data-ggo]').disabled&&/al menos/.test($('gsh').textContent));q('#gsh [data-shx]').click();
 for(let i=0;i<8;i++)$('hmore').click();ok('9 jugadores: Enlaza hasta 8',off('enlaza')==='Hasta 8 jugadores',off('enlaza'));for(let i=0;i<8;i++)$('hless').click();
 $('hmore').click();q('[data-sh=shc]').click();ok('ajustes',open()==='shc');q('[data-dif=h]').click();ok('dificultad',q('[data-dif=h]').getAttribute('aria-pressed')==='true');T.dispatchEvent(new T.KeyboardEvent('keydown',{key:'Escape'}));ok('Escape cierra',open()==='');
 ok('velada destacada',$('velt').textContent==='Nueva velada'&&$('velm').classList.contains('hide'));
 q('#home [data-sh=shn].i').click();ok('resultados',open()==='shn'&&/^\s*Resultados/.test($('shn').textContent)&&!q('#nightp button')&&!/ruleta/.test($('shn').textContent));q('#shn [data-shx]').click();q('#roul button.ghost,#roul [data-menu]')&&0;
 {seed={players:['Ana','Leo','Eva'],b:{time:10,mode:'all',win:5},night:{id:1,start:1,tot:{Ana:300,Leo:100},games:2,log:[{g:'basta',t:1,sc:{Ana:300,Leo:100}}],av:{}}};const V=mk();seed=null;await sleep(300);const v=V.document,h=i=>v.getElementById(i),G=()=>JSON.parse(V.localStorage.getItem('juegos-cfg')).night.games;h('cvgo').click();
  ok('velada en marcha con su líder',/Ana con 300 puntos · 2 partidas/.test(h('velp').textContent)&&!h('velm').classList.contains('hide'),h('velp').textContent);
  h('hauto').click();ok('avisa antes de poner a cero',!h('auw').classList.contains('hide'));h('aux').click();ok('cerrar no borra nada',G()===2&&/300/.test(h('nlist').textContent));
  h('hauto').click();v.querySelector('[data-aw=lib]').click();ok('a nuestro ritmo no pregunta el modo',h('auh').classList.contains('hide'));h('augo').click();ok('empieza de cero y sigue en el menú',G()===0&&vis(v).join()==='home'&&h('velt').textContent==='Nueva velada',vis(v))}
 const T2=mk();await sleep(300);const u=T2.document,g=i=>u.getElementById(i);g('cvgo').click();
 u.querySelector('#hrows [data-gv=mapa]').click();ok('ficha del juego',!g('gsh').classList.contains('hide')&&/Dónde está/.test(g('gsh').textContent));
 u.querySelector('[data-gmore]').click();ok('más opciones',vis(u).join()==='setup'&&g('gsh').classList.contains('hide'),vis(u));g('back').click();
 u.querySelector('#hrows [data-gv=mapa]').click();u.querySelector('[data-gn="1"]').click();ok('elegir móviles',u.querySelector('[data-gn="1"]').getAttribute('aria-pressed')==='true');u.querySelector('[data-gn="0"]').click();u.querySelector('[data-ggo]').click();await sleep(50);ok('¡Empezar! arranca',vis(u).join()==='mapa',vis(u));
 ok('sin errores',!errs.length,errs.slice(0,3).join(' | '));process.exit(bad?1:0)})();
