#!/usr/bin/env python3
"""Source-derived searchable records from real retained local visual candidates.
Human-checked actual target fields below bound measured RGB ink, not native
source boxes. Exact current PDF.js raw owners and immutable prior frame/crop
receipts are bound; no source rerender, OCR, model or Save authority.
"""
import json,hashlib,math,sys
from pathlib import Path
import numpy as np
from PIL import Image
D=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
H=lambda b:hashlib.sha256(b).hexdigest()
J=lambda x:H(D(x));T=lambda x:H(x.encode())
root=Path(sys.argv[1]);sourceOwner=Path(sys.argv[2]);catalogRoot=Path(sys.argv[3]);out=Path(sys.argv[4]);snapshot=json.loads(sourceOwner.read_text());p=snapshot['pack'];owner={x['page']:x['rows'] for x in snapshot['ownership']};old=json.loads((root/'receipt.json').read_text());local=root.parent/'fo16-private-visual-xZBpyD'/'fo21-local-page-recovery'/'fo21-local-receipts';assert local.exists(),local
p5=local.parent.parent/'retrospective-fo18-21-semantics'/'local-visual-proof'/'foamtec-21-page5-local-corrected.png';localReceipts=json.loads((local/'receipt.json').read_text());lr={x['page']:x for x in localReceipts};p5receipt=json.loads((p5.parent/'receipt.json').read_text());pr5=next(x for x in p5receipt if x['id']=='foamtec-21' and x['page']==5)
# Actual visible field windows measured against reviewed finished page PNGs;
# rectangles below are not returned as placement boxes. Pixel bands inside
# them are individually measured to locate actual visible target ink.
F={
2:{0:[(50,52,260,79)],1:[(585,51,880,79)],2:[(50,94,850,121)],3:[(173,181,759,231)],4:[(80,248,176,276)],5:[(186,247,844,295),(186,295,495,319)],6:[(80,545,176,573)],7:[(186,545,842,596)],8:[(80,860,176,886)],9:[(186,860,845,902)],10:[(354,1023,544,1081)],(11,12):[(218,442,410,501)],13:[(353,709,548,769)],14:[(170,1154,850,1180)]},
3:{0:[(50,52,260,79)],1:[(585,51,880,79)],2:[(50,94,850,121)],3:[(80,133,176,161)],4:[(185,133,842,164)],5:[(80,192,176,220)],6:[(185,190,844,244)],7:[(80,486,176,514)],8:[(186,485,847,533)],9:[(80,545,176,574)],10:[(186,546,847,592)],11:[(80,820,176,848)],12:[(185,820,844,869)],13:[(531,358,724,426)],14:[(244,709,436,780)],15:[(571,990,766,1062)]},
4:{0:[(50,52,260,79)],1:[(585,51,880,79)],2:[(50,94,850,121)],3:[(80,133,176,161)],4:[(186,135,845,179)],5:[(80,192,176,220)],6:[(185,190,844,242)],7:[(80,251,176,279)],8:[(185,251,844,299)],9:[(80,310,176,338)],10:[(185,309,844,361)],11:[(80,683,176,710)],12:[(185,682,844,733)],13:[(80,1015,176,1044)],14:[(185,1015,844,1067)],15:[(107,586,302,631)],16:[(352,586,572,631)],17:[(625,586,820,631)],18:[(352,774,574,825)],19:[(352,911,574,960)]},
5:{0:[(50,52,260,79)],1:[(585,51,880,79)],2:[(50,94,850,121)],3:[(80,133,176,161)],4:[(185,133,844,202)],5:[(80,486,176,514)],6:[(185,486,844,551)],7:[(80,584,176,612)],8:[(185,584,844,632)],9:[(80,984,176,1012)],10:[(185,984,844,1033)],11:[(666,782,861,829)],12:[(66,755,261,829)],13:[(664,835,835,903)],14:[(67,836,246,867)],15:[(203,332,395,393)]},
6:{0:[(50,52,260,79)],1:[(585,51,880,79)],2:[(50,94,850,121)],3:[(80,153,176,181)],4:[(186,153,845,181)],5:[(80,212,176,240)],6:[(185,212,845,262)],7:[(80,290,176,318)],8:[(186,291,845,358)],9:[(367,407,557,438)],(10,11):[(99,448,854,553)],12:[(80,628,176,657)],13:[(185,628,845,715)],14:[(80,746,176,774)],15:[(186,746,845,793)]},
7:{0:[(50,52,260,79)],1:[(585,51,880,79)],2:[(225,751,745,807)],3:[(50,90,850,119)],4:[(368,150,557,180)],(5,6):[(92,190,867,296)],7:[(98,330,176,357)],8:[(185,330,845,426)],9:[(80,853,176,881)],10:[(185,853,845,902)],11:[(80,931,176,959)],12:[(186,932,845,1018)],13:[(50,1088,747,1118)],14:[(98,530,293,590)],15:[(676,512,867,607)]}}
# The two source split fields are joined only where the independently
# corrected actual after image contains the complete whole target.
manual={(2,(11,12)):'圖 1：XGEN 腔室已準備進行濕式刷洗保養（PM）。'}
# Use exact direct source image catalog raw RGBA hashes and native PDF
# image footprint. Existing original/after proof binds every raster.
catalog={}
for name in ['retrospective-photo-reading-fo28-remaining.json','retrospective-photo-reading-fo21.json']:
 for e in json.loads((catalogRoot/name).read_text())['entries']:
  if e['id']=='foamtec-21':catalog[e['page']]=e
records=[]
for page in range(2,8):
 ev=old['pageEvidence']['foamtec-21:'+str(page)];bh=ev['originalPNGSHA'];baseP=root/'frames'/(bh+'.png');startP=root/'frames'/(ev['pngSHA']+'.png');endP=p5 if page==5 else local/('foamtec-21-page'+str(page)+'-local-corrected.png');afterSHA=H(endP.read_bytes());assert H(baseP.read_bytes())==bh and H(startP.read_bytes())==ev['pngSHA'];assert afterSHA==(pr5['localCandidateOutputSHA'] if page==5 else lr[page]['localOutputSHA'])
 before=np.asarray(Image.open(baseP).convert('RGBA'));after=np.asarray(Image.open(endP).convert('RGBA'));assert before.shape==after.shape==(1200,928,4);raw=p['body'][page-1];image=p['images'][page-1];photos=[]
 for o in catalog.get(page,{}).get('objects',[]):
  l,b,r,t=o['box'];s=1200/792;rect=[max(0,math.floor(l*s)),max(0,math.floor((792-t)*s)),min(928,math.ceil(r*s)),min(1200,math.ceil((792-b)*s))];q=[math.ceil(l*s+2),math.ceil((792-t)*s+2),math.floor(r*s-2),math.floor((792-b)*s-2)];x,y,x1,y1=q;assert x1>x and y1>y;A=before[y:y1,x:x1];B=after[y:y1,x:x1];assert np.array_equal(A,B),(page,o['ref']);photos.append({'assetSHA':o['rgbaSHA'],'xref':int(o['ref'].rstrip('R')),'rect':rect,'interiorPixelBox':q,'sourceCropRGBASHA':H(A.tobytes()),'afterCropRGBASHA':H(B.tobytes()),'changedPixels':0,'role':'preserved-photo-tile'})
 assert len(photos)==image['imageReview']['images'],(page,len(photos),image['imageReview']['images']);assert image['imageReview']['labels']==0 and not any(image['unresolved']);groups=[];seen=set();occupied=[]
 for key,regions in sorted(F[page].items(),key=lambda x:x[0] if isinstance(x[0],int) else x[0][0]):
  ids=(key,) if isinstance(key,int) else key;assert not any(i in seen for i in ids);seen.update(ids);target=manual.get((page,ids),''.join(raw['result'][i] for i in ids));source=' '.join(raw['lines'][i] for i in ids);boxes=[];witness=[];bg=np.array([255,255,0] if (page,ids)==(7,(2,)) else [255,255,255]);rawProof=[owner[page][i] for i in ids];assert all(x['source']==raw['lines'][i] and x['role']=='native-extraction-source-items-only' for i,x in zip(ids,rawProof))
  for x,y,x1,y1 in regions:
   A=after[y:y1,x:x1,:3];mask=np.max(np.abs(A.astype(int)-bg),axis=2)>20;ys,xs=np.where(mask)
   if len(ys)<2:continue
   # Group actual target ink by measured row bands. Each field window was
   # visually assigned to one native owner; actual target bbox may be
   # narrower/wider and have a different line count than source geometry.
   lines=sorted(set(map(int,ys)));bands=[[lines[0],lines[0]]]
   for j in lines[1:]:
    if j-bands[-1][1]<=3:bands[-1][1]=j
    else:bands.append([j,j])
   for a,b in bands:
    qv=mask[a:b+1];yy,xx=np.where(qv);q=[x+int(xx.min()),y+a+int(yy.min()),x+int(xx.max())+1,y+a+int(yy.max())+1];qx,qy,qr,qb=q;B=before[qy:qb,qx:qr];C=after[qy:qb,qx:qr];changed=int(np.count_nonzero(np.any(B!=C,axis=2)));ink=int(np.count_nonzero(qv));
    if ink<4:continue
    assert not any(q[0]<r[2] and r[0]<q[2] and q[1]<r[3] and r[1]<q[3] for r in occupied),(page,ids,q,'overlap');assert not any(q[0]<r['interiorPixelBox'][2] and r['interiorPixelBox'][0]<q[2] and q[1]<r['interiorPixelBox'][3] and r['interiorPixelBox'][1]<q[3] for r in photos),(page,ids,q,'photo overlap')
    occupied.append(q);boxes.append(q);witness.append({'originalCropRGBASHA':H(B.tobytes()),'afterCropRGBASHA':H(C.tobytes()),'changedPixels':changed,'inkPixels':ink})
  assert boxes and (target==source and all(w['changedPixels']==0 for w in witness) or target!=source and any(w['changedPixels']>0 for w in witness)),(page,ids,target,source,boxes,witness)
  evidence={'page':page,'owners':rawProof,'source':source,'target':target,'actualOutputSHA':afterSHA,'fieldWindows':[list(r) for r in regions],'actualMeasuredBoxes':boxes,'witnesses':witness};repair=pr5 if page==5 else lr[page];position='unchanged-actual-native-show' if target==source else 'actual-prior-visible-local-target-ink' if any(set(c.get('ordinals',[c.get('ordinal')]))&set(ids) for c in repair.get('crops',[])) else 'actual-prior-mounted-target-ink-band'
  groups.append({'ordinals':list(ids),'source':source,'sourceSHA':T(source),'logicalSource':source,'logicalSourceSHA':T(source),'target':target,'targetSHA':T(target),'boxes':boxes,'positionProof':position,'positionEvidenceSHA':J(evidence),'boxWitnesses':witness,'members':[{'ordinal':i,'sourceSHA':T(raw['lines'][i]),'sourceLength':len(raw['lines'][i]),'resultSHA':T(raw['result'][i]),'unresolved':raw['unresolved'][i]} for i in ids]})
 assert seen==set(range(len(raw['lines']))),(page,seen)
 chain=[J(ev),J(lr[page] if page!=5 else pr5),J(owner[page])];retro=J(catalog[page]) if page in catalog else J({'sourceOnly':True,'nativeDecorationPaths':9,'rasterCount':0,'sourceOwner':owner[page]})
 records.append({'page':page,'basePackageSHA':old['packageSHA'],'oldBodySHA':J(raw),'oldImageSHA':J(image),'beforeSHA':bh,'afterSHA':afterSHA,'width':928,'height':1200,'protectedDelta':0,'exteriorDelta':0,'sourceMemberCount':len(raw['lines']),'receiptChainSHA':chain,'photos':photos,'groups':groups,'graphics':[],'photoOnly':True,'retrospectiveProofSHA':retro})
 print(page,len(groups),len(seen),sum(len(g['boxes']) for g in groups),len(photos),file=sys.stderr)
result={'schema':'exact-retained-source-derived-searchable-archive-v1','edition':p['rawSHA'],'rawBytes':p['rawBytes'],'recipe':p['recipe'],'sourceCaptureSHA':p['captureSHA'],'nativeSkeletonSHA':p['nativeSkeletonSHA'],'documentPageCount':p['pages'],'basePackageSHA':old['packageSHA'],'sourceOnly':True,'automaticStore':False,'paintAuthority':False,'saveAuthority':False,'pages':records};out.write_bytes(D(result)+b'\n')
