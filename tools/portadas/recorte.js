/* recorta a la familia: quita el fondo liso (color de las esquinas) por inundación y en los huecos entre personas */
async function cut(k,opt={}){const im=new Image();im.src='/img/'+k+'.webp';await im.decode();const W=im.width,H=im.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const D=x.getImageData(0,0,W,H),p=D.data;
 const ps=opt.p||[[W>>1,6]],ref=ps.map(([a,b])=>{const i=(b*W+a)*4;return[p[i],p[i+1],p[i+2]]});const dist=i=>Math.min(...ref.map(r=>Math.hypot(p[i]-r[0],p[i+1]-r[1],p[i+2]-r[2])));
 const T=opt.t||42,bg=new Uint8Array(W*H);for(let i=0;i<W*H;i++)if(dist(i*4)<T)bg[i]=1;
 /* fondo: regiones grandes de ese color; las motas pequeñas dentro de las personas se respetan */
 const seen=new Uint8Array(W*H),out=new Uint8Array(W*H);for(let s=0;s<W*H;s++){if(!bg[s]||seen[s])continue;const q=[s];seen[s]=1;for(let a=0;a<q.length;a++){const v=q[a],X=v%W;for(const n of [X?v-1:-1,X<W-1?v+1:-1,v-W,v+W])if(n>=0&&n<W*H&&bg[n]&&!seen[n]){seen[n]=1;q.push(n)}}if(q.length>(opt.min||60)&&(!opt.edge||(opt.sem||[]).some(([a,b])=>q.includes(b*W+a))||q.some(v=>v<W||((v%W<2||v%W>W-3)&&v/W<opt.edge))))q.forEach(v=>out[v]=1)}
 /* zonas que se borran aparte (globos, notas…) */
 (opt.del||[]).forEach(([a,b,w,h])=>{for(let y=b;y<b+h;y++)for(let X=a;X<a+w;X++)if(y<H&&X<W)out[y*W+X]=1});
 /* islas sueltas (rayitas, notas): se quitan las que no tocan a las personas */
 const s2=new Uint8Array(W*H);for(let s=0;s<W*H;s++){if(out[s]||s2[s])continue;const q=[s];s2[s]=1;for(let a=0;a<q.length;a++){const v=q[a],X=v%W;for(const n of [X?v-1:-1,X<W-1?v+1:-1,v-W,v+W])if(n>=0&&n<W*H&&!out[n]&&!s2[n]){s2[n]=1;q.push(n)}}if(q.length<(opt.isl||2500))q.forEach(v=>out[v]=1)}
 /* borde: media transparencia y sin halo del color viejo */
 for(let i=0;i<W*H;i++){if(out[i]){p[i*4+3]=0;continue}const X=i%W;let n=0;for(const d of [-1,1,-W,W,-W-1,-W+1,W-1,W+1]){const j=i+d;if(j>=0&&j<W*H&&Math.abs(j%W-X)<2&&out[j])n++}if(n){const d=dist(i*4),a=Math.min(1,d/120);p[i*4+3]=255*Math.min(1,a*1.1);const r=ref[0];for(let z=0;z<3;z++)p[i*4+z]=Math.max(0,Math.min(255,(p[i*4+z]-r[z]*(1-a))/Math.max(a,.25)))}}
 x.putImageData(D,0,0);return c}
const manda=(n,c,t,q)=>fetch('/out/'+n,{method:'POST',body:c.toDataURL(t,q)}),fin=t=>fetch('/fin',{method:'POST',body:String(t)});window.onerror=(m,u,l)=>fin('ERR '+m+' '+l);addEventListener('unhandledrejection',e=>fin('ERR '+(e.reason&&e.reason.stack||e.reason)));
