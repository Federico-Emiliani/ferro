// Impostazioni, backup (export/import JSON), installazione e cancellazione dati.
import { $, rel, toast } from './util.js';
import { S, VERSION, SCHEMA, setState, fresh, migrate, normalize, save, logged, setCount, allExercises } from './store.js';
import { ui, render, openSheet, closeSheet } from './ui.js';
import { unwake } from './timer.js';
import { exportPhotos, importPhotos, clearPhotos } from './photos.js';

export function openSettings(){const st=S.settings,tg=(k,l)=>`<label class="setrow"><span>${l}</span><input type="checkbox" data-c="${k}"${st[k]?' checked':''}></label>`;
  openSheet(`<div class="sheet-h"><b>Impostazioni</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
  <div class="setrow"><span>Recupero predefinito</span><select class="inp" data-c="rest">${[30,45,60,75,90,120,150,180,240,300].map(v=>`<option value="${v}"${v==st.rest?' selected':''}>${v} s</option>`).join('')}</select></div>
  ${tg('sound','Suono a fine recupero')}${tg('vibrate','Vibrazione a fine recupero')}${tg('wake','Schermo acceso durante il recupero')}${tg('notify','Notifica a fine recupero (app in background)')}
  <h3>Backup</h3><p class="mut sm" style="margin:0 0 10px">I dati restano solo su questo telefono. Esporta un backup ogni tanto (es. su Drive). Ultimo: <b>${st.lastExport?rel(st.lastExport):'mai'}</b>.</p>
  <button class="btn wide" data-a="export">⬇ Esporta backup</button><button class="btn wide ghost" data-a="import">⬆ Importa backup</button>
  ${ui.installEvt?`<h3>App</h3><button class="btn wide acc" data-a="install">Installa sul telefono</button>`:''}
  <h3>Zona pericolosa</h3><button class="btn wide danger" data-a="wipe">Cancella tutti i dati</button>
  <button class="btn wide ghost" style="margin-top:14px" data-a="credits">Crediti e licenze</button>
  <p class="mut sm center">Acciaio nero v${VERSION} · ${logged().length} allenamenti · ${allExercises().length} esercizi</p>`)}
async function doExport(){
  let photos={};try{photos=await exportPhotos()}catch(e){}
  const data=JSON.stringify({...S,timer:null,...(Object.keys(photos).length?{photos}:{})},null,1),name='acciaio-nero-backup-'+new Date().toISOString().slice(0,10)+'.json';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);S.settings.lastExport=Date.now();save();toast('Backup esportato');if(!$('#sheet').hidden)openSettings();else render();
}
export async function doImport(file){
  let d;
  try{d=JSON.parse(await file.text());
    if(!d||!Array.isArray(d.exercises)||!Array.isArray(d.sessions)||!(Array.isArray(d.templates)||(d.program&&Array.isArray(d.program.days))))throw 0;
    if(d.v>SCHEMA){toast('Backup creato da una versione più recente di Acciaio nero');return}
    d=migrate(d); // i backup v1 vengono convertiti come i dati sul telefono
  }catch(e){toast('File di backup non valido');return}
  if(!confirm(`Il backup contiene ${d.sessions.filter(s=>setCount(s)).length} allenamenti e ${d.program.days.length} giorni di programma.\nSostituire TUTTI i dati attuali?`))return;
  const photos=d.photos;delete d.photos;
  setState(d);normalize();save();try{await importPhotos(photos)}catch(e){}closeSheet();ui.tab='train';ui.day=null;ui.card={};ui.adding=null;ui.editDay=null;render();toast('Backup importato')
}

export const actions = {
  settings:()=>openSettings(),
  credits:()=>openSheet(`<div class="sheet-h"><button class="icon" data-a="settings" aria-label="Indietro">‹</button><b class="grow">Crediti e licenze</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
  <h3>Disegni degli esercizi</h3><p class="itxt">Workout Guide, creato da <b>Bryl Lim</b> (bryllim.com), github.com/bryllim/workout-guide. Parte delle pose originali deriva da <b>Everkinetic</b> (github.com/everkinetic/data).</p>
  <p class="itxt">Licenza <b>Creative Commons Attribuzione – Condividi allo stesso modo 4.0</b> (CC BY-SA 4.0): creativecommons.org/licenses/by-sa/4.0/deed.it. Le immagini sono usate senza modifiche, scegliendo per ogni esercizio i fotogrammi della posizione iniziale e finale.</p>
  <h3>Testi, dati e schema muscolare</h3><p class="itxt">Scritti e disegnati per Acciaio nero.</p>
  <h3>Foto degli esercizi personali</h3><p class="itxt">Restano solo su questo telefono e nei backup.</p>`),
  export:()=>doExport(),
  import:()=>$('#impf').click(),
  install:async()=>{if(!ui.installEvt)return;ui.installEvt.prompt();await ui.installEvt.userChoice.catch(()=>{});ui.installEvt=null;closeSheet()},
  wipe:()=>{if(!confirm('Cancellare TUTTI i dati (schede, storico, esercizi)? Operazione irreversibile.'))return;setState(fresh());save();clearPhotos().catch(()=>{});unwake();closeSheet();ui.tab='train';ui.day=null;ui.card={};ui.adding=null;ui.editDay=null;render();toast('Dati cancellati')}
};
