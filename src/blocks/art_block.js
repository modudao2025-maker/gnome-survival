
/* ===== ART PATCH (gnome-survival-art) : 그래픽·오디오 전용. 판정·밸런스·세이브 불변 ===== */
const spears=[],ART_IMG={},ART_ROT={crab:Math.PI/2,boss:-Math.PI/2};let bgPat=null;
for(const k of ['ship','crab','boss','lance','trident','bg']){const im=new Image();im.onload=()=>{const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;cv.getContext('2d').drawImage(im,0,0);ART_IMG[k]=cv;if(k==='bg')bgPat=c.createPattern(cv,'repeat')};im.src=ART[k].src}
function artReady(k){return !!ART_IMG[k]}
function blit(k){const a=ART[k];c.drawImage(ART_IMG[k],-a.w/2,-a.h/2,a.w,a.h)}
function artFor(e){if(!R||R.stage!==0||e.legend)return null;if(e.b)return artReady('boss')?'boss':null;if(!e.m&&e.skin===0)return artReady('crab')?'crab':null;return null}
function artIcon(k){return `<img class="icon" alt="" src="${ART[k].src}" style="object-fit:contain;background:#081123;border-radius:10px;padding:5px">`}
function paintBg(ox,oy){c.save();c.translate(-mod(ox*.5,ART.bg.w),-mod(oy*.5,ART.bg.h));c.fillStyle=bgPat;c.fillRect(0,0,W+ART.bg.w,H+ART.bg.h);c.restore()}
function warningTop(){for(let m of R.marks||[]){c.strokeStyle='#ff785c';c.lineWidth=2;c.beginPath();c.arc(m.x,m.y,m.rad,0,T);c.stroke();c.beginPath();c.arc(m.x,m.y,m.rad*Math.min(1,Math.max(.02,m.t/1.45)),0,T);c.stroke()}}
function launchSpear(x,y,a,ev){if(spears.length>24)spears.shift();spears.push({x,y,a,k:ev?'trident':'lance',d:0})}
function moveSpears(dt){for(const s of spears)s.d+=1500*dt;for(let i=spears.length-1;i>=0;i--)if(spears[i].d>960)spears.splice(i,1)}
function drawSpears(){for(const s of spears){if(!artReady(s.k))continue;c.save();c.translate(s.x+Math.cos(s.a)*(s.d+18),s.y+Math.sin(s.a)*(s.d+18));c.rotate(s.a+Math.PI/2);blit(s.k);c.restore()}}
/* --- Web Audio 효과음 --- */
let pulsarVoices=0;
function synthPulsar(t){if(pulsarVoices>=3)return;pulsarVoices++;setTimeout(()=>pulsarVoices--,200);try{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.022,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.15);g.connect(ac.destination);for(const [f,ty] of [[1568,'sine'],[2349,'triangle'],[3136,'sine']]){const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f*1.05,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);o.connect(g);o.start(t);o.stop(t+.16)}}catch{}}
function synthBossWarn(t0){try{for(const off of [0,.2]){const t=t0+off,g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1200;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+.3);lp.connect(g);g.connect(ac.destination);for(const [f,ty] of [[92,'sawtooth'],[147,'square'],[331,'triangle'],[517,'sine']]){const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.93,t+.28);o.connect(lp);o.start(t);o.stop(t+.32)}}}catch{}}
function synthEvolution(t){try{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.02);g.gain.setValueAtTime(.05,t+.6);g.gain.exponentialRampToValueAtTime(.0001,t+1.25);g.connect(ac.destination);for(const f of [523.25,659.25,783.99]){const o=ac.createOscillator(),og=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(523.25,t);o.frequency.setValueAtTime(523.25,t+.18);o.frequency.exponentialRampToValueAtTime(f,t+.42);og.gain.value=.34;o.connect(og);og.connect(g);o.start(t);o.stop(t+1.3)}}catch{}}
function sfxArt(k,t){if(k==='hurt'&&play('Player_Hit',.4,.2))return true;const f={pulsar:synthPulsar,bossWarn:synthBossWarn,evolution:synthEvolution}[k];if(!f)return false;f(t);return true}
/* --- 첫 구역 배경 음악 (세이브와 별도 키에 ON/OFF만 저장) --- */
const TRACK_VOL={mining:.6,Ion_Storm:.26,Eye_of_the_Abyss:.26,The_Last_Mining_Sector:.6,Hardened_Perimeter:.6},TRACKS={},STAGE_MUSIC=['mining','Ion_Storm','Eye_of_the_Abyss','The_Last_Mining_Sector','Hardened_Perimeter','Eye_of_the_Abyss'];
function track(k){if(!TRACKS[k]){const a=new Audio(MUSIC_MAP[k]||(k==='mining'?ART.music:AUD.music[k]));a.loop=true;a.volume=TRACK_VOL[k]??(MUSIC_MAP[k]?.6:.25);if(MUSIC_MAP[k])a.addEventListener('error',()=>{MUSIC_BAD[k]=1});a.preload='auto';TRACKS[k]=a}return TRACKS[k]}
let music=track('mining'),musicKey='mining';
let musicOff=false,musicWait=false,musicRetry=0;try{musicOff=localStorage.getItem('gnome.rift.music')==='off'}catch{}
function musicLabel(){$('music').textContent=L('음악 ','Music ')+(musicOff?'OFF':'ON')}
function musicRewind(){try{music.pause();music.currentTime=0}catch{}}
let alertSeekTries=0;function musicSync(){if(musicKey!=='alert')alertSeekTries=0;if(audioHold&&mode==='play')audioRelease();const want=!musicOff&&!P.mute&&!audioHold&&!!R&&['play','pick','chest','guide','cleared'].includes(mode)&&!document.hidden;if(want){const k=musicWant();if(k!==musicKey){music.pause();music=track(k);musicKey=k;try{music.currentTime=k==='alert'?alertOffset():0}catch{}musicWait=false}else if(k==='alert'&&!music.paused&&(alertSeekTries||0)<3&&Math.abs(music.currentTime-alertOffset())>2){alertSeekTries=(alertSeekTries||0)+1;try{music.currentTime=alertOffset()}catch{}}}if(want&&music.paused&&!musicWait&&performance.now()>musicRetry){musicWait=true;music.play().then(()=>{musicWait=false},()=>{musicWait=false;musicRetry=performance.now()+1500})}else if(!want&&!music.paused)music.pause()}
$('music').onclick=()=>{musicOff=!musicOff;try{localStorage.setItem('gnome.rift.music',musicOff?'off':'on')}catch{}musicLabel();musicSync()};
/* ===== END ART PATCH ===== */
