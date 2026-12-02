/* ===== ROUND L : 새 고해상도 그림 적용 — 기체 25종 · 무기/액세서리/진화 아이콘 37종 · 최종 보스 6종 · 지휘관 5종 (그림만 교체, 판정·수치 불변) ===== */
const HF=k=>ART2_IMG.hf&&ART2_IMG.hf[k],HFS=k=>ART2.hf&&ART2.hf[k]&&ART2.hf[k].src;
const hfImg=(src,bg)=>`<img class="icon" alt="" src="${src}" style="object-fit:contain;background:${bg||'#081123'};border-radius:10px;padding:3px">`;
/* 기체: 전투·격납고·미니게임 공통 */
{const base=shipArt;shipArt=function(i){return HF('ship'+i)||base(i)}}
{const base=icon2;icon2=function(i,ship){const s=HFS((ship?'ship':'item')+i);return s?hfImg(s):base(i,ship)}}
{const base=iconArt;iconArt=function(i){return HF('item'+i)||base(i)}}
/* 예전 전용 그림을 쓰던 0번 기체·펄서 창·퀘이사 삼지창 아이콘도 새 그림으로 */
if(HFS('ship0'))ART.ship.src=HFS('ship0');if(HFS('item0'))ART.lance.src=HFS('item0');if(HFS('item6'))ART.trident.src=HFS('item6');
/* 그림이 다 읽힌 뒤: 0번 기체와 1성계 보스의 전투 그림 교체(같은 크기 상자에 비율 유지) · 예고 동작용 붉은 그림 생성 */
function hfTint(cv){const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;const g=o.getContext('2d');g.drawImage(cv,0,0);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,70,40,.38)';g.fillRect(0,0,o.width,o.height);return o}
const HF_BOSS_KEY=[null,'neon','rift','driller','queen','venom'];let hfApplied=false;
function hfApply(){if(hfApplied)return;const need=['ship0','boss0','boss1','boss2','boss3','boss4','boss5','cmd0','cmd1','cmd2','cmd3','cmd4'];if(!need.every(k=>HF(k)))return;hfApplied=true;
  const fit=(k,cv)=>{const a=ART[k],box=Math.max(a.w,a.h),s=box/Math.max(cv.width,cv.height);a.w=cv.width*s;a.h=cv.height*s;ART_IMG[k]=cv};
  fit('ship',HF('ship0'));fit('boss',HF('boss0'));
  for(let i=1;i<6;i++){const k=HF_BOSS_KEY[i];ART2_IMG.foe3['hfb_'+k]=HF('boss'+i);ART2_IMG.foe3['hfb_'+k+'_wind']=hfTint(HF('boss'+i))}
  for(let i=0;i<5;i++){ART2_IMG.foe3['hfc'+i]=HF('cmd'+i);ART2_IMG.foe3['hfc'+i+'_wind']=hfTint(HF('cmd'+i))}}
/* 보스(2~6성계)·지휘관: 새 그림으로 그리기. 예고(wind) 때는 붉게 달아오르며 살짝 커짐 */
{const base=drawFoeArt;drawFoeArt=function(e,p){hfApply();const r=R;if(hfApplied&&r&&!e.legend){
    if(e.cmd&&e.cmdName!=null&&foe3('hfc'+e.cmdName)){const w=e.st==='wind';if(drawSheet('hfc'+e.cmdName+(w?'_wind':''),e,p,e.r*3.4*(w?1+.05*Math.sin(r.t*28):1)))return true}
    else if(e.b&&r.stage>0&&HF_BOSS_KEY[r.stage]){const k='hfb_'+HF_BOSS_KEY[r.stage],w=e.ai&&e.ai.ph==='wind';if(foe3(k)&&drawSheet(k+(w?'_wind':''),e,p,e.r*3.6*(w?1+.05*Math.sin(r.t*28):1)))return true}}
  return base(e,p)}}
/* 등장 컷인 초상: 새 그림을 정면(아래 방향)으로 크게 */
function hfPortrait(e){if(!e)return null;if(e.cmd&&e.cmdName!=null)return HF('cmd'+e.cmdName);if(e.b)return HF('boss'+Math.min(5,(R&&R.stage)||0));return null}
/* ── 일반 몬스터·정예: 새 그림을 기존 그림 자리에 끼워 넣음(역할 묶음 유지 · 판정 불변) + 걷는 움직임 강화 ── */
const HF_MOB={runner:['mr',8],bomb:['mb',8],ember:['me',8],mage:['mg',8],plate:['mp',16],swarm:['ms',32]};let hfMobs=false;
function hfMobApply(){if(hfMobs||!ART2.hf||!HFS('ms0'))return;if(!Object.keys(ART2.hf).every(k=>HF(k)))return;hfMobs=true;const used={};
  for(const role of ['runner','bomb','ember','mage','plate','swarm']){const [pre,n]=HF_MOB[role];let j=0;for(const id of FOE4_POOL[role]){if(used[id])continue;const cv=HF(pre+(j++%n));if(cv){ART2_IMG.foe4['u9_'+id]=cv;used[id]=1}}}
  let j=0;for(const k of ELITE4){if(k==='u7_00')continue;const cv=HF('el'+(j++%18));if(cv)ART2_IMG.elite4[k]=cv}}
drawCreature=function(cv,e,size,t){hfMobApply();const ph=e.x*.05+e.y*.03,b=Math.sin(t*7+ph),w=Math.sin(t*3.5+ph);c.save();c.translate(e.x,e.y+b*1.3);c.rotate(w*.1);c.scale(1+.05*b,1-.05*b);fitDraw(cv,0,0,size);
  if(e.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=.55;fitDraw(cv,0,0,size)}c.restore()};
{const iv=setInterval(()=>{hfApply();hfMobApply();if(hfApplied&&(hfMobs||!HFS('ms0')))clearInterval(iv)},400)}
/* ── 성계별 새 배경: 기존 반사 타일 방식 그대로, 그림만 교체 (연습 모드 전용 배경은 그대로) ── */
const hfBgKey=r=>{if(!r||r.hid||r.practice||r.met&&r.met.practice)return null;const k='hfbg'+Math.min(5,r.stage||0);return ART2_IMG.bg3[k]?k:null};
{const base=hasBgSet;hasBgSet=function(r){return !!hfBgKey(r)||base(r)}}
{const base=paintBg;paintBg=function(ox,oy){const r=R,k=hfBgKey(r);if(!k)return base(ox,oy);const keep=r.bgSet;r.bgSet=[k,null];try{base(ox,oy)}finally{r.bgSet=keep}}}
/* ── 배경 행성: 도형 대신 새 그림 8종 (칸마다 다른 행성 · 이름표 없음 · 살짝 어둡게 해서 전투를 가리지 않음) ── */
function hfPlanet(x,y,X,Y,rad){if(!HF('pl0'))return false;const k=mod(x*5+y*3+((R&&R.stage)||0)*2,8),cv=HF('pl'+k);if(!cv)return false;c.save();c.globalAlpha=.86;fitDraw(cv,X,Y,rad*(cv.width>cv.height*1.2?3.6:2.7));c.restore();return true}
/* ── 새 이펙트·발사체·배경 소품: 같은 이름 자리에 끼워 넣음 (판정·탄도 불변) ── */
let hfFxDone=false;
function hfFxApply(){if(hfFxDone||!HFS('vfx_chain0'))return;if(!Object.keys(ART2.hf).every(k=>HF(k)))return;hfFxDone=true;
  for(const k in ART2.hf){if(k.startsWith('vfx_')){const n=k.slice(4);if(n==='mis_fly'||n==='mis_boom')ART2_IMG.vfx5[n]=HF(k);else if(ART2_IMG.vfx4[n])ART2_IMG.vfx4[n]=HF(k)}
    else if(k.startsWith('scn_')){const n=k.slice(4);if(n!=='cargo'&&ART2_IMG.scn4[n])ART2_IMG.scn4[n]=HF(k)}}
  for(const k of ['lance','trident']){const cv=HF('art_'+k),a=ART[k];if(cv&&a){const s=Math.max(a.w,a.h)*1.15/Math.max(cv.width,cv.height);a.w=cv.width*s;a.h=cv.height*s;ART_IMG[k]=cv}}}
{const iv=setInterval(()=>{hfFxApply();if(hfFxDone||!HFS('vfx_chain0'))clearInterval(iv)},400)}
/* ── 몬스터 소리: 보스·지휘관 등장 포효 · 정예 등장 · 격파 · 돌진 비명 · 떼 비명 (너무 자주 나지 않게 간격 제한) ── */
function hfRoar(e){if(!e)return false;if(e.b)return play('Roar_Boss_'+Math.min(5,(R&&R.stage)||0),.8,3)!==false;if(e.cmd)return play('Roar_Cmd',.7,3)!==false;return false}
{const base=monVoice;monVoice=function(kind){const k=kind==='laugh'?'Shriek_3':['Shriek_0','Shriek_1','Shriek_4'][Math.floor(Math.random()*3)];const ok=play(k,kind==='laugh'?.45:.5,kind==='laugh'?3.5:2.2);if(ok===false)return base(kind)}}
{const base=spawn3;spawn3=function(type=0){const out=base(type);try{if(type===1&&R&&!drill)play('Roar_Elite',.55,4)}catch{}return out}}
{const base=comboAdd;comboAdd=function(r,e){base(r,e);try{if(!r||drill)return;if(e.b)play('Roar_Death',.8,2);else if(e.cmd)play('Roar_Death',.55,2);else if(e.m)play('Shriek_5',.45,1.5);else if(Math.random()<.05)play('Shriek_2',.3,1.6)}catch{}}}
{const base=battleTick;battleTick=function(dt){base(dt);const r=R;if(!r||drill)return;const n=r.foes.length;if(n>=110&&(r.hordeN||0)<110&&r.t>(r.hordeAt||0)){r.hordeAt=r.t+30;try{play('Shriek_6',.5,10)}catch{}}r.hordeN=n}}
/* ── 최종 보스 등장 영상: 컷인 띠 안에 짧은 영상(무음) 재생 · 파일이 없거나 재생이 안 되면 기존 초상 컷인 그대로 ── */
const HF_VID={};
function hfVid(i){if(HF_VID[i])return HF_VID[i];if(location.protocol==='file:'&&!/gnome-survival-web/.test(location.pathname))return null;const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=`./assets/video/boss_${i}.mp4`;v.onerror=()=>{v.bad=true};return HF_VID[i]=v}
function hfVideoStart(e){if(!e||!e.b||!R)return false;const v=hfVid(Math.min(5,R.stage||0));if(!v||v.bad)return false;try{v.currentTime=0;const p=v.play();if(p&&p.catch)p.catch(()=>{v.bad=true})}catch{return false}return true}
function hfVideoDraw(q,k){const e=q.e;if(!e||!e.b||!R)return false;const v=HF_VID[Math.min(5,R.stage||0)];if(!v||v.bad||v.readyState<2||!v.videoWidth)return false;
  const y0=H*.2,bh=H*.6,vw=v.videoWidth,vh=v.videoHeight,s=Math.max(W/vw,bh/vh),dw=vw*s,dh=vh*s;c.save();c.globalAlpha=k;c.beginPath();c.rect(0,y0,W,bh);c.clip();c.drawImage(v,(W-dw)/2,y0+(bh-dh)/2,dw,dh);
  const g=c.createLinearGradient(0,0,W*.55,0);g.addColorStop(0,'rgba(4,6,12,.92)');g.addColorStop(1,'rgba(4,6,12,0)');c.fillStyle=g;c.fillRect(0,y0,W,bh);c.restore();return true}
/* 출격하면 그 성계의 보스 영상을 미리 받아 둠(등장 순간 끊김 방지) · 컷인이 끝나면 영상 정지 */
{const base=launch;launch=function(t){base(t);try{if(R&&!drill)hfVid(Math.min(5,R.stage||0))}catch{}}}
{const base=battleTick;battleTick=function(dt){base(dt);if(R&&!R.cine)for(const k in HF_VID){const v=HF_VID[k];try{if(!v.paused)v.pause()}catch{}}}}
