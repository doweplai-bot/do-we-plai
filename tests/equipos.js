// Puntos por equipos: dentro del marcador de cada juego (o junto al menú), nunca flotando sobre la información
const {JSDOM}=require('jsdom'),fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').replace('/* ---------- pintado general ---------- */',()=>'window.EV=s=>eval(s);\n/* ---------- pintado general ---------- */');
const errs=[];let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;if(!c||x==='si')console.log((c?'  OK    ':'  FALLO ')+n+(c?'':' → '+x))};
const w=new JSDOM(html,{url:'http://localhost/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message))}}).window;
setTimeout(()=>{
  const r=w.EV(`(()=>{const out=[];S.players=['Ana','Leo','Eva','Tom','Luz'].map((n,i)=>({...S.players[0],name:n,score:(i+1)*10}));S.tm.on=true;S.tm.n=2;
    const b=TBAR,ve=()=>b.isConnected&&!b.classList.contains('hide');
    for(const k of Object.keys(OPTS)){const s=$(k);if(!s)continue;S.game=k;S.screen='play';teamBar();const p=b.parentElement;
      out.push([k,ve()&&s.contains(b)&&(p.matches('.side')||!!p.querySelector('[data-menu]')),b.children.length===2&&/90/.test(b.textContent)&&/60/.test(b.textContent),p.id||p.className])}
    S.screen='roulette';teamBar();out.push(['ruleta',ve()&&$('roul').contains(b),b.children.length===2,'']);
    S.game='zoom';S.screen='play';teamBar();b.remove();teamBar();out.push(['vuelve si el juego repinta el marcador',ve(),true,'']);
    S.screen='home';teamBar();out.push(['no sale en el inicio',b.classList.contains('hide'),true,'']);
    S.screen='play';S.tm.on=false;teamBar();out.push(['no sale sin equipos',b.classList.contains('hide'),true,'']);
    out.push(['no flota',!/#teambar\\{[^}]*position:(fixed|absolute)/.test(document.documentElement.innerHTML),true,'']);return JSON.stringify(out)})()`);
  const L=JSON.parse(r);L.forEach(([k,a,c,p])=>ok(k,a&&c,p||'mal'));ok('todos los juegos mirados: '+(L.length-5),L.length>=62,L.length>=62?'si':L.length);
  ok('sin errores',!errs.length,errs.length?errs[0]:'si');console.log(bad?bad+' fallos':'todo bien');process.exit(bad?1:0)},400);
