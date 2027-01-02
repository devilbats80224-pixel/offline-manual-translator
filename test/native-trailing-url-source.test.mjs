import test from 'node:test';
import assert from 'node:assert/strict';
import * as frames from '../src/native-artwork-source.mjs';
const ops={beginText:1,endText:2,setFont:3,setTextMatrix:4,setFillRGBColor:5,setLeadingMoveText:6,setCharSpacing:7,setWordSpacing:8,showText:9};
const source='View demo: https://example.com/demo',target='觀看示範：https://example.com/demo';
const prefix='View demo: ',url='https://example.com/demo',glyphs=s=>[...s].map(unicode=>({unicode,width:500,isSpace:unicode===' '}));
function sample(){
 const fontSize=10,left=20,baseline=100,lead=glyphs(prefix),tail=glyphs(url),move=prefix.length*fontSize*.5;
 return {source,target,rotation:0,annotations:[],items:[{str:source,dir:'ltr',transform:[fontSize,0,0,fontSize,left,baseline],width:(prefix.length+url.length)*fontSize*.5,height:fontSize}],ops,
  list:{fnArray:[1,3,4,5,6,7,8,9,5,6,7,8,9,2],argsArray:[[],['font',fontSize],[[1,0,0,1,left,baseline]],['#000000'],[0,0],[0],[0],[lead],['#0070c0'],[move,0],[0],[0],[tail],[]]}};
}
test('combined native item with independently proved raw prefix and untouched terminal URL is a source-only plan',()=>{
 const x=sample(),p=frames.uprightTrailingUrlSourcePlan?.(x);
 assert.ok(p);assert.equal(p.prefixOperator,7);assert.equal(p.urlOperator,12);assert.equal(p.gap,5);assert.equal(p.prefixTarget,'觀看示範：');assert.equal(p.url,url);assert.equal(p.paintAuthority,false);assert.equal(p.sourceOnly,true);assert.equal(p.prefixInk,'#000000');assert.equal(p.urlInk,'#0070c0');
});
test('no candidate for changed URL, source/target/geometry, raw group, color/font/state or duplicate',()=>{
 const mutate=[
  x=>x.rotation=90,x=>delete x.annotations,x=>x.annotations.push({subtype:'Link'}),x=>x.target+='x',x=>x.target='觀看示範：'+url+' '+url,x=>x.source+='x',x=>x.target='View '+url,
  x=>x.items.push({...x.items[0]}),x=>x.items[0].width+=1,x=>x.items[0].transform[4]+=1,x=>x.items[0].transform[1]=.2,
  x=>x.list.argsArray[7][0].pop(),x=>x.list.argsArray[12][0][0].unicode='X',x=>x.list.argsArray[7][0][0].width=NaN,
  x=>x.list.argsArray[8][0]='#000000',x=>x.list.argsArray[4][0]= '#ff0000',x=>x.list.argsArray[10][0]=.2,
  x=>x.list.argsArray[9][0]-=4.5,x=>x.list.argsArray[9][1]=1,x=>x.list.fnArray[10]=999,
  x=>x.list.argsArray[1][1]=11,x=>x.list.fnArray[11]=3,
  x=>{x.list.fnArray.push(...x.list.fnArray);x.list.argsArray.push(...x.list.argsArray);},
  x=>{x.list.fnArray.push(9);x.list.argsArray.push([glyphs(source)]);},
  x=>{x.list.fnArray.push(9);x.list.argsArray.push([glyphs(url)]);},
 ];
 for(const [i,m] of mutate.entries()){const x=sample();m(x);assert.equal(frames.uprightTrailingUrlSourcePlan?.(x),null,'mutation '+i);}
});
test('all duplicate source directions and oversized reset gaps refuse even if merged width agrees',()=>{
 for(const dir of ['rtl',undefined]){
  const x=sample();x.items.push({...x.items[0],dir});
  assert.equal(frames.uprightTrailingUrlSourcePlan(x),null);
 }
 const x=sample();x.list.argsArray[9][0]+=100;x.items[0].width+=100;
 assert.equal(frames.uprightTrailingUrlSourcePlan(x),null);
 const y=sample();y.list.argsArray[7][0].at(-1).width+=10000;y.list.argsArray[9][0]+=100;y.items[0].width+=100;
 assert.equal(frames.uprightTrailingUrlSourcePlan(y),null);
});
test('actual adjoining terminal space may have a wider glyph with authored spacing, preserving exact prefix and URL owner',()=>{
 const x=sample();x.list.argsArray[7][0].at(-1).width=1200;
 x.list.argsArray[6][0]=-4; // Two actual spaces, including trailing.
 x.list.argsArray[9][0]-=1;x.items[0].width-=1;
 const p=frames.uprightTrailingUrlSourcePlan(x);assert.ok(p);assert.equal(p.gap,8);assert.equal(p.paintAuthority,false);
 x.list.argsArray[9][0]+=2;assert.equal(frames.uprightTrailingUrlSourcePlan(x),null);
});
