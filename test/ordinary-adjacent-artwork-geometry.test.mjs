import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as artwork from '../src/ordinary-adjacent-wordmark-visual.mjs';
import {rotatedOrdinaryRawDisplayRect} from '../src/ordinary-rotated-preview-source.mjs';
import * as completion from '../src/ordinary-visual-completion.mjs';
const fixture=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES;
test('actual Fo03 italic source occupancy uses full authored font parallelogram rather than rejecting unrelated source geometry',{skip:!fixture},async()=>{
 const task=getDocument({data:new Uint8Array(await readFile(fixture+'/foamtec-03.pdf')),disableFontFace:true,useSystemFonts:true});
 try{const page=await(await task.promise).getPage(1),raw=await page.getTextContent(),v=page.getViewport({scale:1.5});
  const sheared=raw.items.filter(x=>x.str?.trim()&&!rotatedOrdinaryRawDisplayRect(x,v));assert.deepEqual(sheared.map(x=>x.str),['High','Precision PM Technique']);
  for(const item of sheared){const bounds=artwork.ordinaryAdjacentProtectedTextRect(item,v,raw.styles),[a,b,c,d,e,f]=item.transform,style=raw.styles[item.fontName],factor=item.width/Math.hypot(a,b);
   assert.ok(bounds);
   for(const u of [0,factor])for(const w of [style.descent,style.ascent]){
    const [x,y]=v.convertToViewportPoint(e+a*u+c*w,f+b*u+d*w);assert.ok(x>=bounds[0]-1e-7&&x<=bounds[2]+1e-7&&y>=bounds[1]-1e-7&&y<=bounds[3]+1e-7);
   }
   assert.equal(artwork.ordinaryAdjacentProtectedTextRect(item,v,{}),null);assert.equal(artwork.ordinaryAdjacentProtectedTextRect({...item,dir:'rtl'},v,raw.styles),null);
  }
  assert.ok(raw.items.filter(x=>x.str?.trim()).every(x=>artwork.ordinaryAdjacentProtectedTextRect(x,v,raw.styles)));
 }finally{await task.destroy();}
});
test('closed graphic stage evidence preserves exact first refusal and fit result within bounded trace',()=>{
 for(const stage of ['adjacent-product-source-geometry-held','adjacent-product-target-fit-held','adjacent-product-target-fit-current','adjacent-wordmark-target-backing-held','adjacent-product-committed'])assert.deepEqual(completion.ordinaryVisualStageEvidence({stage,raw:'ignored'},5),{stage,elapsedMs:5});
 assert.notEqual(completion.ordinaryVisualStageEvidence({stage:'adjacent-product-secret-thing'},5)?.stage,'adjacent-product-secret-thing');
 const stages=[];for(let i=0;i<48;i++)completion.appendOrdinaryVisualStageEvidence(stages,{stage:'ordinary-owner-'+i+'-attempted',elapsedMs:i});
 for(const stage of ['adjacent-product-source-geometry-current','adjacent-product-target-fit-held'])completion.appendOrdinaryVisualStageEvidence(stages,{stage,elapsedMs:50});
 for(let i=0;i<100;i++)completion.appendOrdinaryVisualStageEvidence(stages,{stage:'ordinary-owner-'+i+'-attempted',elapsedMs:55+i});
 assert.equal(stages.length,48);assert.ok(stages.some(x=>x.stage==='adjacent-product-source-geometry-current'));assert.ok(stages.some(x=>x.stage==='adjacent-product-target-fit-held'));
});

test('actual glyph mask changes only unoccupied white support, never marks elsewhere in the local rectangle',()=>{
 const width=12,height=12,prior=new Uint8ClampedArray(width*height*4).fill(255),original=prior.slice(),mask=new Uint8ClampedArray(prior.length),out=prior.slice();
 const at=(x,y)=>(y*width+x)*4;
 prior[at(1,1)]=0;original[at(1,1)]=0;prior[at(9,9)+1]=12;
 for(let y=3;y<8;y++)for(let x=3;x<8;x++){const i=at(x,y);mask.set([0,0,0,128],i);}
 const args={prior,original,mask,out,width,height,lines:1};
 assert.deepEqual(artwork.composeAdjacentArtworkInk(args),{counts:[25]});assert.equal(out[at(1,1)],0);assert.equal(out[at(9,9)+1],12);assert.equal(out[at(3,3)],127);
 for(const plane of ['prior','original']){const pixels=args[plane].slice();pixels[at(4,4)]--;assert.deepEqual(artwork.composeAdjacentArtworkInk({...args,[plane]:pixels}),{held:'target-backing'});}
 const edge=mask.slice();edge[at(0,4)+3]=255;assert.deepEqual(artwork.composeAdjacentArtworkInk({...args,mask:edge}),{held:'target-clip'});
});

test('approved native comparison caption retains the exact adjacent stamped target, not the original source row',{timeout:30000},async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{default:graphic}=await import('../src/public-embedded-image-draft-catalog.json',{with:{type:'json'}});
 const {collectVisualDraftSearchRows}=await import('../src/pdf-preview-scope.mjs');
 const p=packs.find(r=>r.id==='foamtec-14'),section=structuredClone(p.nativeSkeleton[4]),doc={fileDigest:p.rawSHA,sections:[...p.nativeSkeleton.slice(0,4),section,...p.nativeSkeleton.slice(5)]},rowId=11,unit=section.units[rowId],source='Before',translation='之前';
 assert.equal(unit.orig,source);unit.tr=translation;
 const sourceBox=[255,348,308,372],targetBox=[265,316,298,334],anchor=[168.5117,546.0794480000001,202.69052299999998,562.1636000000001],W=928,H=1200,scale=1200/792;
 const project=q=>[Math.floor(q[0]*scale),Math.floor((792-q[3])*scale),Math.ceil(q[2]*scale),Math.ceil((792-q[1])*scale)];
 const graphicPage=graphic.pages.find(r=>r.edition===p.rawSHA&&r.page===5),photos=graphicPage.sourceOwners.map(r=>r.box),protectedBoxes=photos.map(project);
 const region={page:5,width:W,height:H,rows:[{rowId,source,boxes:[sourceBox]}],placements:[],protectedPaint:[]};
 // The actual source metadata and source/target approved pair are exact.
 // CI uses a separately authored local glyph witness. The retained current
 // actual q/PNG is independently replayed when supplied from private custody.
 const {createCanvas,ImageData}=await import('@napi-rs/canvas'),before=createCanvas(W,H),host=createCanvas(W,H),a=before.getContext('2d'),b=host.getContext('2d');
 let expected=null;
 const local=process.env.ORDINARY_CURRENT_NATIVE_ADJACENT_RECEIPT;
 if(local){
  const {createHash}=await import('node:crypto'),hash=x=>createHash('sha256').update(x).digest('hex'),raw=await readFile(local),q=JSON.parse(raw);
  assert.equal(hash(raw),'601a436011316a23182447376460517b1e9614a0cae6946566d814354b2f7c73');
  const original=await readFile(q.originalFrame.path),after=await readFile(q.translatedFrame.path);
  assert.equal(hash(original),q.beforeSHA);assert.equal(hash(after),q.afterSHA);assert.equal(q.edition,p.rawSHA);assert.deepEqual(q.body.lines[rowId],source);assert.deepEqual(q.body.result[rowId],translation);
  assert.deepEqual(q.rows.find(r=>r.rowId===rowId).boxes,[sourceBox]);
  const {default:UPNGModule}=await import('@pdf-lib/upng'),UPNG=UPNGModule.default??UPNGModule,decode=bytes=>{const im=UPNG.decode(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));assert.equal(im.width,W);assert.equal(im.height,H);return new Uint8ClampedArray(UPNG.toRGBA8(im)[0]);};
  a.putImageData(new ImageData(decode(original),W,H),0,0);const retained=createCanvas(W,H),g=retained.getContext('2d');g.putImageData(new ImageData(decode(after),W,H),0,0);
  expected=g.getImageData(targetBox[0],targetBox[1],targetBox[2]-targetBox[0],targetBox[3]-targetBox[1]);
  for(const scope of [...protectedBoxes,sourceBox]){
   const [x,y,r,t]=scope;if(scope===sourceBox||JSON.stringify(scope)===JSON.stringify(protectedBoxes[0])||JSON.stringify(scope)===JSON.stringify(protectedBoxes[1]))assert.ok(Buffer.from(a.getImageData(x,y,r-x,t-y).data).equals(Buffer.from(g.getImageData(x,y,r-x,t-y).data)),'original associated photo and caption unchanged '+JSON.stringify(scope));
  }
 }else{a.fillStyle='white';a.fillRect(0,0,W,H);a.fillStyle='black';a.fillRect(260,350,12,12);}
 b.drawImage(before,0,0);
 let live=true;const make=(extra={})=>artwork.bindCurrentNativeAdjacentCaption({doc,section,unit,ordinal:rowId,region,anchor,artwork:photos,project,current:()=>live,...extra});
 const proof=make();assert.ok(proof?.current());assert.equal(proof.saveAuthority,false);
 // Old route leaves only unchanged original source in the searchable rows.
 let rows=collectVisualDraftSearchRows({region,section,beforePixels:a.getImageData(0,0,W,H).data,afterPixels:b.getImageData(0,0,W,H).data,width:W,height:H});
 assert.equal(rows.find(r=>r.rowId===rowId).translation,source);
 const ctx={targetBox,protectedBoxes,original:a,host:b};
 assert.equal(proof.stampProof({...ctx,targetBox:sourceBox}),null);
 assert.equal(proof.stampProof({...ctx,protectedBoxes:[...protectedBoxes,targetBox]}),null);
 const stamp=proof.stampProof(ctx);assert.ok(stamp?.current());
 assert.equal(stamp.finish([targetBox]),null,'unchanged target cannot mint placement');
 if(expected)b.putImageData(expected,targetBox[0],targetBox[1]);else{b.fillStyle='black';b.fillRect(270,319,10,8);}
 const placement=stamp.finish([targetBox]);assert.ok(placement);assert.equal(placement.saveVerified,false);region.placements.push(placement);
 assert.equal(stamp.finish([targetBox]),null,'no duplicate placement');
 rows=collectVisualDraftSearchRows({region,section,beforePixels:a.getImageData(0,0,W,H).data,afterPixels:b.getImageData(0,0,W,H).data,width:W,height:H});
 assert.deepEqual(rows.find(r=>r.rowId===rowId),{rowId,source,translation,memberOrdinals:[rowId],boxes:[targetBox]});
 assert.equal(make(),null);region.placements.length=0;
 assert.equal(make({doc:{...doc,fileDigest:'0'.repeat(64)}}),null);assert.equal(make({ordinal:rowId+1}),null);
 unit.tr='錯誤';assert.equal(make(),null);unit.tr=translation;
 const stale=make();assert.ok(stale);live=false;assert.equal(stale.current(),false);
});
