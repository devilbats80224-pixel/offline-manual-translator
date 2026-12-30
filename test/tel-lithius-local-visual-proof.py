#!/usr/bin/env python3
"""Source-owned bounded local correction proof; exact retained preview frames only."""
import json,sys,hashlib,re,math
from pathlib import Path
import fitz,numpy as np
from PIL import Image,ImageDraw,ImageFont
H=lambda b:hashlib.sha256(b).hexdigest()
S=lambda s:' '.join(s.replace('∑','•').split())
source,frames,out=map(Path,sys.argv[1:4]);out.mkdir(exist_ok=True,parents=True)
repo=Path(__file__).resolve().parents[1]
pack=next(x for x in json.loads((repo/'src/public-draft-result-pack.json').read_text()) if x['id']=='tel-lithius-pm')
assert H(source.read_bytes())==pack['rawSHA']
doc=fitz.open(source)
pairs={2:('cbf92b117e1e68949b2475d45584171ce92f41f0a9bf12df19beedd26eff0cf7','f45cea4f76abb98da54f4decda219c0969f3ca784b4d0eabc707a1672e3f67ef'),6:('f3dea9cb925d8bb61ae8be9d9834a5644328d7907d5360f430506c6b955cc434','b228947a0f3f06f0d5838a2e849a4d1dd3dfec82f21227425faf8688ffd30cf8'),8:('0c511e828550d8a62d39865ec35aa0d111c57a7f1f25a9924a9edd1bc01601d2','bbcfeacf0bf2fd10962b861a563b13b9fe0eaa58f62557b116c7a767851346da'),9:('e57c57cf9acf9bc87182fd3454e49ee33f93870102bb5a05cc2bff0613552c81','1d7c3a733b29a9b68993c1138b2bd2082195a19d4c26d60d95ab7d5739d8d16d')}
font='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
def f(n):return ImageFont.truetype(font,n,index=3)
records=[]
for n,(beforeSHA,afterSHA) in pairs.items():
 beforePath,priorPath=[frames/(v+'.png') for v in (beforeSHA,afterSHA)]
 assert H(beforePath.read_bytes())==beforeSHA and H(priorPath.read_bytes())==afterSHA
 before=Image.open(beforePath).convert('RGB');prior=Image.open(priorPath).convert('RGB');assert before.size==prior.size==(928,1200)
 new=prior.copy();page=doc[n-1];sc=1200/page.rect.height;b=pack['body'][n-1];proofs=[]
 def crop(q,inds,lines,size,step):
  qr=fitz.Rect(*(x/sc for x in q));sp=[s for block in page.get_text('dict')['blocks'] if 'lines' in block for l in block['lines'] for s in l['spans'] if s['text'].strip() and fitz.Rect(s['bbox']).intersects(qr)]
  actual=S(' '.join(s['text'] for s in sp));expected=S(' '.join(b['lines'][i] for i in inds))
  # PDF source splits trademark and adjacent punctuation across authored glyphs.
  norm=lambda s:re.sub(r'\s+','',s)
  assert norm(actual)==norm(expected),(n,inds,actual,expected)
  assert all(s['color']==0 for s in sp)
  assert all(not qr.intersects(fitz.Rect(i['bbox'])) for i in page.get_image_info(xrefs=True))
  orig=np.asarray(before.crop(q));old=np.asarray(prior.crop(q))
  for a in (orig,old):
   assert np.all(a[:,:,0]==a[:,:,1]) and np.all(a[:,:,1]==a[:,:,2]),(n,inds,'nontext colored pixels')
   assert np.count_nonzero(a[:,:,0]<200)>50,(n,inds,'no visible selected glyphs')
  patch=Image.new('RGB',(q[2]-q[0],q[3]-q[1]),'white');d=ImageDraw.Draw(patch)
  bound=[]
  for k,line in enumerate(lines):
   font=f(size);assert 'Noto Sans CJK TC' in font.getname()[0]
   pos=(3,step*(k+1)-2);r=d.textbbox(pos,line,font=font,anchor='ls');assert r[0]>=0 and r[1]>=0 and r[2]<=patch.width and r[3]<=patch.height,(n,inds,line,r,patch.size)
   d.text(pos,line,font=font,fill='black',anchor='ls');bound.append(r)
  new.paste(patch,q[:2]);proofs.append({'ordinals':inds,'pixelBox':q,'sourceSHA':[H(b['lines'][i].encode()) for i in inds],'targetLines':lines,'textBounds':bound})
 if n==2:
  crop((135,193,568,322),[5],b['result'][5].splitlines(),14,20)
  crop((351,965,575,1013),[10],['圖 4：TEL Lithius Track PRA','晶圓搬運機械手臂。'],13,18)
  # Actual readable original physical package identity. Preserve package
  # image and unreadable fine print; add a nearby source-bound reading only.
  photo=doc.extract_image(61);assert H(photo['image'])=='3da2345b672887be80640910051b1db86ea36ffee0bde816f5f0753a51018972'
  q=(580,366,850,391);assert np.all(np.asarray(before.crop(q))==255) and np.all(np.asarray(prior.crop(q))==255)
  qr=fitz.Rect(*(x/sc for x in q));assert all(not qr.intersects(fitz.Rect(v['bbox'])) for v in page.get_image_info(xrefs=True))
  patch=Image.new('RGB',(q[2]-q[0],q[3]-q[1]),'white');dd=ImageDraw.Draw(patch);note='豐美國際｜MiraWIPE® 高纖無塵布';r=dd.textbbox((3,17),note,font=f(14),anchor='ls');assert 0<=r[0]<r[2]<=patch.width and 0<=r[1]<r[3]<=patch.height
  dd.text((3,17),note,font=f(14),fill='#1c3746',anchor='ls');new.paste(patch,q[:2]);proofs.append({'ordinals':[],'pixelBox':q,'sourceGraphicXref':61,'sourceGraphicSHA':H(photo['image']),'sourceReading':['Foamtec International','MiraWIPE® Wipes'],'targetLines':[note],'textBounds':[r],'sourceOnly':True,'unreadableFinePrintPreserved':True})

 if n==6:
  crop((175,126,780,153),[5],[b['result'][5]],16,19)
  crop((198,984,389,1035),[12],['圖 15：顯影槽總成上的','顯影液殘留物。'],14,18)
  crop((538,984,761,1044),[13],['圖 16：用 MiraWIPE 高纖無塵布','搭配去離子水，即可輕鬆清除','顯影槽總成上的顯影液殘留物。'],12,18)
 if n==8:
  crop((175,145,770,172),[5],[b['result'][5]],16,19)
  crop((175,419,820,447),[7],[b['result'][7]],16,19)
  crop((508,589,745,635),[15],['圖 23：小心將顯影槽總成','裝回顯影模組原位。'],14,19)
  crop((179,897,420,959),[16],['圖 24：用去離子水稍微沾濕的','MiraWIPE 高纖無塵布，輕輕','擦拭晶圓吸盤表面。'],13,18)
  crop((175,1029,855,1075),[11,12,13],['將顯影模組恢復至正常運作狀態，','並對其餘顯影模組重複步驟 1–9。'],16,20)
 if n==9:crop((362,314,558,374),[10,11],['圖 25：TEL Lithius','Cleantrack 烘烤爐','堆疊模組。'],14,18)
 a,z=np.asarray(prior),np.asarray(new);delta=np.any(a!=z,axis=2);allowed=np.zeros(delta.shape,bool)
 for x in proofs:
  x0,y0,x1,y1=x['pixelBox'];allowed[y0:y1,x0:x1]=True
 assert not np.any(delta&~allowed)
 for i in page.get_image_info(xrefs=True):
  l,t,r,b=i['bbox'];assert not np.any(delta[max(0,math.floor(t*sc)):math.ceil(b*sc),max(0,math.floor(l*sc)):math.ceil(r*sc)])
 p=out/f'tel-lithius-p{n}-local-corrected.png';new.save(p)
 records.append({'page':n,'sourceSHA':pack['rawSHA'],'originalPNGSHA':beforeSHA,'priorActualOutputSHA':afterSHA,'localOutputSHA':H(p.read_bytes()),'changedPixels':int(delta.sum()),'outsideChanged':0,'photoChanged':0,'crops':proofs,'semanticApproved':False,'paintAuthority':False,'saveAuthority':False})
(out/'local-proof.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
print(json.dumps([{k:r[k] for k in ('page','localOutputSHA','changedPixels','outsideChanged','photoChanged')} for r in records]))
