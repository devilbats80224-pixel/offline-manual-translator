// Exact reviewed fragment roles. Original native bytes remain the source;
// an independently proved superscript is interpreted only for QA.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const roles=Object.freeze({
 'duration-label-v1':Object.freeze({edition:'7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451',indices:[17,18,19],sourceSHA:'db98199da8c2c3117e3ae156af27980001427025a3bfc19294775dede7a03ce6',targetSHA:'f98107532e7d1d6465d3537cf1b918e2d2f8ae8968637bd760af178b55549cd9'}),
 'raised-degree-procedure-v1':Object.freeze({edition:'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',indices:[9,10,11,12,13],sourceSHA:'22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b',targetSHA:'8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592'})
});
export function readClosedReviewedFragmentRole(q,{edition,page,source,rawRows,owner}={}){
 try{
  const pin=q?.closedFragmentRole,r=roles[pin?.role],indices=q?.rows?.map(x=>x.index);
  if(!r||edition!==r.edition||page!==1||q.sourceSHA!==r.sourceSHA||sha(source)!==r.sourceSHA||q.targetSHA!==r.targetSHA||sha(q.target)!==r.targetSHA||JSON.stringify(indices)!==JSON.stringify(r.indices))return null;
  let qaSource=source;
  if(pin.role==='raised-degree-procedure-v1'){
   const d=pin.degreeRaw,ids=d?.indices;
   if(JSON.stringify(ids)!=='[42,43,44]'||d.rawSHAs?.length!==3||!ids.every((i,k)=>sha(JSON.stringify(rawRows[i]))===d.rawSHAs[k]))return null;
   const [b,o,c]=ids.map(i=>rawRows[i]),bt=b[2],ot=o[2],ct=c[2];
   if(!b[0].endsWith('65')||o[0]!=='o'||c[0]!=='C,'||ot[0]>=bt[0]||ot[5]<=bt[5]||ct[5]!==bt[5]||ct[0]!==bt[0]||
      !owner.rows[10].indices.includes(42)||JSON.stringify(owner.rows[11].indices)!=='[43]'||JSON.stringify(owner.rows[12].indices)!=='[44]'||
      source.split('65 o C,').length!==2)return null;
   qaSource=source.replace('65 o C,','65°C,');
  }
  if(sha(qaSource)!==pin.qaSourceSHA)return null;
  return Object.freeze({role:pin.role,qaSource});
 }catch{return null;}
}
