import json
from playwright.sync_api import sync_playwright
NEW='file:///home/claude/work/gnome-survival-art.html'; OLD='file:///home/claude/work/before-view.html'
S='/home/claude/work/shots/'
import os; os.makedirs(S,exist_ok=True)
SEEDB="let __s=12345;Math.random=()=>{__s=(__s*1103515245+12345)%2147483648;return __s/2147483648}"
SCENE="""()=>{close();launch(false);let r=R;r.t=bossT()-0.02;mode='play';step(0.03);step(0.03);mode='frozen';
 const boss=r.foes.find(e=>e.b);r.foes=r.foes.filter(e=>e===boss);
 const P0=r.p;P0.x=0;P0.y=0;r.angle=-Math.PI/2;
 if(boss){boss.x=372;boss.y=-40}
 const add=(t,x,y)=>{spawn3(t);const e=r.foes.at(-1);e.x=x;e.y=y;return e};
 add(0,-140,-70);add(0,-95,95);add(1,150,60);add(2,-240,10);add(0,90,-120);add(1,-300,-150);
 r.haz=[{x:60,y:-90,dx:-40,dy:110,kind:'mage',life:5},{x:-30,y:205,dx:0,dy:-128,life:5},{x:250,y:-30,dx:-128,dy:10,life:5}];
 r.loot=[{x:-60,y:40,k:1},{x:50,y:70,k:9},{x:-20,y:-110,k:0}];
 r.sites=[{id:-1,x:130,y:-150,used:false}];r.lv[0]=6;r.lv[3]=4;r.lv[9]=3;r.rank=11;r.xp=8;r.p.hp=133;r.p.max=180;r.t=9*60+31;
 r.notice='';r.until=0;return {boss:!!boss}}"""
def mobile_ctx(b):
    return b.new_context(viewport={'width':844,'height':390},device_scale_factor=3,is_mobile=True,has_touch=True)
out={}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True)
    errs=[]
    for tag,url in [('before',OLD),('after',NEW)]:
        ctx=mobile_ctx(b);pg=ctx.new_page();pg.on('pageerror',lambda e:errs.append(tag+':'+str(e)))
        pg.add_init_script("localStorage.setItem('gnome.rift.mobile','on')")
        pg.goto(url);pg.wait_for_timeout(700)
        pg.evaluate("()=>document.body.classList.add('mobile')")
        pg.evaluate(SCENE);pg.wait_for_timeout(500)
        pg.screenshot(path=S+f'view_{tag}.png')
        out[tag]=pg.evaluate("()=>({canvas:[$('space').width,$('space').height],css:[Math.round($('space').getBoundingClientRect().width),Math.round($('space').getBoundingClientRect().height)],zoom:typeof viewPref==='function'?viewPref():'n/a',mbar:[...document.querySelectorAll('#mbar button')].filter(x=>x.offsetParent).map(x=>x.textContent)})")
        if tag=='after':
            for v in ['base','bigger']:
                pg.evaluate(f"()=>setViewPref('{v}')");pg.wait_for_timeout(250);pg.screenshot(path=S+f'view_after_{v}.png')
            pg.evaluate("()=>setViewPref('big')")
            # 사용 중 일시정지 창
            pg.evaluate("()=>{mode='play';pause()}");pg.wait_for_timeout(250);pg.screenshot(path=S+'view_after_pause.png')
            out['pause_buttons']=pg.evaluate("()=>[...document.querySelectorAll('#dlg button')].map(b=>b.textContent)")
            pg.evaluate("()=>{const b=[...document.querySelectorAll('#dlg button')].find(b=>b.textContent.startsWith('전투 화면 크기'));b.click();return viewPref()}")
            out['pause_cycle']=pg.evaluate("()=>[viewPref(),[...document.querySelectorAll('#dlg button')].find(b=>b.textContent.startsWith('전투 화면 크기')).textContent]")
            pg.evaluate("()=>setViewPref('big')")
        ctx.close()
    # PC: 기존 크기 유지
    pg=b.new_page(viewport={'width':1100,'height':900});pg.goto(NEW);pg.wait_for_timeout(500)
    pg.evaluate(SCENE);pg.wait_for_timeout(300)
    out['pc']=pg.evaluate("()=>({mobile:document.body.classList.contains('mobile'),zoom:viewPref(),VZ,canvas:[$('space').width,$('space').height]})")
    pg.screenshot(path=S+'view_pc.png')
    # 설정 화면
    pg.evaluate("()=>{close();R=null;mode='home';home();settingsMenu()}");pg.wait_for_timeout(200)
    out['settings_text']=pg.locator('#dlg').inner_text().replace('\n',' | ')
    pg.locator('#dlg').screenshot(path=S+'settings.png')
    # 판정 불변: 같은 난수열로 2400프레임(40초) 진행 → 이전/새 빌드 결과 비교 (모바일 + 크게, 매 프레임 그리기 포함)
    def sim(url,mob,zoom):
        ctx=b.new_context(viewport={'width':844,'height':390},is_mobile=mob,has_touch=mob);p=ctx.new_page()
        if mob:p.add_init_script("localStorage.setItem('gnome.rift.mobile','on')")
        p.goto(url);p.wait_for_timeout(500)
        if zoom:p.evaluate(f"()=>setViewPref('{zoom}')")
        r=p.evaluate("()=>{"+SEEDB+";close();launch(false);R.p.inv=1e9;let lo=[];for(let i=0;i<2400;i++){keys.clear();if(i%300<150)keys.add('ArrowLeft');else keys.add('ArrowUp');step(1/60);draw();}"
                     "return {t:+R.t.toFixed(3),kills:R.kills,hp:R.p.hp,px:+R.p.x.toFixed(3),py:+R.p.y.toFixed(3),foes:R.foes.length,sum:+R.foes.reduce((a,e)=>a+e.x+e.y+e.hp,0).toFixed(2),xp:R.xp,rank:R.rank,haz:R.haz.length,lv:R.lv.join('')}}")
        ctx.close();return r
    out['sim_before_mobile']=sim(OLD,True,None)
    out['sim_after_mobile_big']=sim(NEW,True,'big')
    out['sim_after_mobile_bigger']=sim(NEW,True,'bigger')
    out['sim_identical']=out['sim_before_mobile']==out['sim_after_mobile_big']==out['sim_after_mobile_bigger']
    # 화면 밖 보스 탄: 확대 후 '보이거나 가장자리 화살표가 뜬 시점'이 예전(기본 크기)에 보이던 시점보다 늦지 않은지
    ctx=b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True);p=ctx.new_page()
    p.add_init_script("localStorage.setItem('gnome.rift.mobile','on')");p.goto(NEW);p.wait_for_timeout(500)
    for z in ['big','bigger']:
        res=p.evaluate("""z=>{setViewPref(z);"""+SEEDB+""";close();launch(false);R.p.inv=1e9;R.lv.fill(0);R.lv[1]=1;R.t=bossT()-0.01;mode='play';
          const ZZ=VIEW_Z[z],seen=new Map();let t=0,hits=[],marked=0,orig=0;
          for(let i=0;i<60*90;i++){keys.clear();keys.add(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'][Math.floor(i/240)%4]);step(1/60);t+=1/60;if(mode!=='play'){mode='play'}
            const p=R.p,hw=W/2/ZZ-8,hh=H/2/ZZ-8,ow=W/2+40,oh=H/2+40;
            for(const v of R.haz){const sx=v.x-p.x,sy=v.y-p.y;let s=seen.get(v);if(!s){s={};seen.set(v,s)}
              const visNew=Math.abs(sx)<hw&&Math.abs(sy)<hh,markNew=!visNew&&Math.abs(sx)<=ow&&Math.abs(sy)<=oh,visOld=Math.abs(sx)<W/2&&Math.abs(sy)<H/2;
              if((visNew||markNew)&&s.n==null)s.n=t;if(visOld&&s.o==null)s.o=t;if(Math.hypot(sx,sy)<28&&s.h==null){s.h=t;hits.push(s)}}
            R.foes.forEach(e=>{if(e.b)e.hp=Math.max(e.hp,e.max*.6)})}
          const lead=hits.filter(s=>s.o!=null).map(s=>({n:s.h-(s.n??s.h),o:s.h-s.o}));
          return {zoom:ZZ,bossShotsReachingPlayer:hits.length,minLeadNew:Math.min(...lead.map(x=>x.n)).toFixed(2),minLeadOld:Math.min(...lead.map(x=>x.o)).toFixed(2),worse:lead.filter(x=>x.n+1e-9<x.o).length}}""",z)
        out['offscreen_'+z]=res
    # 실제 그리기: 화면 밖 보스·탄에 가장자리 화살표가 그려지는지 (픽셀 확인)
    ctx.close()
    print(json.dumps(out,ensure_ascii=False,indent=1));print('errors',errs);b.close()
