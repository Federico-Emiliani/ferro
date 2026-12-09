// Grafici SVG generati a mano (nessuna libreria): linea con area e barre.
import { DAY, fmt, dF } from './util.js';

const fmtAx=v=>v>=10000?Math.round(v/1000)+'k':v>=1000?(v/1000).toFixed(1).replace('.',',')+'k':String(Math.round(v));

/** pts: [{t: timestamp, y: valore}], unit: etichetta dell'unità per "ultimo: …". */
export function lineChart(pts,unit){
  if(!pts.length)return'<p class="mut">Nessun dato</p>';
  const W=340,H=190,L=38,R=14,T=14,B=24;
  let x0=Math.min(...pts.map(p=>p.t)),x1=Math.max(...pts.map(p=>p.t));if(x0===x1){x0-=DAY;x1+=DAY}
  let y0=Math.min(...pts.map(p=>p.y)),y1=Math.max(...pts.map(p=>p.y));if(y0===y1){y0-=Math.max(1,y0*.1);y1+=Math.max(1,y1*.1)}
  const pd=(y1-y0)*.15;y0=Math.max(0,y0-pd);y1+=pd;
  const X=t=>L+(t-x0)/(x1-x0)*(W-L-R),Y=v=>T+(1-(v-y0)/(y1-y0))*(H-T-B);
  let g='';for(let k=0;k<=3;k++){const v=y0+(y1-y0)*k/3,y=Y(v).toFixed(1);g+=`<line class="gl" x1="${L}" x2="${W-R}" y1="${y}" y2="${y}"/><text class="ax" x="${L-6}" y="${+y+3.5}" text-anchor="end">${fmtAx(v)}</text>`}
  const P=pts.map(p=>[X(p.t).toFixed(1),Y(p.y).toFixed(1)]);
  const line=P.map((p,k)=>(k?'L':'M')+p[0]+','+p[1]).join('');
  const area=line+`L${P[P.length-1][0]},${H-B}L${P[0][0]},${H-B}Z`;
  const last=pts[pts.length-1];
  const dots=pts.length<=40?P.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#c6f432"/>`).join(''):'';
  const dl=t=>dF(t,{day:'numeric',month:'short'});
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c6f432" stop-opacity=".25"/><stop offset="1" stop-color="#c6f432" stop-opacity="0"/></linearGradient></defs>${g}
   <path d="${area}" fill="url(#ga)"/><path d="${line}" fill="none" stroke="#c6f432" stroke-width="2.2" stroke-linejoin="round"/>${dots}
   <text class="ax" x="${L}" y="${H-6}">${dl(pts[0].t)}</text>${pts.length>1?`<text class="ax" x="${W-R}" y="${H-6}" text-anchor="end">${dl(last.t)}</text>`:''}
   <text x="${W-R}" y="${T+2}" text-anchor="end" fill="#e9ecf1" font-size="12" font-weight="700">ultimo: ${fmt(Math.round(last.y*10)/10)} ${unit}</text></svg>`;
}

/** vals: valori delle barre; labels: etichette sotto l'asse (una ogni tre). */
export function barChart(vals,labels){
  const W=340,H=150,L=8,R=8,T=16,B=22,n=vals.length,mx=Math.max(1,...vals),bw=(W-L-R)/n;
  let s='';vals.forEach((v,k)=>{const h=(H-T-B)*v/mx,x=L+k*bw+bw*.18,y=H-B-h,w=bw*.64;
    s+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(h,1.5).toFixed(1)}" rx="3" fill="${k===n-1?'#c6f432':'#5b6b2a'}"/>`;
    if(v)s+=`<text class="ax" x="${(x+w/2).toFixed(1)}" y="${(y-4).toFixed(1)}" text-anchor="middle">${v}</text>`;
    if(k%3===0||k===n-1)s+=`<text class="ax" x="${(x+w/2).toFixed(1)}" y="${H-6}" text-anchor="middle">${labels[k]}</text>`});
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${s}</svg>`;
}
