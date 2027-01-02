import {boundedSourceSHA256 as shaText} from './bounded-source-sha.mjs';
// A current exact native source group may supply coherent reading/line-fit
// hints. It cannot itself approve translation, paint, store or authorize Save.
export function readExactLocalNativeGroup(claim,{edition,page,lines,current}={}){
 try{
  if(!claim||edition!==claim.edition||page!==claim.page||typeof current!=='function'||current()!==true||!Array.isArray(lines)||!Array.isArray(claim.ordinals)||!claim.ordinals.length||new Set(claim.ordinals).size!==claim.ordinals.length||!Array.isArray(claim.source)||claim.source.length!==claim.ordinals.length||!Array.isArray(claim.sourceSHA)||claim.sourceSHA.length!==claim.ordinals.length||!Array.isArray(claim.targetLines)||!claim.targetLines.length||claim.targetLines.some(x=>typeof x!=='string'||!x.trim()))return null;
  const match=()=>claim.ordinals.every((i,j)=>Number.isSafeInteger(i)&&i>=0&&lines[i]===claim.source[j]&&shaText(lines[i])===claim.sourceSHA[j]);
  if(!match()||current()!==true)return null;
  let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&match();}catch{return valid=false;}};
  return Object.freeze({edition,page,id:claim.id,ordinals:Object.freeze(claim.ordinals.slice()),targetLines:Object.freeze(claim.targetLines.slice()),layout:claim.layout,sourceVisualCorrection:claim.sourceVisualCorrection??null,sourceOnly:true,paintAuthority:false,automaticStore:false,saveAuthority:false,current:live});
 }catch{return null;}
}
