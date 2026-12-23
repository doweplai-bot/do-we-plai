/* Do we plAI? — funciona sin internet en modo tablet */
const V='doweplai-v37';
const CORE=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/favicon-32.png','fonts/LilitaOne-Regular.ttf','fonts/Nunito.ttf','img/basta.webp','img/bingo.webp','img/probable.webp','img/telefono.webp','img/sopa.webp','img/emoji.webp','img/emocion.webp','img/memory.webp','img/mapa.webp','img/geo.webp','img/dale.webp','img/colorines.webp','img/domino.webp','img/enlaza.webp','img/conquista.webp','img/mapa-espana.svg','img/mapa-mundo.svg','img/cancion.webp','img/canta.webp','img/cifras.webp','img/coincide.webp','img/concurso.webp','img/conoce.webp','img/cuanto.webp','img/detec.webp','img/dibuja.webp','img/dvm.webp','img/frente.webp','img/harias.webp','img/impo.webp','img/lobo.webp','img/mente.webp','img/mom.webp','img/nisino.webp','img/obvio.webp','img/pasala.webp','img/precio.webp','img/quick.webp','img/quien.webp','img/rosco.webp','img/tabu.webp','img/toca.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));return res}).catch(()=>caches.match('index.html')));return}
  if(u.origin===location.origin||/fonts\.(googleapis|gstatic)\.com|unpkg\.com|cdnjs\.cloudflare\.com/.test(u.host)){
    e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))}
});
