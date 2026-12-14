// Timer di recupero (barra in sovrimpressione), suono, vibrazione, notifica e schermo acceso durante il recupero.
import { $, clock, toast } from './util.js';
import { S, save } from './store.js';

export function startTimer(sec){if(!sec)return;S.timer={end:Date.now()+sec*1000,total:sec};save();renderTimer();wake()}
export function renderTimer(){const on=!!S.timer;$('#timerbar').hidden=!on;document.body.classList.toggle('hastimer',on);if(on)updTimer()}
export function updTimer(){if(!S.timer)return;const rem=S.timer.end-Date.now();if(rem<=0){timerDone();return}$('#tclock').textContent=clock(rem);$('#tprog').style.width=Math.min(100,100*(1-rem/(S.timer.total*1000)))+'%'}
function timerDone(){S.timer=null;save();renderTimer();unwake();const st=S.settings;
  if(st.vibrate&&navigator.vibrate)navigator.vibrate([400,150,400,150,400]);
  if(st.sound)beep();
  if(st.notify&&document.visibilityState!=='visible'&&'Notification' in window&&Notification.permission==='granted'&&navigator.serviceWorker)
    navigator.serviceWorker.ready.then(r=>r.showNotification('Recupero finito 💪',{body:'Pronto per la prossima serie',tag:'ferro-rest',renotify:true,vibrate:[400,150,400],icon:'icons/icon-192-v2.png'})).catch(()=>{});
  toast('Recupero finito! 💪');
}

/* audio: il browser lo sblocca solo dopo un tocco dell'utente */
let AC;
export function unlockAudio(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}}
function beep(){if(!AC)return;const t=AC.currentTime;[0,.25,.5].forEach((d,k)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=k===2?1320:880;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.5,t+d+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.2);o.connect(g).connect(AC.destination);o.start(t+d);o.stop(t+d+.22)})}

/* schermo acceso solo mentre il timer di recupero è attivo (deciso il 10/12/2026) */
let WL=null;
export async function wake(){if(!S.timer||!S.settings.wake||!('wakeLock' in navigator)||WL)return;try{WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}catch(e){}}
export function unwake(){if(WL){WL.release().catch(()=>{});WL=null}}

export const actions = {
  timerAdd:d=>{if(!S.timer)return;S.timer.end+= +d.v*1000;S.timer.total=Math.max(1,S.timer.total+ +d.v);save();updTimer()},
  timerSkip:()=>{S.timer=null;save();renderTimer();unwake()}
};
