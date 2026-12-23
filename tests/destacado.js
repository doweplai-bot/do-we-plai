/* juego destacado del inicio: motivos, textos y cambio con «Otro» */
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
let errs=[],bad=0;const mk=(o={})=>new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){for(const k in o)w.localStorage.setItem(k,JSON.stringify(o[k]));w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message+' @'+e.lineno))}}).window;
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'  OK    ':'  FALLO ')+n+(c?'':' → '+JSON.stringify(x)))};
const DAY=864e5,at=s=>new Date(s+'T12:00').getTime();
const juegos=T=>[...T.document.querySelectorAll('.games [data-game]')].map(b=>({k:b.dataset.game}));
const pl=n=>({players:Array.from({length:n},(_,i)=>'J'+i)});
(async()=>{
 const now=at('2027-03-20'),log=[...[1,2,3].map(d=>({g:'mapa',t:now-d*DAY,sc:{Ana:3,Leo:1}})),{g:'zoom',t:now-DAY/2,sc:{Ana:1,Leo:5}},...[70,71].map(d=>({g:'tabu',t:now-d*DAY,sc:{Ana:1,Leo:0}}))];
 const A=mk({'juegos-hist':[{id:1,log}],'juegos-uso':{basta:now-5*DAY},'juegos-cfg':pl(4)}),N=mk({'juegos-cfg':pl(5)}),U=mk({'juegos-cfg':pl(1)});await sleep(300);
 const m=(T,t)=>Object.fromEntries(T.heroMot(juegos(T),t).map(x=>[x.id,x]));let M=m(A,now);
 ok('juego del mes, con sus partidas',M.mes.l[0].join()==='mapa,3 partidas en marzo',M.mes);
 ok('revancha: la última partida y quién ganó',M.rev.l[0].join()==='zoom,La última vez ganó Leo',M.rev);
 ok('olvidado: hace dos meses',M.olvido.l.length===1&&M.olvido.l[0].join()==='tabu,Hace 2 meses que no jugáis',M.olvido);
 const c=M.conoce.l.map(x=>x[0]);ok('¿ya conocéis?: solo los no jugados, con puntos o sin ellos',!['mapa','zoom','tabu','basta'].some(k=>c.includes(k))&&c.length===juegos(A).length-4,c);
 ok('sin fecha especial ni novedades pasados 60 días',!M.fecha&&!M.nuevo);
 M=m(N,at('2026-12-24'));ok('primera vez: ni del mes, ni revancha, ni olvidados',!M.mes&&!M.rev&&!M.olvido&&!!M.conoce&&!!M.nuevo&&/Perfecto para 5$/.test(M.ideal.tag),Object.keys(M));
 const F=d=>(m(N,at(d)).fecha||{}).tag||'';ok('fechas señaladas, también al cambiar de año',/estas fechas/.test(F('2026-12-24'))&&/despedir/.test(F('2026-12-31'))&&/despedir/.test(F('2027-01-01'))&&/estas fechas/.test(F('2027-01-05'))&&!F('2027-01-07')&&/verano/.test(F('2027-07-15'))&&/Halloween/.test(F('2027-10-31')),F('2027-01-01'));
 const all=new Set(juegos(N).map(g=>g.k)),mal=[];for(let d=at('2027-01-01');d<at('2028-01-01');d+=DAY)for(const x of N.heroMot(juegos(N),d))for(const[k]of x.l)if(!all.has(k))mal.push(k);ok('todo el año propone juegos que existen',!mal.length,mal);
 ok('uno solo: habla en singular y sin revancha',/solitario/.test(m(U,now).ideal.tag)&&/conoces/.test(m(U,now).conoce.tag));
 ok('respeta los filtros',N.heroMot([{k:'mapa'},{k:'sopa'}],now).every(x=>x.l.every(y=>['mapa','sopa'].includes(y[0]))));
 for(const[n,T]of[['con historial',mk({'juegos-hist':[{id:1,log:log.map(e=>({...e,t:e.t-now+Date.now()}))}],'juegos-cfg':pl(4)})],['primera vez',N]]){await sleep(200);const $=i=>T.document.getElementById(i),h=$('hero'),id=T.heroMot(juegos(T)).length,ids=[h.dataset.m],ks=[h.dataset.k];let rep=0;
  for(let i=1;i<id;i++){$('hnext').click();ids.push(h.dataset.m);if(h.dataset.k===ks[ks.length-1])rep++;ks.push(h.dataset.k)}
  ok(n+': se ve la etiqueta',!!h.querySelector('.htag').textContent);ok(n+': «Otro» recorre los motivos sin repetir juego seguido',new Set(ids).size>=id-1&&!rep,ids)}
 {const $=i=>N.document.getElementById(i),h=$('hero');for(let i=0;i<20&&h.dataset.m!=='ideal';i++)$('hnext').click();$('hmore').click();ok('al cambiar los jugadores no miente la etiqueta',h.dataset.m!=='ideal'||/para 6$/.test(h.querySelector('.htag').textContent),h.textContent)}
 {const T=mk({'juegos-cfg':pl(3)});await sleep(200);const q=x=>T.document.querySelector(x);q('.games [data-game=mapa]').click();const b=q('#sopts [data-k=net][data-v="0"]');b&&b.click();T.document.getElementById('go').click();ok('empezar un juego lo marca como probado',!!JSON.parse(T.localStorage.getItem('juegos-uso')||'{}').mapa&&!T.heroMot(juegos(T)).find(x=>x.id==='conoce').l.some(x=>x[0]==='mapa'))}
 const R=mk({'juegos-hist':[{id:1},{id:2,log:[null,{g:'xx',t:1}]}],'juegos-uso':[1],'juegos-cfg':pl(3)});await sleep(200);ok('datos guardados raros: no se rompe',!!R.document.querySelector('.htag'));
 ok('sin errores',!errs.length,errs);console.log(bad?bad+' fallos':'todo bien');process.exit(bad?1:0)})();
