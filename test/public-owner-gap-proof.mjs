import {sha,geometricMatch,projectBox} from './public-source-group-proof.mjs';
const edge=b=>[b[0],b[1],b[0]+b[2],b[1]+b[3]];
const union=(a,b)=>{const x=edge(a),y=edge(b),l=Math.min(x[0],y[0]),t=Math.min(x[1],y[1]);return [l,t,Math.max(x[2],y[2])-l,Math.max(x[3],y[3])-t]};
const connected=(a,b)=>{const x=edge(a),y=edge(b);return Math.min(x[3],y[3])-Math.max(x[1],y[1])>=.75*Math.min(a[3],b[3])&&y[0]>=x[0]&&y[0]-x[2]>=-2&&y[0]-x[2]<=6;};
function boxCandidates(lines,box){
 const out=[];
 for(const line of lines){
  if(line.length>500)throw Error('source row limit');
  for(let i=0;i<line.length;i++){
   let items=[],b=null;
   for(let j=i;j<Math.min(line.length,i+12);j++){
    const item=line[j];if(j>i&&!connected(line[j-1].box,item.box))break;
    items.push(item);b=b?union(b,item.box):item.box;
    if(geometricMatch(b,box)){
     const strings=items.reduce((v,x)=>v.length?[...new Set(v.flatMap(t=>[t+x.text.trim(),t+' '+x.text.trim()]))]:[x.text.trim()],[]).filter(s=>s.length<=240);
     out.push({box:b,texts:strings});
     if(out.length>8)throw Error('ambiguous source box');
    }
   }
  }
 }
 return out;
}
export function exactOwnerCandidate(lines,target,viewport){
 if(!Array.isArray(target.rawBoxes)||target.rawBoxes.length<1||target.rawBoxes.length>4||!Number.isInteger(target.sourceLength)||target.sourceLength<1||target.sourceLength>240)throw Error('target bounds');
 const boxes=target.rawBoxes.map(b=>projectBox(b,viewport)),per=boxes.map(b=>boxCandidates(lines,b));
 // Each physical row owner must be unique before joining; never select among
 // duplicated or nearby candidate bodies using text alone.
 if(per.some(p=>p.length!==1))return null;
 let variants=[''];
 for(const candidates of per){
  const strings=candidates[0].texts;
  variants=[...new Set(variants.flatMap((v)=>strings.flatMap(s=>v?[v+s,v+' '+s,v+'\n'+s]:[s])))].filter(v=>v.length<=target.sourceLength);
  if(variants.length>256)return null;
 }
 const exact=variants.filter(v=>v.length===target.sourceLength&&sha(v)===target.sourceSHA);
 return exact.length===1?{text:exact[0],boxes:per.map(x=>x[0].box)}:null;
}
export function corroborateOwner(primary,independent,target,viewport,ocrText){
 const a=exactOwnerCandidate(primary,target,viewport),b=exactOwnerCandidate(independent,target,viewport);
 // OCR must contain exactly the whole pinned source after whitespace collapse;
 // this is crop-level corroboration only, never proof of a missing prefix.
 const normalize=x=>x.replace(/\s+/gu,' ').trim();
 const normalized=normalize(ocrText),src=a?normalize(a.text):null;
 let occurrences=0;
 if(src){for(let idx=normalized.indexOf(src);idx>=0;idx=normalized.indexOf(src,idx+1)){
  if(!/[\p{L}\p{N}]/u.test(normalized[idx-1]??'')&&!/[\p{L}\p{N}]/u.test(normalized[idx+src.length]??''))occurrences++;
  if(occurrences>1)break;
 }}
 const ocr=occurrences===1;
 const native=!!a&&!!b&&a.text===b.text&&a.boxes.every((box,i)=>geometricMatch(box,b.boxes[i]));
 return {nativeExact:native,ocrExact:ocr,sourceOwnerAccepted:false,semanticAccepted:false,visualAccepted:false};
}
export function validateCrop(raw,pixel,viewport){
 const b=projectBox(raw,viewport);
 return b.every((v,i)=>Math.abs(v-pixel[i])<.1)&&pixel.every(Number.isInteger)&&pixel[0]>=0&&pixel[1]>=0&&pixel[2]>0&&pixel[3]>0&&pixel[0]+pixel[2]<=viewport.width+.1&&pixel[1]+pixel[3]<=viewport.height+.1;
}
export function pngDimensions(b){
 if(b.length<24||!b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||b.subarray(12,16).toString()!=='IHDR')return null;
 return [b.readUInt32BE(16),b.readUInt32BE(20)];
}

export function countPriorOCRLineMatches(prior,observed){
 const counts=new Map();for(const h of observed)counts.set(h,(counts.get(h)??0)+1);
 let matches=0;for(const h of prior){const n=counts.get(h)??0;if(n>0){matches++;counts.set(h,n-1);}}return matches;
}
