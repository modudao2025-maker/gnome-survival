import json,sys
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else 'file:///home/claude/web/gnome-survival-web/index.html'
T={}
SETUP="""()=>{P.ship=0;close();launch(false);close();mode='play';const r=R;r.xpReady=1e9;r.nextMini=1e9;r.spawn=1e9;r.foes=[];r.sites=[];r.lv.fill(0);
 /* 무기 5: 펄서 창 8(짝 렌즈 4 → 조합 진행), 공전 낫 5(짝 없음), 빙결 기뢰 6, 혜성 작살 3, 진화 쌍성 특이점 2 */
 r.lv[0]=8;r.lv[11]=5;r.lv[12]=6;r.lv[10]=3;r.lv[7]=2;r.lv[13]=2;
 /* 액세서리 5: 렌즈 4, 중력 자석 5(짝 빙결 기뢰 6/8), 태양 전지 2, 도체 고리 1, 정찰 안테나 1 */
 r.lv[3]=4;r.lv[4]=5;r.lv[5]=2;r.lv[15]=1;r.lv[20]=1;return true}"""
STEP="(n)=>{for(let i=0;i<n&&mode==='play';i++){R.spawn=1e9;step(1/60)}return mode}"
POP="()=>({mode,title:document.querySelector('#pop h2')?.textContent,new:document.querySelector('#pop .swapnew')?.innerText,cards:[...document.querySelectorAll('#pop .swaplist button')].map(b=>(b.disabled?'🔒 ':'')+b.innerText.replace(/\\n/g,' | ')),buttons:[...document.querySelectorAll('#pop .swapbar button')].map(b=>b.textContent+(b.disabled?' (비활성)':''))})"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True)
    pg=b.new_page(viewport={'width':1100,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('dialog',lambda d:d.accept())
    pg.goto(U);pg.wait_for_timeout(900);pg.evaluate(SETUP)
    # A. 새 무기(코로나 폭발=2)를 기체 위치에 놓고 줍기
    pg.evaluate("()=>{R.sites.push({id:2,x:R.p.x,y:R.p.y,used:false})}")
    T['A1_mode_after_touch']=pg.evaluate(STEP,5)
    T['A1_popup']=pg.evaluate(POP);pg.screenshot(path='/tmp/swap_weapon.png')
    print('DBG',T['A1_popup'],pg.evaluate("()=>({sites:R.sites,notice:R.notice,lv:R.lv.join()})"));t0=pg.evaluate("()=>R.t");pg.wait_for_timeout(1200);T['A1_time_frozen']=pg.evaluate("t0=>R.t===t0",t0)
    print('DBG2',pg.evaluate("()=>({mode,title:document.querySelector('#pop h2')?.textContent,open:$('dlg').open,btns:[...document.querySelectorAll('#pop button')].map(b=>b.textContent.slice(0,30))})"));lv0=pg.evaluate("()=>R.lv.join()")
    # 취소: 그대로 두기
    pg.evaluate("()=>[...document.querySelectorAll('#pop .swapbar button')].find(b=>b.textContent==='그대로 두기').click()")
    T['A2_after_keep']=pg.evaluate("lv0=>({mode,lvSame:R.lv.join()===lv0,site:R.sites[0],notice:R.notice})",lv0)
    T['A2_stand_3s']=pg.evaluate(STEP,180)
    pg.evaluate("()=>{R.p.x+=90}");T['A2_walk_away']=pg.evaluate(STEP,2)
    pg.evaluate("()=>{R.p.x-=90}");T['A2_come_back']=pg.evaluate(STEP,5)
    # 교체: 공전 낫(짝 없음) 선택 → 교체하기
    pg.evaluate("()=>{const c=[...document.querySelectorAll('#pop .swaplist button')].find(b=>/공전 낫/.test(b.innerText));c.click()}")
    T['A3_confirm_label']=pg.evaluate("()=>[...document.querySelectorAll('#pop .swapbar button')].map(b=>b.textContent+(b.disabled?' (비활성)':''))")
    pg.evaluate("()=>document.querySelector('#pop .swapbar button.go').click()")
    T['A3_after_replace']=pg.evaluate("()=>({mode,sickle:R.lv[11],corona:R.lv[2],weapons:[...WPN,...EVO].filter(i=>R.lv[i]>0).map(i=>names[i][0]+R.lv[i]),siteUsed:R.sites[0].used,notice:R.notice})")
    # 잠긴 카드(진화 무기) 눌러도 선택 안 됨
    pg.evaluate("()=>{R.sites.push({id:9,x:R.p.x,y:R.p.y,used:false})}");T['A4_mode']=pg.evaluate(STEP,3);T['A4_pop']=pg.evaluate(POP);print(T['A4_pop']);T['A4_dbg']=pg.evaluate("()=>({lv:R.lv.map((v,i)=>v?i+':'+v:'').filter(Boolean).join(','),sites:R.sites,notice:R.notice,pop:document.querySelector('#pop h2')?.textContent})");print(T['A4_dbg'])
    T['A4_locked_click']=pg.evaluate("()=>{const c=[...document.querySelectorAll('#pop .swaplist button')].find(b=>/쌍성 특이점/.test(b.innerText));c.click();return {disabled:c.disabled,goDisabled:document.querySelector('#pop .swapbar button.go').disabled}}")
    pg.evaluate("()=>[...document.querySelectorAll('#pop .swapbar button')].find(b=>b.textContent==='그대로 두기').click()")
    # 버린 공전 낫을 다시 얻으면 Lv1 (빈칸이 없으므로 교체 → 사건지평선 버림)
    pg.evaluate("()=>{R.sites.push({id:11,x:R.p.x+300,y:R.p.y,used:false});R.p.x+=300}");pg.evaluate(STEP,3)
    pg.evaluate("()=>{[...document.querySelectorAll('#pop .swaplist button')].find(b=>/빙결 기뢰/.test(b.innerText)).click();document.querySelector('#pop .swapbar button.go').click()}")
    T['A5_reacquire']=pg.evaluate("()=>({sickle:R.lv[11],cryo:R.lv[12]})")
    # B. 새 액세서리(위상 베어링=17): 액세서리 5개만
    pg.evaluate("()=>{R.sites.push({id:17,x:R.p.x+300,y:R.p.y,used:false});R.p.x+=300}");pg.evaluate(STEP,3)
    T['B1_acc_popup']=pg.evaluate(POP);pg.screenshot(path='/tmp/swap_acc.png')
    pg.evaluate("()=>[...document.querySelectorAll('#pop .swapbar button')].find(b=>b.textContent==='그대로 두기').click()")
    # C. 보유 장비는 빈칸 없이 강화
    pg.evaluate("()=>{R.sites.push({id:5,x:R.p.x+300,y:R.p.y,used:false});R.p.x+=300}");T['C_owned_mode']=pg.evaluate(STEP,3)
    T['C_owned']=pg.evaluate("()=>({solar:R.lv[5],notice:R.notice})")
    # D. 레벨업·보물상자도 같은 교체 창
    pg.evaluate("()=>{R.offers=[9];upgrade();[...document.querySelectorAll('#pop .card')].find(b=>/연쇄 전극/.test(b.innerText))?.click()}")
    T['D_levelup']=pg.evaluate(POP)
    pg.evaluate("()=>[...document.querySelectorAll('#pop .swapbar button')].find(b=>b.textContent==='그대로 두기').click()")
    T['D_levelup_back']=pg.evaluate("()=>({mode,title:document.querySelector('#pop h2')?.textContent})")
    pg.evaluate("()=>{close();R.choice=false;R.offers=null;mode='play';R.chestOffers=[9];chestEquip();[...document.querySelectorAll('#pop .card')].find(b=>/연쇄 전극/.test(b.innerText)).click()}")
    T['D_chest']=pg.evaluate(POP)
    pg.evaluate("()=>[...document.querySelectorAll('#pop .swapbar button')].find(b=>b.textContent==='그대로 두기').click()")
    T['D_chest_back']=pg.evaluate("()=>({mode,title:document.querySelector('#pop h2')?.textContent,lv:R.lv.map((v,i)=>v?names[i][0]+v:'').filter(Boolean).join(', ')})")
    T['errors']=errs
    print(json.dumps(T,ensure_ascii=False,indent=1));b.close()
