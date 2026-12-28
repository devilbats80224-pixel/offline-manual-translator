import {extractNativePdfPageText} from './native-page-text.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument} from './public-reconstructed-body-reading.mjs';
import {dualBomEdition,prepareVerifiedDualBomCanonicalPlan,dualBomSourceCells,dualBomCompact,exactDualBomScopedRequest,dualBomScopedRequestShape,verifiedDualBomRawCellOwner} from './public-dual-bom-descriptor.mjs';
import {sourceInkFont} from './native-artwork-source.mjs';
import {pdfFontTraits} from './pdf-style.mjs';

export async function verifyDualBomWorkerRows({source,sourceSha,page,pageCount,items,list,OPS,targets,signal}={}){
 try{
  if(signal?.aborted||sourceSha!==dualBomEdition||pageCount!==1||page.rotate!==0||
   !dualBomScopedRequestShape(sourceSha,{pageNumber:1,displayRotation:0,view:page.view,rows:targets}))return null;
  const raw=await page.getTextContent();
  if(signal?.aborted)return null;
  const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:1,OPS});
  const sections=[section],token=await preparePublicReconstructedBodyReading({source,edition:sourceSha,pageCount,raw,section,sections});
  if(!token||!sealPublicReconstructedBodyDocument(token,sections)||signal?.aborted)return null;
  const proof=readPublicReconstructedBodyReading(token),plan=prepareVerifiedDualBomCanonicalPlan(proof,{edition:sourceSha,section,sections});
  if(!plan||!exactDualBomScopedRequest(sourceSha,{pageNumber:1,displayRotation:0,view:page.view,rows:targets},plan))return null;
  const cells=dualBomSourceCells(),sourceItems=raw.items.map((item,ordinal)=>({item,ordinal})).filter(({item})=>item.str?.trim()==='ScrubPAD'&&item.dir==='ltr');
  if(sourceItems.length!==2)return null;
  const inkFont=sourceInkFont(list,cells.map(c=>c.index),OPS);if(!inkFont)return null;
  const traits=pdfFontTraits(page.commonObjs.get(inkFont.font));
  if(!traits||typeof traits.bold!=='boolean'||typeof traits.italic!=='boolean')return null;
  const rows=[];
  for(const [cell,c] of cells.entries()){
   const exact=i=>i?.str?.trim()==='ScrubPAD'&&i.dir==='ltr'&&i.transform?.[4]===c.box.x&&i.transform?.[5]===c.box.y&&i.width===c.box.w&&i.height===c.box.h;
   const matched=sourceItems.filter(({item})=>exact(item));
   if(matched.length!==1||!exact(items?.[matched[0].ordinal])||!verifiedDualBomRawCellOwner(plan,cell,matched[0].ordinal)||list.fnArray[c.index]!==OPS.showText)return null;
   rows.push({kind:'display',publicBom:true,box:c.scope.slice(),nativeSource:c.scope.slice(),original:'ScrubPAD',localized:dualBomCompact,
    // Original glyph baseline; a fixed one-point inset remains inside the
    // owned source cell and never changes the proven scope or font floor.
    placement:{x:c.scope[0]+1,y:c.box.y,size:c.box.h},ink:inkFont.ink,traits});
  }
  return signal?.aborted||!plan.current()?null:rows;
 }catch{return null;}
}
