import {openAdvanced} from './open-advanced.mjs';
// Test-only bounded source-row paint witnesses. No app or owner authority.
export function mitBandPixelProof({before,after,width,height,channels,band,masks,physicalMasks},documentLike=globalThis.document){
 if(!before&&!after){
  const a=documentLike.getElementById('pdf-compare-before'),b=documentLike.getElementById('pdf-compare-after'),ds=documentLike.getElementById('pdf-compare-stage')?.dataset;
  if(a?.width!==width||b?.width!==width||a.height!==height||b.height!==height||ds?.page!=='1'||ds.ready!=='true'||ds.imagesReady!=='true'||ds.updating==='true'||documentLike.getElementById('pdf-compare-page')?.value!=='1')return null;
  before=a.getContext('2d').getImageData(0,0,width,height).data;after=b.getContext('2d').getImageData(0,0,width,height).data;channels=4;
 }
 const valid=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[0]>=0&&r[1]>=0&&r[2]<=width&&r[3]<=height&&r[0]<r[2]&&r[1]<r[3];
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width*height>15_000_000||![3,4].includes(channels)||before?.length!==width*height*channels||after?.length!==before.length||!valid(band)||!Array.isArray(masks)||masks.length!==2||!masks.every(r=>valid(r)&&r[0]>=band[0]&&r[1]>=band[1]&&r[2]<=band[2]&&r[3]<=band[3]))return null;
 let protectedPixels=0,protectedChanged=0,sharedSeamPixels=0,sharedSeamChanged=0;
 // Optional exact floating raster-space bounds. Keep the original integer
 // protection rule unchanged: sampled two-owner pixels remain protected.
 const exact=Array.isArray(physicalMasks)&&physicalMasks.length===2&&!physicalMasks.some((r,i)=>!Array.isArray(r)||r.length!==4||!r.every(Number.isFinite)||r[0]>=r[2]||r[1]>=r[3]||r.some((v,j)=>(j<2?Math.floor(v):Math.ceil(v))!==masks[i][j]));
 const seam=exact?{changedByCoverage:{both:0,one:0,neither:0},color:{darkToLight:0,lightToDark:0,other:0},samples:[],truncated:false}:null;
 const rgb=(a,x,y)=>x>=0&&y>=0&&x<width&&y<height?Array.from(a.subarray((y*width+x)*channels,(y*width+x)*channels+3)):null;
 const coverage=(m,x,y)=>Math.max(0,Math.min(m[2],x+1)-Math.max(m[0],x))*Math.max(0,Math.min(m[3],y+1)-Math.max(m[1],y));
 const rows=masks.map(()=>({changed:0,removed:0,added:0}));
 for(let y=band[1];y<band[3];y++)for(let x=band[0];x<band[2];x++){
  const p=(y*width+x)*channels,owners=masks.flatMap(([l,t,r,b],i)=>x>=l&&x<r&&y>=t&&y<b?[i]:[]);
  let changed=false;for(let c=0;c<channels;c++)if(before[p+c]!==after[p+c])changed=true;
  // The original PDF-space masks are disjoint. Rounded shared raster seam
  // pixels have no unique owner, so any change there is a failure, not an
  // extra allowance or a pixel counted twice.
  if(owners.length!==1){protectedPixels++;if(changed)protectedChanged++;if(owners.length===2){sharedSeamPixels++;if(changed){sharedSeamChanged++;
   if(seam){
    const area=physicalMasks.map(m=>coverage(m,x,y)),n=area.filter(v=>v>0).length;
    seam.changedByCoverage[n===2?'both':n===1?'one':'neither']++;
    const old=rgb(before,x,y),now=rgb(after,x,y),a=Math.min(...old),b=Math.min(...now);
    seam.color[a<150&&b>210?'darkToLight':a>210&&b<150?'lightToDark':'other']++;
    if(seam.samples.length<32)seam.samples.push({x,y,coverage:area,before:old,after:now,above:[rgb(before,x,y-1),rgb(after,x,y-1)],below:[rgb(before,x,y+1),rgb(after,x,y+1)]});else seam.truncated=true;
   }
  }}continue;}
  if(!changed)continue;const out=rows[owners[0]];out.changed++;
  const old=Math.min(before[p],before[p+1],before[p+2]),now=Math.min(after[p],after[p+1],after[p+2]);
  if(old<150&&now>210)out.removed++;if(old>210&&now<150)out.added++;
 }
 return {rows,protectedPixels,protectedChanged,sharedSeamPixels,sharedSeamChanged,...(seam?{seam}:physicalMasks!==undefined?{seam:null}:{})};
}
// Each complete independent observation may fail at raster, geometry, proof
// or assertion. Preserve its first thrown identity and diagnostic, even if a
// later resolution fails before producing pixels. No retries or acceptance.
export async function collectMitSavedProofs({observe,requireProof,record,readFailure}){
 let first=null;
 for(const dpi of [144,216]){
  let proof,observed=false;
  try{
   proof=await observe(dpi);observed=true;
   record({dpi,...proof});
   requireProof(proof,dpi);
  }catch(error){
   first??={error,proof:readFailure()};
   if(!observed)record({dpi,state:'observation-held'});
  }
 }
 return first;
}
// Only the exact target role tokens, on the actual measured source tiles.
// A trace is not a paint receipt: actual Preview/Save protected pixels must
// also pass independently. No raw source or target content is retained.
export function verifyMitStyleTrace(events,tiles,mode){
 if(!['preview','save'].includes(mode)||!Array.isArray(events)||events.length>2048||!Array.isArray(tiles)||tiles.length!==2||tiles.some(t=>!Array.isArray(t)||t.length!==2||!t.every(n=>Number.isSafeInteger(n)&&n>0)))return null;
 const candidates=events.filter(e=>e&&['reserve','engage'].includes(e.role)&&tiles.some(([w,h])=>e.width===w&&e.height===h));
 const ids=[...new Set(candidates.map(e=>e.canvas))];if(ids.length!==1||!Number.isSafeInteger(ids[0]))return null;
 const group=events.filter(e=>e.canvas===ids[0]),r=group.filter(e=>e.role!=='stamp'),stamps=group.filter(e=>e.role==='stamp'),roles=['before','system','reserve','before','system','engage'];
 if(r.length!==roles.length||r.some((e,i)=>e.role!==roles[i]||e.bold!==(e.role!=='system')||e.italic!==false||typeof e.ink!=='string'||!/^#[a-f0-9]{6}$/iu.test(e.ink)||
    !tiles.some(([w,h])=>e.width===w&&e.height===h)||![e.x,e.y,e.advance,e.fontPx].every(Number.isFinite)||e.x<0||e.y<=0||e.y>e.height||e.advance<=0||e.x+e.advance>e.width+.01||e.fontPx<12))return null;
 // Both original tiles must have actual measured target drawing.
 if(stamps.length!==2||stamps.some((e,i)=>e.mode!==mode||e.width!==tiles[i][0]||e.height!==tiles[i][1]))return null;
 // Each actual source tile must be consumed once, after all its own
 // measured target tokens and before the next tile is drawn.
 let from=0;for(const stamp of stamps){const at=group.indexOf(stamp),prior=group.slice(from,at);
  if(!prior.length||prior.some(e=>e.role==='stamp'||e.width!==stamp.width||e.height!==stamp.height))return null;from=at+1;
 }
 if(from!==group.length||!tiles.every(([w,h])=>r.some(e=>e.width===w&&e.height===h))||r[0].ink!==r[3].ink||r[1].ink!==r[4].ink)return null;
 return {beforeBold:2,controlBold:2,systemRegular:2,samePreconditionInk:true,sameSystemInk:true,tiles:2,consumedTiles:2,minimumFontPoints:Math.min(...r.map(e=>e.fontPx))/2.5};
}
// Installed only by this exact test context (including the authenticated SOP
// iframe). Does not change draw arguments, result, or application state.
export function installMitStyleTrace(){
 const P=globalThis.CanvasRenderingContext2D?.prototype,original=P?.fillText,draw=P?.drawImage,B=globalThis.HTMLCanvasElement?.prototype,blob=B?.toBlob;if(typeof original!=='function'||typeof draw!=='function'||typeof blob!=='function')throw Error('MIT canvas trace unavailable');
 let events=[],active=false,overflow=false,next=0,ids=new WeakMap();
 Object.defineProperty(window,'qaMitTraceReset',{value:()=>{events=[];overflow=false;next=0;ids=new WeakMap();active=true;}});
 Object.defineProperty(window,'qaMitTraceRead',{value:()=>{active=false;return overflow?null:events.slice();}});
 const seal=(canvas,mode,width,height)=>{try{if(!active||!ids.has(canvas))return;if(events.length>=2048){overflow=true;return;}events.push({canvas:ids.get(canvas),role:'stamp',mode,width,height});}catch{overflow=true;}};
 P.drawImage=function(...args){const result=Reflect.apply(draw,this,args);
  if(active&&args.length===5&&args.slice(1).every(Number.isFinite)&&args[0] instanceof HTMLCanvasElement)seal(args[0],'preview',args[0].width,args[0].height);
  return result;
 };
 B.toBlob=function(...args){if(!active||!ids.has(this)||typeof args[0]!=='function')return Reflect.apply(blob,this,args);
  const canvas=this,width=canvas.width,height=canvas.height,cb=args[0];
  return Reflect.apply(blob,this,[function(result){if(result?.size>0&&result.type==='image/png')seal(canvas,'save',width,height);return Reflect.apply(cb,this,[result]);},...args.slice(1)]);
 };
 P.fillText=function(...args){
  const out=Reflect.apply(original,this,args);
  if(!active||typeof args[0]!=='string')return out;
  try{const t=args[0],role=t==='前'?'before':t==='RESERVE THE SYSTEM'?'reserve':t==='ENGAGE THE MACHINE'?'engage':[...t.matchAll(/(?<![A-Za-z0-9_-])CORAL(?![A-Za-z0-9_-])/gu)].length===1?'system':null;
  if(!role)return out;
  if(events.length>=2048){overflow=true;return out;}
  const canvas=this.canvas;if(!ids.has(canvas))ids.set(canvas,++next);
  const font=this.font,size=font.match(/(\d+(?:\.\d+)?)px\b/u),ink=typeof this.fillStyle==='string'?this.fillStyle:null;
  events.push({canvas:ids.get(canvas),role,bold:/(?:^|\s)(?:bold|[6-9]00)(?=\s)/u.test(font),italic:/\b(?:italic|oblique)\b/u.test(font),ink,width:canvas.width,height:canvas.height,x:args[1],y:args[2],advance:this.measureText(t).width,fontPx:size?Number(size[1]):null});
  }catch{overflow=true;}
  return out;
 };
}

// A page switch alone can reuse either of the two committed direct frames.
// Close the settled public panel first (the real close handler clears those
// frames), then arm the passive witness before opening a new generation.
export async function freshMitPreviewTrace(view,onStage=()=>{}){
 const compare=view.locator('#pdf-compare'),select=view.locator('#pdf-compare-page');
 const settled=page=>view.waitForFunction(expected=>{
  const d=document.getElementById('pdf-compare-stage')?.dataset,a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after');
  return d?.page===expected&&d.ready==='true'&&d.imagesReady==='true'&&d.updating!=='true'&&document.getElementById('pdf-compare-page')?.value===expected&&a?.width>0&&a.height>0&&a.width===b?.width&&a.height===b.height;
 },page,{timeout:60000});
 if(await compare.isVisible()){
  onStage('prior-preview-settle');await settled(await select.inputValue());
  onStage('prior-preview-disclosure');const close=await openAdvanced(view,'pdf-compare-close',{timeout:15000});
  onStage('prior-preview-close');await close.click({timeout:15000});
  onStage('prior-preview-hidden');await compare.waitFor({state:'hidden',timeout:15000});
 }
 onStage('preview-trace-reset');await view.evaluate(()=>window.qaMitTraceReset());
 onStage('preview-reopen');await view.locator('#pdf-compare-open').click({timeout:15000});
 const selected=await select.inputValue();
 onStage('reopened-page-settle');await settled(selected);
 if(selected!=='1'){
  // Reopen may restore page 2. Settle it before resetting the witness;
  // page 1 is still absent from the freshly-cleared direct frame cache.
  onStage('page-one-trace-reset');await view.evaluate(()=>window.qaMitTraceReset());
  onStage('page-one-select');await select.selectOption('1');
  onStage('page-one-settle');await settled('1');
 }
}
