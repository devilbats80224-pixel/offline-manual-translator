#!/usr/bin/env python3
"""Retrospective ordinary visual candidate only; no native/export approval.
Exact original PDF source role and prior real PNGs. Repaint only three
bounded source reading fields on the original source-authored solid backdrop.
No PDF renderer/OCR/model/page regeneration; all other pixels remain exact.
"""
import hashlib,json,sys,math,re
from pathlib import Path
import fitz
import numpy as np
from PIL import Image, ImageDraw, ImageFont
H=lambda b:hashlib.sha256(b).hexdigest()
S=lambda s:' '.join(s.split())
src,frames,out=map(Path,sys.argv[1:4]);out.mkdir(exist_ok=True,parents=True)
root=Path(__file__).resolve().parents[1]
packs=json.loads((root/'src/public-draft-result-pack.json').read_text())
review=json.loads((root/'src/retrospective-photo-reading-fo25-33.json').read_text())['entries']
regular='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
bold='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
def font(size,b=False):return ImageFont.truetype(bold if b else regular,size,index=3)
def color(n):return (n>>16&255,n>>8&255,n&255)
def source_spans(page,box):
 p=fitz.Rect(box)
 return [s for b in page.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans'] if fitz.Rect(s['bbox']).intersects(p)]
def pixel_crop_pdf(q,scale):return fitz.Rect(*(x/scale for x in q))
def palette_check(pixels,bg,inks,known=()):
 unique=np.unique(pixels.reshape(-1,3),axis=0)
 palette=np.array([np.rint((np.array(bg)*(255-a)+np.array(c)*a)/255).astype(int) for c in inks for a in range(256)])
 diff=np.min(np.max(np.abs(unique[:,None,:]-palette[None,:,:]),axis=2),axis=1)
 assert set(map(tuple,unique[diff>1])).issubset(set(map(tuple,known))),('unexpected nonselected ink',unique[diff>1])
 return len(unique)
def draw_runs(im,origin,baseline,runs,center=None):
 d=ImageDraw.Draw(im);widths=[d.textlength(text,font(size,b)) for text,size,b,ink,ul in runs]
 x=float(origin if center is None else center-sum(widths)/2);r=[]
 for (text,size,b,ink,ul),w in zip(runs,widths):
  f=font(size,b);assert 'Noto Sans CJK TC' in f.getname()[0] and f.getmask(text).getbbox() is not None
  box=d.textbbox((x,baseline),text,font=f,anchor='ls')
  assert 0<=box[0]<box[2]<=im.width and 0<=box[1]<box[3]<=im.height,(text,box,im.size)
  d.text((x,baseline),text,font=f,fill=ink,anchor='ls');r.append([text,[int(z) for z in box],list(ink)])
  if ul:
   yy=baseline+2;assert yy+1<im.height;d.rectangle((math.floor(x),yy,math.ceil(x+w)-1,yy+1),fill=ink)
  x+=w
 return r
yellow=(255,255,0);black=(0,0,0);blue=(0,112,192);white=(255,255,255)
records=[]
for n,pno,ids in [(25,7,[13,14]),(33,10,[5,8])]:
 pid=f'foamtec-{n}';p=next(x for x in packs if x['id']==pid);e=next(x for x in review if x['id']==pid and x['page']==pno);body=p['body'][pno-1]
 source=src/(pid+'.pdf');assert H(source.read_bytes())==e['edition']==p['rawSHA']
 d=fitz.open(source);page=d[pno-1];beforePath=frames/(e['originalPNGSHA']+'.png');afterPath=frames/(e['actualOutputPNGSHA']+'.png')
 assert H(beforePath.read_bytes())==e['originalPNGSHA'] and H(afterPath.read_bytes())==e['actualOutputPNGSHA']
 before=Image.open(beforePath).convert('RGB');prior=Image.open(afterPath).convert('RGB');assert before.size==prior.size==(928,1200);scale=prior.height/page.rect.height
 new=prior.copy();proofs=[]
 def crop(q,ordinals,inkroles,bg,known,draw):
  qpdf=pixel_crop_pdf(q,scale);spans=source_spans(page,qpdf)
  actualSource=S(' '.join(s['text'] for s in spans));expected=S(' '.join(body['lines'][i] for i in ordinals));assert actualSource==expected,(actualSource,expected)
  assert set(color(s['color']) for s in spans if s['text'].strip())==set(inkroles)
  # A selected native crop must not intersect any real raster/photo.
  assert all(not qpdf.intersects(fitz.Rect(o['bbox'])) for o in page.get_image_info(hashes=True,xrefs=True))
  if bg==yellow:
   fills=[x for x in page.get_drawings() if x.get('fill') and all(abs(v-w)<1e-6 for v,w in zip(x['fill'],(1,1,0))) and fitz.Rect(x['rect']).contains(qpdf)]
   assert len(fills)==1,'actual solid authored yellow field'
  elif ordinals==[8]:
   fills=[x for x in page.get_drawings() if x.get('fill')== (1.0,1.0,1.0) and fitz.Rect(x['rect']).contains(qpdf)]
   assert len(fills)==1,'actual authored white caption field'
  orig=np.asarray(before.crop(q));old=np.asarray(prior.crop(q));palette_check(orig,bg,inkroles);palette_check(old,bg,inkroles,known)
  assert np.count_nonzero(np.any(orig!=bg,axis=2))>100 and np.count_nonzero(np.any(old!=bg,axis=2))>100
  # The old actual owner crop contains only its text/underline against the
  # exact authenticated authored backdrop. Re-layout in the same field;
  # do not touch adjacent original photo, line, border or translated owner.
  patched=Image.new('RGB',(q[2]-q[0],q[3]-q[1]),bg);runs=draw(patched)
  patch=np.asarray(patched);assert np.count_nonzero(np.any(patch!=bg,axis=2))>100
  new.paste(patched,(q[0],q[1]));proofs.append({'ordinals':ordinals,'source':expected,'targets':[body['result'][i] for i in ordinals],'pixelBox':list(q),'background':list(bg),'sourceColors':[list(x) for x in inkroles],'actualLocalChangedPixels':int(np.count_nonzero(np.any(old!=patch,axis=2))),'inkRuns':runs})
 if n==25:
  q=(110,932,450,1004)
  assert body['result'][13]=='是關鍵步驟，可減少缺陷並' and body['result'][14]=='改善機台復機。'
  def draw25(im):
   return draw_runs(im,0,951-q[1],[('是',20,True,black,False),('關鍵步驟',20,True,black,True),('，可',20,True,black,False)],center=im.width/2)+draw_runs(im,0,975-q[1],[('減少缺陷',20,True,blue,True),('並',20,True,black,False)],center=im.width/2)+draw_runs(im,0,998-q[1],[(body['result'][14],20,True,blue,True)],center=im.width/2)
  crop(q,ids,[black,blue],yellow,[(38,132,161),(42,134,159),(43,135,158),(135,187,88)],draw25)
 else:
  assert body['result'][5]=='啟動擺動式閥門步進馬達，將導引銷縮回（見圖 27）。' and body['result'][8]=='圖 27：擺動式閥門導引銷已縮回。'
  q=(181,170,843,210)
  crop(q,[5],[black],white,[],lambda im:draw_runs(im,191-q[0],194-q[1],[(body['result'][5],18,False,black,False)]))
  q=(520,288,731,345)
  crop(q,[8],[black],white,[],lambda im:draw_runs(im,528-q[0],305-q[1],[('圖 27：',15,True,black,True),('擺動式閥門',15,False,black,False)])+draw_runs(im,528-q[0],324-q[1],[('導引銷已縮回。',15,False,black,False)]))
 P,A=np.asarray(prior),np.asarray(new);changed=np.any(P!=A,axis=2);allow=np.zeros(changed.shape,bool)
 for c in proofs:
  x0,y0,x1,y1=c['pixelBox'];allow[y0:y1,x0:x1]=True
 assert not np.any(changed&~allow),'nonselected source/output changed'
 for o in page.get_image_info(hashes=True,xrefs=True):
  l,t,r,b=o['bbox'];x0,y0,x1,y1=math.ceil(l*scale+2),math.ceil(t*scale+2),math.floor(r*scale-2),math.floor(b*scale-2)
  assert not np.any(changed[y0:y1,x0:x1]),'photo changed'
 path=out/(pid+'-page'+str(pno)+'-local-corrected.png');new.save(path)
 records.append({'id':pid,'page':pno,'edition':e['edition'],'originalPNGSHA':e['originalPNGSHA'],'priorActualOutputSHA':e['actualOutputPNGSHA'],'localCandidateOutputSHA':H(path.read_bytes()),'localCandidateOnly':True,'semanticApproved':False,'paintAuthority':False,'saveAuthority':False,'pageRenders':0,'ocrCalls':0,'modelCalls':0,'outsideChanged':0,'crops':proofs,'totalChanged':int(changed.sum())})
 d.close()
(out/'receipt.json').write_text(json.dumps(records,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(records,ensure_ascii=False))
