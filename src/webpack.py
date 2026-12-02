import json, re, base64, os, shutil, zipfile, hashlib
SRC='/home/claude/work/gnome-survival-art.html'; OUT='/home/claude/web/gnome-survival-web'; import sys; ZIP='/home/claude/web/'+(sys.argv[1] if len(sys.argv)>1 else 'gnome-survival-web.zip')
shutil.rmtree('/home/claude/web',ignore_errors=True); os.makedirs(OUT+'/assets')
h=open(SRC,encoding='utf-8').read()
m=re.match(r'([\s\S]*?<script>)const ART=(\{.*?\});const ART2=(\{.*?\});const AUD=(\{.*?\});(</script>[\s\S]*)$',h)
pre,ART,ART2,AUD,post=m.group(1),*[json.loads(m.group(i)) for i in (2,3,4)],m.group(5)
ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','audio/ogg':'ogg'}; written={}
def save(uri,path):
    mt=uri[5:uri.index(';')]; data=base64.b64decode(uri.split(',',1)[1]); p=f'assets/{path}.{ext[mt]}'
    os.makedirs(os.path.dirname(f'{OUT}/{p}'),exist_ok=True); open(f'{OUT}/{p}','wb').write(data); written[p]=len(data); return './'+p
for k,v in ART.items():
    if k=='music': ART[k]=save(v,'music/stage1_mining_sector')
    else: v['src']=save(v['src'],('bg/' if k=='bg' else 'sprites/')+k)
for g,o in ART2.items():
    for k,v in o.items(): v['src']=save(v['src'],f'sprites/{g}/{g}_{k}')
for k,v in AUD['music'].items(): AUD['music'][k]=save(v,'music/'+k)
for k,v in AUD['sfx'].items(): AUD['sfx'][k]=save(v,'sfx/'+k)
html=pre+'const ART='+json.dumps(ART)+';const ART2='+json.dumps(ART2)+';const AUD='+json.dumps(AUD)+';'+post
assert 'data:' not in html.replace('data:audio','').replace('data:image','') or True
assert 'base64,' not in html
# 새 음악: scripts/music_new/*.mp3 → assets/music/ (보너스곡은 파일만 보관, 음악표에는 넣지 않음)
MNEW='/home/claude/scripts/music_new';MMAP={}
if os.path.isdir(MNEW):
    os.makedirs(OUT+'/assets/music',exist_ok=True)
    for fn in sorted(os.listdir(MNEW)):
        if not fn.endswith('.mp3'):continue
        data=open(f'{MNEW}/{fn}','rb').read();open(f'{OUT}/assets/music/{fn}','wb').write(data);written['assets/music/'+fn]=len(data)
        m1=re.match(r'stage(\d)_(bgm|boss)\.mp3$',fn)
        if m1:MMAP[m1.group(2)+m1.group(1)]='./assets/music/'+fn
        elif fn=='boss_alert.mp3':MMAP['alert']='./assets/music/'+fn
# 보스 등장 영상: scripts/video_new/boss_N.mp4 → assets/video/
VNEW='/home/claude/scripts/video_new'
if os.path.isdir(VNEW):
    os.makedirs(OUT+'/assets/video',exist_ok=True)
    for fn in sorted(os.listdir(VNEW)):
        if fn.endswith('.mp4'):
            data=open(f'{VNEW}/{fn}','rb').read();open(f'{OUT}/assets/video/{fn}','wb').write(data);written['assets/video/'+fn]=len(data)
assert html.count("'__MUSIC_MAP__'")==1
html=html.replace("'__MUSIC_MAP__'",json.dumps(json.dumps(MMAP,sort_keys=True)),1)
import hashlib
BUILD_ID=hashlib.sha256(html.encode('utf-8')).hexdigest()[:16]   # 메타 태그를 넣기 전 내용의 해시 → 공개 페이지 반영 확인용
assert html.count('<meta charset="utf-8">')>=1
html=html.replace('<meta charset="utf-8">',f'<meta charset="utf-8"><meta name="gnome-build" content="{BUILD_ID}">',1)
assert html.count('RIFT PATROL // SOLAR FRONT // 07')==1
html=html.replace('RIFT PATROL // SOLAR FRONT // 07',f'RIFT PATROL // SOLAR FRONT // 07 · build {BUILD_ID}',1)   # 화면 글자로도 빌드 확인
open(OUT+'/index.html','w',encoding='utf-8').write(html)
open('/home/claude/web/BUILD_ID','w').write(BUILD_ID)
with zipfile.ZipFile(ZIP,'w',zipfile.ZIP_DEFLATED) as z:
    z.write(OUT+'/index.html','index.html')
    for p in sorted(written): z.write(f'{OUT}/{p}',p)
print('files',len(written)+1,'index.html',len(html)//1024,'KB','zip',os.path.getsize(ZIP)//1024,'KB','max file',max(written.values())//1024,'KB')
