// Búsqueda de lugares de Geo 360 con Mapillary lento, vacío, con error o con la clave mala
const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8').replace('const GGT=7000','const GGT=300');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const R=(status,j)=>({ok:status===200,status,json:async()=>j});
const foto={data:[{id:'1',computed_geometry:{coordinates:[2.17,41.38]},is_pano:true}]};
const casos={
 colgado:[()=>new Promise(()=>{}),/Mapillary no responde/],
 casiTodoColgado:[n=>n%6===5?Promise.resolve(R(200,foto)):new Promise(()=>{}),/Dónde estás/],
 sinRed:[()=>Promise.reject(new TypeError('Failed to fetch')),/Mapillary no responde/],
 error500:[async()=>R(500,{error:{code:1,message:'reduce the amount of data'}}),/Mapillary no responde/],
 vacio:[async()=>R(200,{data:[]}),/Client Secret/],
 clave400:[async()=>R(400,{error:{code:190}}),/Esa clave no funciona/],
 clave500:[async()=>R(500,{error:{code:190}}),/Esa clave no funciona/]};
(async()=>{let mal=0;for(const[k,[f,ok]]of Object.entries(casos)){let n=0;
 const w=new JSDOM(html,{url:'https://ex.org/',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){w.scrollTo=()=>{};w.localStorage.setItem('juegos-mly','MLY|1|x');w.fetch=u=>String(u).includes('graph.mapillary')?f(n++):Promise.reject(new Error('x'));w.mapillary={Viewer:class{resize(){}moveTo(){return Promise.resolve()}}};w.console.error=()=>{}}}).window;
 await sleep(200);const d=w.document,c=s=>d.querySelector(s).click();c('#cvgo');while(d.querySelectorAll('#plist .pin').length<2)c('#addp');c('[data-game="geo"]');c('[data-k=net][data-v="0"]');c('#go');await sleep(1500);
 const tx=d.getElementById('geo').textContent,bien=ok.test(tx)&&!/Buscando un lugar/.test(tx);if(!bien)mal++;console.log(bien?'OK   ':'FALLO',k,'peticiones:',n);if(!bien)console.log(tx.slice(0,300));w.close()}
 process.exit(mal?1:0)})();
