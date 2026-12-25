// Browser harness admission only. Fo11 owns two independent BOM entries;
// Fo17 owns one complete atomic group across two physical native rows.
// Neither may be admitted by an unrelated or incomplete catalog.
import {dualBomEdition} from '../src/public-dual-bom-descriptor.mjs';
import {fo17CompactEdition,fo17CompactRequestRows} from '../src/public-fo17-compact-descriptor.mjs';
export function hasExactNativeBomLane(reconstructedPack,edition,{fo17=false}={}){
 if(edition!==(fo17?fo17CompactEdition:dualBomEdition)||!Array.isArray(reconstructedPack))return false;
 const matches=reconstructedPack.filter(g=>g.edition===edition&&g.page===1);
 if(matches.length!==1)return false;
 const groups=matches[0].primaryGroups;
 if(!Array.isArray(groups)||groups.length!==(fo17?1:2))return false;
 if(!fo17)return groups.every((g,i)=>g.member===i&&Array.isArray(g.rows)&&g.rows.length===3&&g.rows.every((r,j)=>r.index===17+i*3+j));
 const want=fo17CompactRequestRows();
 return groups[0].member===0&&Array.isArray(groups[0].rows)&&groups[0].rows.length===want.length&&want.every((r,i)=>{
  const x=groups[0].rows[i];return x?.index===r.rowIndex&&x.sourceSHA===r.sourceSHA&&x.targetSHA===r.targetSHA&&x.literal===false;
 });
}
