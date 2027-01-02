// Nine actual cfce7ed source/target style refusals; public fixture hashes and
// native geometry only. Each target is derived from the existing verified
// whole relation (or the independently reviewed structural ordinal). No
// original document text, model, pixels, placement, or authority is emitted.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeSeedLegacyOwnerMap} from '../src/native-page-text.mjs';
import {indexPdfPageFonts} from '../src/pdf-preview-fonts.mjs';
import {pdfFontTraits,pdfEmphasisPlan} from '../src/pdf-style.mjs';
import {bindContextualEmphasisRow} from '../src/pdf-contextual-emphasis.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {contextualPageDigest} from '../src/private-contextual-reviewed-batch.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x));
const pins=Object.freeze([
 ['amat-wxp-wxz-correct',6,12,'c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3','fc26d33fead50a55300f2336e2729a6a775d18c9a94a64ab71d6f16b2f31773d','865f631d19f2a00a7f6c050285ed30d801c5d9c41d3ba5d5a781fb30dac748c6','18dd57d6c8c57b27dba754acb62187e54d79d495d9caa7ceb6c520fe3f79505a','c35b6f36fabbeda5278a58a679b043b83134cd68fdedd398db83e28dfed630ac','9e073eaf7fa5527439386f2c77be25e090dcad01efdf0d19b0557c5611afa988',true],
 ['foamtec-03',8,9,'7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451','1a1d7aaee9c3d2477868869bc586614cb3414f44dd7f6c0c06752a80e224114f','28d14a57c20a44248f930bad3e9a9f1577004f39f6786d6f83df724f8a513ef7','f907c4b47e03e19dffacb7a722a107422d706cf0f6d3e3b1473f3d88f12118eb','975524c2f5f454ba75c899e7254e4cfac269e8f345fb856888175eb548b64977','89b3b63fd591a636203cc16b258c29323b70a89b377e5c39c5ede46afc475d32',true],
 ['foamtec-03',8,10,'7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451','1bdaaf5db6f15d639686b9d7c26ae64f1eb19d8eedf6916a5766bc3193685434','48843bcf9d6e2a65e4e2c961cdfdd3d3f99bde296001d0da80da650505f1f4e2','08a9777a585e1b0d352b3fd3d504da435a3a0c7eb9be979cf125e7de5a7d7f2f','975524c2f5f454ba75c899e7254e4cfac269e8f345fb856888175eb548b64977','10673d39f5dde877d0e2090e3cad4aea155a1c7ba25d8f2ded6f8907094f6dad',true],
 ['foamtec-17',4,6,'da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680','994fd28251c7bd2740f06f45994e9f772669e24807a02d499f5f49c5bc1a55ea','5ec53c73eeeae6bd3e2f8ad498ed1d1255758819a6208a8b83a5a65a20f0678f','27aed92681cb12bad246106a12d93119a2312f83ae6336aad459eede19616824','5004007a829b27f834f319606d3146b643010384a7c2a0462639c6021d37c8d6','d24a270660148c8d5712b86f379963867b8a0dca3b728659fc12af958df34acc',true],
 ['foamtec-27',5,8,'9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784','2db3a001b138725f7f8217d0962b9478ffd6909392ce79dd7f1ef2d0302fd5c0','651c02fc94906643f77815d95b4e20380424a3e7ee293ce38cfd9f2f0fec591f','d72479bad87c403ab9260cc001a98286e1b3f088921dcfd66197ca60fe2dc808','3b7c8597fc49129b851a92c39b77eedcf1d3c8c7275a61eab38bb63df22f0a43','f579737fbb4e0d25f5695acb116d289d3c3733f7c38118e119727517aedfc7e1',true],
 ['foamtec-16',1,16,'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac','72c69d0b642a4253e7efd94ac14b7cfa27886553a61fb452415e7fdce6a4c69b','c39c59919b044795500912210b85f44f5799d37fa4f7a41e4aa788000965365a','2a618a71e0eefc01a57f7a0f41a394b25cdd628bcd6f217ec06100dc25c75a25','07b3d735a02555b4d1439406813cdbef6c3ce7af1f68ee0e0b458ace770004b1','6551d4725279194470e59cea59e4aa1cc3121bddbb08179939f0c61a03a5d6d2',true],
 ['foamtec-20',1,18,'d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286','2e461dd8280b5d2b13a6e7a8e37dfbcb259f551c405f93a4e366d56284be14fa','22070a035d9f8d8f1810b0533c0b3101e60b286900bc2e4aef37ab4267a02059','d01ca87ea01f47871ccc7e27d51b51bc5ec9956a5ad8b2f3be89b98faf66516e','7b3ead771c864da2b3cdb05300362e6431fe66305d8547e17bc85e04793d957e','b168ebc2e61ddf06e64273d6a8a845bc4c60da9c8a444c96cefad70a67a20df1',true],
 ['kla-tencor-utah',7,16,'f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793','266bb8bb278a8d6766870cf0165f98500945dd817502c10eb7dafeac7fad33fa','30dc92802566957f09703bfa825f2cca2a9268e0f6f6bb331f37d6831db90191','41f610ee2bcdd0f5d1f8393275402aab5fb439be6420832941b0cb3b47dce181','f63c31800a9fc8c55917a27c785438eb219ddcbf69da2b6598a2945a5d3f65c3','6ce012fd1056714b493ab0a7b473923e52b597bdb7cde60a0d97ef6f54e60c4d',false],
 ['foamtec-02',4,11,'0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a','1f44e363cd8c2cb6c5f91b237976e845b01a67a8ec3be55a042602b722d7ed60','4aa201b6a9401633d85543b4d21475d927002419c8d0af6ceb98278306267955','ad2940597fcd654068e8ecacf34d7588c670bdce620b2ec90635261ddc5b75fd','138e703ab7d80a72072e4fb7427fb55fdbb090b7bd4672d5d5fb051f717ef2bb','6e9d5e8ff142a5e45f8a2ef221ee3be334ca7cd6902325ee684a2b8e8f3ade2e',true],
]);
export const contextualEmphasisFixturePins=pins;
const exactCurrentTargets=Object.freeze({
 'fc26d33fead50a55300f2336e2729a6a775d18c9a94a64ab71d6f16b2f31773d':Object.freeze(['f496796423ec6a920008f61da86eea25d7b156b2b9e1c717c2e1a562d6bb7116','86f73f300adde784fb7d9ee24cd969ff7b992e194286eaef63e88986ec142801','ipa']),
 '1a1d7aaee9c3d2477868869bc586614cb3414f44dd7f6c0c06752a80e224114f':Object.freeze(['3853d56411dd6924e8d70f93515daf69d8984b8d84b00ee59be89ac3199ea4bf','2617d9f7ab6392256444376ff035c49b97162c87f71d342f97d8c10eda0dabc8','brand']),
 '2db3a001b138725f7f8217d0962b9478ffd6909392ce79dd7f1ef2d0302fd5c0':Object.freeze(['46a2bbb75442bc0eb0b41cda62e91ca231b6a8329b4b014fee30b0d5f992655f','0e287ebe769113e04e46073c7c6be99742a6e7051773a239b9a52040311a41e8','required']),
 '2e461dd8280b5d2b13a6e7a8e37dfbcb259f551c405f93a4e366d56284be14fa':Object.freeze(['c6694a835ff4f8b10f479e245248d35a331532fc7a812a03814d3c6867437604','71dc7a52e5277c7d8d537300a165a53dd0425728b0cac27a2e7459102fcc83e4','duration']),
 '1f44e363cd8c2cb6c5f91b237976e845b01a67a8ec3be55a042602b722d7ed60':Object.freeze(['810ea1cb12fd469dade771fc956cfa9eeb5763bdfb0beaf9643899c10a266fb9','bc9e89d748d0b295be30f41621ea57ca4f2788f0e5ba37d9e47aa49dc451ca31','ipa']),
});
export function currentContextualEmphasisFixtureTarget(pin,source,nativePageLines,nativeAdjacentPageLines){
 const [id,page,,edition,sourceSHA,priorTargetSHA,,,spanSHA]=pin;assert.equal(H(source),sourceSHA);
 const target=id==='kla-tencor-utah'?'8. 修訂紀錄':readApprovedDomainRelation(source,nativePageLines,{documentDigest:edition,sourcePage:page,nativeAdjacentPageLines}),successor=exactCurrentTargets[sourceSHA];
 if(!successor){assert.equal(H(target),priorTargetSHA);return {target,expectedTargetSHA:priorTargetSHA,expectedSpanSHA:spanSHA};}
 const [expectedTargetSHA,evidenceSHA,role]=successor,scope={edition,page,kind:'body',source},approved=readAcceptedPageAssociation(scope),positive=readPositiveApprovedSense(source,scope);assert.ok(approved);assert.equal(positive?.scope,'exact-source-origin');assert.equal(approved.sourceSHA,sourceSHA);assert.equal(approved.targetSHA,expectedTargetSHA);assert.equal(approved.evidenceSHA,evidenceSHA);assert.equal(approved.translation,target);assert.equal(H(target),expectedTargetSHA);assert.equal(approved.paintAuthority,false);assert.equal(approved.saveAuthority,false);assert.equal(approved.automaticStore,false);
 if(role==='ipa')assert.equal(H(target.replace('異丙醇（IPA）','IPA')),priorTargetSHA);
 else if(role==='brand')assert.equal(H(target.replace('豐美國際','豐美泰克國際（Foamtec International）')),priorTargetSHA);
 else if(role==='required'){assert.equal(H('繼續對 金屬蝕刻 Chamber 其餘部分重複步驟 5 至 8 所述的刷洗、擦拭、沖洗程序。重點是不得讓濕潤的沉積物乾在 Chamber 內壁上。'),priorTargetSHA);assert.ok(target.includes('刷洗、擦拭、沖洗')&&target.includes('步驟 5 至 8')&&target.includes('不得讓濕潤的沉積物乾在腔室內壁上'));}
 else{assert.equal(H('2.5 HOURS，豐美泰克保養套件搭配去離子水。'),priorTargetSHA);assert.equal(H('2.5 HOURS'),spanSHA);assert.equal(target,'2.5 小時，使用豐美國際保養套件搭配去離子水。');}
 return {target,expectedTargetSHA,expectedSpanSHA:role==='duration'?'c56671125c9f132090b31011462effa27dd176513c9859e3bc29e48d73b00dc3':spanSHA};
}
export async function verifyContextualEmphasisSourceFixture(root,{only=null}={}){
 if(only!==null&&(!Array.isArray(only)||only.length!==1||!pins.some(p=>p[0]===only[0])))throw Error('unknown exact local fixture subset');
 let positive=0,negative=0;
 for(const id of [...new Set(pins.map(x=>x[0]))].filter(id=>only===null||only.includes(id))){
  const rows=pins.filter(x=>x[0]===id),file=path.join(root,'fixtures',id+'.pdf');
  assert.equal(await realpath(file),file);
  const bytes=await readFile(file);assert.equal(H(bytes),rows[0][3]);
  const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{
   const pdf=await task.promise,sections=[],loaded=new Map();
   for(let p=1;p<=pdf.numPages;p++){
    const pg=await pdf.getPage(p),raw=await pg.getTextContent();
    if(rows.some(x=>x[1]===p)){await pg.getOperatorList();loaded.set(p,{pg,lookup:indexPdfPageFonts(raw.items)});}
    sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);
   }
   for(const [,p,ordinal,edition,sourceSHA,targetSHA,geometry,pageSHA,spanSHA,bold] of rows){
    const section=sections[p-1],u=section.units[ordinal-1],source=u.orig;
    assert.equal(H(source),sourceSHA);assert.equal(await contextualPageDigest(section),pageSHA);assert.equal(J(u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])),geometry);
    const nativePageLines=section.units.map(x=>x.orig),nativeAdjacentPageLines=sections.slice(Math.max(0,p-2),p+1).flatMap(q=>q.units.map(x=>x.orig));
    const {target,expectedTargetSHA,expectedSpanSHA}=currentContextualEmphasisFixtureTarget(rows.find(r=>r[1]===p&&r[2]===ordinal),source,nativePageLines,nativeAdjacentPageLines);
    assert.equal(H(target),expectedTargetSHA);u.put(target);
    const {pg,lookup}=loaded.get(p),runs=u.boxes.flatMap(b=>b.styleRuns.map(r=>({...r,...pdfFontTraits(pg.commonObjs.get(lookup(r)))})));
    let revision=0;const binding=bindContextualEmphasisRow({sections,section,unit:u,ordinal,revision:()=>revision,current:()=>true});assert.ok(binding?.current());
    const ctx={singleLine:u.boxes.length===1,source,edition,page:p,ordinal,nativePageLines:binding.nativePageLines,nativeAdjacentPageLines:binding.nativeAdjacentPageLines};
    const plan=pdfEmphasisPlan(runs,target,ctx);assert.equal(plan?.contextual,true);assert.deepEqual(plan.spans.map(x=>[H(x.target),x.bold,x.italic]),[[expectedSpanSHA,bold,false]]);
    assert.equal(H(u.orig),sourceSHA);assert.equal(H(u.tr),expectedTargetSHA);positive++;
    if(id!=='kla-tencor-utah'&&!(id==='foamtec-17')){assert.equal(pdfEmphasisPlan(runs,target,{...ctx,nativePageLines:[]}),null);negative++;}
    // No caller can turn the style result into durable approval; stale role
    // custody is permanently invalidated even when exact bytes are restored.
    revision++;assert.equal(binding.current(),false);negative++;
    const old=u.tr;u.tr+='!';assert.equal(binding.current(),false);u.tr=old;assert.equal(binding.current(),false);negative++;
   }
  }finally{await task.destroy();}
 }
 if(only!==null){assert.equal(positive,pins.filter(x=>only.includes(x[0])).length);return {positive,negative,sourceOnly:true,actualPaint:false};}
 assert.equal(positive,9);return {positive,negative,repeatedPrecondition:await verifyRepeatedReservationPreconditionSourceFixture(root),countedSkuColor:await verifyCountedSkuColorSourceFixture(root),sourceOnly:true,actualPaint:false};
}

// The actual current 454d MIT row has an already verified semantic target,
// but two repeated bold preconditions and two distinct bold controls had no
// emphasis plan. Exact original source/target/geometry only; no pixel proof.
export async function verifyRepeatedReservationPreconditionSourceFixture(root){
 const file=path.join(root,'fixtures','mit-lam-rainbow.pdf');
 assert.equal(await realpath(file),file);
 const bytes=await readFile(file),edition=H(bytes);
 assert.equal(edition,'27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b');
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,sections=[],loaded=[];assert.equal(pdf.numPages,2);
  for(let p=1;p<=2;p++){
   const pg=await pdf.getPage(p),raw=await pg.getTextContent();
   if(p===1){await pg.getOperatorList();loaded.push({pg,lookup:indexPdfPageFonts(raw.items)});}
   sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);
  }
  const section=sections[0],legacyOrdinal=27,legacy=readNativeSeedLegacyOwnerMap(section);
  // The historical immutable review owns legacy row 27; the current
  // authored native grouping joined preceding physical lines. Rebind only
  // through the parser-owned exact legacy/current raw-line custody, never
  // by choosing another row because the sentence appears similar.
  assert.ok(legacy?.current());
  assert.equal(await contextualPageDigest(legacy.legacy),'b592a14ac17a18ae9be9cd1c18e35c0f937e0eb0d8e06c63e5582d1ba069c00e');
  const sourceSHA='b085f039c8ab3db284e2963f8f53d1fcdde7a34d886216fbacaf45dfdf2c6ba3';
  assert.equal(H(legacy.legacy.units[legacyOrdinal-1].orig),sourceSHA);
  const mapped=legacy.map([legacyOrdinal-1]);assert.deepEqual(mapped,[21]);assert.ok(legacy.current());
  const ordinal=mapped[0]+1,u=section.units[ordinal-1],source=u.orig;
  assert.equal(H(source),sourceSHA);
  assert.notEqual(H(section.units[legacyOrdinal-1].orig),sourceSHA,'the legacy ordinal must not be used in the current layout');
  assert.equal(await contextualPageDigest(section),'d44990730d795b276f284a288bb9a4b1f908e122756dc52a0cb4f6258198b846');
  assert.equal(J(u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])),'523e28319708e69429611e862c8354cb04a8bcd90c8463fd935473eb724f0b9c');
  assert.equal(u.boxes.length,2);assert.ok(u.boxes.every(b=>b.styleRuns.length===4));
  const target=readApprovedDomainRelation(source,section.units.map(x=>x.orig),{documentDigest:edition,sourcePage:1});assert.equal(H(target),'75768c4f203d143c7c6fcfd9632cb01de1156b9a5a3ce7e3bd5bfcc87b9ec2e1');
  u.put(target);
  const {pg,lookup}=loaded[0],runs=u.boxes.flatMap(b=>b.styleRuns.map(r=>{
   const f=lookup(r);assert.ok(f);return {...r,...pdfFontTraits(pg.commonObjs.get(f))};
  }));
  assert.equal(J(runs.map(({text,bold,italic,x,y,w})=>[H(text),bold,italic,x,y,w])),'408d7fd17238a4a2ae2618d42f35c4db9cac17e782786683d85754a55fa26a40');
  let revision=0;const binding=bindContextualEmphasisRow({sections,section,unit:u,ordinal,revision:()=>revision,current:()=>true});assert.ok(binding?.current());
  const ctx={singleLine:false,source,edition,page:1,ordinal,nativePageLines:binding.nativePageLines,nativeAdjacentPageLines:binding.nativeAdjacentPageLines};
  const plan=pdfEmphasisPlan(runs,target,ctx);assert.equal(plan?.contextual,true);
  assert.deepEqual(plan.base,{bold:false,italic:false});
  assert.deepEqual(plan.spans.map(s=>[H(s.target),s.bold,s.italic]),[
   ['6044e9f095e0b5e4d6282d554aa63a8d4954cade4afec314ad035baf8cccbc52',true,false],
   ['610050fac190185e095347beb0036b92ea0a9c6bf3a42b9be9bea304c29dc05b',true,false],
   ['4835a3ba0f88263ce4e0392507653887ad9204417d6bf0c6b7ac82403ac5f08c',true,false],
  ]);
  assert.equal(target.split(plan.spans[0].target).length,3);
  const negatives=[
   [runs,target,{...ctx,nativePageLines:[]}],
   [runs,target,{...ctx,nativePageLines:[source,source]}],
   [runs,target.replace('前','後'),ctx],
   [runs,target.replace('RESERVE THE SYSTEM','ENGAGE THE MACHINE'),ctx],
   [runs.map((r,i)=>i===4?{...r,bold:false}:r),target,ctx],
   [runs.map((r,i)=>i===6?{...r,text:runs[2].text}:r),target,ctx],
  ];
  for(const [r,t,c] of negatives)assert.equal(pdfEmphasisPlan(r,t,c),null);
  revision++;assert.equal(binding.current(),false);
  const old=u.tr;u.tr+='!';u.tr=old;assert.equal(binding.current(),false);
  return {positive:1,negative:negatives.length+2,sourceOnly:true,actualPaint:false};
 }finally{await task.destroy();}
}

// Actual fixed51 Fo35 full-SKU counted source style refusals. Read only the
// existing source page; no original text, PDF output or paint grant.
export async function verifyCountedSkuColorSourceFixture(root){
 const file=path.join(root,'fixtures','foamtec-35.pdf'),bytes=await readFile(file),edition=H(bytes);
 assert.equal(await realpath(file),file);assert.equal(edition,'fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f');
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:false,useSystemFonts:true,fontExtraProperties:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 const {createCanvas}=await import('@napi-rs/canvas'),{bindNativeItemOwnershipDocument,nativeSingleLineRawSourceMatches}=await import('../src/native-item-ownership.mjs'),{prepareNativeCountedSkuInkSource,nativeCountedSkuInkRuns,pdfInk,pdfInlineSkuMarks,pdfVectorMarks,pdfNativeBoundSkuInkSplit}=await import('../src/pdf-style.mjs');
 const pins=[[22,'57cda44b9a935c1f972e5ac714aa23f2b772d3138062a5502ae2dc7b94687168','5b73da7c7350b57e846fa0844f8ad47312e625d3a71931d8a3db584df2f7af2e',true],[27,'8e367be4d95d0093a350a2439f218ef32590b63515989b14823a44e68f273423','0fb7a6c39ecbc87adc9ca6de7daebf44c27dec444d0f7af9fd73152b1b58097c',true],[28,'645d1d20dce4c5e3cfd7c15155c8a57f842d646eef4441c877873a67dc0d7ee4','120cc74be70c2ca6398deb12a79cf7f77985e1bbe5d15481600d838823236554',false]];
 let admitted=0,held=0,paired=0,negatives=0;
 try{
  const p=await(await task.promise).getPage(1),raw=await p.getTextContent(),list=await p.getOperatorList(),{section}=await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:1,OPS}),sections=[section],doc={fileDigest:edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},lookup=indexPdfPageFonts(raw.items),marks=pdfVectorMarks(list,OPS),nativePageLines=section.units.map(u=>u.orig),v=p.getViewport({scale:2.7});
  for(const [ordinal,sourceSHA,targetSHA,positive] of pins){
   const unit=section.units[ordinal-1],source=unit.orig,target=readApprovedDomainRelation(source,nativePageLines,{documentDigest:edition,sourcePage:1});assert.equal(H(source),sourceSHA);assert.equal(H(target),targetSHA);unit.put(target);assert.equal(unit.boxes.length,1);
   const box=unit.boxes[0],runs=box.styleRuns.map(r=>({...r,...pdfFontTraits(p.commonObjs.get(lookup(r)))})),inline=pdfInlineSkuMarks(marks,runs,box,target),run=runs[0],args={doc,section,unit,box,run,rawItems:raw.items,list,ops:OPS,marks:inline,edition,current:()=>true};
   assert.equal(nativeSingleLineRawSourceMatches(doc,1,ordinal-1,raw.items),true);
   assert.equal(pdfNativeBoundSkuInkSplit(run,box.y,inline),null);
   const proof=prepareNativeCountedSkuInkSource(args);
   if(!positive){assert.equal(proof,null);held++;continue;}
   assert.ok(proof?.current());assert.equal(proof.sourceSHA,sourceSHA);assert.equal(proof.paintAuthority,false);assert.ok(proof.matchesMark(inline[0]));admitted++;
   // Independent actual source pixels, no font/target/physical authority.
   const low=box.y-box.h*.22,high=low+Math.ceil(box.h*1.12*2.5)/2.5,[l,t]=v.convertToViewportPoint(box.x,high),[r,b]=v.convertToViewportPoint(box.x+box.w,low),x=Math.floor(l),y=Math.floor(t),w=Math.ceil(r)-x,h=Math.ceil(b)-y,planes=[];
   assert.ok(w*h<70000);
   for(const filter of [null,(i,o)=>![OPS.showText,OPS.showSpacedText,OPS.nextLineShowText,OPS.nextLineSetSpacingShowText].includes(o.fnArray[i])]){
    const canvas=createCanvas(w,h);try{const g=canvas.getContext('2d',{alpha:false,colorSpace:'srgb',willReadFrequently:true});await p.render({canvas,viewport:v,background:'white',transform:[1,0,0,1,-x,-y],...(filter?{operationsFilter:filter}:{})}).promise;planes.push(g.getImageData(0,0,w,h).data.slice());}finally{canvas.width=canvas.height=1;}
   }
   const sample=(left,right)=>{const a=Math.floor(left)-x,z=Math.ceil(right)-x;assert.ok(a>=0&&z>a&&z<=w);const regions=planes.map(p=>{const out=new Uint8ClampedArray((z-a)*h*4);for(let i=0;i<h;i++)out.set(p.subarray((i*w+a)*4,(i*w+z)*4),i*(z-a)*4);return out;});return pdfInk(...regions);};
   const runInk=runs.map(run=>{const [L]=v.convertToViewportPoint(run.x+Math.min(.21,run.w*.09),high),[R]=v.convertToViewportPoint(run.x+run.w-Math.min(.21,run.w*.09),low);return sample(L,R);});
   const [L]=v.convertToViewportPoint(run.x+.21,high),[R]=v.convertToViewportPoint(run.x+run.w-.21,low),[a]=v.convertToViewportPoint(proof.left,high),[z]=v.convertToViewportPoint(proof.right,low),g=.3*2.5,colors=[sample(L,a-g),sample(a+g,z-g),sample(z+g,R)];
   const split=nativeCountedSkuInkRuns(proof,run,colors);
   if(split&&runInk.slice(1).every(Boolean)){
    const plan=pdfEmphasisPlan([...split,...runs.slice(1).map((r,j)=>({...r,ink:runInk[j+1]}))],target,{source,edition,page:1,ordinal,nativePageLines,singleLine:true});
    assert.deepEqual(plan?.base,{bold:false,italic:false,ink:'rgb(0, 0, 0)'});assert.deepEqual(plan?.spans,[{target:proof.code,bold:false,italic:false,ink:'rgb(0, 112, 192)'}]);paired++;
   }
   // Negative source identities, scope, wrong/missing native blue and wrong
   // target; the original exact semantic reading is never changed by the helper.
   const wrongItems=raw.items.slice(),owned=wrongItems.findIndex(r=>r.str===run.text&&r.transform[4]===run.x&&r.transform[5]===run.y);assert.ok(owned>=0);wrongItems[owned]={...wrongItems[owned],width:wrongItems[owned].width+.01};
   for(const bad of [{...args,rawItems:wrongItems},{...args,edition:'0'.repeat(64)},{...args,marks:[{...inline[0],mark:{...inline[0].mark,pathIndex:inline[0].mark.pathIndex+1}}]},{...args,marks:[...inline,...inline]},{...args,run:{...run,x:run.x+.1}}]){assert.equal(prepareNativeCountedSkuInkSource(bad),null);negatives++;}
   // Stable source hashes deliberately exclude the process-local font alias.
   // The live actual run must nevertheless retain its exact item ref/alias.
   const aliasProof=prepareNativeCountedSkuInkSource(args),priorItem=raw.items[owned];assert.ok(aliasProof?.current());
   try{raw.items[owned]={...priorItem,fontName:'foreign-native-alias'};
    assert.equal(nativeSingleLineRawSourceMatches(doc,1,ordinal-1,raw.items),true);
    assert.equal(prepareNativeCountedSkuInkSource(args),null);
    assert.equal(aliasProof.current(),false);
   }finally{raw.items[owned]=priorItem;}
   assert.equal(aliasProof.current(),false);assert.ok(prepareNativeCountedSkuInkSource(args)?.current());negatives+=4;
   const foreign=structuredClone(list);foreign.argsArray[inline[0].mark.pathIndex-5][0]='#000000';assert.equal(prepareNativeCountedSkuInkSource({...args,list:foreign}),null);negatives++;
   assert.equal(nativeCountedSkuInkRuns(proof,run,['rgb(0, 0, 0)','rgb(0, 0, 0)','rgb(0, 0, 0)']),null);assert.equal(nativeCountedSkuInkRuns({...proof},run,colors),null);negatives+=2;
   unit.put(target.replace(proof.code,proof.code+'X'));assert.equal(prepareNativeCountedSkuInkSource(args),null);assert.equal(proof.current(),false);unit.put(target);assert.equal(proof.current(),false);negatives+=3;
  }
 }finally{await task.destroy();}
 assert.equal(admitted,2);assert.equal(held,1);assert.equal(paired,2);
 return {sourceAdmitted:admitted,partialHeld:held,actualLocalColorPlan:paired,negative:negatives,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'};
}
