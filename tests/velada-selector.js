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
(async()=>{const T=mk();await sleep(300);const t=T.document,$=i=>t.getElementById(i),q=x=>t.querySelector(x),qa=x=>[...t.querySelectorAll(x)],tx=i=>$(i).textContent.replace(/\s+/g,' ');
 const fin=(w=T)=>w.show('¡Fin!','Podio',[['Otra partida','again'],['Elegir otro juego','home']]),btns=()=>qa('#ovb button').map(b=>b.textContent).join(' | '),on=()=>qa('#aug [aria-pressed=true]').map(b=>b.dataset.ag);
 $('cvgo').click();while(+$('hn').textContent<3)$('hmore').click();$('hauto').click();
 const all=qa('#aug button').length;ok('al azar: entran todos los que encajan',all===40&&on().length===qa('#aug button:not(:disabled)').length&&q('#aug [data-ag=lobo]').disabled,all+' '+on().length);
 q('[data-ac=mesa]').click();ok('filtro por categoría',on().sort().join()==='colorines,conquista,domino,enlaza',on());
 q('[data-ac=farol]').click();ok('suma categorías',on().includes('impo')&&on().includes('domino'));q('[data-ac=farol]').click();
 q('[data-at="15"]').click();ok('filtro por tiempo',on().join()==='colorines',on());ok('los demás siguen a la vista',qa('#aug button').length===4&&/Dura 20 min/.test(q('#aug [data-ag=domino]').textContent));ok('cuenta los que hay',/^1 juego al azar/.test(tx('aus')),tx('aus'));
 q('[data-at="99"]').click();q('[data-ak]').click();ok('filtro de peques',on().sort().join()==='colorines,domino',on());q('[data-ak]').click();
 q('[data-ag=enlaza]').click();ok('quitar uno del sorteo',!on().includes('enlaza')&&on().length===3);$('aux0').click();ok('incluir todos',on().length===4);
 q('[data-ag=enlaza]').click();q('[data-an="3"]').click();$('augo').click();const G=()=>qa('#rgrid button b').map(b=>b.textContent);ok('sorteo: cartel con 3 juegos, sin ruleta',vis(t).join()==='roul'&&$('roul').classList.contains('prog')&&G().sort().join()==='Colorines,Conquista el tablero,Dominó'&&/juego 1 de 3/.test(tx('rkick')),G());
 $('rspin').click();await sleep(2600);ok('al azar se para en uno',G().includes(tx('rtitle'))&&qa('#rgrid [aria-pressed=true]').length===1&&!$('rplay').classList.contains('hide'),tx('rtitle'));$('rback').click();ok('volver cancela la velada',vis(t).join()==='home');
 q('.games [data-game=mapa]').click();q('[data-k=net][data-v="0"]')?.click();$('go').click();q('#mapa [data-menu]').click();q('#ovb [data-a=roul]').click();ok('la ruleta suelta sigue con todos',qa('#rwheel span').length===40&&!$('roul').classList.contains('prog'));$('rback').click();
 $('hauto').click();q('[data-aw=man]').click();q('[data-ac=""]').click();ok('a mano: nada marcado y no deja empezar',!on().length&&$('augo').disabled);
 q('[data-ag=mapa]').click();q('[data-ac=palabras]').click();q('[data-ag=rosco]').click();ok('la selección aguanta al filtrar',/^2 juegos · unos 35/.test(tx('aus')),tx('aus'));q('[data-ac=""]').click();q('[data-at="10"]').click();q('#aug [data-ag=dibuja]').click();ok('a mano se puede elegir uno no recomendado',on().includes('dibuja'));q('#aug [data-ag=dibuja]').click();q('[data-at="99"]').click();ok('marca los elegidos',on().sort().join()==='mapa,rosco',on());
 const R=k=>qa('#rgrid button').find(b=>b.textContent.includes(k)),ros=q('.games [data-game=rosco] h2').textContent;$('augo').click();ok('a mano: salen los dos, sin nada elegido',qa('#rgrid button').length===2&&$('rplay').classList.contains('hide'));
 R(ros).click();ok('tocar uno lo elige',tx('rtitle')===ros&&!$('rplay').classList.contains('hide'),tx('rtitle'));$('rplay').click();await sleep(50);ok('se juega el tocado',vis(t).join()==='rosco',vis(t));fin();ok('siguiente',/Elegir el siguiente \(2 de 2\)/.test(btns()),btns());q('#ovb [data-a=roul]').click();ok('el jugado sale tachado',R(ros).disabled&&/Jugado/.test(R(ros).textContent)&&!R('Dónde').disabled&&tx('rback')==='Terminar la velada');
 R('Dónde').click();$('rplay').click();await sleep(50);ok('juega el segundo',vis(t).join()==='mapa',vis(t));fin();ok('fin con trofeos',/Entrega de trofeos/.test(btns()),btns());q('#ovb [data-a=autobye]').click();
 ok('sin errores',!errs.length,errs.slice(0,3).join(' | '));
 // con móviles: elegidos a mano, uno de ellos imposible con 2 jugadores
 const H=mk(),Ps=[mk(),mk()];await sleep(300);const h=H.document,g=i=>h.getElementById(i);g('cvgo').click();while(+g('hn').textContent<4)g('hmore').click();
 g('hauto').click();h.querySelector('[data-aw=man]').click();h.querySelector('[data-am="1"]').click();for(const k of ['lobo','mapa'])h.querySelector('[data-ag='+k+']').click();g('augo').click();await sleep(400);
 const code=g('zcode').textContent;Ps.forEach((P,i)=>{const d=P.document;d.getElementById('tojoin').click();d.getElementById('zjc').value=code;d.getElementById('zjn').value='J'+i;d.getElementById('zjgo').click()});await sleep(700);
 ok('sala: avisa de lo que no se puede jugar',/2 jugadores.*Hombre lobo/.test(g('zstat').textContent)&&!g('zstart').disabled,g('zstat').textContent);
 g('zstart').click();const B=[...h.querySelectorAll('#rgrid button')];ok('el imposible sale apagado',B[0].disabled&&/Desde 4/.test(B[0].textContent)&&!B[1].disabled);await sleep(500);ok('los móviles saben que toca elegir',/A qué jugamos ahora/.test(Ps[0].document.getElementById('zjbody').textContent),Ps[0].document.getElementById('zjbody').textContent.slice(0,80));B[1].click();g('rplay').click();await sleep(500);ok('arranca con móviles',vis(h).join()==='mapa',vis(h));fin(H);ok('no se queda esperando al otro',/Entrega de trofeos/.test(h.getElementById('ovb').textContent),h.getElementById('ovb').textContent);
 ok('sin errores con móviles',!errs.length,errs.slice(0,3).join(' | '));process.exit(bad?1:0)})();
