/* ===== AUDIO PATCH 3 : 효과음 51종(오디오 팩) — 기존 sfx·음소거·빈도 제한과 함께 동작 ===== */
const SFXB={},lastPlay={};let sfxLoading=false,sfxBus=null,voices=0;
function sfxLoad(){if(sfxLoading||!ac)return;sfxLoading=true;try{sfxBus=ac.createGain();sfxBus.gain.value=.55;sfxBus.connect(ac.destination)}catch{sfxLoading=false;return}
  for(const k in AUD.sfx){const src=AUD.sfx[k];let raw;if(src.startsWith('data:')){const bin=atob(src.split(',')[1]),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);raw=Promise.resolve(u.buffer)}else raw=fetch(src).then(r=>{if(!r.ok)throw Error(src);return r.arrayBuffer()});raw.then(buf=>ac.decodeAudioData(buf)).then(b=>{SFXB[k]=b},()=>{})}}
document.addEventListener('pointerdown',()=>sfxLoad());
function play(k,vol,gap=.06,delay=0){if(!ac||P.mute||audioHold||document.hidden)return false;sfxLoad();const b=SFXB[k];if(!b)return false;const t=ac.currentTime;if(t-(lastPlay[k]??-9)<gap||voices>=10)return true;lastPlay[k]=t;voices++;
  try{const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=vol;s.buffer=b;s.connect(g);g.connect(sfxBus);s.onended=()=>voices--;s.start(t+delay)}catch{voices--}return true}
const WSFX={0:'Pulsar_Spear',1:'Event_Horizon',2:'Corona_Burst',9:'Chain_Electrode',10:'Comet_Harpoon',11:'Orbital_Scythe',12:'Cryo_Mine',13:'Stellar_Shotgun',14:'Photon_Drone',28:'Flamethrower',29:'Magnetic_Storm_Cannon',30:'Clockwork_Blade',31:'Gravity_Crusher',
  6:'Quasar_Trident',7:'Binary_Singularity',8:'Supernova_Crown',21:'Thunder_Net',22:'Nebula_Piercer',23:'Saturns_Rings',24:'Absolute_Zero_Field',25:'Solar_Wind_Fan',26:'Swarm_Command_Ship',32:'Crimson_Breath',33:'Magnetic_Cathedral',34:'Time_Cutter',35:'Gravity_Collapse_Cannon'};
function weaponSfx(id){const k=WSFX[id];return !!k&&play(k,.09,k==='Flamethrower'||k==='Crimson_Breath'?.3:.14)}
function evoSfx(w,e){const k=WSFX[w]+'_to_'+WSFX[e];if(!play(k,.5,.3))return false;play('Evolution_Success',.42,.3,.5);return true}
/* ===== END AUDIO PATCH 3 ===== */
