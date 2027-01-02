import pin from '../src/current-fo13-p2-top-source-authority.json' with {type:'json'};
import sourcePack from '../src/public-draft-result-pack.json' with {type:'json'};
import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(x).digest('hex'),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
// Restore only the already independently approved original pair, scoped to
// the real physical RPS-top arrow. The unscoped ambiguous spelling remains
// unresolved. This is not a new training pair or new original document.
export function restoreCurrentFo13TopSourceAuthority(pack,positive){
 const row=pack.pairs[pin.pairOrdinal],doc=sourcePack.find(x=>x.rawSHA===pin.edition),section=doc?.nativeSkeleton?.[pin.page-1],source=section?.units?.[pin.ordinal]?.orig,
 origin={edition:pin.edition,page:pin.page,kind:pin.role,evidenceSHA:pin.evidenceSHA},norm=H(source?.normalize('NFKC').toLowerCase().trim()??'');
 if(pin.schema!=='exact-current-original-native-position-source-v1'||pin.sourceOnly!==true||pin.paintAuthority!==false||pin.saveAuthority!==false||pin.automaticStore!==false||
    pin.sourceRole!=='rps-unit-fig1-upper-face-native-arrow-annotation'||!['originalFrameSHA','originalCropPNGSHA','currentActualSourceCaptureSHA','independentRoleReviewSHA'].every(k=>hex(pin[k]))||
    doc?.rawBytes!==pin.sourceBytes||doc?.pages!==pin.documentPages||H(source??'')!==pin.sourceSHA||row?.sourceSHA!==pin.sourceSHA||row.targetSHA!==pin.targetSHA||H(row.translation)!==pin.targetSHA||
    !same(row.origins,[origin])||H(JSON.stringify(section.units.map(u=>[u.orig,u.text])))!==pin.sourceRosterSHA||
    !same(section.units[pin.ordinal].boxes.map(b=>[b.x,b.y,b.w,b.h]),pin.sourceNativeBoxes)||
    positive.canonicalRefs[norm]!==undefined||!positive.scopeRequired.includes(norm)||positive.pairCount!==pack.pairs.length)throw Error('Exact reviewed Fo13 RPS Top source role missing');
 const bits=Buffer.from(positive.eligibleBits,'base64');bits[pin.pairOrdinal>>3]|=1<<(pin.pairOrdinal%8);return {...positive,eligibleBits:bits.toString('base64')};
}
