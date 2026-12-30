#!/usr/bin/env python3
"""Fo21 cover/package exact actual visible source groups; explicit hidden
source letters and unreadable photo fine print are not fabricated search rows.
The generic reader must recognize the closed source dispositions before use.
"""
import json,hashlib,math,sys
from pathlib import Path
import numpy as np
from PIL import Image
import fitz
D=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).encode();H=lambda b:hashlib.sha256(b).hexdigest();J=lambda x:H(D(x));T=lambda x:H(x.encode())
source=Path(sys.argv[1]);rdir=Path(sys.argv[2]);local=Path(sys.argv[3]);out=Path(sys.argv[4]);snap=json.loads((local/'current-archive-cover-source-owner.json').read_text());p=snap['pack'];assert H(source.read_bytes())==p['rawSHA'];own={x['page']:x['rows'] for x in snap['ownership']};ph={x['page']:x['photos'] for x in snap['photos']};old=json.loads((rdir/'receipt.json').read_text());p1r=json.loads((local.parent/'test/fo21-page1-local-recovery-receipt.json').read_text());p8r=json.loads((local.parent/'test/fo21-package-photo-reading-receipt.json').read_text());d=fitz.open(source)
F={1:{0:[(50,52,260,79)],1:[(585,51,880,79)],2:[(225,325,705,365)],3:[(110,366,825,407)],4:[(403,439,526,466)],5:[(142,465,790,522)],6:[(370,527,560,558)],7:[(98,594,442,617)],8:[(98,618,442,640)],9:[(98,640,442,664)],10:[(454,593,844,666)],11:[(131,680,282,707)],12:[(349,681,847,704)],13:[(349,705,847,732)],14:[(131,747,288,773)],15:[(349,747,847,770)],16:[(349,771,847,819)],17:[(98,834,370,859)],18:[(98,859,565,881)],32:[(170,1154,850,1180)]},8:{0:[(50,52,260,79)],1:[(585,51,880,79)],2:[(80,111,176,139)],3:[(185,109,845,182)],4:[(80,464,176,491)],5:[(186,464,845,570)],6:[(80,994,176,1021)],7:[(186,994,845,1065)],(8,9,10):[(531,299,766,365)],11:[(709,682,871,713)],12:[(170,1154,850,1180)]}}
for i in range(19,30):F[1][i]=[(128,881+(i-19)*21,565,902+(i-19)*21)]
manual={(8,(8,9,10)):'圖 17: UltraSOLV® 無塵泡棉清潔拭子伸入壓力計通道進行清潔。'}
result=[]
for page in [1,8]:
 pg=d[page-1];ev=old['pageEvidence']['foamtec-21:'+str(page)];bh=ev['originalPNGSHA'];bf=rdir/'frames'/(bh+'.png');af=local/('foamtec-21-page1-local-corrected.png' if page==1 else 'foamtec-21-page8-with-package-reading.png');ah=H(af.read_bytes());assert bh==H(bf.read_bytes()) and ah==(p1r['localOutputSHA'] if page==1 else p8r['localCandidateSHA']);B=np.asarray(Image.open(bf).convert('RGBA'));A=np.asarray(Image.open(af).convert('RGBA'));assert B.shape==A.shape==(1200,928,4);raw=p['body'][page-1];image=p['images'][page-1];photos=[];sourcePhotos={}
 for o in ph[page]:
  l,b,r,t=o['box'];s=1200/792;rect=[math.floor(l*s),math.floor((792-t)*s),math.ceil(r*s),math.ceil((792-b)*s)];q=[math.ceil(l*s+2),math.ceil((792-t)*s+2),math.floor(r*s-2),math.floor((792-b)*s-2)];x,y,x1,y1=q;before=B[y:y1,x:x1];after=A[y:y1,x:x1];assert np.array_equal(before,after);id=int(o['ref'].rstrip('R'));v={'assetSHA':o['rgbaSHA'],'xref':id,'rect':rect,'interiorPixelBox':q,'sourceCropRGBASHA':H(before.tobytes()),'afterCropRGBASHA':H(after.tobytes()),'changedPixels':0,'role':'preserved-photo-tile'};photos.append(v);sourcePhotos[id]=v
 assert len(photos)==image['imageReview']['images'];groups=[];graphics=[];occupied=[];seen=set()
 def measured(regions):
  boxes=[];w=[]
  for x,y,x1,y1 in regions:
   mask=np.max(255-A[y:y1,x:x1,:3].astype(int),axis=2)>20;ys,xs=np.where(mask)
   if not len(ys):continue
   lines=sorted(set(map(int,ys)));bands=[[lines[0],lines[0]]]
   for j in lines[1:]:
    if j-bands[-1][1]<=3:bands[-1][1]=j
    else:bands.append([j,j])
   for a,b in bands:
    v=mask[a:b+1];yy,xx=np.where(v);q=[x+int(xx.min()),y+a+int(yy.min()),x+int(xx.max())+1,y+a+int(yy.max())+1];l,t,r,bot=q;before=B[t:bot,l:r];after=A[t:bot,l:r];changed=int(np.count_nonzero(np.any(before!=after,axis=2)));ink=int(np.count_nonzero(v));
    if ink<4:continue
    assert not any(q[0]<r[2] and r[0]<q[2] and q[1]<r[3] and r[1]<q[3] for r in occupied),(page,q,'overlap');assert not any(q[0]<r['interiorPixelBox'][2] and r['interiorPixelBox'][0]<q[2] and q[1]<r['interiorPixelBox'][3] and r['interiorPixelBox'][1]<q[3] for r in photos),(page,q,'photo overlap');occupied.append(q);boxes.append(q);w.append({'originalCropRGBASHA':H(before.tobytes()),'afterCropRGBASHA':H(after.tobytes()),'changedPixels':changed,'inkPixels':ink})
  return boxes,w
 for key,regions in sorted(F[page].items(),key=lambda k:k[0] if isinstance(k[0],int) else k[0][0]):
  ids=(key,) if isinstance(key,int) else key;seen.update(ids);target=manual.get((page,ids),''.join(raw['result'][i] for i in ids));sourceText=' '.join(raw['lines'][i] for i in ids);boxes,w=measured(regions);assert boxes and (target==sourceText and all(q['changedPixels']==0 for q in w) or target!=sourceText and any(q['changedPixels']>0 for q in w)),(page,ids,w);members=[{'ordinal':i,'sourceSHA':T(raw['lines'][i]),'sourceLength':len(raw['lines'][i]),'resultSHA':T(raw['result'][i]),'unresolved':raw['unresolved'][i]} for i in ids];position=J({'page':page,'owners':[own[page][i] for i in ids],'source':sourceText,'target':target,'actualOutputSHA':ah,'fieldWindows':regions,'actualMeasuredBoxes':boxes,'witnesses':w});groups.append({'ordinals':list(ids),'source':sourceText,'sourceSHA':T(sourceText),'logicalSource':sourceText,'logicalSourceSHA':T(sourceText),'target':target,'targetSHA':T(target),'boxes':boxes,'positionProof':'unchanged-actual-native-show' if target==sourceText else 'actual-prior-visible-local-target-ink','positionEvidenceSHA':position,'boxWitnesses':w,'members':members})
 def graphic(sourceText,target,region,rawProof):
  boxes,w=measured([region]);assert boxes and all(x['inkPixels']>=20 and x['changedPixels']>0 for x in w);graphics.append({'source':sourceText,'target':target,'region':list(region),'boxes':boxes,'positionEvidenceSHA':J({'source':sourceText,'target':target,'actualOutputSHA':ah,'sourceImageProof':rawProof,'boxes':boxes,'witness':w}),'changedInkPixels':[x['inkPixels'] for x in w],'afterCropRGBASHA':[x['afterCropRGBASHA'] for x in w]})
 concealed=[];unreadable=[]
 if page==1:
  for s,t,q in [('Foamtec International','豐美國際',(326,254,602,276)),('Wilshire Contamination Control Division','Wilshire 污染管制部',(326,276,602,296)),('cleaning critical surfaces','清潔關鍵表面',(326,296,602,322))]:graphic(s,t,q,p1r['proofs'][-1]);
  trace=next(t for t in pg.get_texttrace() if 'BEFORE' in ''.join(chr(c[0]) for c in t['chars']));assert trace['seqno']==60;chars=[c for c in trace['chars'] if chr(c[0]).isalpha()];assert ''.join(chr(c[0]) for c in chars)=='BEFOREAFTER';paint={i:list(b) for i,(k,b) in enumerate(pg.get_bboxlog()) if k=='fill-image'}
  for i,xref,seq,cs in [(30,114,61,chars[:6]),(31,116,65,chars[6:])]:
   boxes=[list(c[3]) for c in cs];assert all(fitz.Rect(paint[seq]).contains(fitz.Rect(b)) for b in boxes);assert d.extract_image(xref)['ext']=='jpeg';s=raw['lines'][i];assert s==''.join(chr(c[0]) for c in cs);evc={'ordinal':i,'source':s,'sourceSHA':T(s),'sourceLength':len(s),'resultSHA':T(raw['result'][i]),'unresolved':raw['unresolved'][i],'sourceRawOwner':own[page][i],'sourceTextPaintSequence':60,'sourceLetterBoxesPDF':boxes,'opaqueCoverPaintSequence':seq,'opaqueCoverXref':xref,'opaqueCoverAssetSHA':sourcePhotos[xref]['assetSHA'],'opaqueCoverRawJPEGSHA':H(d.extract_image(xref)['image']),'opaqueCoverPDFBox':paint[seq],'opaqueCoverAfterCropRGBASHA':sourcePhotos[xref]['afterCropRGBASHA'],'disposition':'source-text-physically-concealed-by-later-opaque-photo','visibleTarget':False,'searchAuthority':False};evc['positionEvidenceSHA']=J(evc);concealed.append(evc)
  unreadable.append({'xref':115,'assetSHA':sourcePhotos[115]['assetSHA'],'rawJPEGSHA':p1r['kitPhoto']['rawSHA'],'disposition':'original-photo-fine-print-not-reliably-readable','knownReadableProductLabelsBoundToNativeOrdinals':list(range(19,30)),'sourcePhotoPreserved':True,'literalUnknownNotInferred':True})
 else:
  graphic('MiraSWAB; Part No. PT-HT1511FC-10; Desc. 4″ Medium Flexible Oval Tip; Qty. 10/Bag; Lot No.; cleaning critical surfaces','\n'.join(p8r['visibleReading']),tuple(p8r['adjacentCurrentWhiteBox']),p8r);unreadable.append({'xref':72,'assetSHA':sourcePhotos[72]['assetSHA'],'rawJPEGSHA':p8r['imageRawSHA'],'oldImageOrdinal':1,'oldImageSourceSHA':T(image['lines'][1]),'disposition':'original-photo-lot-identifier-and-tiny-print-not-reliably-readable','sourcePhotoPreserved':True,'literalUnknownNotInferred':True})
 assert seen.union(q['ordinal'] for q in concealed)==set(range(len(raw['lines'])));result.append({'page':page,'basePackageSHA':old['packageSHA'],'oldBodySHA':J(raw),'oldImageSHA':J(image),'beforeSHA':bh,'afterSHA':ah,'width':928,'height':1200,'sourceMemberCount':len(raw['lines']),'protectedDelta':0,'exteriorDelta':0,'receiptChainSHA':[J(ev),J(p1r if page==1 else p8r),J(own[page])],'photos':photos,'groups':groups,'graphics':graphics,'concealedSource':concealed,'unreadableOriginalFinePrint':unreadable});print(page,len(groups),len(concealed),len(graphics),sum(len(g['boxes']) for g in groups),len(photos),file=sys.stderr)
out.write_bytes(D({'schema':'exact-retained-source-derived-searchable-archive-v1','edition':p['rawSHA'],'rawBytes':p['rawBytes'],'recipe':p['recipe'],'sourceCaptureSHA':p['captureSHA'],'nativeSkeletonSHA':p['nativeSkeletonSHA'],'documentPageCount':p['pages'],'basePackageSHA':old['packageSHA'],'sourceOnly':True,'automaticStore':False,'paintAuthority':False,'saveAuthority':False,'pages':result})+b'\n');d.close()
