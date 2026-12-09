// Impostazioni, backup (export/import JSON), installazione e cancellazione dati.
import { $, rel, toast } from './util.js';
import { S, VERSION, setState, fresh, normalize, save } from './store.js';
import { ui, render, openSheet, closeSheet } from './ui.js';
import { unwake } from './timer.js';

export function openSettings(){const st=S.settings,tg=(k,l)=>`<label class="setrow"><span>${l}</span><input type="checkbox" data-c="${k}"${st[k]?' checked':''}></label>`;
  openSheet(`<div class="sheet-h"><b>Impostazioni</b><button class="icon" data-a="closeSheet">✕</button></div>
  <div class="setrow"><span>Recupero predefinito</span><select class="inp" data-c="rest">${[30,45,60,75,90,120,150,180,240,300].map(v=>`<option value="${v}"${v==st.rest?' selected':''}>${v} s</option>`).join('')}</select></div>
  ${tg('sound','Suono a fine recupero')}${tg('vibrate','Vibrazione a fine recupero')}${tg('wake','Schermo sempre acceso durante l\'allenamento')}${tg('notify','Notifica a fine recupero (app in background)')}
  <h3>Backup</h3><p class="mut sm" style="margin:0 0 10px">I dati restano solo su questo telefono. Esporta un backup ogni tanto (es. su Drive). Ultimo: <b>${st.lastExport?rel(st.lastExport):'mai'}</b>.</p>
  <button class="btn wide" data-a="export">⬇ Esporta backup</button><button class="btn wide ghost" data-a="import">⬆ Importa backup</button>
  ${ui.installEvt?`<h3>App</h3><button class="btn wide acc" data-a="install">Installa sul telefono</button>`:''}
  <h3>Zona pericolosa</h3><button class="btn wide danger" data-a="wipe">Cancella tutti i dati</button>
  <p class="mut sm center">Ferro v${VERSION} · ${S.sessions.length} allenamenti · ${S.exercises.length} esercizi</p>`)}
function doExport(){
  const data=JSON.stringify({...S,timer:null},null,1),name='ferro-backup-'+new Date().toISOString().slice(0,10)+'.json';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);S.settings.lastExport=Date.now();save();toast('Backup esportato');if(!$('#sheet').hidden)openSettings();else render();
}
export async function doImport(file){
  try{const d=JSON.parse(await file.text());
    if(!d||!Array.isArray(d.exercises)||!Array.isArray(d.sessions)||!Array.isArray(d.templates))throw 0;
    if(!confirm(`Il backup contiene ${d.sessions.length} allenamenti e ${d.templates.length} schede.\nSostituire TUTTI i dati attuali?`))return;
    setState(d);S.v=S.v||1;normalize();save();closeSheet();ui.tab='train';ui.editTpl=null;render();toast('Backup importato')
  }catch(e){toast('File di backup non valido')}
}

export const actions = {
  settings:()=>openSettings(),
  export:()=>doExport(),
  import:()=>$('#impf').click(),
  install:async()=>{if(!ui.installEvt)return;ui.installEvt.prompt();await ui.installEvt.userChoice.catch(()=>{});ui.installEvt=null;closeSheet()},
  wipe:()=>{if(!confirm('Cancellare TUTTI i dati (schede, storico, esercizi)? Operazione irreversibile.'))return;setState(fresh());save();unwake();closeSheet();ui.tab='train';ui.editTpl=null;render();toast('Dati cancellati')}
};
