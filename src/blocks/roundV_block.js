
/* ===== ROUND V : 격납고 화면 정리 — 출격 버튼을 맨 위로 · 나머지는 탭 · 첫 출격 전에는 집중 모드 ===== */
const UI_KEY='gnome.rift.ui';let UIS={open:false,tab:'mis'};try{Object.assign(UIS,JSON.parse(localStorage.getItem(UI_KEY)||'{}'))}catch{}
const uiSave=()=>{try{localStorage.setItem(UI_KEY,JSON.stringify(UIS))}catch{}};
/* 첫 출격을 끝냈거나(어떤 결과든) 이미 진행 기록이 있으면 모든 메뉴 열림 */
const uiVeteran=()=>UIS.open||(P.wins|0)>0||(P.open|0)>0||(P.cash|0)>0||(Array.isArray(P.best)&&P.best.some(x=>x>0))||(typeof lbLocal==='function'&&lbLocal().length>0);
{const base=finish;finish=function(...a){const res=base(...a);try{if(R&&R.ended&&!R.uiCounted){R.uiCounted=true;UIS.open=true;if(!drill)UIS.runs=(UIS.runs|0)+1;uiSave()}}catch{}return res}}
const HUB_TABS=[['mis','🎖',L('임무','Missions')],['rank','🏆',L('랭킹','Ranking')],['chain','⛓',L('온체인','On-chain')],['modes','🎮',L('특별 모드','Modes')],['shop','💎',L('G 상점·지갑','G shop · wallet')],['evo','🧬',L('진화 설계도','Evolutions')],['save','🛡',L('기록 지키기','Backup')],['lore','📜',L('세계관','Story')]];
function homeLayout(){const h=$('home');if(!h||mode!=='home'||h.hidden)return;const sec=h.querySelector('section');if(!sec)return;const gl=sec.querySelector('#golaunch');if(!gl)return;
  const vet=uiVeteran();h.classList.toggle('fresh',!vet);
  /* 1) 출격 버튼 + 정비 메뉴를 맨 위 히어로로 */
  let hero=h.querySelector('#hero');if(!hero){hero=document.createElement('div');hero.id='hero';sec.prepend(hero)}
  hero.innerHTML=`${vet?'':`<p class="hero-p">${L('노움 조종사가 되어 리프트에서 쏟아지는 적을 버텨내세요. <b>이동만 하면 무기는 자동으로 쏩니다.</b>','Survive the swarm pouring out of the rift. <b>Just move — weapons fire on their own.</b>')}<br><small>${(isMob()||COARSE)?L('화면을 끌어서 이동','Drag to move'):L('WASD / 방향키로 이동 · P 일시정지','WASD / arrows to move · P to pause')}</small></p>`}`;
  hero.append(gl);const nav=sec.querySelector('#launch');if(nav)hero.append(nav);
  if(window.adena&&!COARSE){const ch=document.createElement('label');ch.className='chalt';ch.innerHTML=`<input type="checkbox" ${OPTS.chainRun?'checked':''}> ⛓ ${L('온체인 도전 (랭킹 + G 보상)','On-chain run (ranking + G reward)')} <small>${L('출격할 때 Adena 승인 1번 · 끝나면 랭킹 등록과 테스트 GNOT 보상 받기 가능','One Adena approval at launch · then submit your rank and claim a test-GNOT reward')}</small><span id="chainst"></span>`;ch.querySelector('input').onchange=ev=>optSet('chainRun',ev.target.checked);gl.after(ch)}
  /* 2) 보조 패널들을 탭 허브로 */
  let cbx=h.querySelector('#chainbox');if(!cbx){cbx=document.createElement('div');cbx.id='chainbox'}chainBox(cbx);
  const parts={chain:[cbx],mis:[sec.querySelector('#meta'),sec.querySelector('label'),sec.querySelector('label+small')],rank:[h.querySelector('#rankc')],modes:[sec.querySelector('#modes')],shop:[h.querySelector('#gpanel')],evo:[[...h.children].find(s=>s.tagName==='SECTION'&&s.querySelector('#recipes'))],save:[h.querySelector('#bkup')],lore:[h.querySelector('#lore')]};
  let hub=h.querySelector('#hub');if(!hub){hub=document.createElement('section');hub.id='hub';h.append(hub)}
  if(!vet){hub.innerHTML=`<button class="hub-more">${L('☰ 메뉴 모두 보기 (첫 출격 후 자동으로 열려요)','☰ Show all menus (opens after your first flight)')}</button>`;hub.querySelector('button').onclick=()=>{UIS.open=true;uiSave();home()};
    for(const k in parts)for(const el of parts[k])if(el&&el!==hub){el.classList.add('hub-hide')}return}
  if(!HUB_TABS.some(t=>t[0]===UIS.tab))UIS.tab='mis';
  hub.innerHTML=`<div class="hub-tabs">${HUB_TABS.map(([k,i,n])=>`<button data-k="${k}" class="${UIS.tab===k?'on':''}"><span>${i}</span>${n}</button>`).join('')}</div><div class="hub-body"></div>`;
  const body=hub.querySelector('.hub-body');for(const k in parts)for(const el of parts[k])if(el){el.classList.remove('hub-hide');body.append(el);el.dataset.hub=k;el.style.display=k===UIS.tab?'':'none'}
  if(UIS.tab==='lore'){const lo=h.querySelector('#lore');if(lo)lo.classList.add('open')}
  hub.querySelectorAll('.hub-tabs button').forEach(b=>b.onclick=()=>{UIS.tab=b.dataset.k;uiSave();hub.querySelectorAll('.hub-tabs button').forEach(x=>x.classList.toggle('on',x===b));body.querySelectorAll('[data-hub]').forEach(el=>el.style.display=el.dataset.hub===UIS.tab?'':'none');if(UIS.tab==='rank'&&typeof lbLoad==='function'){lbCache=null;lbErr='';lbLoad()}if(UIS.tab==='chain')chainBox(h.querySelector('#chainbox'),true)})}
{const base=home;home=function(...a){const res=base(...a);try{homeLayout()}catch(err){console.error(err)}return res}}
/* 다른 카드가 나중에 다시 그려지면(랭킹 로딩 등) 탭 표시 상태 유지 */
{const base=lbCard;lbCard=function(...a){const res=base(...a);try{const b=$('rankc');if(b&&b.dataset.hub)b.style.display=b.dataset.hub===UIS.tab?'':'none';if(b&&$('home').classList.contains('fresh'))b.classList.add('hub-hide')}catch{}return res}}
{const st=document.createElement('style');st.textContent=`
#hero{margin:0 0 14px;padding:16px 16px 12px;border-radius:16px;background:radial-gradient(120% 140% at 50% 0%,#1d3a6a 0%,#0b1630 60%,#070c1c 100%);border:1px solid #2f5a8a;box-shadow:0 0 30px #4ff0d01a}
.hero-t{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:8px}.hero-t b{font-size:22px;letter-spacing:.06em;color:#e8fbff}.hero-t span{font-size:12px;letter-spacing:.35em;color:#4ff0d0}
.hero-p{margin:0 0 10px;color:#cfe0ff;line-height:1.5}.hero-p small{color:#8fa6c8}
#hero #golaunch{margin:6px 0}#hero #golaunch button{font-size:20px;padding:16px 18px;box-shadow:0 0 22px #4ff0d044}
#hub{margin-top:12px}.hub-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;scrollbar-width:thin}
.hub-tabs button{flex:0 0 auto;display:flex;align-items:center;gap:5px;padding:8px 12px;border-radius:999px;font-size:13px;opacity:.7;white-space:nowrap}.hub-tabs button.on{opacity:1;border-color:#4ff0d0;color:#d8fff6;background:#0d2630}
.hub-body>section{margin:0}.hub-body{margin-top:6px}
.hub-hide{display:none!important}.chalt{display:block;margin:4px 2px 8px;color:#cfe0ff;font-size:14px;cursor:pointer}.chalt small{display:block;color:#8fa6c8;margin-left:22px}.chalt #chainst{color:#9ff7e4}.hub-more{width:100%;padding:12px;opacity:.85}
#home.fresh #ships .card:not(.sel){opacity:.55}`;document.head.append(st)}

/* ---- ⛓ 온체인 탭: 이 게임이 Gno.land에서 실제로 하는 일 + 실시간 상태 + 체인/코드 링크 ---- */
const CHAIN_WEB='https://onyx.testnets.gno.land';
const CHAIN_PKGS=[
 ['evo','🧬',()=>GNO_SRC.onyx.realm,L('진화 규칙','Evolution rules'),L('상자에서 무기가 진화할지 체인의 규칙으로 판정해요 (조회 전용)','Chest evolutions are checked against rules stored on-chain (read-only)'),null],
 ['shop','💎',()=>SHOP.onyx.realm,L('G 상점 · 지갑 저장','G shop · wallet save'),L('테스트 GNOT 입금 → 기체 구매 · 부활권 · 세이브를 내 지갑 주소에 저장','Deposit test GNOT → buy hulls · revives · store your save under your address'),'ReserveFree()'],
 ['rank','🏆',()=>LB_REALM,L('랭킹보드','Leaderboard'),L('출격을 체인에 먼저 기록하고, 끝난 기록을 체인 시간으로 검증 · 지갑마다 최고 기록 1개','Runs are opened on-chain and checked against chain time · best run per wallet'),'Count()']];
const chainSt={};let chainT=0;
async function chainQ(path,data){const r=await fetch(`${GNO_SRC.onyx.rpc}/abci_query?path=%22${path}%22&data=0x${hexOf(data)}`,{cache:'no-store'});const j=await r.json();const rb=j.result&&j.result.response&&j.result.response.ResponseBase;if(!rb||rb.Error)throw Error('ERR');try{return new TextDecoder().decode(Uint8Array.from(atob(rb.Data||''),ch=>ch.charCodeAt(0)))}catch{return''}}
function chainBox(box,force){if(!box)return;const row=([k,ic,pf,name,desc,q])=>{const pkg=pf(),st=chainSt[k],web=CHAIN_WEB+pkg.replace(/^gno\.land/,''),stTxt=!st?'⏳ '+L('확인 중','checking'):st.ok?'🟢 '+L('작동 중','live')+(st.v!=null?` · ${st.v}`:''):'🔴 '+L('응답 없음','no response');
   return`<div class="ch-r"><div class="ch-i">${ic}</div><div class="ch-t"><b>${name}</b> <span class="ch-s">${stTxt}</span><small>${desc}</small><code>${pkg}</code><span class="ch-l"><a href="${web}" target="_blank" rel="noopener">${L('체인에서 보기','View on chain')} ↗</a><a href="${web}$source" target="_blank" rel="noopener">${L('코드 보기','Source')} ↗</a></span></div></div>`};
  box.className='chainc';box.innerHTML=`<div class="ch-h"><b>⛓ ${L('이 게임이 Gno.land에서 하는 일','What this game does on Gno.land')}</b><small>Onyx ${L('테스트넷','testnet')} (onyx-1) · ${L('테스트 GNOT은 현금 가치 없음','test GNOT has no cash value')}</small></div>${CHAIN_PKGS.map(row).join('')}<small class="ch-n">${L('게임은 지갑 없이도 끝까지 플레이할 수 있어요. 지갑을 연결하면 위 기능이 체인에 기록됩니다.','The game is fully playable without a wallet. Connecting one records the features above on-chain.')}</small>`;
  if(force||Date.now()-chainT>60000){chainT=Date.now();for(const p of CHAIN_PKGS){const [k,,pf,,,q]=p;(async()=>{try{if(q){const v=await chainQ('vm/qeval',pf()+'.'+q);const m=/^\((-?\d+)/.exec(v.trim());chainSt[k]={ok:true,v:m?(k==='rank'?L(`등록 ${m[1]}명`,`${m[1]} players`):k==='shop'?L(`남은 무료 보상 ${m[1]}`,`free reserve ${m[1]}`):m[1]):null}}else{await chainQ('vm/qfile',pf());chainSt[k]={ok:true,v:null}}}catch{chainSt[k]={ok:false}}const b=document.getElementById('chainbox');if(b)chainBox(b)})()}}}
{const st=document.createElement('style');st.textContent=`
.chainc{padding:10px 12px;border-radius:12px;border:1px solid #2f5a7a;background:linear-gradient(135deg,#0a1d2e,#0b1630)}.ch-h b{display:block;color:#d8fff6;font-size:15px}.ch-h small{color:#8fa6c8}
.ch-r{display:flex;gap:10px;padding:9px 0;border-bottom:1px solid #ffffff10}.ch-i{font-size:24px}.ch-t{flex:1;min-width:0}.ch-t b{color:#fff}.ch-s{font-size:12px;color:#b9ffe9;margin-left:4px}
.ch-t small{display:block;color:#a9b8d4;margin:2px 0}.ch-t code{display:block;font-size:11px;color:#6f86a8;word-break:break-all}.ch-l a{display:inline-block;margin:5px 8px 0 0;font-size:12px;color:#4ff0d0}.ch-n{display:block;margin-top:8px;color:#8fa6c8}
.onc{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:11px;background:#0d2630;border:1px solid #4ff0d088;color:#9ff7e4;text-decoration:none;vertical-align:middle}`;document.head.append(st)}
/* 랭킹·상점 머리에 ⛓ 온체인 배지 (체인 페이지로 링크) */
{const base=lbCard;lbCard=function(...a){const res=base(...a);try{const b=$('rankc'),hd=b&&b.querySelector('.rk-h>b');if(hd&&!hd.querySelector('.onc'))hd.insertAdjacentHTML('beforeend',`<a class="onc" href="${CHAIN_WEB+LB_REALM.replace(/^gno\.land/,'')}" target="_blank" rel="noopener">⛓ ${L('온체인','on-chain')}</a>`)}catch{}return res}}
{const base=gRender;gRender=function(...a){const res=base(...a);try{const hd=$('gpanel')&&$('gpanel').querySelector('b');if(hd&&!hd.querySelector('.onc')&&SHOP.onyx.realm)hd.insertAdjacentHTML('beforeend',`<a class="onc" href="${CHAIN_WEB+SHOP.onyx.realm.replace(/^gno\.land/,'')}" target="_blank" rel="noopener">⛓ ${L('온체인','on-chain')}</a>`)}catch{}return res}}

/* 온체인 랭킹 도전: 출격 직전에 StartRun 트랜잭션 → 확인되면 출격 */
{const base=launch;launch=function(training,...a){if(training||!OPTS.chainRun||!window.adena||COARSE)return base(training,...a);
  const st=t=>{const e=document.getElementById('chainst');if(e)e.textContent=t};
  (async()=>{try{if(!acct.addr){st(' · '+L('지갑 연결 중…','Connecting wallet…'));await walletConnect(false);if(!acct.addr)throw Error(acct.err||'NO_WALLET')}
    st(' · '+L('Adena 승인 대기…','Waiting for Adena…'));const v=await lbStartRun();st(' · ✅ '+L('체인에 출격 기록됨','Run opened on-chain'));base(training,...a);if(R&&v!=='v1')R.chainRun=true}
   catch(err){st(' · ⚠ '+lbWhy(err));if(confirm(L(`온체인 출격 기록을 못 남겼어요 (${lbWhy(err)}).\n일반 출격으로 시작할까요? (랭킹은 이 기기에만 기록)`,`Could not open the run on-chain (${lbWhy(err)}).\nStart a normal flight? (ranking stays on this device)`)))base(training,...a)}})()}}

/* 🔰 신병 보정: 첫 승리 전, 처음 5번의 출격은 받는 피해 -20% (훈련 제외) */
const rookie=()=>!drill&&(P.wins|0)===0&&(UIS.runs|0)<5;
{const base=foeDmg;foeDmg=function(...a){const v=base(...a);try{return R&&R.rookie?Math.max(1,Math.round(v*.8)):v}catch{return v}}}
{const base=launch;launch=function(training,...a){const res=base(training,...a);try{if(R&&!training&&rookie()&&!R.rookie){R.rookie=true;setTimeout(()=>{try{qBanner(L('🔰 신병 보정','🔰 Rookie assist'),L(`받는 피해 -20% · 남은 출격 ${5-(UIS.runs|0)}번 (첫 승리 전까지)`,`Damage taken -20% · ${5-(UIS.runs|0)} runs left (until first win)`),'#9fe8ff',3.2)}catch{}},1200)}}catch{}return res}}
/* ===== END ROUND V BLOCK ===== */
/* ===== ROUND V2 : 홈 화면에 설치(PWA) · 오프라인 캐시 ===== */
{try{if(!document.querySelector('link[rel="manifest"]')){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l)}
  const m=document.createElement('meta');m.name='theme-color';m.content='#070c1c';document.head.append(m);const ai=document.createElement('link');ai.rel='apple-touch-icon';ai.href='icon-192.png';document.head.append(ai);
  if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}catch{}}
let pwaEvt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();pwaEvt=e;try{if(mode==='home')home()}catch{}});
{const base=homeLayout;homeLayout=function(...a){const res=base(...a);try{const hero=$('hero');if(hero&&pwaEvt&&!hero.querySelector('.pwa')){const b=document.createElement('button');b.className='pwa';b.textContent=L('📲 홈 화면에 앱으로 설치','📲 Install as an app');b.onclick=async()=>{const e=pwaEvt;pwaEvt=null;b.remove();try{e.prompt();await e.userChoice}catch{}};hero.append(b)}}catch{}return res}}
