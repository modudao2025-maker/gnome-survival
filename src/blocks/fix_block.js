/* ===== FIX PATCH : 피해 판정 안전장치·피해 기록 · 15분 보스 처치 = 성계 클리어 · 26:00 행성 붕괴 종료 ===== */
/* --- 강화값·장비 레벨·무적 시간에 숫자가 아닌 값이 끼면(예전 세이브의 짧은 배열 등) 첫 피격 뒤 영구 무적·적 좌표 NaN이 됨 → 매 프레임 복구 --- */
function finiteArr(a,n){const o=Array.isArray(a)?a:[];for(let i=0;i<n;i++){const x=+o[i];o[i]=Number.isFinite(x)?x:0}return o}
function mods(){const m=P.globalMods;if(!Array.isArray(m)||m.length<20||m.some(x=>!Number.isFinite(x)))P.globalMods=finiteArr(m,20);return P.globalMods}
function diag(msg){const r=R;if(!r)return;(r.dlog??=[]).push({t:+r.t.toFixed(1),k:'fix',msg});if(r.dlog.length>14)r.dlog.shift()}
function dmgLog(src,n){const r=R;if(!r)return;(r.dlog??=[]).push({t:+r.t.toFixed(1),k:'hit',src,n,hp:r.p.hp,inv:+(+r.p.inv).toFixed(2)});if(r.dlog.length>14)r.dlog.shift()}
function healLog(src,n){const r=R;if(!r||!n)return;(r.dlog??=[]).push({t:+r.t.toFixed(1),k:'heal',src,n,hp:r.p.hp});if(r.dlog.length>14)r.dlog.shift()}
function hpGuard(r){const p=r.p,fx=[];
  if(!Array.isArray(r.mods)||r.mods.length<20||r.mods.some(x=>!Number.isFinite(x))){r.mods=finiteArr(r.mods,20);fx.push(L('강화값','upgrade values'))}
  if(!Array.isArray(r.lv)||r.lv.length<36||r.lv.some(x=>!Number.isFinite(x))){r.lv=finiteArr(r.lv,36);fx.push(L('장비 레벨','gear levels'))}
  if(!Number.isFinite(p.max)||p.max<=0){p.max=120+20*(r.mods[0]||0);fx.push('HP max')}
  if(!Number.isFinite(p.hp)){p.hp=Math.min(p.max,Math.max(1,p.max*.5|0));fx.push('HP')}
  if(!Number.isFinite(p.inv)){p.inv=0;fx.push(L('무적 시간','invulnerability timer'))}
  const bad=r.foes.filter(e=>!Number.isFinite(e.x)||!Number.isFinite(e.y)||!Number.isFinite(e.s));if(bad.length){r.foes=r.foes.filter(e=>!bad.includes(e));fx.push(L(`좌표 깨진 적 ${bad.length}`,`${bad.length} broken foes`))}
  if(fx.length){r.repairs=(r.repairs||0)+1;diag(L('자동 복구: ','Auto-repair: ')+fx.join(', '))}}
function pauseDiag(d){if(!R)return;const r=R,p=r.p,det=document.createElement('details');det.className='gdetail';
  const rows=(r.dlog||[]).slice(-10).reverse().map(x=>x.k==='hit'?`${clock(x.t)} ${L('피격','hit')} −${x.n} (${x.src}) → HP ${x.hp} · ${L('무적','inv')} ${x.inv}s`:x.k==='heal'?`${clock(x.t)} ${L('회복','heal')} +${x.n} (${x.src}) → HP ${x.hp}`:`${clock(x.t)} ${x.msg}`);
  det.innerHTML=`<summary>${L('피해 기록','Damage log')}</summary><small>${L('실제 HP','Real HP')} ${p.hp}/${p.max} · ${L('무적 남은 시간','Invulnerable for')} ${Math.max(0,+p.inv).toFixed(2)}s · ${L('자동 복구','Auto-repairs')} ${r.repairs||0}${L('회','')}<br>${rows.join('<br>')||L('아직 기록 없음','No events yet')}</small>`;d.append(det)}
/* --- 15분 보스 처치 = 성계 클리어: 해금·클리어 보상은 이 순간 한 번만. 귀환/계속 선택, 계속해도 일시정지에서 언제든 귀환 --- */
function stageClear(){const r=R;r.cleared=true;r.clearAsk=true;r.unlockedNext=!drill&&P.open>r.stage;
  if(!drill&&!r.clearPaid){r.clearPaid=true;P.cash+=15*modv(19);P.wins=(P.wins||0)+1;if(!P.clear.includes(r.stage))P.clear.push(r.stage);save()}stamp();clearMenu()}
function clearMenu(){const r=R;mode='cleared';const d=modal(L('스테이지 클리어','Stage clear')+(r.unlockedNext?L(' · 다음 성계 개방',' · next sector unlocked'):''),
    L('13분 최종 보스 격파. 클리어 보상과 성계 해금은 이미 저장되었습니다.','Final boss down. Clear reward and sector unlock are already saved.'));
  const n=document.createElement('p');n.style.fontSize='13px';n.textContent=L('계속 전투: 15:00 종말 특이점 · 17:30 증원 · 20:00 종결자 출현으로 종료. 일시정지 메뉴에서 언제든 클리어하고 귀환할 수 있습니다.','Keep fighting: 15:00 singularity · 17:30 reinforcements · ends when the Terminators arrive at 20:00. You can extract from the pause menu at any time.');d.append(n);
  button(d,L('클리어하고 귀환','Extract with the clear'),clearReturn,'go');button(d,L('계속 전투','Keep fighting'),()=>{R.clearAsk=false;stamp();close();resumePlay()})}
function clearReturn(){const r=R;if(!r||r.ended)return;r.ended=true;r.endKind='retreat';r.clearAsk=false;close();finish(true)}
function pauseClear(d){if(R&&R.cleared&&!R.ended)button(d,L('클리어하고 귀환','Extract with the clear'),clearReturn)}
function endTitle(win){const r=R,k=r&&r.endKind;
  if(k==='retreat')return L('성계 클리어 · 귀환','Sector clear · extracted');
  if(k==='collapse')return r.cleared?L('성계 클리어 · 행성 붕괴까지 생존','Sector clear · survived the planet breakup'):L('미클리어 · 행성 붕괴','Not cleared · planet breakup');
  if(!win&&r&&r.cleared)return L('성계 클리어 후 격추 (클리어 기록 유지)','Shot down after the clear (clear kept)');
  return win?L('심연 포식자 격파','Rift devourer defeated'):L('기체 신호 소실','Flight signal lost')}
{const base=resume;resume=function(){base();if(R&&R.clearAsk&&mode==='play')clearMenu()}}
/* --- 26:00 행성 파괴: 11초간 피할 수 있는 폭발 → 최종 충격파가 화면 전체를 덮고 결과 화면(정확히 한 번). 사망이 아니므로 부활·불사조·G 이어하기 없음 --- */
const COLLAPSE_T=99999; /* 20:00 종결자로 대체 */
function collapseTick(dt){const r=R;if(!C20()||r.ended||r.t<COLLAPSE_T)return;
  if(!r.collapse){r.collapse={t0:r.t,next:0};warn('26:00 행성 파괴 시작 — 폭발을 피하세요','26:00 planet breakup — dodge the blasts');play('Boss_Alert',.6,1);stamp()}
  const c0=r.collapse,k=r.t-COLLAPSE_T;
  if(k<11){if(k>=c0.next){c0.next=k+1.05;r.marks??=[];for(let i=0;i<2+(k>6);i++){const a=rand(T),d=40+rand(200);r.marks.push({x:r.p.x+Math.cos(a)*d,y:r.p.y+Math.sin(a)*d,t:1.35,rad:62+rand(44)})}sfx('alert')}}
  else if(!c0.wave){c0.wave=r.t;warn('최종 충격파','Final shockwave');play('Boss_Death',.6,1)}
  if(c0.wave&&r.t-c0.wave>=1.6&&!c0.done){c0.done=true;collapseEnd()}}
function collapseEnd(){const r=R;if(!r||r.ended)return;r.ended=true;r.endKind='collapse';mode='end';
  if(!drill){if(!r.revived)bestSet(r.t);P.run=null;save()}
  const d=modal(endTitle(false),`${P.name||'Pilot'} · ${clock(r.t)} · ${L('처치','Kills')} ${r.kills}`+(r.cleared?L(' · 클리어 보상은 보스 처치 때 지급됨',' · clear reward was paid at the boss kill'):L(' · 15분 보스를 잡지 못해 성계 미클리어',' · the 15:00 boss survived, sector not cleared')));
  resultExtra(d);button(d,L('격납고로','Hangar'),()=>{close();R=null;home()});if(r.unlockedNext)button(d,L('다음 성계 · 기체 선택','Next sector · choose hull'),()=>{close();P.stage=Math.min(stages.length-1,r.stage+1);R=null;save();home()})}
function collapseDraw(){const r=R;if(!r||!r.collapse)return;const k=r.t-COLLAPSE_T;c.save();
  if(!r.collapse.wave){c.globalAlpha=.10+.06*Math.sin(r.t*14);c.fillStyle='#ff3b1f';c.fillRect(0,0,W,H)}
  else{const u=cl((r.t-r.collapse.wave)/1.5,0,1),rad=u*Math.hypot(W,H);c.globalAlpha=.85;const g=c.createRadialGradient(W/2,H/2,Math.max(0,rad-160),W/2,H/2,rad+1);g.addColorStop(0,'#fff6e000');g.addColorStop(.6,'#ffd9a6');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.beginPath();c.arc(W/2,H/2,rad,0,T);c.fill();if(u>=1){c.globalAlpha=1;c.fillStyle='#fff';c.fillRect(0,0,W,H)}}
  c.restore()}
{const base=reviveOffer;reviveOffer=function(){if(R&&(R.collapse||R.ended))return false;return base()}} // 행성 붕괴 중에는 유료 이어하기 제안 없음(G 차감 없음)
/* ===== END FIX PATCH ===== */
