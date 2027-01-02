// Source-only ownership for the exact raw members whose visible glyphs
// straddle a native SHOW boundary. Never grants whole-SHOW omission/Save.
// The actual ordinary clean plane may be projected only onto these proved
// source slices, with all adjacent raw owners independently protected.
import {nativeLineSourceProjection} from './native-item-ownership.mjs';
import {pdfRaisedUnitExponentText} from './pdf-grouping.mjs';
const normal=x=>typeof x==='string'?x.normalize('NFC').replace(/\s/gu,''):'';
const rect=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const rawRect=r=>{const m=r?.transform;if(!Array.isArray(m)||m.length!==6||!m.every(Number.isFinite)||m[1]!==0||m[2]!==0||m[0]<=0||m[3]<=0||!(r.width>0)||!(r.height>0))return null;const q=[m[4],m[5]-r.height*.22,m[4]+r.width,m[5]+r.height*.88];return rect(q)?q:null;};
const contains=(a,b)=>b[0]>=a[0]-.25&&b[1]>=a[1]-.25&&b[2]<=a[2]+.25&&b[3]<=a[3]+.25;
const rectanglesOverlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const union=a=>[Math.min(...a.map(x=>x[0])),Math.min(...a.map(x=>x[1])),Math.max(...a.map(x=>x[2])),Math.max(...a.map(x=>x[3]))];
const proofTokens=new WeakMap();
export const readNativeSharedShowOwnerSource=(proof,{rows,raw}={})=>{const record=proofTokens.get(proof);return record&&(rows===undefined||record.rows===rows)&&(raw===undefined||record.raw===raw)&&proof.current()?proof:null;};
export function matchOwnedSharedShowLine(rows,scope,box,raw,indices,current=()=>false){
 try{
  if(!Array.isArray(rows)||!Array.isArray(raw)||!Array.isArray(indices)||!indices.length||!rect(scope)||typeof current!=='function'||!current()||indices.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=raw.length||k&&i<=indices[k-1]))return null;
  const chosen=indices.map(i=>raw[i]),projected=nativeLineSourceProjection(chosen);
  if(!chosen.every(v=>normal(v?.str)&&rawRect(v))||projected.text!==box?.text||['x','y','w','h'].some(k=>projected[k]!==box[k])||JSON.stringify(scope)!==JSON.stringify([box.x,box.y-box.h*.22,box.x+box.w,box.y+box.h*.88]))return null;
  // Independently owned canonical line restores only its real raised
  // numerical measurement exponent, not arbitrary NFKC/number folding.
  let rawText='',canonical='',pieces=[];
  for(const [i,v]of chosen.entries()){const x=normal(v.str),raised=i?pdfRaisedUnitExponentText(chosen[i-1],v):null,y=raised??x;pieces.push({index:indices[i],start:rawText.length,end:rawText.length+x.length,rawText:x,sourceText:y,rect:rawRect(v),raw:v});rawText+=x;canonical+=y;}
  if(canonical!==normal(box.text)||!rawText)return null;
  const remembered=new Set(indices);
  const gapClear=gap=>rect(gap)&&!raw.some((v,i)=>!remembered.has(i)&&normal(v?.str)&&(!rawRect(v)||rectanglesOverlap(rawRect(v),gap)&&v.transform[5]>=gap[1]&&v.transform[5]<=gap[3]));
  if(raw.slice(indices[0],indices.at(-1)+1).some((v,j)=>normal(v?.str)&&!remembered.has(indices[0]+j)))return null;
  const adjacent=(start,dir,needle,show,selectedBounds)=>{
   if(!needle)return [];let text='',found=[];
   for(let i=start;i>=0&&i<raw.length;i+=dir){const v=raw[i],s=normal(v?.str);if(!s)continue;const q=rawRect(v);if(!q||!contains(show.bounds,q)||rectanglesOverlap(q,selectedBounds)||dir<0&&q[2]>selectedBounds[0]||dir>0&&q[0]<selectedBounds[2])return null;
    found.push({index:i,text:s,rect:q});text=dir<0?s+text:text+s;if(text===needle)return found;if(dir<0?!needle.endsWith(text):!needle.startsWith(text))return null;
   }return null;
  };
  const matches=[];
  for(let a=0;a<rows.length;a++){
   const first=rows[a],t=normal(first?.text),lead=pieces[0].rawText;
   if(!first?.eligible||!rect(first.bounds)||!t)continue;
   const firstRaw=pieces[0].rect,contained=contains(first.bounds,firstRaw),crossesStart=firstRaw[0]>=first.bounds[0]-.25&&firstRaw[0]<first.bounds[2]&&firstRaw[2]>first.bounds[2]&&firstRaw[1]>=first.bounds[1]-.25&&firstRaw[3]<=first.bounds[3]+.25;
   if(!contained&&!crossesStart)continue;
   // A single exact raw text item may span two consecutive renderer SHOWs.
   // Candidate offsets must match the full first-item spelling or its actual
   // initial SHOW segment; no partial raw spelling is accepted on its own.
   const offsets=[];for(let j=0;j<t.length;j++){const tail=t.slice(j);if(tail.startsWith(lead)||crossesStart&&lead.startsWith(tail))offsets.push(j);}
   for(const off of offsets){
    const prefix=t.slice(0,off);let joined='',end=a,valid=true;const used=[];
    for(;end<rows.length;end++){const s=rows[end],x=normal(s?.text);if(!x)continue;if(!s.eligible||!rect(s.bounds)){valid=false;break;}const prior=joined.length;joined+=x;used.push({rowIndex:end,show:s,start:prior,end:joined.length,raw:x});
     const currentText=joined.slice(off);if(currentText.length>=rawText.length){if(!currentText.startsWith(rawText))valid=false;break;}if(!rawText.startsWith(currentText)){valid=false;break;}
    }
    if(!valid||joined.slice(off,off+rawText.length)!==rawText)continue;
    const suffix=joined.slice(off+rawText.length),entries=[];let consumed=0,foreign=[],gaps=[];
    if(!prefix&&!suffix)continue; // Whole SHOW routes remain unchanged.
    for(const row of used){
     const left=Math.max(row.start,off)-off,right=Math.min(row.end,off+rawText.length)-off;if(left>=right){valid=false;break;}
     const selected=pieces.filter(p=>p.start<right&&p.end>left);if(!selected.length||selected[0].start>left||selected.at(-1).end<right){valid=false;break;}
     // A raw item spanning consecutive SHOWs is never split by guessed
     // character widths. Its internal cut is supplied solely by the actual
     // adjacent native SHOW boundary, same complete raw spelling, and the
     // true raw item's containing horizontal/vertical extent. A disjoint
     // or displaced renderer run is not a continuation of the same item.
     const slices=[];for(const p of selected){
      const q=p.rect,g=row.show.bounds,crossLeft=p.start<left,crossRight=p.end>right,previous=used[used.indexOf(row)-1],next=used[used.indexOf(row)+1];
      const joins=(a,b)=>{
       if(!a||!b||Math.abs(a.bounds[1]-b.bounds[1])>.25||Math.abs(a.bounds[3]-b.bounds[3])>.25)return false;
       if(Math.abs(a.bounds[2]-b.bounds[0])<=.25)return true;
       // PDF's visible SHOW envelope trims the real blank advance. A
       // selected raw item can span multiple SHOWs separated by that
       // actual printed whitespace. The complete source spelling and
       // exact raw-owner extent already bind both sides; permit a
       // measured disjoint gap only at an authored whitespace boundary,
       // inside this same raw owner, with no foreign raw baseline in it.
       // Adjacent line metric envelopes may touch; the gap is never
       // a selected SHOW, and later exact foreign pixel checks remain.
       if(a.bounds[2]>=b.bounds[0]||q[0]>=a.bounds[2]||q[2]<=b.bounds[0]||!(/\s$/u.test(a.text)||/^\s/u.test(b.text)))return false;
       const gap=[a.bounds[2],Math.max(a.bounds[1],b.bounds[1]),b.bounds[0],Math.min(a.bounds[3],b.bounds[3])];
       if(!gapClear(gap))return false;gaps.push(gap);return true;
      };
      if(q[1]<g[1]-.25||q[3]>g[3]+.25||(!crossLeft&&q[0]<g[0]-.25)||(!crossRight&&q[2]>g[2]+.25&&p.raw.str===p.raw.str.trimEnd())||crossLeft&&(!joins(previous?.show,row.show)||q[0]>=g[0]||q[2]<=g[0])||crossRight&&(!joins(row.show,next?.show)||q[2]<=g[2]||q[0]>=g[2])){valid=false;break;}
      const start=Math.max(p.start,left)-p.start,stop=Math.min(p.end,right)-p.start,sourceText=p.sourceText.slice(start,stop),rawText=p.rawText.slice(start,stop),bounds=[crossLeft?g[0]:q[0],q[1],crossRight?g[2]:q[2],q[3]];
      if(!rect(bounds)||sourceText.length!==rawText.length){valid=false;break;}
      slices.push({sourceText,rect:bounds});
     }
     if(!valid||!slices.length)break;
     const before=row.rowIndex===a?prefix:'',after=row.rowIndex===end?suffix:'',rawBounds=union(slices.map(p=>p.rect));
     const selectedBounds=[before?Math.max(rawBounds[0],row.show.bounds[0]):row.show.bounds[0],row.show.bounds[1],after?Math.min(rawBounds[2],row.show.bounds[2]):row.show.bounds[2],row.show.bounds[3]];
     if(!rect(selectedBounds)){valid=false;break;}
     const pre=adjacent(indices[0]-1,-1,before,row.show,selectedBounds),post=adjacent(indices.at(-1)+1,1,after,row.show,selectedBounds);
     if(!pre||!post){valid=false;break;}foreign.push(...pre,...post);
     const sourceText=slices.map(p=>p.sourceText).join(''),selectedRaw=rawText.slice(left,right),spelling=row.show.text.normalize('NFC'),at=[];
     for(let i=0;i<spelling.length;i++)if(!/\s/u.test(spelling[i]))at.push(i);
     const from=left+off-row.start,to=right+off-row.start;
     if(sourceText.length!==selectedRaw.length||from<0||to>at.length){valid=false;break;}
     let roleText='',position=0;for(let j=at[from];j<=at[to-1];j++)roleText+=/\s/u.test(spelling[j])?spelling[j]:sourceText[position++];
     if(normal(roleText)!==sourceText||position!==sourceText.length){valid=false;break;}
     entries.push({rowIndex:row.rowIndex,operatorIndex:row.show.i,fullText:row.show.text,rawText:selectedRaw,sourceText,roleText,selectedBounds,foreign:[...pre,...post],prefix:before,suffix:after});consumed+=right-left;
    }
    if(!valid||consumed!==rawText.length||!foreign.length||entries.some(e=>foreign.some(f=>rectanglesOverlap(e.selectedBounds,f.rect))))continue;
    matches.push({entries,foreign,gaps});
   }
  }
  if(matches.length!==1||!current())return null;
  const {entries,foreign,gaps}=matches[0],stamp=JSON.stringify([box,scope,indices,chosen,entries.map(e=>rows[e.rowIndex]),foreign.map(x=>raw[x.index])]),refs=chosen.slice(),frefs=foreign.map(x=>raw[x.index]),showRefs=entries.map(e=>rows[e.rowIndex]);let live=true;
  const active=()=>{try{return live=live&&current()===true&&indices.every((i,j)=>raw[i]===refs[j])&&entries.every((e,j)=>rows[e.rowIndex]===showRefs[j])&&foreign.every((x,j)=>raw[x.index]===frefs[j])&&gaps.every(gapClear)&&JSON.stringify([box,scope,indices,chosen,entries.map(e=>rows[e.rowIndex]),foreign.map(x=>raw[x.index])])===stamp;}catch{return live=false;}};
  const sealed=Object.freeze({entries:Object.freeze(entries.map(e=>Object.freeze({...e,selectedBounds:Object.freeze(e.selectedBounds),foreign:Object.freeze(e.foreign.map(f=>Object.freeze({...f,rect:Object.freeze(f.rect)})))}))),foreign:Object.freeze(foreign.map(f=>Object.freeze({...f,rect:Object.freeze(f.rect)}))),scope:Object.freeze(union([scope,...entries.map(e=>e.selectedBounds)])),sourceText:box.text,current:active,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  if(!active())return null;proofTokens.set(sealed,{rows,raw});return sealed;
 }catch{return null;}
}
