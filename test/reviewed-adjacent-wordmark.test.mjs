import test from 'node:test';import assert from 'node:assert/strict';import {adjacentWordmarkDimensions,bindAdjacentWordmarkArtwork,planAdjacentWordmarkCaption} from '../src/reviewed-adjacent-wordmark.mjs';
const rows=[{translation:'豐美國際'},{translation:'Wilshire 污染管制部'},{translation:'清潔關鍵表面'}],anchor=[219.3,627.72,388.38,710.64],pageBounds=[0,0,612,792],measure=(text,size)=>({width:[...text].length*size*.75,actualBoundingBoxAscent:size*.8,actualBoundingBoxDescent:size*.2});
test('complete three-line adjacent caption uses actual free neighboring geometry and natural fit, never logo pixels',()=>{const proof={anchor,rows,current:()=>true};const p=planAdjacentWordmarkCaption({proof,occupied:[anchor],pageBounds,measure});assert.deepEqual(p.box,[219.3,578.72,388.38,623.72]);assert.equal(p.size,12);assert.equal(p.rows.length,3);const blockedBelow=[anchor,[219,550,389,626]];const side=planAdjacentWordmarkCaption({proof,occupied:blockedBelow,pageBounds,measure});assert.deepEqual(side.box.map(v=>Math.round(v*100)/100),[392.38,646.68,561.46,691.68]);const blockedSide=[...blockedBelow,[0,640,219,700],[389,640,612,700]];assert.deepEqual(planAdjacentWordmarkCaption({proof,occupied:blockedSide,pageBounds,measure})?.box,[219.3,714.64,388.38,759.64]);assert.equal(planAdjacentWordmarkCaption({proof,occupied:[...blockedSide,[219,714,389,760]],pageBounds,measure}),null);assert.equal(planAdjacentWordmarkCaption({proof:{...proof,current:()=>false},occupied:[anchor],pageBounds,measure}),null);assert.equal(planAdjacentWordmarkCaption({proof,occupied:[anchor],pageBounds,measure:()=>({width:500,actualBoundingBoxAscent:30,actualBoundingBoxDescent:10})}),null);});
test('shape alone is not a source artwork identity',async()=>{assert.equal(adjacentWordmarkDimensions(517,253),true);assert.equal(adjacentWordmarkDimensions(352,174),true);assert.equal(adjacentWordmarkDimensions(516,253),false);assert.equal(await bindAdjacentWordmarkArtwork({source:new ArrayBuffer(100),page:1,placement:{anchor,width:517,height:253},rawImage:{width:517,height:253,ref:'78R'},raster:[anchor],occupied:[anchor],current:()=>true}),null);});

test('narrow actual-like wordmark vacancy wraps without splitting Latin names, preserves all three readings and rejects protected neighbors',async()=>{
 const {planAdjacentWordmarkWrappedCaption}=await import('../src/reviewed-adjacent-wordmark.mjs');
 const narrowMeasure=(text,size)=>({width:[...text].reduce((n,ch)=>n+size*(/\p{Script=Han}/u.test(ch)?1:.5),0),actualBoundingBoxAscent:size*.75,actualBoundingBoxDescent:size*.2});
 const proof={anchor:[211.6,644.45,390.64,750.65],rows,current:()=>true},left=[49.5,605.55,147.3,732.6],right=[432.55,612.6,586.53,733.8];
 const fit=planAdjacentWordmarkWrappedCaption({proof,occupied:[proof.anchor,left,right],pageBounds,measure:narrowMeasure});
 assert.ok(fit);assert.ok(fit.box[0]>left[2]&&fit.box[2]<proof.anchor[0]);
 assert.ok(fit.lines.some(r=>r.text==='Wilshire'));assert.equal(fit.lines.map(r=>r.text).join('').replace(/\s/gu,''),rows.map(r=>r.translation).join('').replace(/\s/gu,''));
 assert.equal(planAdjacentWordmarkWrappedCaption({proof,occupied:[proof.anchor,[0,0,211.6,792],[390.64,0,612,792]],pageBounds,measure:narrowMeasure}),null);
 assert.equal(planAdjacentWordmarkWrappedCaption({proof:{...proof,current:()=>false},occupied:[proof.anchor,left,right],pageBounds,measure:narrowMeasure}),null);
 assert.equal(adjacentWordmarkDimensions(703,347),true);
});

test('same adjacent side shifts only a few points to clear a real photo edge and before an original footer',()=>{
 const proof={anchor:[54,50,150,97],rows,current:()=>true},photo=[158,94,634,450],footer=[160,25,650,44],blockedBelow=[0,0,154,49],bounds=[0,0,792,612];
 const fit=planAdjacentWordmarkCaption({proof,occupied:[proof.anchor,photo,footer,blockedBelow],pageBounds:bounds,measure:(text,size)=>({width:[...text].reduce((n,ch)=>n+size*(/\p{Script=Han}/u.test(ch)?1:.48),0),actualBoundingBoxAscent:size*.75,actualBoundingBoxDescent:size*.2})});
 assert.ok(fit);assert.ok(fit.box[0]>150&&fit.box[1]>=footer[3]&&fit.box[3]<=photo[1]);assert.ok(Math.abs((fit.box[1]+fit.box[3])/2-(50+97)/2)<=47/4);
});

test('a genuine twice-blocked bottom/side logo can use only the immediately above free region',()=>{
 const proof={anchor:[54,25,150,72],rows,current:()=>true},bounds=[0,0,792,612],blocked=[proof.anchor,[0,0,154,24],[0,25,53,74],[154,0,700,120]],m=(text,size)=>({width:[...text].reduce((n,ch)=>n+size*(/\p{Script=Han}/u.test(ch)?1:.48),0),actualBoundingBoxAscent:size*.75,actualBoundingBoxDescent:size*.2});
 const fit=planAdjacentWordmarkCaption({proof,occupied:blocked,pageBounds:bounds,measure:m});assert.deepEqual(fit?.box,[54,76,150,121]);
 assert.equal(planAdjacentWordmarkCaption({proof,occupied:[...blocked,[54,75,150,130]],pageBounds:bounds,measure:m}),null);
});
