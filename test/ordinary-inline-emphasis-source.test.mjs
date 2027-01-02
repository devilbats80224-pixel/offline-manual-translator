import test from 'node:test';
import assert from 'node:assert/strict';
import {bindOrdinaryInlineEmphasis,bindOrdinaryInlineEmphasisDisplay,clearOrdinaryInlineEmphasis} from '../src/ordinary-inline-emphasis-source.mjs';
const edition='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82',source='New Procedure: <30 Minutes using Diamond ScrubPADS & DI water ABLE TO REMOVE MUCH MORE DEPOSITION BUILDUP WITH DIAMOND SCRUBPADS',target='新版流程：使用鑽石研磨墊（Diamond ScrubPADS）及去離子水，耗時 <30 分鐘，可去除更多的累積沉積物。',rect=[343.32000732421875,232.97999572753906,380.1000061035156,234.17999267578125],OPS={showText:44,constructPath:91,fill:22,setFillRGBColor:59,restore:11,transform:12};
function fixture(){
 const proof={members:[20,21],source,target,selectedShows:[485,495,500,519,529,541],rows:[{}, {original:'ABLE TO REMOVE MUCH MORE DEPOSITION',indices:[63,65],shows:[519,529],h:12,y:235.0201}]},list={fnArray:new Array(542).fill(0),argsArray:new Array(542).fill(null)},items=new Array(64).fill(null);
 items[63]={str:'ABLE TO REMOVE MUCH',transform:[12,0,0,12,234,235.0201]};
 const put=(i,fn,args)=>{list.fnArray[i]=fn;list.argsArray[i]=args;};
 put(508,OPS.setFillRGBColor,['#ffff00']);put(509,OPS.constructPath,[OPS.fill,[],[234,232.56,501.78,247.02]]);
 put(512,OPS.setFillRGBColor,['#0070c0']);put(519,OPS.showText,[[...items[63].str].map(unicode=>({unicode}))]);
 put(522,OPS.constructPath,[OPS.fill,[new Float32Array([0,rect[0],rect[1],1,rect[2],rect[1],1,rect[2],rect[3],1,rect[0],rect[3],4])],new Float32Array(rect)]);
 put(533,OPS.constructPath,[OPS.fill,[],[234,218.04,470.4,232.56]]);
 const native=[{kind:'vector',index:509,scope:[233,231.56,502.78,248.02]},{kind:'vector',index:522,scope:[342.32,231.98,381.1,235.18]},{kind:'vector',index:533,scope:[233,217.04,471.4,233.56]}];
 return {edition,page:1,proof,list,raw:{items},OPS,native};
}
test('exact authored MUCH underline is source-bound to approved 更多, not an unrelated vector',()=>{
 const a=fixture(),v=bindOrdinaryInlineEmphasis(a);assert.ok(v);assert.equal(target.slice(v.style.start,v.style.end),'更多');assert.equal(v.style.ink,'#0070c0');assert.equal(bindOrdinaryInlineEmphasisDisplay(v,a.list,OPS,a.proof.selectedShows),522);
 assert.equal(bindOrdinaryInlineEmphasis({...a,proof:{...a.proof,target:target+'！'}}),false);
 assert.equal(bindOrdinaryInlineEmphasis({...a,native:[...a.native,{kind:'vector',index:530,scope:[345,233,346,234]}]}),false);
 assert.equal(bindOrdinaryInlineEmphasisDisplay(v,a.list,OPS,[529]),null);
 a.list.fnArray[523]=OPS.constructPath;a.list.argsArray[523]=a.list.argsArray[522];assert.equal(bindOrdinaryInlineEmphasisDisplay(v,a.list,OPS,a.proof.selectedShows),null);
});
test('only independently omitted source vector pixels on exact backing are released',()=>{
 const binding=bindOrdinaryInlineEmphasis(fixture()),w=60,h=10,original=new Uint8ClampedArray(w*h*4),yellow=[255,255,0,255],ink=[0,112,192,255];
 for(let i=0;i<original.length;i+=4)original.set(yellow,i);
 for(let y=3;y<5;y++)for(let x=5;x<55;x++)original.set(ink,(y*w+x)*4);
 const clean=original.slice();for(let y=3;y<5;y++)for(let x=5;x<55;x++)clean.set(yellow,(y*w+x)*4);
 const args={binding,original,prior:original.slice(),base:original.slice(),clean,width:w,height:h,L:0,T:0,project:()=>[5,3,55,5],blocked:()=>false,current:()=>true},proof=clearOrdinaryInlineEmphasis(args);
 assert.equal(proof.removed,100);assert.deepEqual(args.base,original,'source proof cannot paint on its own');
 assert.equal(clearOrdinaryInlineEmphasis({...args,blocked:(x,y)=>x===6&&y===4}),null);
 assert.equal(clearOrdinaryInlineEmphasis({...args,clean:original.slice()}),null);
 const foreign=clean.slice();foreign.set([255,0,0,255],(3*w+10)*4);assert.equal(clearOrdinaryInlineEmphasis({...args,clean:foreign}),null);
});
