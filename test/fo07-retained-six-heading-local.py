#!/usr/bin/env python3
"""Actual retained Fo07 source/target proof: no PDF render or OCR. Only
owner-local corrections to existing delivered preview, preserving photos,
red/blue boxes, arrows, literal camera stamps, authored headings and link color."""
import hashlib,json,math,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import fitz
D=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
H=lambda b:hashlib.sha256(b).hexdigest()
J=lambda x:H(D(x))
T=lambda x:H(x.encode())
source,receipts,local=map(Path,sys.argv[1:4]);snap=json.loads((local/'source-owner.json').read_text());p=snap['pack'];assert H(source.read_bytes())==p['rawSHA'];own={v['page']:v['rows'] for v in snap['ownership']};r=json.loads((receipts/'receipt.json').read_text());d=fitz.open(source)
heading='應用材料（AMAT）Endura®* 除氣腔室預防保養程序（續）：'
white=(255,255,255);black=(0,0,0);blue=(0,112,192);navy=(0,0,128);yellow=(255,255,0)
FONT='/usr/share/fonts/opentype/noto/NotoSansCJK-{}.ttc'
def font(n,b=False):return ImageFont.truetype(FONT.format('Bold' if b else 'Regular'),n,index=3)
# Actual current photo/source review: native content is not camera date.
camera={4:[(0,16),(1,17),(2,18)],10:[(0,54),(1,55)],11:[],12:[(0,64),(1,65),(2,66)],16:[(0,89),(1,90),(2,91)],17:[(0,94),(1,95),(2,97),(3,96)]}
# Stable page fields derived from actual before/after screenshots and native owners.
fields={
4:{3:(80,138,171,165),4:(189,138,846,182),5:(80,523,170,547),6:(189,522,853,570),7:(356,663,570,721),8:(356,801,570,843),9:(260,237,448,311),10:(255,1160,530,1181)},
10:{3:(80,158,172,182),4:(189,157,845,218),5:(355,314,572,410),6:(92,765,155,794),7:(189,765,870,831),8:(255,1160,530,1181)},
11:{3:(65,195,348,222),4:(356,255,451,278), (5,6):(89,293,836,323),7:(139,322,796,345),8:(92,404,155,433),9:(189,405,811,476),10:(56,618,245,678),11:(657,618,856,715),12:(239,846,699,901),13:(255,1160,530,1181)},
12:{3:(80,138,174,164),4:(189,138,850,201),5:(80,647,174,674),6:(189,647,847,696),7:(53,744,729,771),8:(80,804,174,833),9:(189,804,848,853),10:(355,280,584,336),11:(218,899,436,959),12:(218,1009,278,1031),(13,14):(219,1009,436,1069),15:(255,1160,530,1181)},
16:{3:(80,138,170,164),4:(174,137,848,219),5:(80,571,172,596),6:(189,570,845,614),7:(358,316,568,394),8:(532,799,777,844),9:(255,1160,530,1181)},
17:{3:(80,138,172,164),4:(189,138,850,182),5:(80,474,174,499),6:(189,474,848,515),7:(202,534,750,553),8:(202,557,770,577),9:(80,590,174,616),10:(189,590,848,625),11:(382,270,553,362),12:(325,1042,587,1100),13:(255,1160,530,1181)}}
# The current output already contains the remaining exact targets unchanged.
# New local text only for actual English/semantic defects, preserve literal product names.
# (target, font size, bold, color, background, entire-underline, label-prefix, links)
corr={
4:{4:('使用微濕的 360 號鑽石研磨墊（Diamond ScrubPAD），刷洗除氣加熱器約 4” × 4” 的區域（見圖 8）。',17,False,black,white,False,'',()),7:('圖 9：用 UltraSOLV® 清潔海綿擦去除氣加熱器表面鬆動的殘留物。',15,False,black,white,False,'圖 9：',()),9:('圖 8：使用鑽石研磨墊（Diamond ScrubPAD）刷洗除氣加熱器的一小區域。',14,False,black,white,False,'圖 8：',())},
10:{4:('將 HT4536D-1 360 號鑽石研磨帶（Diamond ScrubBELT®）套在 FTPEN-1 ScrubWRIGHT™ 清潔筆上，再刷洗除氣腔室各處的邊緣與狹窄角落（見圖 31、32、33）。',17,False,black,white,False,'',('HT4536D-1','FTPEN-1')),5:('圖 31、32、33：使用 ScrubWRIGHT™ 清潔筆刷洗除氣腔室各處的邊緣與狹窄區域。',15,False,black,white,False,'圖 31、32、33：',())},
11:{(5,6):('務必在程序的最終擦拭階段使用 HT5790S MiraWIPES® 高纖無塵布，',17,True,blue,white,False,'',('HT5790S',)),7:('以有效清除除氣腔室內造成粒子缺陷的微粒。',18,True,blue,white,False,'',('粒子缺陷',)),10:('圖 34a：完整擦拭除氣腔室後，廠內原有的擦拭布。',15,False,black,white,False,'圖 34a：',())},
12:{4:('刷除除氣腔室各處的製程沉積物後，以異丙醇（IPA）浸透 HT5790S MiraWIPE® 高纖無塵布，將整個腔室擦拭一遍（見圖 35、36、37）。',17,False,black,white,False,'',('HT5790S',)),6:('視需要更換全新的 MiraWIPE® 高纖無塵布，繼續擦拭除氣腔室，直到高纖無塵布無法再去除腔室內的製程薄膜。',17,False,black,white,False,'',()),7:('除氣腔室加熱器冷卻環清潔程序：',20,True,navy,white,True,'',()),10:('圖 35、36、37：使用浸透 IPA 的 MiraWIPE® 高纖無塵布擦遍除氣腔室。',14,False,black,white,False,'圖 35、36、37：',()),11:('圖 38：除氣加熱器的冷卻環放在防護工作台上。',15,False,black,white,False,'圖 38：',()),(13,14):('使用 CushionPAD 防護墊可減少此處所示的大量擦拭布用量。',13,True,black,white,False,'',())},
16:{4:('將一片以 IPA 浸透的 MiraWIPE® 高纖無塵布放在加熱器下方。再將 HT4536DW-1 ScrubBELT® 研磨帶從 FTPEN-1 拆下，以 FTPEN-1 在高纖無塵布上方引導，盡可能擦拭除氣加熱器下方（見圖 51、52）。',17,False,black,white,False,'',('HT4536DW-1','FTPEN-1')),6:('依照 AMAT 建議的冷卻環更換程序，更換除氣腔室的冷卻環（見圖 53）。',17,False,black,white,False,'',())},
17:{4:('務必依照 AMAT 的建議，使用除氣腔室冷卻環對位治具對準冷卻環（見圖 54、55）。',17,False,black,white,False,'',()),6:('冷卻環正確裝回除氣腔室後，使用浸透 IPA 的 MiraWIPE® 高纖無塵布進行最終擦拭。',17,False,black,white,False,'',()),11:('圖 54、55：使用 AMAT 的對位治具，將冷卻環與除氣加熱器對準。',15,False,black,white,False,'圖 54、55：',()),12:('除氣腔室刷洗完成',21,True,black,yellow,False,'',())}}
# In p12 note label sits in its own source column, body text begins next
# to it on line one and spans remaining lines. Move entire coherent label
# and text together as a single source-derived group rather than overlap.
fields[12].pop(12);fields[12].pop((13,14));fields[12][(12,13,14)]=(218,1009,436,1069)
corr[12].pop((13,14));corr[12][(12,13,14)]=('備註：使用 CushionPAD 防護墊，可減少此處的大量擦拭布用量。',14,True,black,white,False,'備註：',())
# Keep link and authored emphasis runs. Break Chinese naturally but don't
# split any ASCII brand, numbers, figure prefix or hyperlinked part label.
import re
def paint(im,rect,s,style):
 _,size,bold,color,bg,underline,prefix,links=style;l,t,r,b=rect
 patch=Image.new('RGB',(r-l,b-t),bg);g=ImageDraw.Draw(patch)
 pattern='|'.join(re.escape(x) for x in sorted(set(links+(prefix,) if prefix else links),key=len,reverse=True) if x)
 token=re.compile(('(?:'+pattern+')|' if pattern else '')+r'[A-Za-z0-9][A-Za-z0-9®™*+./_\-]*|\s+|.',re.S)
 chars=token.findall(s);assert ''.join(chars)==s
 for n in range(size,max(10,size-3)-1,-1):
  lines=[[]];widths=[0.]
  for u in chars:
   f=font(n,bold or u==prefix);w=g.textlength(u,font=f)
   if widths[-1]+w>patch.width-4 and lines[-1]:lines.append([]);widths.append(0.)
   lines[-1].append((u,f,w));widths[-1]+=w
  step=n+3;lead=n+1
  if max(widths)>patch.width-3 or lead+(len(lines)-1)*step+4>patch.height:continue
  ok=True
  for i,line in enumerate(lines):
   x=(patch.width-widths[i])/2 if bg==yellow or (rect[1] in [293,322]) else 1
   y=lead+i*step
   for u,f,w in line:
    q=g.textbbox((x,y),u,font=f,anchor='ls')
    if q[0]<0 or q[1]<0 or q[2]>patch.width or q[3]>patch.height:ok=False;break
    g.text((x,y),u,font=f,fill=blue if u in links else color,anchor='ls')
    if underline or u==prefix or u in links:g.line((x,y+2,x+w,y+2),fill=blue if u in links else color,width=1)
    x+=w
  if ok:im.paste(patch,(l,t));return n,len(lines)
  patch=Image.new('RGB',patch.size,bg);g=ImageDraw.Draw(patch)
 raise AssertionError(('unfit',rect,s))
def safe_box(b):return all(isinstance(x,int) for x in b) and b[0]>=0 and b[1]>=0 and b[2]<=928 and b[3]<=1200 and b[2]>b[0] and b[3]>b[1]
def inter(a,b):return a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3]
result=[]
for page,fs in fields.items():
 pg=d[page-1];ev=r['pageEvidence']['foamtec-07:'+str(page)];raw=p['body'][page-1];oi=p['images'][page-1];bh=ev['originalPNGSHA'];oldh=ev['pngSHA'];bf=receipts/'frames'/(bh+'.png');oldf=receipts/'frames'/(oldh+'.png');assert H(bf.read_bytes())==bh and H(oldf.read_bytes())==oldh
 B=np.asarray(Image.open(bf).convert('RGBA'));P=np.asarray(Image.open(oldf).convert('RGBA'));im=Image.open(oldf).convert('RGB')
 assert B.shape==P.shape==(1200,928,4)
 fs[0]=(610,52,874,77);fs[1]=(53,54,248,77);fs[2]=(53,97,625,124)
 assert re.fullmatch(r'AMAT ENDURA®\* DEGAS CHAMBER PM PROCEDURE ?\(CONT’D\):',raw['lines'][2]) and raw['unresolved'][2] is True
 corr[page][2]=(heading,19,True,black,white,True,'',())
 photos=[]
 for o in pg.get_image_info(xrefs=True):
  xref=o['xref'];l,t,rr,bot=o['bbox'];scale=1200/pg.rect.height;rect=[math.floor(l*scale),math.floor(t*scale),math.ceil(rr*scale),math.ceil(bot*scale)];q=[math.ceil(l*scale+2),math.ceil(t*scale+2),math.floor(rr*scale-2),math.floor(bot*scale-2)];x,y,x1,y1=q;before=B[y:y1,x:x1];after=P[y:y1,x:x1];assert np.array_equal(before,after),(page,xref)
  pix=fitz.Pixmap(d,xref);a=np.frombuffer(pix.samples,dtype=np.uint8).reshape((pix.height,pix.width,pix.n));rgba=np.asarray(Image.fromarray(a[:,:,:3],'RGB').convert('RGBA'));asset=H(rgba.tobytes());photos.append({'assetSHA':asset,'xref':xref,'rect':rect,'interiorPixelBox':q,'sourceCropRGBASHA':H(before.tobytes()),'afterCropRGBASHA':H(after.tobytes()),'changedPixels':0,'role':'preserved-photo-tile','sourceAssetRawSHA':H(d.extract_image(xref)['image'])})
 assert len(photos)==oi['imageReview']['images'];changed=[]
 for i,style in corr[page].items():
  q=fs[i];assert safe_box(q) and not any(inter(q,f['rect']) for f in photos),(page,i,q)
  n,lines=paint(im,q,style[0],style);changed.append({'ordinals':list(i) if isinstance(i,tuple) else [i],'target':style[0],'field':list(q),'fontSize':n,'lineCount':lines})
 out=local/f'foamtec-07-page{page}-final.png';im.save(out);ah=H(out.read_bytes());A=np.asarray(im.convert('RGBA'));delta=np.any(P!=A,axis=2);allowed=np.zeros(delta.shape,bool)
 for c in changed:
  x,y,x1,y1=c['field'];allowed[y:y1,x:x1]=True
 assert np.count_nonzero(delta&~allowed)==0;assert all(np.array_equal(B[f['interiorPixelBox'][1]:f['interiorPixelBox'][3],f['interiorPixelBox'][0]:f['interiorPixelBox'][2]],A[f['interiorPixelBox'][1]:f['interiorPixelBox'][3],f['interiorPixelBox'][0]:f['interiorPixelBox'][2]]) for f in photos)
 # Genuine actual visible source target bands; old vs local target positions.
 groups=[];seen=set();occupied=[]
 for key,region in sorted(fs.items(),key=lambda k:k[0] if isinstance(k[0],int) else k[0][0]):
  ids=(key,) if isinstance(key,int) else key;assert not seen.intersection(ids);seen.update(ids)
  x,y,x1,y1=region;bg=corr[page][key][4] if key in corr[page] else (yellow if page==11 and key==12 else white)
  mask=np.max(np.abs(A[y:y1,x:x1,:3].astype(int)-np.array(bg)),axis=2)>20;yy,xx=np.where(mask);assert len(yy),(page,key)
  ys=sorted(set(map(int,yy)));bands=[[ys[0],ys[0]]]
  for j in ys[1:]:
   if j-bands[-1][1]<=3:bands[-1][1]=j
   else:bands.append([j,j])
  boxes=[];w=[]
  for a,b in bands:
   v=mask[a:b+1];qy,qx=np.where(v);boxx=[x+int(qx.min()),y+a+int(qy.min()),x+int(qx.max())+1,y+a+int(qy.max())+1];l,t,rr,bot=boxx;before=B[t:bot,l:rr];after=A[t:bot,l:rr];ink=int(np.count_nonzero(v));cnt=int(np.count_nonzero(np.any(before!=after,axis=2)))
   if ink<4:continue
   assert not any(inter(boxx,z) for z in occupied) and not any(inter(boxx,z['interiorPixelBox']) for z in photos),(page,key,boxx)
   occupied.append(boxx);boxes.append(boxx);w.append({'originalCropRGBASHA':H(before.tobytes()),'afterCropRGBASHA':H(after.tobytes()),'changedPixels':cnt,'inkPixels':ink})
  s=' '.join(raw['lines'][i] for i in ids);target=corr[page][key][0] if key in corr[page] else ''.join(raw['result'][i] for i in ids)
  assert boxes and (target==s and all(v['changedPixels']==0 for v in w) or target!=s and any(v['changedPixels']>0 for v in w)),(page,key,w)
  members=[{'ordinal':i,'sourceSHA':T(raw['lines'][i]),'sourceLength':len(raw['lines'][i]),'resultSHA':T(raw['result'][i]),'unresolved':raw['unresolved'][i]} for i in ids]
  groups.append({'ordinals':list(ids),'source':s,'sourceSHA':T(s),'logicalSource':s,'logicalSourceSHA':T(s),'target':target,'targetSHA':T(target),'boxes':boxes,'positionProof':'unchanged-actual-native-show' if target==s else 'actual-prior-visible-local-target-ink','positionEvidenceSHA':J({'page':page,'owner':[own[page][i] for i in ids],'source':s,'target':target,'frame':ah,'region':region,'witness':w}),'boxWitnesses':w,'members':members})
 assert seen==set(range(len(raw['lines']))),(page,seen)
 photoByXref={x['xref']:x for x in photos};literal=[]
 for i,xref in camera[page]:
  v=photoByXref[xref];s=oi['lines'][i];assert s==oi['result'][i] and not oi['unresolved'][i]
  l,t,rr,bot=v['interiorPixelBox'];stamp=[l,t+int((bot-t)*.39),l+max(15,int((rr-l)*.12)),bot] if xref==96 else [l+int((rr-l)*.55),bot-max(10,int((bot-t)*.12)),rr,bot];x,y,x1,y1=stamp;originalStamp=B[y:y1,x:x1];afterStamp=A[y:y1,x:x1];assert np.array_equal(originalStamp,afterStamp)
  literal.append({'ordinal':i,'source':s,'sourceSHA':T(s),'resultSHA':T(s),'xref':xref,'assetSHA':v['assetSHA'],'rawAssetSHA':v['sourceAssetRawSHA'],'sourceCropRGBASHA':v['sourceCropRGBASHA'],'afterCropRGBASHA':v['afterCropRGBASHA'],'sourceStampPixelBox':stamp,'sourceStampRGBASHA':H(originalStamp.tobytes()),'afterStampRGBASHA':H(afterStamp.tobytes()),'disposition':'unchanged-camera-date-time-literal','visibleTarget':False,'searchAuthority':False})
 assert len(literal)==oi['imageReview']['labels']
 sourceReview={'page':page,'sourceSHA':p['rawSHA'],'photoOwners':[{'xref':x['xref'],'assetSHA':x['assetSHA'],'rawAssetSHA':x['sourceAssetRawSHA'],'disposition':'actual-photo-with-only-camera-literal-or-no-readable-text'} for x in photos],'cameraLiteralOriginal':literal}
 result.append({'page':page,'basePackageSHA':r['packageSHA'],'oldBodySHA':J(raw),'oldImageSHA':J(oi),'beforeSHA':bh,'afterSHA':ah,'width':928,'height':1200,'sourceMemberCount':len(raw['lines']),'protectedDelta':0,'exteriorDelta':0,'receiptChainSHA':[J(ev),J(own[page]),J(changed),J(sourceReview)],'photos':photos,'groups':groups,'graphics':[],'photoOnly':True,'retrospectiveProofSHA':J(sourceReview),'cameraLiteralOriginal':literal,'sourcePhotoReview':sourceReview['photoOwners']});print(page,'groups',len(groups),'boxes',sum(len(g['boxes']) for g in groups),'photos',len(photos),'literal',len(literal),'delta',int(np.count_nonzero(delta)),file=sys.stderr)
(local/'fo07-six-source-proof.json').write_bytes(D({'schema':'exact-retained-source-derived-searchable-archive-v1','edition':p['rawSHA'],'rawBytes':p['rawBytes'],'recipe':p['recipe'],'sourceCaptureSHA':p['captureSHA'],'nativeSkeletonSHA':p['nativeSkeletonSHA'],'documentPageCount':p['pages'],'basePackageSHA':r['packageSHA'],'sourceOnly':True,'automaticStore':False,'paintAuthority':False,'saveAuthority':False,'pages':result})+b'\n')
