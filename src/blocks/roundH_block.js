
/* ===== ROUND H BLOCK : 무기 공격력 · 기체 체력/속도/공격력 표시 · 장비 카드 오른쪽 위 종류 표시 ===== */
/* 무기 1회 타격 피해 = 실제 발사 코드(fire·extraFire·sig)와 같은 공식 · 프리즘 렌즈·출격 강화(공격력) 반영 */
function wKind(id){if(id<=2)return {k:'f',i:id,ev:false};if(id>=6&&id<=8)return {k:'f',i:id-6,ev:true};let j=special.indexOf(id);if(j>=0)return {k:'s',j,ev:false};if(id>=32&&id<=35)return {k:'s',j:id-32,ev:true};
  j=WPN.indexOf(id);if(j>=3&&j<=8)return {k:'x',j,ev:false};j=EVO.indexOf(id);if(j>=3&&j<=8)return {k:'x',j,ev:true};return null}
function wDmg(id,lv){const w=wKind(id);if(!w||!lv)return 0;const r=R,pr=r?r.lv[3]||0:0,bd=r&&r.bDmg?1+r.bDmg:1;let d;
  if(w.k==='f'){const v=w.ev?lv+9:lv;d=(1+pr*.15)*(1+.45*(v-1))*(w.ev?2:1)*[2,1,2.5][w.i]}
  else if(w.k==='x'){const v=w.ev?lv+9:lv;d=(2+v)*(1+.15*pr)*(w.ev?2.1:1)*({3:1,4:1.8,5:1,6:1,7:1.4,8:.8}[w.j])}
  else d=(1+lv*.36)*(w.ev?5:1)*(1+pr*.13)*[2.3,3.2,2.7,4.5][w.j];return d*bd}
const fmtAtk=n=>n>=10?String(Math.round(n)):n.toFixed(1);
const isWeapon=i=>!!wKind(i);
const kindTag=t=>`<span class="kindtag ${t}">${t==='acc'?L('액세서리','Accessory'):t==='wpn'?L('무기','Weapon'):L('보급','Supply')}</span>`;
equipCard=function(parent,i,fn,source){const c=equipCands(source||'draft').find(x=>x.i===i),v=R.lv[i],acc=isAcc(i);
  const lvTxt=c&&c.isNew?L('신규 · Lv1','New · Lv1'):`Lv${v} → Lv${v+1}`;let atk='';
  if(!acc&&isWeapon(i)){const nx=wDmg(i,c&&c.isNew?1:v+1),now=v>0&&!(c&&c.isNew)?wDmg(i,v):null;atk=`<b class="atk">⚔ ${L('공격력','ATK')} ${now!=null?fmtAtk(now)+' → ':''}${fmtAtk(nx)}</b> · `}
  const b=card(parent,i,`${nm(names[i])} · ${lvTxt}`,atk+nm(desc[i])+(c&&c.full?' · '+L('슬롯 가득: 고르면 교체할 장비를 선택','Slots full: choose one to replace'):''),fn);
  b.classList.add('tagged');b.insertAdjacentHTML('beforeend',kindTag(acc?'acc':'wpn'));return b};
/* 일시정지: 장착 장비와 공격력 */
{const base=pauseExtras;pauseExtras=function(d){base(d);const r=R;if(!r)return;const ws=[...WPN,...EVO,...special,32,33,34,35].filter(i=>r.lv[i]>0),as=ACC.concat(ARMOR).filter(i=>r.lv[i]>0);
  const box=document.createElement('div');box.className='loadout';box.innerHTML=`<p class="lh">${L('장착 무기','Weapons')} · ${ws.length}/5</p>`+ws.map(i=>`<p>${nm(names[i])} Lv${r.lv[i]}/${maxLv(i)} <b class="atk">⚔ ${fmtAtk(wDmg(i,r.lv[i]))}</b></p>`).join('')+
    `<p class="lh">${L('장착 액세서리','Accessories')} · ${as.length}/5</p>`+(as.length?as.map(i=>`<p>${nm(names[i])} Lv${r.lv[i]}/${maxLv(i)}</p>`).join(''):`<p>-</p>`);d.append(box)}}
/* 격납고: 기체마다 체력 · 속도 · 공격력(시작 무기 Lv1 1회 타격) */
function hullStats(i){const hp=120+20*(mods()[0]||0),sp=Math.round(spd(i)*(1+.055*(mods()[1]||0))),w=fixed[i];return {hp,sp,atk:wDmg(w,1),w}}
function hullStatTxt(i){const s=hullStats(i);return `❤ ${s.hp} · 💨 ${s.sp} · ⚔ ${fmtAtk(s.atk)}`}
for(let i=3;i<ships.length;i++)if(/^HP \d+ · /.test(spec[i][0])||/^기본 HP/.test(spec[i][0]))spec[i]=['체력·속도·공격력은 위 수치 참고','See stats above'];
{const base=deck;deck=function(...a){const res=base(...a);try{const cards=[...$('ships').children];cards.forEach((b,i)=>{const sp=b.querySelector('span');if(sp&&!b.querySelector('.hstat'))sp.insertAdjacentHTML('beforeend',`<small class="hstat">${hullStatTxt(i)}</small>`)});
  const info=$('hullInfo'),i=hullView>=0?hullView:P.ship;if(info){const s=hullStats(i);info.insertAdjacentHTML('afterbegin',`<div class="hstatbox"><span>❤ ${L('체력','HP')} <b>${s.hp}</b></span><span>💨 ${L('속도','Speed')} <b>${s.sp}</b></span><span>⚔ ${L('공격력','ATK')} <b>${fmtAtk(s.atk)}</b> <small>${nm(names[s.w])} Lv1</small></span></div>`)}}catch(err){console.error(err)}return res}}
{const st=document.createElement('style');st.textContent=`#pop .card.tagged{position:relative;padding-right:70px}.kindtag{position:absolute;top:6px;right:8px;font-size:11px;font-weight:800;padding:2px 7px;border-radius:8px;letter-spacing:.02em}.kindtag.wpn{background:#3a1d12;color:#ffb37a;border:1px solid #ff8a4a}.kindtag.acc{background:#122a3a;color:#8fdcff;border:1px solid #3fb6ff}.kindtag.sup{background:#1d3a1a;color:#a8f5a0;border:1px solid #5fd35a}
#pop .card .atk,.loadout .atk{color:#ffcf7a}.loadout{border:1px solid #2c4a6a;border-radius:12px;padding:8px 12px;margin:8px 0;text-align:left;font-size:13px}.loadout p{margin:3px 0}.loadout .lh{opacity:.8;font-weight:700;margin-top:6px}
.hstat{display:block;color:#ffe9b0;font-weight:700;font-size:11px;margin-top:2px}.hstatbox{display:flex;flex-wrap:wrap;gap:6px 14px;margin-bottom:6px;font-size:14px}.hstatbox b{color:#ffe9b0;font-size:16px}.hstatbox small{opacity:.75}`;document.head.append(st)}
/* ===== END ROUND H BLOCK ===== */
