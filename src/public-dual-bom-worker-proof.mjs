import {extractNativePdfPageText} from './native-page-text.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument,readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {dualBomEdition,dualBomCanonicalGroups,dualBomSourceCells,dualBomCompact,exactDualBomScopedRequest} from './public-dual-bom-descriptor.mjs';
import {sourceInkFont} from './native-artwork-source.mjs';
import {pdfFontTraits} from './pdf-style.mjs';

export async function verifyDualBomWorkerRows({source,sourceSha,page,pageCount,items,list,OPS,targets,signal}={}){
 try{
  if(signal?.aborted||sourceSha!==dualBomEdition||pageCount!==1||page.rotate!==0||
   !exactDualBomScopedRequest(sourceSha,{pageNumber:1,displayRotation:0,view:page.view,rows:targets}))return null;
  const raw=await page.getTextContent();
  if(signal?.aborted)return null;
  const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:1,OPS});
  const sections=[section],token=await preparePublicReconstructedBodyReading({source,edition:sourceSha,pageCount,raw,section,sections});
  if(!token||!sealPublicReconstructedBodyDocument(token,sections)||signal?.aborted)return null;
  const groups=readPublicReconstructedPrimaryGroups(readPublicReconstructedBodyReading(token),{edition:sourceSha,section,sections});
  if(!dualBomCanonicalGroups(groups))return null;
  const cells=dualBomSourceCells(),sourceItems=items.filter(i=>i.str?.trim()==='ScrubPAD'&&i.dir==='ltr');
  if(sourceItems.length!==2)return null;
  const inkFont=sourceInkFont(list,cells.map(c=>c.index),OPS);if(!inkFont)return null;
  const traits=pdfFontTraits(page.commonObjs.get(inkFont.font));
  if(!traits||typeof traits.bold!=='boolean'||typeof traits.italic!=='boolean')return null;
  const rows=[];
  for(const c of cells){
   const matched=sourceItems.filter(i=>i.transform?.[4]===c.box.x&&i.transform?.[5]===c.box.y&&i.width===c.box.w&&i.height===c.box.h);
   if(matched.length!==1||list.fnArray[c.index]!==OPS.showText)return null;
   rows.push({kind:'display',publicBom:true,box:c.scope.slice(),nativeSource:c.scope.slice(),original:'ScrubPAD',localized:dualBomCompact,
    // Original glyph baseline; a fixed one-point inset remains inside the
    // owned source cell and never changes the proven scope or font floor.
    placement:{x:c.scope[0]+1,y:c.box.y,size:c.box.h},ink:inkFont.ink,traits});
  }
  return signal?.aborted?null:rows;
 }catch{return null;}
}
