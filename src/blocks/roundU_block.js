
/* ===== ROUND U : 표시 설정 · 전투 기록(무기별 피해) · 중력 포위망 이벤트 ===== */
/* -- 표시 설정 (세이브와 별도 저장) -- */
const OPT_KEY='gnome.rift.opts';let OPTS={dmg:true,calm:false};try{Object.assign(OPTS,JSON.parse(localStorage.getItem(OPT_KEY)||'{}'))}catch{}
const optGet=k=>!!OPTS[k],optSet=(k,v)=>{OPTS[k]=!!v;try{localStorage.setItem(OPT_KEY,JSON.stringify(OPTS))}catch{}};
/* -- 무기별 피해 기록 -- */
let cbGas=false;
{const base=hit;hit=function(e,n,raw){const r=R,before=e&&e.hp,f0=r&&r.floats?r.floats.length:0;const res=base(e,n,raw);
  try{if(r&&e&&before>0){const dealt=Math.max(0,before-Math.max(0,e.hp));if(dealt>0){const key=cbGas?(r.lv[51]>0?51:49):wid===99?'gren':(WPN[wid]??'etc');(r.dmgW??={})[key]=(r.dmgW[key]||0)+dealt}}
    if(!OPTS.dmg&&r&&r.floats&&r.floats.length>f0)r.floats.length=f0}catch(err){}return res}}
{const base=gasFire;gasFire=function(...a){cbGas=true;try{return base(...a)}finally{cbGas=false}}}
function cbName(k){return k==='gren'?L('수류탄','Grenade'):k==='etc'?L('기타','Other'):nm(names[k]||['?','?'])}
function cbIcon(k){const s=k==='gren'?HFok('item_grenade'):HFok('item'+k);return s?`<img src="${s}" alt="">`:'<span class="cb-dot">◆</span>'}
function combatLog(r,title){const m=r&&r.dmgW;if(!m)return null;const rows=Object.entries(m).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).slice(0,7);if(!rows.length)return null;
  const tot=rows.reduce((s,x)=>s+x[1],0),max=rows[0][1],sec=Math.max(1,r.t);const box=document.createElement('div');box.className='cblog';
  box.innerHTML=`<b>📡 ${title}</b>`+rows.map(([k,v])=>`<div class="cb-r">${cbIcon(k)}<span class="cb-n">${cbName(k)}</span><span class="cb-b"><i style="width:${Math.max(3,v/max*100)}%"></i></span><span class="cb-v">${Math.round(v).toLocaleString()} <small>${Math.round(v/tot*100)}% · ${(v/sec).toFixed(1)}/s</small></span></div>`).join('');return box}
{const base=pauseExtras;pauseExtras=function(d){base(d);try{const r=R;const row=document.createElement('div');row.className='optrow';d.append(row);
  const t1=button(row,'',()=>{optSet('dmg',!OPTS.dmg);lab()}),t2=button(row,'',()=>{optSet('calm',!OPTS.calm);lab()});
  const lab=()=>{t1.textContent=(OPTS.dmg?'🔢 ':'▫ ')+L('피해 숫자 ','Damage numbers ')+(OPTS.dmg?'ON':'OFF');t2.textContent=(OPTS.calm?'🌙 ':'⚡ ')+L('번쩍임·흔들림 줄이기 ','Reduce flashes & shake ')+(OPTS.calm?'ON':'OFF')};lab();
  if(r){const cb=combatLog(r,L('지금까지 전투 기록','Combat log so far'));if(cb)d.append(cb)}}catch(err){console.error(err)}}}
{const base=finish;finish=function(...a){const res=base(...a);try{const r=R;if(r&&r.ended&&!r.cbShown){r.cbShown=true;const d=$('pop');if(d&&$('dlg').open){const cb=combatLog(r,L('전투 기록 · 무기별 피해','Combat log · damage by weapon'));if(cb)d.append(cb)}}}catch(err){console.error(err)}return res}}
/* -- 중력 포위망: 4분부터 약 95초마다, 적들이 궤도를 돌며 조여 옴 · 초록 틈으로 탈출 -- */
function ringStart(r){const p=r.p,big=r.t>600,N=isMob()?(big?20:14):(big?28:18),gap=big?1.05:1.35,ga=Math.random()*Math.PI*2,R0=Math.min(W,H)*.6;r.gsnare={t0:r.t,x:p.x,y:p.y,R0,dur:11,rot:Math.random()<.5?1:-1,ga,gap};
  for(let i=0;i<N;i++){spawn3(0);const e=r.foes.at(-1);if(!e)break;const a=ga+gap/2+(i/(N-1))*(Math.PI*2-gap);e.ringA=a;e.x=p.x+Math.cos(a)*R0;e.y=p.y+Math.sin(a)*R0}
  try{qBanner(L('⚠ 중력 포위망','⚠ Gravity snare'),L('초록 틈으로 빠져나가세요','Escape through the green gap'),'#7dffb0',3.4)}catch{}try{play('Boss_Alert',.35,.6)}catch{}}
function ringTick(dt){const r=R;if(!r)return;if(OPTS.calm&&r.shake>0)r.shake=0;
  if(!r.gsnare){if(r.t<300||r.esc||!(typeof dirActive!=='function'||dirActive(r)))return;r.ringNext??=r.t+20;if(r.t>=r.ringNext)ringStart(r);return}
  const g=r.gsnare,k=(r.t-g.t0)/g.dur;if(k>=1||r.ended){for(const e of r.foes)delete e.ringA;r.gsnare=null;r.ringNext=r.t+95;return}
  const rad=g.R0*(1-.6*k),spin=g.rot*(r.t-g.t0)*.32;g.rad=rad;g.spin=spin;for(const e of r.foes)if(e.ringA!=null&&e.hp>0){e.x=g.x+Math.cos(e.ringA+spin)*rad;e.y=g.y+Math.sin(e.ringA+spin)*rad}}
function ringDraw(){const r=R;if(!r||!r.gsnare||r.gsnare.rad==null)return;const g=r.gsnare,t=r.t;c.save();c.lineWidth=2;c.setLineDash([6,10]);c.lineDashOffset=-t*30;c.strokeStyle='rgba(176,122,255,.35)';c.beginPath();c.arc(g.x,g.y,g.rad,g.ga+g.spin+g.gap/2,g.ga+g.spin-g.gap/2+Math.PI*2);c.stroke();c.setLineDash([]);
  const a0=g.ga+g.spin-g.gap/2,a1=g.ga+g.spin+g.gap/2;c.globalCompositeOperation='lighter';c.strokeStyle='#7dffb0';c.lineWidth=6;c.globalAlpha=.55+.3*Math.sin(t*8);c.beginPath();c.arc(g.x,g.y,g.rad,a0,a1);c.stroke();
  const am=(a0+a1)/2,ax=g.x+Math.cos(am)*g.rad,ay=g.y+Math.sin(am)*g.rad;c.globalAlpha=.9;c.fillStyle='#7dffb0';c.font='900 13px system-ui';c.textAlign='center';c.fillText(L('탈출','EXIT'),ax,ay-12);c.restore()}
{const base=ambushTick;ambushTick=function(dt){const res=base(dt);try{ringTick(dt)}catch(err){console.error(err)}return res}}
{const base=evWorldDraw;evWorldDraw=function(...a){const res=base(...a);try{ringDraw()}catch(err){console.error(err)}return res}}
{const st=document.createElement('style');st.textContent=`
.optrow{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.optrow button{font-size:13px;padding:6px 10px}
.cblog{margin-top:10px;padding:8px 10px;border-radius:10px;background:#081424;border:1px solid #2f5a7a;text-align:left}.cblog>b{display:block;color:#bfe9ff;margin-bottom:4px}
.cb-r{display:grid;grid-template-columns:24px minmax(70px,1fr) 2fr auto;gap:6px;align-items:center;font-size:12px;margin:3px 0}.cb-r img{width:22px;height:22px;object-fit:contain}.cb-dot{color:#4ff0d0;text-align:center}
.cb-n{color:#e2ecff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cb-b{height:8px;border-radius:4px;background:#ffffff12;overflow:hidden}.cb-b i{display:block;height:100%;background:linear-gradient(90deg,#4ff0d0,#b07aff)}
.cb-v{color:#fff;font-variant-numeric:tabular-nums;white-space:nowrap}.cb-v small{color:#8fa6c8}`;document.head.append(st)}
/* ===== END ROUND U BLOCK ===== */
