
/* ===== ROUND S : 랭킹보드(이 기기 + Onyx 온체인) · G 계정 상점 단계 가이드 ===== */
const LB_V2='gno.land/r/g1xdgaqylxtq8jzjc2dfr5vfttcyg53np6tmjxx4/riftrank',LB_V1='gno.land/r/g1xdgaqylxtq8jzjc2dfr5vfttcyg53np6tmjxx4/gnomerank',LB_KEY='gnome.rift.rank';
let LB_REALM=LB_V2;const lbV2=()=>LB_REALM===LB_V2;
const lbScore=(st,sec,k,w)=>st*50000+Math.min(3600,sec|0)*10+Math.min(200000,k|0)+(w?20000:0);
const lbName=()=>String(P.name||'Pilot').replace(/[|\\"<>\t\r\n]/g,'').trim().slice(0,16)||'Pilot';
const lbEsc=s=>String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
function lbLocal(){try{const a=JSON.parse(localStorage.getItem(LB_KEY)||'[]');return Array.isArray(a)?a.filter(x=>x&&Number.isFinite(x.s)).slice(0,10):[]}catch{return[]}}
function lbAddLocal(e){const a=lbLocal();a.push(e);a.sort((x,y)=>y.s-x.s||x.at-y.at);const top=a.slice(0,10);try{localStorage.setItem(LB_KEY,JSON.stringify(top))}catch{}return top.indexOf(e)+1}
/* 온체인 조회: 상점 네트워크 선택과 상관없이 Onyx RPC로 */
async function lbQ(expr,ms=8000){try{return await lbQ0(expr,ms)}catch(e){if(String(e.message)==='REALM_UNAVAILABLE'&&LB_REALM===LB_V2){LB_REALM=LB_V1;return await lbQ0(expr,ms)}throw e}}
async function lbQ0(expr,ms=8000){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),ms);try{
  const r=await fetch(`${GNO_SRC.onyx.rpc}/abci_query?path=%22vm/qeval%22&data=0x${hexOf(LB_REALM+'.'+expr)}`,{signal:ctl.signal,cache:'no-store'});const j=await r.json();
  const rb=j.result&&j.result.response&&j.result.response.ResponseBase;if(!rb)throw Error('BAD_RESPONSE');if(rb.Error){const t=JSON.stringify(rb.Error)+' '+(rb.Log||'');throw Error(/InvalidPackage|InvalidPkgPath|not found|invalid package/i.test(t)?'REALM_UNAVAILABLE':'VM_ERROR')}
  let s='';try{s=new TextDecoder().decode(Uint8Array.from(atob(rb.Data||''),ch=>ch.charCodeAt(0))).trim()}catch{}return s}catch(e){throw Error(e&&e.name==='AbortError'?'TIMEOUT':String(e&&e.message||e))}finally{clearTimeout(tm)}}
const lbStr=s=>{const m=/^\("([\s\S]*)" string\)$/.exec(s);return m?JSON.parse('"'+m[1]+'"'):''};
const lbRows=s=>s.split('\n').filter(Boolean).map(l=>{const f=l.split('|');return{r:+f[0],addr:f[1],n:f[2],s:+f[3],st:+f[4],t:+f[5],k:+f[6],w:f[7]==='1'}});
async function lbTop(){return lbRows(lbStr(await lbQ('Top(10)')))}
async function lbMine(addr){const s=lbStr(await lbQ(`RankOf(${JSON.stringify(addr)})`));return s?lbRows(s)[0]:null}
async function lbTx(func,args){if(!window.adena||!acct.addr)throw Error('NO_WALLET');if(acct.chain==='gnoland-1')throw Error('MAINNET');if(acct.chain&&acct.chain!=='onyx-1')throw Error(L('Adena 네트워크를 Onyx(onyx-1)로 바꿔주세요','Switch Adena to Onyx (onyx-1)'));
  const r=await adena.DoContract({messages:[{type:'/vm.m_call',value:{caller:acct.addr,send:'',pkg_path:LB_REALM,func,args}}],gasFee:1000000,gasWanted:20000000});
  if(!r||r.status!=='success')throw Error(r&&/REJECT/i.test((r.type||'')+(r.message||''))?'REJECTED':(r&&(r.message||r.type))||'TX_FAILED');return r}
async function lbStartRun(){await lbQ('Count()');if(!lbV2())return 'v1';const runOf=async()=>{const m=/^\((-?\d+)/.exec(await lbQ(`RunOf(${JSON.stringify(acct.addr)})`));return m?+m[1]:0};const before=await runOf().catch(()=>0);
  await lbTx('StartRun',[]);let now=0;if(!await chainWait(async()=>(now=await runOf())>0&&now!==before))throw Error('NOT_CONFIRMED');return now}
async function lbSubmit(e){if(!window.adena||!acct.addr)throw Error('NO_WALLET');if(acct.chain==='gnoland-1')throw Error('MAINNET');if(acct.chain&&acct.chain!=='onyx-1')throw Error(L('Adena 네트워크를 Onyx(onyx-1)로 바꿔주세요','Switch Adena to Onyx (onyx-1)'));
  const r=await adena.DoContract({messages:[{type:'/vm.m_call',value:{caller:acct.addr,send:'',pkg_path:LB_REALM,func:'Submit',args:[e.n,String(e.st),String(e.t),String(e.k),e.w?'true':'false']}}],gasFee:1000000,gasWanted:20000000});
  if(!r||r.status!=='success')throw Error(r&&/REJECT/i.test((r.type||'')+(r.message||''))?'REJECTED':(r&&(r.message||r.type))||'TX_FAILED');
  let mine=null;if(!await chainWait(async()=>{mine=await lbMine(acct.addr);return mine&&mine.s>=e.s}))throw Error('NOT_CONFIRMED');return mine}
const lbWhy=e=>{e=String(e&&e.message||e);if(/no open run/i.test(e))return L('체인에 출격 기록이 없어요 (출격 전에 ⛓ 온체인 랭킹 도전을 켜야 해요)','No on-chain run (turn on ⛓ on-chain challenge before launch)');if(/claimed time/i.test(e))return L('체인 시간보다 긴 기록이라 거절됐어요','Rejected: longer than the real run');if(/kills too high/i.test(e))return L('처치 수가 비정상이라 거절됐어요','Rejected: kill count too high');if(/run expired/i.test(e))return L('출격 기록이 만료됐어요 (3시간)','Run expired (3 h)');return e==='REALM_UNAVAILABLE'?L('온체인 랭킹 realm이 아직 배포되지 않았어요','Leaderboard realm not deployed yet'):e==='TIMEOUT'?L('네트워크 응답이 늦어요','Network timed out'):typeof shopErr==='function'?shopErr(e):e};
const lbClock=t=>`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
function lbTable(rows,me){if(!rows.length)return`<p class="rk-empty">${L('아직 기록이 없어요. 첫 기록의 주인공이 되어보세요!','No records yet — be the first!')}</p>`;
  return`<table class="rk-tab"><tr><th>#</th><th>${L('파일럿','Pilot')}</th><th>${L('점수','Score')}</th><th>${L('성계','Sector')}</th><th>${L('시간','Time')}</th><th>${L('처치','Kills')}</th></tr>`+rows.map((x,i)=>{const r=x.r||i+1;return`<tr class="${me&&x.addr===me?'me':''}"><td>${r<=3?['🥇','🥈','🥉'][r-1]:r}</td><td>${lbEsc(x.n)}${x.addr?` <small>${x.addr.slice(0,6)}…${x.addr.slice(-4)}</small>`:''}${x.w?' 🏁':''}</td><td><b>${(x.s|0).toLocaleString()}</b></td><td>${(x.st|0)+1}</td><td>${lbClock(x.t|0)}</td><td>${x.k|0}</td></tr>`}).join('')+`</table>`}
let lbTab='chain',lbCache=null,lbErr='';
function lbCard(force){const h=$('home');if(!h||mode!=='home')return;let box=h.querySelector('#rankc');if(box&&!force)return;const sec=h.querySelector('section');if(!sec)return;
  if(!box){box=document.createElement('div');box.id='rankc';const after=h.querySelector('#bkup')||h.querySelector('#lore');after?after.after(box):sec.prepend(box)}
  box.className='rankc';const me=typeof acct!=='undefined'&&acct.addr;
  const body=lbTab==='local'?lbTable(lbLocal().map((x,i)=>({...x,r:i+1})),''):lbErr?`<p class="rk-empty">⚠ ${lbEsc(lbWhy(lbErr))}</p>`:lbCache?lbTable(lbCache,me):`<p class="rk-empty">⏳ ${L('Onyx 체인에서 랭킹을 읽는 중…','Reading leaderboard from Onyx…')}</p>`;
  box.innerHTML=`<div class="rk-h"><b>🏆 ${L('랭킹보드','Leaderboard')}</b><span class="rk-tabs"><button data-t="chain" class="${lbTab==='chain'?'on':''}">⛓ ${L('온체인 TOP 10','On-chain TOP 10')}</button><button data-t="local" class="${lbTab==='local'?'on':''}">📱 ${L('이 기기','This device')}</button></span></div>${body}<small class="rk-n">${lbTab==='chain'?L('Onyx 테스트넷 · 지갑당 최고 기록 1개 · 결과창에서 등록 · 상금 없음','Onyx testnet · best run per wallet · submit from the results screen · no prizes'):L('이 기기에서 끝낸 출격 기록 (부활·훈련 제외)','Runs finished on this device (no revives, no training)')}</small>`;
  box.querySelectorAll('.rk-tabs button').forEach(b=>b.onclick=()=>{lbTab=b.dataset.t;if(lbTab==='chain')lbLoad();lbCard(true)});
  if(lbTab==='chain'&&!lbCache&&!lbErr)lbLoad()}
let lbLoading=false;async function lbLoad(){if(lbLoading)return;lbLoading=true;try{lbCache=await lbTop();lbErr=''}catch(e){lbErr=String(e&&e.message||e)}lbLoading=false;if(mode==='home')lbCard(true)}
{const base=home;home=function(...a){const res=base(...a);try{if(mode==='home'){lbCache=null;lbErr='';lbCard(true)}}catch(err){console.error(err)}return res}}
/* 출격 종료: 이 기기 랭킹 기록 + 결과창에 온체인 등록 버튼 */
{const base=finish;finish=function(win,...a){const res=base(win,...a);try{const r=R;if(r&&r.ended&&!drill&&!r.lbDone&&!r.revived){r.lbDone=true;const e={n:lbName(),st:r.stage|0,t:Math.floor(r.t),k:r.kills|0,w:!!win,at:Date.now()};e.s=lbScore(e.st,e.t,e.k,e.w);const place=lbAddLocal(e);
    const d=$('pop');if(d&&$('dlg').open){const w=document.createElement('div');w.className='rk-end';w.innerHTML=`🏆 ${L('점수','Score')} <b>${e.s.toLocaleString()}</b>${place?` · ${L('이 기기','device')} <b>#${place}</b>`:''}<span class="rk-m"></span>`;d.append(w);
      const m=w.querySelector('.rk-m');if(window.adena&&!COARSE&&lbV2()&&!r.chainRun){w.insertAdjacentHTML('beforeend',`<small> · ${L('이번 출격은 온체인 도전이 아니었어요. 다음 출격 전에 ⛓ 온체인 랭킹 도전을 켜 보세요','This run was not an on-chain challenge. Turn on ⛓ on-chain challenge before your next launch')}</small>`)}else if(window.adena&&!COARSE){button(w,acct.addr?L('⛓ 온체인 랭킹 등록','⛓ Submit on-chain'):L('⛓ 지갑 연결 후 랭킹 등록','⛓ Connect wallet & submit'),async ev=>{const bt=ev&&ev.target;if(bt)bt.disabled=true;try{if(!acct.addr){await walletConnect(false);if(!acct.addr)throw Error(acct.err||'NO_WALLET')}m.textContent=' · '+L('지갑 승인 대기…','Waiting for wallet…');const mine=await lbSubmit(e);m.textContent=' · ✅ '+L(`온체인 #${mine.r} (최고 ${mine.s.toLocaleString()})`,`On-chain #${mine.r} (best ${mine.s.toLocaleString()})`);lbCache=null}catch(err){m.textContent=' · ⚠ '+lbWhy(err);if(bt)bt.disabled=false}})}
      else if(COARSE)w.insertAdjacentHTML('beforeend',`<small> · ${L('온체인 등록은 PC Chrome + Adena','On-chain submit: PC Chrome + Adena')}</small>`)}}}catch(err){console.error(err)}return res}}
/* ---- G 계정 상점 단계 가이드 ---- */
const ADENA_URL='https://chromewebstore.google.com/detail/oefglhbffgfkcpboeackfgdagmlnihnh',FAUCET_URL='https://faucet.gno.land';
function shopGuide(i){i=i||{};const has=!!window.adena,con=!!(typeof acct!=='undefined'&&acct.addr),onyx=con&&acct.chain==='onyx-1',coin=(i.ugnot|0)>0||(i.dep|0)>0||!!i.own,dep=(i.dep|0)>0||!!i.own,own=!!i.own;
  const steps=[
   ['🧩',L('Adena 설치','Install Adena'),L('PC 크롬 확장 프로그램 · 개발사 Onbloc','PC Chrome extension · by Onbloc'),has,`<a href="${ADENA_URL}" target="_blank" rel="noopener">${L('설치하기','Install')}</a>`],
   ['🌐',L('Onyx 네트워크','Onyx network'),L('Adena 위쪽 네트워크 → Onyx (onyx-1)','Adena network menu → Onyx (onyx-1)'),onyx,''],
   ['🚰',L('테스트 GNOT 받기','Get test GNOT'),L('Faucet에서 Onyx 선택 · 무료 · 현금 가치 없음','Pick Onyx in the faucet · free · no cash value'),coin,`<a href="${FAUCET_URL}" target="_blank" rel="noopener">Faucet</a>`],
   ['🔗',L('지갑 연결','Connect wallet'),L('아래 [지갑 연결] 버튼','Use [Connect wallet] below'),con,''],
   ['💰',L('1 G 입금','Deposit 1 G'),L('숫자 칸 1 → [입금] → Adena 승인','Amount 1 → [Deposit] → approve'),dep,''],
   ['🚀',L('금고선 구매','Buy the vault'),L('[프리즘 금고선 보기] → 결제 확인','[Prism Vault] → confirm'),own,'']];
  const cur=steps.findIndex(s=>!s[3]);
  if(COARSE)return`<div class="sg sg-mob">📱 ${L('지갑 기능은 <b>PC 크롬 + Adena</b>에서만 돼요. 휴대폰은 게스트 G로 그대로 플레이하세요.','Wallet features need <b>PC Chrome + Adena</b>. On phones, keep playing with guest G.')}</div>`;
  return`<div class="sg">${steps.map((s,k)=>`<div class="sg-s ${s[3]?'ok':k===cur?'cur':''}"><div class="sg-i">${s[3]?'✅':s[0]}</div><div class="sg-t"><b>${k+1}. ${s[1]}</b><small>${s[2]}</small>${s[4]&&!s[3]?s[4]:''}</div></div>`).join('')}</div>`}
{const st=document.createElement('style');st.textContent=`
.rankc{margin:0 0 10px;padding:9px 12px;border-radius:12px;border:1px solid #6a5a2f;background:linear-gradient(135deg,#2a210d,#0b1630)}
.rk-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}.rk-h>b{color:#ffe7a0;font-size:16px}
.rk-tabs{display:flex;gap:4px}.rk-tabs button{font-size:12px;padding:4px 9px;opacity:.65}.rk-tabs button.on{opacity:1;border-color:#ffd24a;color:#ffe7a0}
.rk-tab{width:100%;border-collapse:collapse;margin:7px 0 4px;font-size:13px}.rk-tab th{color:#c9b98a;font-weight:600;text-align:left;padding:3px 5px;border-bottom:1px solid #4a3f22}
.rk-tab td{padding:4px 5px;border-bottom:1px solid #ffffff10}.rk-tab td small{color:#8a96b0}.rk-tab tr.me td{background:#ffd24a22}.rk-tab td:first-child{width:28px;text-align:center}
.rk-empty{color:#c9d3e8;margin:8px 0}.rk-n{color:#a99a70}.rk-end{margin-top:10px;padding:8px 10px;border-radius:10px;background:#2a210d;border:1px solid #ffd24a66;color:#ffe7a0}.rk-end button{margin-left:6px;font-size:13px;padding:5px 10px}
.sg{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px;margin:8px 0}
.sg-s{display:flex;gap:7px;align-items:flex-start;padding:7px 8px;border-radius:10px;background:#0f1a30;border:1px solid #24324f;opacity:.75}
.sg-s.cur{opacity:1;border-color:#4ff0d0;box-shadow:0 0 10px #4ff0d044;background:#0d2630}.sg-s.ok{opacity:.9;border-color:#2f6a4a}
.sg-i{font-size:22px;line-height:1}.sg-t b{display:block;font-size:13px;color:#e8f1ff}.sg-t small{display:block;color:#9fb0cc;font-size:11px;line-height:1.3}
.sg-t a{display:inline-block;margin-top:4px;padding:2px 8px;border-radius:7px;background:#4ff0d0;color:#04121a;font-weight:700;font-size:12px;text-decoration:none}
.sg-mob{padding:8px 10px;border-radius:10px;background:#1a1530;border:1px solid #6a5aa0;color:#e2dbff;font-size:13px}
.gmore{margin-top:8px}.gmore summary{cursor:pointer;color:#8fb0d8;font-size:12px}.gmore p,.gmore small{color:#9fb0cc}`;document.head.append(st)}
/* ===== END ROUND S BLOCK ===== */
