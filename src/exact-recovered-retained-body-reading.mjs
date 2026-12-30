// Actual current reconstructed native source plus an exact bundled reviewed
// complete target: reading only, not a native row, learning or paint grant.
import {readSplitClipNativeInput,readSplitClipLogicalIdentity} from './native-split-clip-runtime.mjs';
import {captureReviewedReconstructedTermIntent} from './reconstructed-history-reading.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
const edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';
// Only complete genuine public source targets, independently recovered from
// actual native printed glyphs; no damaged text as a memory key.
const rows=[
 [5,'a2fd171c9b9690e4c6c61a342c87d30644299411ef60c50d2a90beb2e97f9eb2','4c09aa3791153d06104b9c6f75e358153e5abf39825dc73c8c366d27d4e495c1','60d7037b42b49bfae2c54ef5e40f5e8444483af18635c66f50b59ede3fa4edfa','機型：AMAT PVD TxZ 腔室。製程殘留物：PVD 製程產生的殘留物。真空腔室元件：腔室、上蓋、氣體盒、靜電吸盤（ESC）。'],
 [9,'db5709096a7b9371eed9ddf4d295efab722ef32107c91d3c39a0957d626a4314','477187262df18d5efafbe19c75418891500b3c44770ca2d89b8670a78ebc77d9','557095c96b07d409d82428e3085c1084acb38aa90e7f1f5b1676151b9d0a8930','真空腔室預防保養（PM）程序應用說明'],
 [11,'8f8073fd278369b6180058460c00230a650b915aec5072c932dcb1ebbbdd3640','e7218884ca5dbc80b2287c630964c8e50c0dd202970c39b1f874ccff95e679be','0431dbae3d0284470b1600f43d9fbbc1c465d46d515b87b1cf87f0ec4b4d6e64','3.0 準備工作'],
 [12,'840d5cc41037729f519e6dc8f6cbe9fce4b32b2547214b78ad44e87870a64e30','b77e6a263f3533537cc1b1261621e52593b95ae50a6e7ac2a7d5f8148ef0e5e7','4215ff5c242c59758b6e21c74d1d5fb08a96b010852d902ceea9691ad949b052','安全準備：遵循所有相關安全與程序規範，準備 AMAT PVD TxZ 腔室的清潔工作。'],
 [13,'32b700cd09e7e53a59c855271d735ef3808b8468cbb19c1f5750de9f1bf278bd','855e3f822e7fbbcab717e7a7037d23a80d662efd6118b216116178c5a44159d1','f3db931ba70ba0e9ad66e4b0e36b91b538f8c6389a68b2d6859c42c21cc815bd','初始設定：']
];
const pins=new Map(rows.map(([ordinal,ownerSHA,originalSourceSHA,logicalSourceSHA,text])=>[JSON.stringify([edition,2,ordinal]),Object.freeze({ownerSHA,originalSourceSHA,logicalSourceSHA,text,targetSHA:sha(text)})]));
export function prepareExactRecoveredRetainedBodyReading({token,doc,page,unit,terms,current,blocked}={}){
 try{
  if(typeof current!=='function'||typeof blocked!=='function'||!(terms instanceof Map)||!current())return null;
  const proof=readSplitClipNativeInput(token,doc,page,unit),identity=readSplitClipLogicalIdentity(token,doc,page,unit);
  if(!identity||proof?.kind!=='damaged-ligature'||doc.sections[page-1].units[identity.ordinal]!==unit||identity.originalSourceSHA!==sha(unit.orig))return null;
  const pin=pins.get(JSON.stringify([identity.edition,page,identity.ordinal]));
  if(!pin||['ownerSHA','originalSourceSHA','logicalSourceSHA'].some(k=>pin[k]!==identity[k])||sha(proof.source)!==pin.logicalSourceSHA)return null;
  const source=proof.source,text=pin.text,termIntent=captureReviewedReconstructedTermIntent(terms,source),stamp=JSON.stringify([...Map.prototype.entries.call(terms)]);
  if(!termIntent||!printedNumericInvariant(source,text).exact||!admitsDomainSentence(source,text)||!conditionScreen(source,text)||!exactBrandOrder(source,text)||projectRequiredTerminology(source,text,terms)!==text)return null;
  let valid=true;const live=()=>{if(!valid)return false;try{
   const now=readSplitClipLogicalIdentity(token,doc,page,unit),read=readSplitClipNativeInput(token,doc,page,unit);
   return valid=current()===true&&termIntent()&&JSON.stringify([...Map.prototype.entries.call(terms)])===stamp&&!blocked(unit,unit.orig)&&!blocked(unit,source)&&now?.edition===identity.edition&&now?.page===page&&now?.ordinal===identity.ordinal&&['ownerSHA','originalSourceSHA','logicalSourceSHA'].every(k=>now[k]===pin[k])&&read?.source===source&&current()===true;
  }catch{return valid=false;}};
  return live()?Object.freeze({...identity,source,text,sourceSHA:pin.logicalSourceSHA,targetSHA:pin.targetSHA,sourceOnly:true,review:true,semanticAccepted:false,paintAuthority:false,saveAuthority:false,automaticStore:false,oldMemoryEligible:false,current:live}):null;
 }catch{return null;}
}
