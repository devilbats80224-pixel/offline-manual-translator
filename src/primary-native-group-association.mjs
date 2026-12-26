// The existing canonical whole-reading proof has exact individual native
// targets for some groups. It is not paint authority. Recover atomic member
// membership for the residual physical-reproof queue without inventing a
// target split, treating an OCR fragment as native, or releasing a marker.
import {readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function primaryNativeGroupAssociations({doc,native,result,coverage,overlap,eligible,footprint}){
 const read=()=>readPublicReconstructedPrimaryGroups(doc.publicReconstructedBodyReadingAt?.(native.p),{edition:doc.fileDigest,section:native,sections:doc.sections});
 const groups=read(),memberships=[],accepted=[],observed=[];
 if(!Array.isArray(groups))return {memberships,accepted,current:()=>read()===groups};
 const sourceItemBinding=doc.nativeSourceItemAt,nativeItems=nativeItemOwnershipForDocument(doc,native.p);
 for(const group of groups){
  // Never change singletons or existing protected-literal transactions.
  const rows=group.rows;if(rows.length<2||rows.some(r=>r.literal!==false))continue;
  const ordinals=rows.map(r=>r.index);memberships.push(ordinals);
  const markers=rows.map(r=>readPublicPrimaryBodyReading(native.units[r.index]));
  observed.push(()=>rows.every((r,i)=>readPublicPrimaryBodyReading(native.units[r.index])===markers[i]));
  if(!nativeItems||ordinals.some((n,i)=>i>0&&n!==ordinals[i-1]+1||overlap.has(n)))continue;
  const items=ordinals.map(n=>nativeItems.rows[n]);
  const validate=now=>rows.every((r,i)=>{
   const u=native.units[r.index],m=markers[i],item=items[i],fresh=now?.rows[r.index],screen=coverage.rows[r.index];
   return !!m&&m.primaryOnly===true&&m.group===group.group&&m.sourceSHA===r.sourceSHA&&m.targetSHA===r.targetSHA&&m.text===r.target&&m.literal===false&&
    readPublicPrimaryBodyReading(u)===m&&result?.lines?.[r.index]===u.text&&result.result[r.index]===r.target&&result.unresolved?.[r.index]!==true&&
    eligible(screen,u,r.target)&&item?.sourceSHA===r.sourceSHA&&item.lineItemSHAs.length===u.boxes.length&&same(fresh,item)&&same(screen.nativeSourceItems,item);
  });
  if(!validate(nativeItems))continue;
  const indices=items.flatMap(r=>r.indices),boxes=ordinals.flatMap(n=>footprint(native.units[n]));
  if(indices.some((n,i)=>i>0&&n<=indices[i-1])||boxes.some((a,i)=>boxes.some((b,j)=>i!==j&&Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]))))continue;
  accepted.push({ordinals,current:()=>read()===groups&&validate(nativeItemOwnershipForDocument(doc,native.p))});
 }
 return {memberships,accepted,current:()=>read()===groups&&doc.nativeSourceItemAt===sourceItemBinding&&observed.every(current=>current())&&accepted.every(g=>g.current())};
}
