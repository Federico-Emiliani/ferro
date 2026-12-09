// Schermata "Progressi": statistiche, frequenza settimanale, andamento per esercizio, record.
import { DAY, esc, fmt, fmtInt, e1rm, dF, dayStart } from './util.js';
import { S, exName, vol } from './store.js';
import { ui, render } from './ui.js';
import { lineChart, barChart } from './charts.js';

const weekStart=t=>{const d=new Date(dayStart(t));const wd=(d.getDay()+6)%7;return d.getTime()-wd*DAY};
export function vProgress(){
  if(!S.sessions.length)return `<div class="empty"><div class="big">📈</div><p>I grafici compaiono dopo il primo allenamento completato.</p></div>`;
  const now=Date.now(),w7=S.sessions.filter(s=>s.start>now-7*DAY);
  let h=`<div class="stats"><div class="stat"><b>${S.sessions.length}</b><span>allenamenti</span></div><div class="stat"><b>${w7.length}</b><span>ultimi 7 gg</span></div><div class="stat"><b>${fmtInt(w7.reduce((a,s)=>a+vol(s),0))}</b><span>kg ultimi 7 gg</span></div></div>`;
  // frequenza settimanale
  const ws=weekStart(now),weeks=[];for(let k=11;k>=0;k--)weeks.push(ws-k*7*DAY);
  const counts=weeks.map(w=>S.sessions.filter(s=>s.start>=w&&s.start<w+7*DAY).length);
  h+=`<div class="card"><b>Allenamenti per settimana</b><div class="mut sm">ultime 12 settimane</div>${barChart(counts,weeks.map(w=>dF(w,{day:'numeric',month:'numeric'})))}</div>`;
  // esercizio
  const freq={};S.sessions.forEach(s=>s.entries.forEach(e=>{freq[e.exId]=(freq[e.exId]||0)+1}));
  const exs=Object.keys(freq).sort((a,b)=>freq[b]-freq[a]||exName(a).localeCompare(exName(b),'it'));
  if(!exs.includes(ui.progEx))ui.progEx=exs[0];
  const progEx=ui.progEx,progMetric=ui.progMetric;
  const pts=[];let best={v:0},maxKg={v:0},bestVol={v:0};
  S.sessions.forEach(s=>{const e=s.entries.find(e=>e.exId===progEx);if(!e)return;
    let b=0,m=0,v=0,bs=null;e.sets.forEach(x=>{const q=e1rm(x.kg,x.reps);if(q>b){b=q;bs=x}if((x.kg||0)>m)m=x.kg||0;v+=(x.kg||0)*(x.reps||0)});
    const maxReps=Math.max(...e.sets.map(x=>x.reps||0));
    const y=progMetric==='e1rm'?b:progMetric==='max'?m:progMetric==='vol'?v:maxReps;
    pts.push({t:s.start,y});
    if(b>best.v)best={v:b,t:s.start,set:bs};if(m>maxKg.v)maxKg={v:m,t:s.start};if(v>bestVol.v)bestVol={v,t:s.start}});
  const M={e1rm:['Massimale stimato','kg'],max:['Carico max','kg'],vol:['Volume','kg'],reps:['Ripetizioni max','rip']};
  h+=`<div class="card"><label class="lbl" for="pex">Esercizio</label><select id="pex" class="inp" data-c="progEx">${exs.map(id=>`<option value="${id}"${id===progEx?' selected':''}>${esc(exName(id))} (${freq[id]})</option>`).join('')}</select>
   <div class="chips">${Object.entries(M).map(([k,[l]])=>`<button class="chip${k===progMetric?' on':''}" data-a="metric" data-v="${k}">${l}</button>`).join('')}</div>
   ${lineChart(pts,M[progMetric][1])}
   <div class="recs"><div><b>${fmt(Math.round(best.v*10)/10)} kg</b><span>1RM stimato${best.set?` (${fmt(best.set.kg)}×${best.set.reps})`:''}</span></div><div><b>${fmt(maxKg.v)} kg</b><span>carico massimo</span></div><div><b>${fmtInt(bestVol.v)} kg</b><span>volume migliore</span></div><div><b>${freq[progEx]}</b><span>sessioni</span></div></div>
   <div class="mut sm" style="margin-top:8px">1RM stimato con la formula di Epley: kg × (1 + rip/30).</div></div>`;
  // record personali
  const recs=exs.map(id=>{let b=0,bs=null;S.sessions.forEach(s=>s.entries.forEach(e=>{if(e.exId===id)e.sets.forEach(x=>{const q=e1rm(x.kg,x.reps);if(q>b){b=q;bs=x}})}));return{id,b,bs}}).filter(r=>r.b>0).sort((a,b)=>exName(a.id).localeCompare(exName(b.id),'it'));
  if(recs.length)h+=`<div class="card"><b>Record personali</b>${recs.map(r=>`<div class="prrow"><span class="grow">${esc(exName(r.id))}</span><span class="mut">${fmt(r.bs.kg)}×${r.bs.reps}</span><b>${fmt(Math.round(r.b))}</b></div>`).join('')}<div class="mut sm" style="margin-top:6px">Miglior serie · 1RM stimato (kg)</div></div>`;
  return h;
}

export const actions = {
  metric:d=>{ui.progMetric=d.v;render()}
};
