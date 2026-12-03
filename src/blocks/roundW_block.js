
/* ===== ROUND W : 15분 본편 안내 · 잭팟=일반 상자의 희귀 당첨 · 기체 기본무기 · 전체화면 버튼 · 모바일 선택창 축소 ===== */
/* -- modal이 열릴 때마다 잭팟용 레이아웃 클래스 제거 -- */
{const base=modal;modal=function(...a){const d=base(...a);try{d.classList.remove('jpdlg')}catch{}return d}}
/* -- 1) 15:00 최종 보스: 10:00 경고 · 13:00 재경고 (HUD 목표 시간은 time 블록에서 15:00) -- */
{const base=ambushTick;ambushTick=function(dt){const res=base(dt);try{const r=R;if(r&&!drill&&!r.ended&&!r.boss&&runDur()===CAMPAIGN){
  if(r.t>=600&&!r.w10){r.w10=true;qBanner(L('⚠ 최종 보스 접근 중','⚠ Final boss inbound'),L('3분 뒤 13:00에 나타납니다 · 장비를 정비하세요','Arrives at 13:00 · 3 minutes to gear up'),'#ff8a6a',4.5);try{play('Boss_Alert',.4,.5)}catch{}}
  if(r.t>=720&&!r.w13){r.w13=true;qBanner(L('⚠ 최종 보스까지 1분','⚠ Final boss in 1 min'),L('진화 상자를 놓치지 마세요','Grab your evolution vaults'),'#ff8a6a',3.5)}}}catch(err){console.error(err)}return res}}
/* -- 2) 기체 기본무기: 새 무기를 기체 특성에 맞게 배정 -- */
try{[[10,49],[29,49],[19,39],[11,38],[28,37]].forEach(([s,w])=>{if(ships[s]&&names[w])fixed[s]=w})}catch(err){console.error(err)}
/* -- 5) 잭팟: 따로 떨어지는 황금 상자 없음. 일반 보물상자를 열 때 희귀하게 터짐 (출격당 최대 2번) -- */
jpDropMaybe=function(){};
const JP_RATE=.05;
function jpRoll(){const x=Math.random();return x<.12?'jackpot':x<.4?'items':x<.62?'gold':x<.82?'heal':'bomb'}
function jpBox(after){const r=R,p=r.p;mode='chest';keys.clear();const prize=jpRoll(),gold=Math.round(300+r.t*.6);
  /* 상자: 지금 연 것 포함 최대 5개 → 추가로 떨어지는 수 */
  const extra=prize==='jackpot'?4:prize==='items'?1+Math.floor(Math.random()*3):0;
  let evo=[];try{evo=chestEligible().map(f=>f[2])}catch{}
  const rw=[];evo.slice(0,2).forEach(e=>rw.push('evo:'+e));for(let k=0;k<extra;k++)rw.push('vault');if(prize==='gold'||prize==='jackpot')rw.push('coin');if(prize==='heal'||prize==='jackpot')rw.push('heal');if(prize==='bomb'||prize==='jackpot')rw.push('bomb');if(!rw.length)rw.push('vault');
  const d=modal(L('✨ 잭팟! 리프트 금고','✨ Jackpot! Rift vault'),'');const pp=d.querySelector('p');if(pp)pp.remove();d.classList.add('jpdlg');
  const finish2=()=>{let lines=[];
    if(evo.length)lines.push(L(`🧬 진화 상자 — ${evo.slice(0,2).map(e=>nm(names[e])).join(', ')} 진화 가능`,`🧬 Evolution vault — ${evo.slice(0,2).map(e=>nm(names[e])).join(', ')} ready`));
    if(extra){for(let k=0;k<extra;k++)drop(p.x+(k-(extra-1)/2)*52,p.y-64,5);lines.push(L(`🎁 보물상자 +${extra}개 (총 ${extra+1}개)`,`🎁 +${extra} vaults (${extra+1} total)`))}
    if(prize==='gold'||prize==='jackpot'){r.earned=(r.earned||0)+gold;lines.push(L(`🪙 골드 +${gold} ₿`,`🪙 Gold +${gold} ₿`))}
    if(prize==='heal'||prize==='jackpot'){p.hp=p.max;lines.push(L('❤️ HP 완전 회복','❤️ Full repair'))}
    if(prize==='bomb'||prize==='jackpot'){if((r.gren|0)<GREN_MAX){r.gren=(r.gren|0)+1;lines.push(L(`💣 수류탄 +1 (${r.gren}/${GREN_MAX})`,`💣 Grenade +1 (${r.gren}/${GREN_MAX})`))}else{r.earned=(r.earned||0)+150;lines.push(L('💣 수류탄이 가득 → 골드 +150 ₿','💣 Grenades full → +150 ₿'))}}
    const res=$('jpres');if(res)res.innerHTML=`<b class="${prize==='jackpot'?'jpbig':''}">${prize==='jackpot'?'◆ JACKPOT ◆':L('잭팟 당첨!','Jackpot hit!')}</b><br>${lines.join('<br>')}`;
    try{efxAdd({t:'nova',x:p.x,y:p.y,r:prize==='jackpot'?260:160,life:1.2,col:'#ffd24a'});play(prize==='jackpot'?'Mm_Win':'Rare_Reward',.6,.1)}catch{}
    const b=button(d,L('▶ 받고 상자 열기','▶ Collect & open vault'),()=>{r.jpBusy=false;try{after()}catch(err){console.error(err);close();resumePlay()}},'go');try{b.focus()}catch{}};
  jpCine.rw=rw;try{jpCine(prize,d,()=>{try{finish2()}catch(err){console.error(err);r.jpBusy=false;after()}})}finally{jpCine.rw=null}}
{const base=openBox;openBox=function(...a){const r=R;try{if(r&&!drill&&mode==='play'&&!r.jpBusy&&(r.jpN|0)<2&&r.t>(r.jpCool||0)&&Math.random()<JP_RATE){r.jpN=(r.jpN|0)+1;r.jpCool=r.t+45;r.jpBusy=true;return jpBox(()=>base(...a))}}catch(err){console.error(err);if(r)r.jpBusy=false}return base(...a)}}
/* -- 전체화면 전환 버튼 (모바일): 전투 화면 왼쪽 위 + 일시정지 + 설정 -- */
async function fsToggle(){try{if(inFS()){fsWanted=false;await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{fsgoDismissed=false;await landscapeGo()}}catch(err){}try{layoutSync()}catch{}fsBtnSync()}
const fsLabel=()=>inFS()?L('⛶ 전체화면 끄기','⛶ Exit fullscreen'):L('⛶ 전체화면 켜기','⛶ Go fullscreen');
function fsBtnSync(){const b=$('fsbtn');if(!b)return;b.textContent=inFS()?'🗗':'⛶';b.title=fsLabel();b.classList.toggle('need',!inFS());document.querySelectorAll('.fsrow').forEach(x=>x.textContent=fsLabel())}
{const mk=()=>{if($('fsbtn')||!(COARSE||isMob()))return;const b=document.createElement('button');b.id='fsbtn';b.type='button';b.onclick=ev=>{ev.stopPropagation();fsToggle()};document.body.append(b);fsBtnSync()};
  addEventListener('load',mk);setTimeout(mk,1500);['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,()=>setTimeout(fsBtnSync,60)))}
{const base=pauseExtras;pauseExtras=function(d){base(d);try{if(COARSE||isMob()){const row=d.querySelector('.optrow')||d;const b=button(row,fsLabel(),()=>fsToggle());b.classList.add('fsrow')}}catch(err){console.error(err)}}}
{const base=settingsMenu;settingsMenu=function(...a){const res=base(...a);try{if(mode==='settings'&&(COARSE||isMob())){const b=button($('pop'),fsLabel(),()=>fsToggle());b.classList.add('fsrow')}}catch(err){console.error(err)}return res}}
{const st=document.createElement('style');st.textContent=`
#fsbtn{position:fixed;left:max(6px,env(safe-area-inset-left));top:44%;z-index:60;width:38px;height:38px;padding:0;border-radius:10px;font-size:18px;line-height:1;background:#0b1630cc;border:1px solid #4ff0d066;color:#d8fff6;opacity:.55}
#fsbtn.need{opacity:1;border-color:#ffd24a;box-shadow:0 0 10px #ffd24a66;animation:fsneed 1.6s ease-in-out infinite}@keyframes fsneed{50%{transform:scale(1.08)}}
/* 낮은 가로 화면(휴대폰 가로): 선택창을 작고 촘촘하게 */
@media (max-height:520px) and (orientation:landscape){
 dialog{padding:10px 12px!important;max-width:min(680px,86vw)!important;max-height:92vh!important;border-radius:12px}
 #pop>h2{font-size:16px;margin:0 0 4px}#pop>p{font-size:12px;margin:0 0 6px;line-height:1.3}
 #pop .vertical{display:grid!important;grid-template-columns:1fr 1fr;gap:6px}
 #pop .card{padding:6px 7px!important;gap:7px!important;font-size:13px;line-height:1.25;border-radius:9px}
 #pop .card img,#pop .card svg,#pop .card .hfi{width:34px!important;height:34px!important;flex:0 0 34px}
 #pop .card small{font-size:11px;line-height:1.25}
 #pop>button{font-size:13px;padding:6px 10px;margin:4px 4px 0 0}
}`;document.head.append(st)}
/* ===== END ROUND W BLOCK ===== */
/* ===== ROUND W2 : 정비 상점 — 고른 강화의 구매 버튼을 맨 위에 고정 · 격납고 탭에 정비 상점 추가 ===== */
{const base=shop;shop=function(...a){const res=base(...a);try{const d=$('pop'),grid=d.querySelector('.cards.hulls');if(grid){d.querySelectorAll('#hullInfo').forEach(info=>{info.classList.add('shoptop');grid.before(info)});
  if(!d.querySelector('#hullInfo')&&!d.querySelector('.shophint'))grid.insertAdjacentHTML('beforebegin',`<p class="shophint">${L('강화할 항목을 누르면 여기 위쪽에 구매 버튼이 나타나요.','Tap an upgrade — the buy button appears up here.')}</p>`);$('dlg').scrollTop=0}}catch(err){console.error(err)}return res}}
try{HUB_TABS.splice(1,0,['refit','🛠',L('정비 상점','Refit shop')])}catch{}
{const base=homeLayout;homeLayout=function(...a){const res=base(...a);try{const b=document.querySelector('.hub-tabs button[data-k="refit"]');if(b)b.onclick=()=>shop()}catch{}return res}}
{const st=document.createElement('style');st.textContent=`
#hullInfo.shoptop{position:sticky;top:-10px;z-index:3;margin:0 0 8px;padding:8px 10px;border-radius:10px;background:#0d2630;border:1px solid #4ff0d0;box-shadow:0 6px 14px #000a;display:flex;flex-wrap:wrap;align-items:center;gap:8px}
#hullInfo.shoptop button{margin:0 0 0 auto;font-size:15px;padding:8px 14px}.shophint{color:#9fb0cc;font-size:13px;margin:0 0 6px}
@media (max-height:520px) and (orientation:landscape){#pop .cards.hulls{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box}#pop .cards.hulls>button{width:auto!important;min-width:0!important;max-width:none!important;margin:0;font-size:12px;padding:6px}#pop .cards.hulls .sicon{height:34px}}`;document.head.append(st)}
/* ===== ROUND W3 : 테트리스 모바일 편의 — 큰 버튼 · 좌우 손 바꾸기 · 위로 쓸어 보관 · 진동 ===== */
{const base=mmOpen;mmOpen=function(kind,...a){const res=base(kind,...a);try{if(MM.el&&MM.kind==='tetris'){const pad=MM.el.querySelector('.mm-pad');if(pad){pad.classList.toggle('swap',!!OPTS.ttSwap);
    if(COARSE||isMob()){const b=document.createElement('button');b.className='tt-swap';b.type='button';b.textContent=L('⇄ 버튼 좌우 바꾸기','⇄ Swap sides');b.onclick=ev=>{ev.stopPropagation();optSet('ttSwap',!OPTS.ttSwap);pad.classList.toggle('swap',!!OPTS.ttSwap)};const top=MM.el.querySelector('.mm-top');if(top){top.style.pointerEvents='auto';top.append(b)}}
    MM.el.querySelectorAll('.mm-btns.tt button').forEach(bt=>bt.addEventListener('pointerdown',()=>{try{navigator.vibrate&&navigator.vibrate(bt.dataset.h==='hard'?18:8)}catch{}},{passive:true}))}}}catch(err){console.error(err)}return res}}
{let g=null;document.addEventListener('pointerdown',e=>{if(MM.el&&MM.kind==='tetris'&&e.target===MM.cv)g={y:e.clientY,x:e.clientX,t:performance.now()}},{passive:true});
 document.addEventListener('pointerup',e=>{if(!g||!MM.el||MM.kind!=='tetris'){g=null;return}const dy=e.clientY-g.y,dx=e.clientX-g.x;if(dy<-60&&-dy>Math.abs(dx)*1.3&&performance.now()-g.t<450){MM.tap.hold=true;try{navigator.vibrate&&navigator.vibrate(8)}catch{}}g=null},{passive:true})}
{const st=document.createElement('style');st.textContent=`
.mm-pad.swap{flex-direction:row-reverse}
.tt-swap{margin-left:auto;font-size:12px;padding:5px 9px;border-radius:999px;background:#0b1830cc;border:1px solid #3fd0ff66;color:#cfe8ff}
@media (pointer:coarse){.mm-btns.tt{grid-template-columns:repeat(2,78px)!important;gap:10px!important}.mm-btns.tt button{width:78px!important;height:70px!important;font-size:26px!important;touch-action:manipulation}.mm-btns.tt button.wide{width:auto!important}.mm-btns.tt button small{font-size:11px}.mm-btns.tt button.on{transform:scale(.94);filter:brightness(1.35)}}`;document.head.append(st)}
