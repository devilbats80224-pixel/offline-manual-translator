import assert from 'node:assert/strict';
import {createCanvas} from '@napi-rs/canvas';
import {fo13NativeEdition,fo13NativeScopes,fo13RasterBounds,fo13ExteriorStrokeScope} from '../src/public-fo13-native-binding.mjs';
import * as currentOwnerModule from '../src/fo13-current-owner-clean.mjs';
// Existing exact source page only. Seed actual original owner and retained
// vector crops; never render or repaint the full source in this regression.
export async function verifyFo13Page5CurrentOwnerCrops({page,list,request,OPS,current,module=currentOwnerModule}){
 const {fo13Page5CurrentOwnerFilter,prepareFo13Page5CurrentOwnerClean}=module;
 assert.equal(typeof fo13Page5CurrentOwnerFilter,'function');assert.equal(typeof prepareFo13Page5CurrentOwnerClean,'function');
 const filter=fo13Page5CurrentOwnerFilter({page,list,request,OPS,edition:fo13NativeEdition,current});assert.ok(filter?.current());
 const selected=[238,241,249,252,259,263,267,271,274];
 for(const i of selected)assert.equal(filter.filter(i,list),false);assert.equal(filter.filter(765,list),true);assert.equal(filter.complete(),true);
 const wrong={...list,fnArray:list.fnArray.slice()};wrong.fnArray[238]=OPS.constructPath;
 for(const patch of [{list:wrong},{edition:'0'.repeat(64)},{current:()=>false},{request:{...request,rows:[{...request.rows[0],original:request.rows[0].original+'x'}]}}])assert.equal(fo13Page5CurrentOwnerFilter({page,list,request,OPS,edition:fo13NativeEdition,current,...patch}),null);
 const viewport=page.getViewport({scale:1.5}),width=Math.ceil(viewport.width),height=Math.ceil(viewport.height),before=createCanvas(width,height),ctx=before.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,width,height);
 const project=q=>{const [l,t]=viewport.convertToViewportPoint(q[0],q[3]),[r,b]=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(l),Math.floor(t),Math.ceil(r),Math.ceil(b)];};
 const owners=fo13NativeScopes.map(project),rasters=fo13RasterBounds.map(project),stroke=project(fo13ExteriorStrokeScope),contains=(r,x,y)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3];
 for(const [l,t,r,b] of [...owners,stroke]){const tile=createCanvas(r-l,b-t);await page.render({canvas:tile,viewport,transform:[1,0,0,1,-l,-t],background:'white'}).promise;ctx.putImageData(tile.getContext('2d').getImageData(0,0,r-l,b-t),l,t);tile.width=tile.height=1;}
 const original=ctx.getImageData(0,0,width,height).data,prepared=await prepareFo13Page5CurrentOwnerClean({page,edition:fo13NativeEdition,request,OPS,viewport,before,createCanvas,current});
 assert.ok(prepared?.current(),'current exact original two owner crops');assert.deepEqual(prepared.regions,owners);
 const clean=prepared.canvas.getContext('2d').getImageData(0,0,width,height).data,counts=[0,0],protectedRemoved=Array(7).fill(0);let strokeInk=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const k=(y*width+x)*4,changed=[0,1,2,3].some(j=>original[k+j]!==clean[k+j]);if(contains(stroke,x,y)&&[0,1,2].some(j=>original[k+j]!==255))strokeInk++;if(!changed)continue;const owner=owners.findIndex(q=>contains(q,x,y));assert.ok(owner>=0,'nonowner source remains exact');counts[owner]++;for(const [i,r] of rasters.entries())if(contains(r,x,y)){assert.equal(i,5);assert.equal(owner,1);protectedRemoved[i]++;}}
 assert.ok(counts.every(Boolean));assert.ok(strokeInk);assert.deepEqual(ctx.getImageData(0,0,width,height).data,original);prepared.canvas.width=prepared.canvas.height=1;before.width=before.height=1;
 return {selectedShows:selected.length,counts,protectedRemoved,strokeInk,foreignChanged:0,fullSourceRendered:false,sourceOnly:true};
}
