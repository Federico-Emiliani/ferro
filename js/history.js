// Schermata "Storico": elenco delle sessioni per mese e dettaglio di una sessione.
import { DAY, esc, fmt, fmtInt, dF, cap, dur, rel } from './util.js';
import { S, save, exName, vol, logged } from './store.js';
import { render, openSheet, closeSheet } from './ui.js';

export function sessCard(s){const sets=s.entries.reduce((n,e)=>n+e.sets.length,0);
  return `<button class="card sess" data-a="sess" data-id="${s.id}"><div class="sdate"><b>${dF(s.start,{day:'numeric'})}</b><span>${dF(s.start,{weekday:'short'}).replace('.','')}</span></div><div class="grow"><b>${esc(s.name)}</b><div class="mut sm">${dur(s.end-s.start)} · ${s.entries.length} ${s.entries.length===1?'esercizio':'esercizi'} · ${sets} serie · ${fmtInt(vol(s))} kg${s.prs&&s.prs.length?' · 🏆 '+s.prs.length:''}</div></div></button>`}
function backupBanner(){const st=S.settings;if(logged().length<3||Date.now()-st.lastExport<30*DAY)return'';
  return `<div class="banner"><span class="grow">Ultimo backup: <b>${st.lastExport?rel(st.lastExport):'mai'}</b>. I dati sono solo su questo telefono.</span><button class="btn sm acc" data-a="export">Esporta</button></div>`}
export function vHistory(){
  const L=logged();
  if(!L.length)return `<div class="empty"><div class="big">📅</div><p>Nessun allenamento registrato.<br>Le serie che registri compaiono qui.</p></div>`;
  let h=backupBanner(),cur='';
  [...L].reverse().forEach(s=>{const m=cap(dF(s.start,{month:'long',year:'numeric'}));if(m!==cur){h+=`<h2 class="sec">${m}</h2>`;cur=m}h+=sessCard(s)});
  return h;
}
function openSess(id){const s=logged().find(x=>x.id===id);if(!s)return;
  openSheet(`<div class="sheet-h"><b>${esc(s.name)}</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
  <div class="mut sm">${cap(dF(s.start,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))} · ${new Date(s.start).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})} · ${dur(s.end-s.start)} · ${fmtInt(vol(s))} kg</div>
  ${s.entries.map(e=>`<h3>${esc(exName(e.exId))}${(s.prs||[]).includes(e.exId)?'<span class="badge">RECORD</span>':''}</h3><ul class="setlist">${e.sets.map((x,j)=>`<li><span class="mut">${j+1}ª serie:</span> ${x.reps} rip × ${x.kg!=null?fmt(x.kg)+' kg':'corpo libero'}</li>`).join('')}</ul>`).join('')}
  <button class="btn wide danger" style="margin-top:18px" data-a="delSess" data-id="${s.id}">Elimina allenamento</button>`)}

export const actions = {
  sess:d=>openSess(d.id),
  delSess:d=>{if(!confirm('Eliminare definitivamente questo allenamento?'))return;S.sessions=S.sessions.filter(s=>s.id!==d.id);save();closeSheet();render()}
};
