
/* ===== 20분 본편 : 같은 게임 속도로 진행 곡선만 20분에 맞춤. 예전 30분 진행 중 세이브는 그 길이 그대로 ===== */
const CAMPAIGN=1200,OVERTIME=180,BOSS_T=780,HOLE_T=900,HOLE2_T=1050,HOLE3_T=99999; /* 본편 20분: 보스 13:00 · 종말 특이점 15:00 · 17:30 추가 · 20:00 종결자(종료) */ // 20분 본편: 최종 보스 15:00 · 종말 특이점 20:00 · 23:00 1마리 추가 · 25:00 이길 수 없는 붕괴 특이점 추가 · 20:00 안에 결과 화면
const HOLE_HP=14000; // 20분 본편의 종말 특이점: 무기 진화를 갖추면 20:00~23:00 사이 격파 가능 (측정: 진화 시 2분 피해 1.7만~2.7만, 미진화 0.4만 안팎) (30분 진행·훈련은 기존 16000)
const bossT=()=>runDur()===CAMPAIGN?BOSS_T:runDur(),holeT=()=>runDur()===CAMPAIGN?HOLE_T:runDur()+OVERTIME,endT=()=>runDur()===CAMPAIGN?(R&&(R.hole||R.cleared||R.t>=HOLE_T)?CAMPAIGN:HOLE_T):runDur()+OVERTIME; // 본편 표시 끝 = 26:00 행성 붕괴 // 예전 30분 진행은 기존 시점 그대로
function runDur(){return R&&R.dur?R.dur:1800}
function prog(t){if(drill)return Math.min(1,t/90);const D=runDur();if(D!==CAMPAIGN)return Math.min(1,t/D);
  return t<300?t/1800:Math.min(1,1/6+(t-300)/(BOSS_T-300)*(5/6))} // 처음 5분은 이전 곡선과 같고, 최종 보스 등장(15:00)에 최종 난이도 도달
Object.assign(P,{best20:Array.isArray(P.best20)&&P.best20.length===6&&P.best20.every(x=>Number.isFinite(x)&&x>=0)?P.best20:[0,0,0,0,0,0]});
function bestSet(t){if(R.dur===CAMPAIGN)P.best20[R.stage]=Math.max(P.best20[R.stage],t);else P.best[R.stage]=Math.max(P.best[R.stage],t)} // 이전 30분 기록은 덮어쓰지 않음
const bestNew=i=>P.best20[i]||0,bestAny=i=>Math.max(P.best[i]||0,P.best20[i]||0);
/* 진화 조건을 처음 충족하면 근처에 진화 보급 상자 1개 (20분 본편 · 최종 보스 전) */
function evoSupply(){const r=R;if(drill||runDur()!==CAMPAIGN||r.evoSupply||r.hole||!eligible().length)return;r.evoSupply=true;const a=(r.angle??-Math.PI/2);
  r.sites.push({id:-1,x:r.p.x+Math.cos(a)*170,y:r.p.y+Math.sin(a)*170,used:false});warn('진화 보급 상자 출현 · 기수 방향','Evolution supply vault ahead')}
const C20=()=>!drill&&runDur()===CAMPAIGN;
const holesAlive=(r,ex)=>r.foes.filter(o=>o!==ex&&o.role==='hole'&&o.hp>0).length;
function winNow(){const r=R;P.blackKill=true;if(!P.clear.includes(r.stage))P.clear.push(r.stage);tally();finish(true)} // 격파로만 승리 (시간 경과 승리 없음)
/* 종말 특이점 추가 출현: 23:00 1마리, 25:00 붕괴 특이점(사실상 격파 불가) */
function holeWaves(){const r=R;if(drill||runDur()!==CAMPAIGN||!r.hole)return;
  if(!r.hole2&&r.t>=HOLE2_T){r.hole2=true;spawn3(4);warn('종말 특이점 1개 추가 출현','Another terminal singularity appears')}
  if(!r.hole3&&r.t>=HOLE3_T){r.hole3=true;spawn3(4);const e=r.foes.at(-1);e.superHole=true;e.hp=e.max=999999;e.r=56;e.s*=2.2;e.armor=.9;warn('붕괴 특이점 출현 — 격파 불가','Collapse singularity — cannot be destroyed')}}
/* 라이트닝 (1회용): 15초 동안 주변 적에게 연쇄 번개. 드롭률은 성계 펄스와 같음 */
const ZAP_TIME=15;
function zapDrop(e){if(Math.random()/(1+modv(2)*.2)<.0006)drop(e.x-12,e.y+6,9)}
function zapStart(){const r=R;r.zap=Math.max(r.zap||0,r.t)+ZAP_TIME;r.zapCD=0;r.notice=L('⚡ 라이트닝! 15초 동안 연쇄 번개','⚡ Lightning! Chain bolts for 15 s');r.until=r.t+3;play('Rare_Reward',.45,.3)}
function zapTick(dt){const r=R;if(!(r.zap>r.t))return;if((r.zapCD=(r.zapCD||0)-dt)>0)return;r.zapCD=.35;
  const p=r.p,f=prog(r.t),dmg=8+110*f*f+30*f; // 진행도(난이도)에 맞춰 커지는 피해
  let from=null,best=1e9;for(const e of r.foes){if(e.hp<=0)continue;const d=distance(e,p);if(d<430&&d<best){best=d;from=e}}if(!from)return;
  const hitSet=new Set([from]);let cur=from;effect(p.x,p.y,4,'#bfe8ff','line',cur.x,cur.y);
  for(let k=0;k<6&&cur;k++){hit(cur,(cur.b||cur.m||cur.legend)?dmg*.5:dmg,true);effect(cur.x,cur.y,16,'#e6f6ff');
    let nx=null,nd=170;for(const e of r.foes){if(hitSet.has(e)||e.hp<=0)continue;const d=distance(e,cur);if(d<nd){nd=d;nx=e}}if(nx){hitSet.add(nx);effect(cur.x,cur.y,3,'#bfe8ff','line',nx.x,nx.y)}cur=nx}
  play('Chain_Electrode',.12,.3)}
lootInfo.push(['⚡','#bfe8ff','라이트닝','Lightning']);
/* ===== END 20분 ===== */
