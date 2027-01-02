// Exact independently inspected original native source, not new visual approval.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
export const fo13FigureEdition='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899';
const before='1b655e621f1fc53320c0bf5a7e66c594cca726103cf286c5dfb17db8046ef444',after='ca6d1cfee3d40f59e3a8801ebaa4663d3aedf418d6ed69fcf1406407ff1cb08f',frame='3467860b4111ef6c09e0d33feb171ae3276f37a4457c4356ebbf5f48f3f864a1';
const fragments=['78b314340e73de7d7cb40e0574cbc92f2f748da15ee76a11ec8bc0a242f3bea5','12d6b664a15bbdae312f4bd957f60b7a846738b487838cd0208aa34e2a7a6f95'];
const wholeSHA='b77478a84a64cd148e06b4746d7ba73e232779d411b92385c94c2f332e061110';
const caption='圖 6：由上往下、由後往前擦拭進氣口各處，重點是清潔電漿點火頭；擦拭時轉動棉棒頭。';
const labelsSHA='3dd432d31bc41886cde56bedf5acdc522b7691331ce5dd3955d01fa5664610a9';
export function currentFo13FigureWholeSource(source,edition,page){return edition===fo13FigureEdition&&page===3&&sha(source)===wholeSHA?caption:null;}
export function isRetiredFo13FragmentAssociation(p){const i=fragments.indexOf(p?.sourceSHA);return i>=0&&p.targetSHA===['18965ccaf4f41484d1596c5b14352f807278bdeb168bed624ff0cfe502a42fa1','07a072b9db7a07b5df1f29a9d56edb668471e1f0c663bffa9d9d27e1dbf878df'][i]&&p.origins?.length===1&&p.origins[0].edition===fo13FigureEdition&&p.origins[0].page===3&&p.origins[0].kind==='body'&&p.origins[0].evidenceSHA===after;}
const p4SourceSHA='ccb8167ccdf39dc59e4efe21b1adc055c83ed9cb646e0227bd5e85d20e4108b6',p4Old='清潔出口時，重複 Step 5 與 Step 6 的相同操作。',p4Current='清潔出口時，重複步驟 5 與步驟 6 的相同操作。';
export function isSupersededFo13Page4Target({edition,page,sourceSHA,targetSHA}={}){
 return edition===fo13FigureEdition&&page===4&&sourceSHA===p4SourceSHA&&targetSHA==='77a9b943aaf75d997c94fcf5c3a8924c2b86a33b0f6bd3c81fae98b62ed8a94d';
}
export function currentFo13Page4SourceOwnerMatches(pack){
 try{const u=pack.nativeSkeleton[3].units,b=pack.body[3];return pack.rawSHA===fo13FigureEdition&&pack.allowReadingOnly===true&&sha(JSON.stringify(u))==='2db0456946abe4357d10b119d32722e27c4e6db14ec16960ff2bdfc3c29f25be'&&sha(JSON.stringify(u[11]))==='9ea72b80d8ffc203ea342282a37969735d99d1e78fa9c3ade0a5a3a2a1f3c958'&&currentFo13FigureBodyRepairs({edition:pack.rawSHA,page:4,lines:b.lines,targets:b.result}).length===1;}catch{return false;}
}
export function isAuditOnlyIncompleteFo13FigureFrame(f,frameSHA){
 if(f?.edition===fo13FigureEdition&&f.page===4){
  return (frameSHA===undefined||frameSHA==='bd2f25e05098ea57cd3568f51f8b5ad69afe0cc661550294ddce9957ba07bfea')&&f.schema==='public-draft-page-frame-v1'&&f.complete===true&&f.sourceOnly===true&&f.paintAuthority===false&&f.saveAuthority===false&&f.automaticStore===false&&f.beforeSHA==='8e9073afa50e81dbb9338dbd82459c8c012c5717683b193b405664408cd6f70a'&&f.afterSHA==='7292e9dec8f0a206f765d65c21916922acf57ca2282a28f10e44ea4af827a147'&&f.bodySHA==='1103cb8427a505b5ee98ea14911b8a05bb247ad41f14651d1bbf4c952c28f38b'&&f.imageSHA==='442ae2ca13186abc58d002ec10c09b86441fa54247c473550557f44a5212d542'&&f.rows?.some(r=>r.rowId===11&&sha(r.source)===p4SourceSHA&&r.translation===p4Old&&JSON.stringify(r.memberOrdinals)==='[11]');
 }
 return (frameSHA===undefined||frameSHA===frame)&&f?.edition===fo13FigureEdition&&f.page===3&&f.sourceOnly===true&&f.paintAuthority===false&&f.saveAuthority===false&&f.schema==='public-draft-page-frame-v1'&&f.beforeSHA===before&&f.afterSHA===after&&f.retainedSearchableProofSHA==='032364d8354618e74fa1b15aa4963d7cf4fce8c06f262d62c182961e237e48bd'&&[11,12,14].every((id,i)=>f.rows?.some(r=>r.rowId===id&&sha(r.source)===[...fragments,labelsSHA][i]&&r.translation===[caption,'這樣做時頭。','電源線信號電纜'][i]));}
// Existing restored body has exact old visible targets even though its old
// image is audit-only. Return one atomic source-only correction for the two
// contiguous caption owners, and the independently exact three-label owner.
export function currentFo13FigureBodyRepairs({edition,page,lines,targets}={}){
 if(edition!==fo13FigureEdition||!Array.isArray(lines)||!Array.isArray(targets)||lines.length!==targets.length)return [];
 if(page===4)return lines[6]==='Step 5:'&&lines[8]==='Step 6:'&&targets[6]==='步驟 5：'&&targets[8]==='步驟 6：'&&sha(lines[11])===p4SourceSHA&&targets[11]===p4Old?[{ordinals:[11],targets:[p4Current]}]:[];
 if(page!==3)return [];
 const out=[],matches=x=>lines.flatMap((s,i)=>sha(s)===x?[i]:[]);
 const a=matches(fragments[0]),b=matches(fragments[1]),d=matches(labelsSHA);
 if(a.length===1&&b.length===1&&b[0]===a[0]+1&&targets[a[0]]===caption&&targets[b[0]]==='這樣做時頭。'){
  const cut=caption.indexOf('棉棒頭。');out.push({ordinals:[a[0],b[0]],targets:[caption.slice(0,cut),caption.slice(cut)]});
 }
 if(d.length===1&&targets[d[0]]==='電源線信號電纜')out.push({ordinals:d,targets:['電源線\n訊號線\n歧管']});
 return out;
}

// The actual original Fig4 has three independent arrow labels, although the
// native text extraction groups their three physical rows into owner14.
// The canonical reading's line breaks are meaningful here, not a generic
// source/target paragraph line-count requirement.
const fo13FigureLabelRows=Object.freeze([
 Object.freeze({source:'Power cable',target:'電源線',raw:46,box:[386.4,570.47628,54.96923999999996,9.96]}),
 Object.freeze({source:'Signal cable',target:'訊號線',raw:48,box:[386.4,558.95256,54.37960800000002,9.96]}),
 Object.freeze({source:'Manifold',target:'歧管',raw:50,box:[386.3999999999999,547.4288399999999,37.700592000000086,9.96]})
]);
export function isCurrentFo13SeparateFigureLabelOwner({edition,page,ordinal,source}={}){
 return edition===fo13FigureEdition&&page===3&&ordinal===14&&sha(source)===labelsSHA;
}
export function prepareCurrentFo13SeparateFigureLabels({doc,section,ordinal,source,target,unit,membership,approved}={}){
 try{
  const edition=doc?.fileDigest,page=section?.p,rows=fo13FigureLabelRows,boxes=unit?.boxes;
  if(!isCurrentFo13SeparateFigureLabelOwner({edition,page,ordinal,source})||doc.sections?.[page-1]!==section||section.units?.[ordinal]!==unit||unit.orig!==source||unit.text!==source||typeof target!=='string'||target.replace(/\s+/gu,' ').trim()!==rows.map(r=>r.target).join(' ')||approved?.targetSHA!=='10b8ee495be80f16460a3207640a45ab0ba37fcdbb1406f07a9ad00a60e9cf11'||approved.sourceSHA!==labelsSHA||approved.translation!==rows.map(r=>r.target).join('\n')||!membership?.current())return null;
  const refs=boxes.slice(),units=section.units,check=()=>doc.sections[page-1]===section&&section.units===units&&units[ordinal]===unit&&unit.boxes===boxes&&sha(JSON.stringify(units.map(u=>u.orig)))==='118c36bbcfd8337e92b4d29c19a88df48361270b6e12da5d1ba42d5a94558b41'&&units.every(u=>u.orig===u.text)&&boxes.length===rows.length&&rows.every((r,i)=>boxes[i]===refs[i]&&boxes[i].text===r.source&&boxes[i].noOverlay!==true&&JSON.stringify([boxes[i].x,boxes[i].y,boxes[i].w,boxes[i].h])===JSON.stringify(r.box)&&JSON.stringify(membership.lines[i])===JSON.stringify([r.raw]))&&membership.current();
  let valid=true;const current=()=>{try{return valid=valid&&check();}catch{return valid=false;}};
  return current()?Object.freeze({targets:Object.freeze(rows.map(r=>r.target)),current,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;
 }catch{return null;}
}
