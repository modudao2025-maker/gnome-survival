
/* ===== ZONE BLOCK : 지도 장비 교체 · 정박 구역 위험 지대 ===== */
/* --- 1) 지도 장비 줍기: 빈칸이면 장착, 보유 중이면 강화, 5칸 가득이면 교체 창(예전에는 조용히 무시) --- */
scout=function(){const r=R;for(const v of r.sites){if(v.used)continue;const d=distance(v,r.p);
    if(v.declined){if(d>70)v.declined=false;continue} // [그대로 두기] 뒤에는 그 자리를 벗어났다가 다시 와야 창이 뜸
    if(d>21)continue;
    if(v.id<0){v.used=true;r.stats[5]++;openBox();return}
    const id=v.id;
    if(grant(id,'map')){v.used=true;r.notice=L('발견: ','Found: ')+nm(names[id])+' Lv'+r.lv[id];r.until=r.t+3;play('Weapon_Level_Up',.4,.1)||sfx('pick');stamp();continue}
    const evolved=WPN.includes(id)&&r.lv[EVO[WPN.indexOf(id)]]>0;
    if((r.lv[id]>0&&r.lv[id]>=maxLv(id))||evolved||(id===PHX&&r.phxSpent)){v.used=true;xpAdd(5);r.notice=L(`${nm(names[id])}: ${evolved?'이미 진화함':'이미 최대 레벨'} · 경험치 +5`,`${nm(names[id])}: ${evolved?'already evolved':'already max'} · XP +5`);r.until=r.t+3;continue}
    mapSwap(v);return}};
function mapSwap(v){const r=R;mode='swap';keys.clear();if(typeof joy!=='undefined'){joy.on=false;joy.m=0}
  replaceFlow(v.id,()=>{v.declined=true;close();mode='play';r.notice=L('그대로 두었습니다 · 장비는 그 자리에 남아 있어요','Kept your gear · the item stays on the map');r.until=r.t+3;stamp();ui()},
    drop=>{const old=nm(names[drop])+' Lv'+r.lv[drop];dropGear(drop);if(grant(v.id,'map')){v.used=true;r.notice=L(`교체: ${old} → ${nm(names[v.id])} Lv1`,`Replaced: ${old} → ${nm(names[v.id])} Lv1`);r.until=r.t+3;play('Weapon_Level_Up',.4,.1)||sfx('pick')}close();mode='play';stamp();ui()})}
(()=>{const s=document.createElement('style');s.textContent=`
.tag.t-none{background:#24324a;color:#b9c7dd}.tag.t-prog{background:#16465a;color:#8ff0ff}.tag.t-ready{background:#5a4510;color:#ffd76a}.tag.t-lock{background:#3b1d24;color:#ff9aa8}
#pop .tag{display:inline-block;padding:1px 6px;border-radius:8px;font-size:11px;font-style:normal;font-weight:bold;margin-right:4px}
#pop .swapnew{display:flex;gap:10px;align-items:center;border:1px solid #4ff0d0;border-radius:12px;padding:8px;background:#0b2a2a}
#pop .swapnew small{display:block;color:#9fffd8;margin-top:2px}
#pop .swaplist button.locked{opacity:.55;cursor:not-allowed}
#pop .swaplist button.sel{outline:3px solid #ffd76a}
#pop .swapbar{position:sticky;bottom:-1px;display:flex;gap:8px;flex-wrap:wrap;padding:8px 0 4px;background:#121c30;box-shadow:0 -10px 12px #121c30;z-index:2}`;document.head.append(s)})();
/* --- 2) 정박 구역: 최초 정박 지점에서 260 안에 머문 전투 시간으로 판정 (누적 이동거리 아님) ---
   95초 경계선·예고 → 105초부터 불길/중력 균열이 정박 지점에서 퍼져 안전 공간을 좁힘 → 120초 감시자.
   경계(260) 밖으로 나가면 위험·흡인·경고가 사라지고 체류 시간 0. 시간은 전투 중(step)에만 흐름. */
const ZONE_R=260,ZONE_WARN=95,ZONE_HAZ=105,ZONE_WARDEN=120;
function zoneTick(dt){const r=R,p=r.p;
  if(!r.anchor||distance(p,r.anchor)>ZONE_R){const was=r.zone&&r.zone.warned;r.anchor={x:p.x,y:p.y};r.idle=0;r.zone=null;if(was){r.notice=L('새 구역 진입 · 위험 해제','New zone · hazard cleared');r.until=r.t+2.5}return}
  r.idle+=dt;const z=r.zone??={kind:Math.random()<.5?'fire':'rift',warned:false,nextWarden:ZONE_WARDEN,tick:0,rad:0};
  if(!z.warned&&r.idle>=ZONE_WARN){z.warned=true;warn('구역 불안정 · 표시된 경계 밖으로 이동하세요','Zone unstable · move outside the marked boundary');sfx('alert')}
  if(r.idle>=ZONE_HAZ){z.rad=Math.min(ZONE_R-12,30+(r.idle-ZONE_HAZ)*9);const d=distance(p,r.anchor);
    if(z.kind==='rift'&&d>1){const pull=(50+40*cl((r.idle-ZONE_HAZ)/30,0,1))*dt;p.x+=(r.anchor.x-p.x)/d*pull;p.y+=(r.anchor.y-p.y)/d*pull}
    if(d<z.rad){z.tick-=dt;if(z.tick<=0){z.tick=.5;pHit(z.kind==='fire'?6:5,z.kind==='fire'?L('구역 불길','Zone fire'):L('중력 균열','Gravity rift'),true)}}else z.tick=0}
  if(r.idle>=z.nextWarden&&!r.foes.some(e=>e.role==='warden')){spawn3(3);z.nextWarden=r.idle+120;warn('정박 감시자 접근','Anchor warden inbound')}}
/* 그리기: 경계선(노란 점선) · 위험 지대(빨강/주황, 균열선·사선 무늬·⚠ 표시). 회수 블랙홀(보라+청록 고리, 작은 아이템)과 색·모양이 겹치지 않게 */
function zoneDraw(){const r=R,z=r&&r.zone;if(!z||!z.warned||!r.anchor)return;const a=r.anchor,t=r.t;c.save();
  c.setLineDash([14,10]);c.lineDashOffset=-t*30;c.strokeStyle='#ffd23f';c.globalAlpha=.85;c.lineWidth=4;c.beginPath();c.arc(a.x,a.y,ZONE_R,0,T);c.stroke();c.setLineDash([]);
  c.globalAlpha=.9;c.fillStyle='#ffd23f';c.font='bold 13px system-ui';c.textAlign='center';c.fillText(L('구역 경계 · 밖으로 이동','ZONE EDGE · MOVE OUT'),a.x,a.y-ZONE_R-10);
  if(z.rad>0){const fire=z.kind==='fire',R0=z.rad,g=c.createRadialGradient(a.x,a.y,R0*.1,a.x,a.y,R0);
    g.addColorStop(0,fire?'#ff4a1ccc':'#2a0006dd');g.addColorStop(.75,fire?'#ff7a1c88':'#8a0a1f99');g.addColorStop(1,fire?'#ffb03a55':'#ff2a4a66');c.globalAlpha=1;c.fillStyle=g;c.beginPath();c.arc(a.x,a.y,R0,0,T);c.fill();
    c.save();c.beginPath();c.arc(a.x,a.y,R0,0,T);c.clip();c.strokeStyle=fire?'#ffd08055':'#ff3b5c55';c.lineWidth=6;for(let k=-R0*2;k<R0*2;k+=26){c.beginPath();c.moveTo(a.x+k,a.y-R0);c.lineTo(a.x+k+R0,a.y+R0);c.stroke()}c.restore();
    c.strokeStyle=fire?'#ffe08a':'#ff3b5c';c.lineWidth=3;c.beginPath();for(let k=0;k<=48;k++){const an=k/48*T,w=fire?Math.sin(an*9+t*8)*7:Math.sin(an*13)*4,rr=R0+w;k?c.lineTo(a.x+Math.cos(an)*rr,a.y+Math.sin(an)*rr):c.moveTo(a.x+Math.cos(an)*rr,a.y+Math.sin(an)*rr)}c.stroke();
    if(!fire){c.strokeStyle='#ff6b81';c.lineWidth=2;for(let k=0;k<7;k++){let an=k*T/7+.3,x=a.x,y=a.y;c.beginPath();c.moveTo(x,y);for(let s=1;s<=5;s++){an+=Math.sin(k*3+s)*.35;x=a.x+Math.cos(an)*R0*s/5;y=a.y+Math.sin(an)*R0*s/5;c.lineTo(x,y)}c.stroke()}}
    c.fillStyle='#fff3f3';c.font='bold 14px system-ui';c.fillText((fire?L('⚠ 구역 불길','⚠ ZONE FIRE'):L('⚠ 중력 균열','⚠ GRAVITY RIFT')),a.x,a.y+5)}
  /* 기체 옆 화살표: 정박 지점 반대 방향(가장 가까운 탈출 방향) */
  const p=r.p,d=distance(p,a);if(d<ZONE_R){const an=d>1?Math.atan2(p.y-a.y,p.x-a.x):r.angle??0;c.translate(p.x+Math.cos(an)*36,p.y+Math.sin(an)*36);c.rotate(an);c.fillStyle='#ffd23f';c.globalAlpha=.6+.4*Math.sin(t*8);c.beginPath();c.moveTo(14,0);c.lineTo(-6,-9);c.lineTo(-2,0);c.lineTo(-6,9);c.closePath();c.fill()}
  c.restore()}
{const base=warningArt;warningArt=function(){zoneDraw();base()}}
/* ===== END ZONE BLOCK ===== */
