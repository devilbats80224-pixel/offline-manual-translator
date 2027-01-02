import {contextualPageDigest} from './private-contextual-reviewed-batch.mjs';
import {readNativeSeedLegacyOwnerMap} from './native-page-text.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {approvedCompletePageSHA} from './reviewed-pair-approved-complete-pins.mjs';
import {reviewedPairContextSHA} from './reviewed-pair-index.mjs';
// Cornell p12 starts an independent reviewed test-substrate note. The
// previous page's formerly fragmented paragraph now has one native owner;
// the final sentence and the next heading still have the same meaning.
// Bind the exact approved note to the current context only through both
// authentic parser graphs and the prior reviewed neighbor digest.
export async function approvedCompleteContextAlias(r,doc,unit,contextSHA){
 try{
  if(r.edition!=='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'||r.page!==12||r.ordinal!==1||
   r.targetSHA!=='57c9dbcb9b1c4a7d7640c627625dc6c4b7b307ae2f5a8661d44c1daa722dd7f7'||r.state!=='approved-complete'||r.role!=='complete-native-prose'||r.sourceSHA!=='f13cd08e07b7d7c34255ab3060728cc25bf7482a0c96d344ef5ef935ee75811f'||
   doc.fileDigest!==r.edition||contextSHA!=='70479f0aadea15f45aa5bf96d5b68dbdab5cd067a417fb0d194d23d92895e494')return null;
  const prev=doc.sections[10],section=doc.sections[11],previous=readNativeSeedLegacyOwnerMap(prev),page=readNativeSeedLegacyOwnerMap(section);
  if(!previous?.current()||!page?.current()||page.map([0])?.[0]!==0||section.units[0]!==unit||unit.orig!==page.legacy.units[0]?.orig)return null;
  const earlier=previous.legacy.units.at(-1),merged=prev.units.at(-1),following=section.units[1];
  if(!earlier||!merged||!following||!merged.orig.endsWith(' '+earlier.orig)||following.orig!==page.legacy.units[1]?.orig)return null;
  if(await contextualPageDigest(prev)!=='e9bc861f5fdd897a6f9046529d8a8a30fde24ba5991082f32f84b6af66614684'||
   await contextualPageDigest(previous.legacy)!=='9b72c83ed6a481dad10d9544a707895016d4b21cbd0a98e87b15b5fc0c8bda3c'||
   await contextualPageDigest(page.legacy)!==approvedCompletePageSHA(r))return null;
  const hashContext=before=>reviewedPairContextSHA({role:r.role,profile:r.profile,scope:r.scope,previousSHA:boundedSourceSHA256(before.orig),sourceSHA:r.sourceSHA,nextSHA:boundedSourceSHA256(following.orig)});
  if(await hashContext(earlier)!==r.contextSHA||await hashContext(merged)!==contextSHA)return null;
  let valid=true;const current=()=>{try{return valid=valid&&doc.fileDigest===r.edition&&doc.sections[10]===prev&&doc.sections[11]===section&&section.units[0]===unit&&section.units[1]===following&&prev.units.at(-1)===merged&&previous.current()&&page.current()&&page.map([0])?.[0]===0;}catch{return valid=false;}};
  return current()?Object.freeze({contextSHA,reviewEvidenceSHA:r.reviewEvidenceSHA,current,automaticStore:false,paintAuthority:false}):null;
 }catch{return null;}
}
