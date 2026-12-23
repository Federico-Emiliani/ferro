// Libreria esercizi di Ferro (dati scritti per l'app, vedi docs/CREDITS.md).
// Ogni esercizio: codice fisso (slug), nome IT, gruppo, attrezzo, muscoli {p: principali, s: secondari, a: accessori}.
// Lo slug è ricavato dal nome. ATTENZIONE: i dati dell'utente vi fanno riferimento. Per rinominare un esercizio
// passare lo slug originale come ultimo argomento di X(), altrimenti il collegamento si perde.
export const GROUPS = ['Petto','Schiena','Gambe','Spalle','Braccia','Core','Altro'];

export const EQUIP = {B:'Bilanciere',M:'Manubri',C:'Cavi',K:'Macchina',S:'Multipower (Smith)',L:'Corpo libero',KB:'Kettlebell',D:'Disco',A:'Altro'};

export const MUSCLES = {
  pet:'Pettorali', dant:'Deltoidi anteriori', dlat:'Deltoidi laterali', dpost:'Deltoidi posteriori',
  bic:'Bicipiti', tri:'Tricipiti', avb:'Avambracci', abs:'Addominali', obl:'Obliqui',
  trap:'Trapezio', rom:'Romboidi', dor:'Dorsali', lom:'Lombari',
  glu:'Glutei', qua:'Quadricipiti', fem:'Femorali', add:'Adduttori', pol:'Polpacci'
};

export const slugify = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const sp = s => s ? s.split(' ') : [];
let G = '';
const X = (name, equip, p, s='', a='', slug) => ({slug:slug||slugify(name), name, group:G, equip:EQUIP[equip], muscles:{p:sp(p), s:sp(s), a:sp(a)}});
const section = (g, list) => { G = g; return list(); };

export const LIBRARY = [
  ...section('Petto', () => [
    X('Panca piana bilanciere','B','pet','dant tri'),
    X('Panca inclinata bilanciere','B','pet dant','tri'),
    X('Panca declinata bilanciere','B','pet','tri dant'),
    X('Panca piana manubri','M','pet','dant tri'),
    X('Panca inclinata manubri','M','pet dant','tri'),
    X('Panca declinata manubri','M','pet','tri dant'),
    X('Panca piana al multipower','S','pet','dant tri'),
    X('Panca inclinata al multipower','S','pet dant','tri'),
    X('Chest press','K','pet','dant tri'),
    X('Chest press inclinata','K','pet dant','tri'),
    X('Croci ai cavi','C','pet','dant','bic'),
    X('Croci ai cavi dal basso','C','pet dant','','bic'),
    X('Croci ai cavi dall\'alto','C','pet','dant'),
    X('Croci manubri su panca piana','M','pet','dant','bic'),
    X('Croci manubri su panca inclinata','M','pet dant','','bic'),
    X('Pectoral machine','K','pet','dant'),
    X('Dip alle parallele','L','pet tri','dant','abs'),
    X('Dip assistiti alla macchina','K','pet tri','dant'),
    X('Piegamenti','L','pet','dant tri','abs'),
    X('Piegamenti declinati','L','pet dant','tri','abs')
  ]),
  ...section('Schiena', () => [
    X('Stacco da terra','B','lom glu fem','dor trap qua avb','abs'),
    X('Stacco sumo','B','glu qua add','lom fem trap','avb'),
    X('Rack pull','B','lom trap','glu fem dor','avb'),
    X('Trazioni alla sbarra','L','dor','bic rom dpost','avb abs'),
    X('Trazioni presa inversa','L','dor bic','rom','avb abs'),
    X('Trazioni presa neutra','L','dor','bic rom avb'),
    X('Trazioni assistite alla macchina','K','dor','bic rom'),
    X('Lat machine','K','dor','bic rom dpost','avb'),
    X('Lat machine presa stretta','K','dor','bic rom'),
    X('Lat machine presa inversa','K','dor bic','rom'),
    X('Pulldown a braccia tese ai cavi','C','dor','tri','abs'),
    X('Pullover ai cavi','C','dor','pet tri','abs'),
    X('Rematore bilanciere','B','dor rom','dpost bic trap','lom fem'),
    X('Rematore Pendlay','B','dor rom','trap dpost bic','lom fem glu'),
    X('Rematore manubrio','M','dor rom','dpost bic','avb'),
    X('Rematore su panca inclinata','M','rom dor','dpost bic trap'),
    X('T-bar row','B','dor rom','trap dpost bic','lom'),
    X('High row','K','dor','rom dpost bic'),
    X('Rematore alla macchina','K','dor rom','bic dpost'),
    X('Rematore al cavo a un braccio','C','dor','rom bic','obl'),
    X('Pulley basso','C','dor rom','bic dpost trap','lom'),
    X('Pulley presa larga','C','rom dpost','dor trap bic'),
    X('Rematore inverso al corpo libero','L','dor rom','bic dpost','abs'),
    X('Iperestensioni','L','lom','glu fem'),
    X('Good morning','B','fem lom','glu','abs')
  ]),
  ...section('Gambe', () => [
    X('Squat bilanciere','B','qua glu','add fem lom','abs pol'),
    X('Front squat','B','qua','glu add','abs lom'),
    X('Squat al multipower','S','qua glu','add'),
    X('Goblet squat','M','qua glu','add','abs'),
    X('Sumo squat con manubrio','M','glu add qua','fem'),
    X('Hack squat','K','qua','glu add'),
    X('Sissy squat','L','qua','','abs'),
    X('Leg press','K','qua glu','add fem'),
    X('Leg extension','K','qua'),
    X('Affondi manubri','M','qua glu','add fem','pol avb'),
    X('Affondi con bilanciere','B','qua glu','add fem','abs'),
    X('Affondi in camminata','M','qua glu','add fem','pol'),
    X('Affondi indietro','M','glu qua','fem add'),
    X('Bulgarian split squat','M','qua glu','add fem','abs'),
    X('Step-up su panca','M','qua glu','fem','pol'),
    X('Stacco rumeno','B','fem glu','lom','avb trap'),
    X('Stacco rumeno manubri','M','fem glu','lom','avb'),
    X('Stacco a gambe tese','B','fem','lom glu'),
    X('Leg curl','K','fem','pol'),
    X('Leg curl seduto','K','fem','pol'),
    X('Nordic curl','L','fem','pol glu'),
    X('Hip thrust','B','glu','fem','qua'),
    X('Hip thrust alla macchina','K','glu','fem'),
    X('Glute bridge','L','glu','fem'),
    X('Kickback glutei al cavo','C','glu','fem'),
    X('Abduzioni alla macchina','K','glu'),
    X('Adduzioni alla macchina','K','add'),
    X('Calf raise in piedi','K','pol'),
    X('Calf raise seduto','K','pol'),
    X('Calf raise alla leg press','K','pol')
  ]),
  ...section('Spalle', () => [
    X('Military press','B','dant','dlat tri trap','abs lom'),
    X('Push press','B','dant','tri dlat qua glu','trap abs'),
    X('Lento avanti manubri','M','dant','dlat tri'),
    X('Lento avanti al multipower','S','dant','dlat tri'),
    X('Shoulder press alla macchina','K','dant','dlat tri'),
    X('Arnold press','M','dant dlat','tri'),
    X('Landmine press','B','dant pet','tri','abs obl'),
    X('Alzate laterali','M','dlat','trap dant'),
    X('Alzate laterali ai cavi','C','dlat','trap'),
    X('Alzate laterali alla macchina','K','dlat','trap'),
    X('Alzate frontali manubri','M','dant','pet dlat'),
    X('Alzate frontali al cavo','C','dant','pet dlat'),
    X('Alzate frontali con disco','D','dant','pet trap'),
    X('Alzate posteriori','M','dpost','rom trap'),
    X('Alzate posteriori ai cavi','C','dpost','rom'),
    X('Alzate posteriori alla macchina','K','dpost','rom trap'),
    X('Face pull','C','dpost','rom trap','bic'),
    X('Tirate al mento','B','dlat trap','dant bic'),
    X('Shrug','B','trap','','avb'),
    X('Shrug con manubri','M','trap','','avb')
  ]),
  ...section('Braccia', () => [
    X('Curl bilanciere','B','bic','avb'),
    X('Curl con bilanciere EZ','B','bic','avb'),
    X('Curl manubri','M','bic','avb'),
    X('Curl a martello','M','bic avb'),
    X('Curl a martello alla corda','C','bic avb'),
    X('Curl su panca Scott','B','bic','avb'),
    X('Curl su panca inclinata','M','bic','avb'),
    X('Curl concentrato','M','bic'),
    X('Spider curl','M','bic'),
    X('Curl ai cavi','C','bic','avb'),
    X('Curl alla macchina','K','bic'),
    X('Curl inverso','B','avb bic'),
    X('Curl dei polsi','B','avb'),
    X('Estensioni dei polsi','B','avb'),
    X('Push down ai cavi','C','tri'),
    X('Push down con corda','C','tri'),
    X('Push down presa inversa','C','tri','avb'),
    X('French press','B','tri'),
    X('French press con manubri','M','tri'),
    X('Estensioni tricipiti sopra la testa','M','tri'),
    X('Estensioni tricipiti sopra la testa ai cavi','C','tri'),
    X('Kickback con manubrio','M','tri','dpost'),
    X('Panca presa stretta','B','tri pet','dant'),
    X('Dip alla panca','L','tri','dant pet'),
    X('Dip alla macchina','K','tri','pet dant')
  ]),
  ...section('Core', () => [
    X('Plank (secondi)','L','abs','obl','dant glu'),
    X('Plank laterale (secondi)','L','obl','abs','glu dlat'),
    X('Hollow hold (secondi)','L','abs','','qua'),
    X('Crunch','L','abs','obl'),
    X('Crunch inverso','L','abs','obl'),
    X('Crunch ai cavi','C','abs','obl'),
    X('Crunch alla macchina','K','abs','obl'),
    X('Sit-up su panca declinata','L','abs','obl','qua'),
    X('Leg raise alla sbarra','L','abs','obl','avb dor'),
    X('Ginocchia al petto alla sbarra','L','abs','obl','avb'),
    X('Leg raise a terra','L','abs','','qua'),
    X('Ab wheel','A','abs','obl dor','dant lom'),
    X('Dead bug','L','abs','obl'),
    X('Mountain climber','L','abs','qua dant','obl'),
    X('Russian twist','D','obl','abs'),
    X('Pallof press','C','obl','abs'),
    X('Woodchopper ai cavi','C','obl','abs dant')
  ]),
  ...section('Altro', () => [
    {...X('Riscaldamento','L',''),check:true}, // solo spunta, senza serie
    X('Kettlebell swing','KB','glu fem','lom dant','abs avb'),
    X('Farmer walk','M','avb trap','abs obl','qua glu pol'),
    X('Thruster con manubri','M','qua dant','glu tri','abs'),
    X('Burpee','L','qua pet','glu dant tri','abs pol')
  ])
];

export const LIB = Object.fromEntries(LIBRARY.map(x => [x.slug, x]));
