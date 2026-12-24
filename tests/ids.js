// Ningún id creado por el código puede coincidir con uno fijo de la página: $('id') encontraría el elemento equivocado
const h=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const js=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n'),pag=h.replace(/<script>[\s\S]*?<\/script>/g,'').replace(/<style>[\s\S]*?<\/style>/g,'');
const F={};for(const m of pag.matchAll(/\sid="([^"]+)"/g))F[m[1]]=(F[m[1]]||0)+1;
const D=new Set([...[...js.matchAll(/\sid="([^"$]+)"/g)].map(m=>m[1]),...[...js.matchAll(/nwIn\('\w+','(\w+)'/g)].map(m=>m[1]),...[...js.matchAll(/gxBar\('(\w+)'\)/g)].flatMap(m=>[m[1]+'bar',m[1]+'barn'])]);
const rep=Object.keys(F).filter(k=>F[k]>1),cho=[...D].filter(k=>F[k]);
console.log(`  ${rep.length?'FALLO':'OK'} ids de la página sin repetir (${Object.keys(F).length}) ${rep}`);console.log(`  ${cho.length?'FALLO':'OK'} ids del código sin chocar (${D.size}) ${cho}`);process.exit(rep.length||cho.length?1:0);
