#!/usr/bin/env python3
"""Exact retained ordinary visual readback: source-owned white field correction only.
No source page rendering, OCR, model, export, approval or native receipt.
"""
import hashlib,json,sys,math
from pathlib import Path
import fitz, numpy as np
from PIL import Image,ImageDraw,ImageFont
H=lambda b:hashlib.sha256(b).hexdigest()
S=lambda s:' '.join(s.split())
source,frames14,frames21,out=map(Path,sys.argv[1:5]);out.mkdir(exist_ok=True,parents=True)
packs=json.loads((Path(__file__).resolve().parents[1]/'src/public-draft-result-pack.json').read_text())
white=(255,255,255);black=(0,0,0);red=(255,0,0)
fonts={'regular':'/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','bold':'/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'}
def font(size,bold=False):return ImageFont.truetype(fonts['bold' if bold else 'regular'],size,index=3)
def draw_lines(im,lines):
 d=ImageDraw.Draw(im);result=[]
 for x,y,runs in lines:
  for text,size,bold,ink,under in runs:
   f=font(size,bold);assert 'Noto Sans CJK TC' in f.getname()[0]
   box=d.textbbox((x,y),text,font=f,anchor='ls');assert 0<=box[0]<box[2]<=im.width and 0<=box[1]<box[3]<=im.height,(text,box,im.size)
   d.text((x,y),text,font=f,fill=ink,anchor='ls');width=d.textlength(text,font=f)
   if under:assert y+3<=im.height;d.rectangle((math.floor(x),y+2,math.ceil(x+width)-1,y+3),fill=ink)
   result.append({'text':text,'box':[int(a) for a in box],'color':list(ink),'bold':bold,'underlined':under});x+=width
 return result
specs=[('foamtec-21',2,'009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73',frames14,'c87e7d330f6e596b43f070ae4f2da78d337fd03169b24f70b54a411b1b51a1f0','f90dacdd69ea2ac17afe557131a3ce96b7ed9470605be42fc18ce481ffbf78ad'),('foamtec-21',5,'009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73',frames14,'dda9445ca86817c118bdd028dc865c2a29041d033a993016a440415a83f326bf','d4a046f59e83628efbc3b3be5e6790231045cc68b3c8dd5419c8d087bc6ab04b'),('foamtec-18',3,'5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931',frames21,'be66ba5fac77303cde2caeb22c1da76660f392d3f3abf1682c45483872493ce5','1ef8e27395bf41718689d2e5056d8edd67f7492cd715c96f437a21400b2620ad')]
records=[]
for id,pno,edition,frames,bh,ah in specs:
 p=next(x for x in packs if x['id']==id);body=p['body'][pno-1];pdf=source/(id+'.pdf');assert H(pdf.read_bytes())==edition==p['rawSHA'];d=fitz.open(pdf);page=d[pno-1]
 bp=frames/(bh+'.png');ap=frames/(ah+'.png');assert H(bp.read_bytes())==bh and H(ap.read_bytes())==ah
 before=Image.open(bp).convert('RGB');prior=Image.open(ap).convert('RGB');assert before.size==prior.size==(928,1200);scale=prior.height/page.rect.height
 new=prior.copy();crops=[]
 def crop(q,ordinal,ink,lines):
  actualrect=fitz.Rect(*[x/scale for x in q]);spans=[s for b in page.get_text('dict')['blocks'] if 'lines'in b for l in b['lines'] for s in l['spans'] if fitz.Rect(s['bbox']).intersects(actualrect)]
  selected=S(' '.join(s['text'] for s in spans));assert selected==S(body['lines'][ordinal]),(selected,body['lines'][ordinal]);assert set(s['color'] for s in spans if s['text'].strip())=={ink[0]*65536+ink[1]*256+ink[2]}
  assert not any(actualrect.intersects(fitz.Rect(o['bbox'])) for o in page.get_image_info(xrefs=True))
  for im in [before,prior]:
   pix=np.asarray(im.crop(q));assert np.count_nonzero(np.any(pix!=white,axis=2))>100;assert np.all(pix[:,:,1]==pix[:,:,2]);assert np.all(pix[:,:,0]==(255 if ink==red else pix[:,:,1]))
  patch=Image.new('RGB',(q[2]-q[0],q[3]-q[1]),white);runs=draw_lines(patch,lines);assert ''.join(r['text'] for r in runs)==body['result'][ordinal].replace('\n','');changed=np.any(np.asarray(prior.crop(q))!=np.asarray(patch),axis=2);assert changed.sum()>100
  new.paste(patch,(q[0],q[1]));crops.append({'ordinal':ordinal,'source':selected,'target':body['result'][ordinal],'pixelBox':list(q),'color':list(ink),'actualLocalChangedPixels':int(changed.sum()),'sourceFonts':sorted(set(s['font'] for s in spans if s['text'].strip())),'inkRuns':runs})
 if (id,pno)==('foamtec-21',2):
  crop((186,860,845,902),9,black,[(5,20,[(body['result'][9],18,False,black,False)])])
 elif (id,pno)==('foamtec-21',5):
  crop((664,835,835,903),13,black,[(8,20,[('內側輪緣',17,True,black,False)]),(8,40,[('外側輪緣',17,True,black,False)]),(8,60,[('內部',17,True,black,False)])])
  crop((203,332,395,393),15,black,[(6,17,[('圖14：',15,True,black,True),('沉積物',15,False,black,False)]),(6,36,[('可能堆積的區域。',15,False,black,False)])])
 else:
  crop((136,280,450,365),6,red,[(6,21,[('此步驟可',18,True,red,False),('完全省去',18,True,red,True)]),(6,43,[('深度清潔（SUPER CLEAN）',18,True,red,False)]),(6,65,[('刷洗階段所需使用的',18,True,red,False),('擦拭布',18,True,red,True),('。',18,True,red,False)])])
 changed=np.any(np.asarray(prior)!=np.asarray(new),axis=2);allow=np.zeros(changed.shape,bool)
 for c in crops:
  x0,y0,x1,y1=c['pixelBox'];allow[y0:y1,x0:x1]=True
 assert not np.any(changed&~allow)
 for o in page.get_image_info(xrefs=True):
  l,t,r,b=o['bbox'];x0,y0,x1,y1=math.floor(l*scale),math.floor(t*scale),math.ceil(r*scale),math.ceil(b*scale)
  assert not np.any(changed[y0:y1,x0:x1])
 path=out/(id+'-page'+str(pno)+'-local-corrected.png');new.save(path);records.append({'id':id,'page':pno,'edition':edition,'originalPNGSHA':bh,'priorActualOutputSHA':ah,'localCandidateOutputSHA':H(path.read_bytes()),'localCandidateOnly':True,'semanticApproved':False,'paintAuthority':False,'saveAuthority':False,'pageRenders':0,'ocrCalls':0,'modelCalls':0,'outsideChanged':0,'crops':crops,'totalChanged':int(changed.sum())});d.close()
(out/'receipt.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n');print(json.dumps(records,ensure_ascii=False))
