import test from 'node:test';import assert from 'node:assert/strict';
import {assertOrdinaryRitTranscriptCorrespondence} from './ordinary-rit-source-transcript-proof.mjs';
const OPS={setFont:1,setFillRGBColor:2,showText:3,save:4,restore:5};
const font={name:'Native Bold',missingFile:false,bold:true,black:false,italic:false},page={commonObjs:{get:()=>font}},list={fnArray:[1,3,4,2,3,5,3],argsArray:[['source'],[],[],['#0070c0'],[],[],[]]};
const strict={out:[1,4,6].map(i=>({i,text:'source',eligible:true,units:10,bounds:[0,0,10,10]})),modes:[]},ordinary={out:strict.out.map((r,k)=>({...r,style:{ink:k===1?'#0070c0':'#000000',font:font.name,bold:true,italic:false}})),modes:[]};
test('ordinary styled SHOWs correspond exactly to original transcript and independently current native graphics state',()=>{
 const verify=(trace)=>assertOrdinaryRitTranscriptCorrespondence({strict,ordinary:trace,page,list,OPS});
 assert.notEqual(JSON.stringify(strict),JSON.stringify(ordinary),'old raw object comparison falsely calls style annotation a source difference');
 assert.doesNotThrow(()=>verify(ordinary));
 for(const mutate of [x=>x.out[0].text='different',x=>x.out[0].bounds[0]=1,x=>x.out[0].units=11,x=>x.out[0].eligible=false,x=>x.out[0].i=2,x=>x.out.pop(),x=>x.modes.push([2,3]),x=>x.out[0].style.ink='#ff0000',x=>x.out[0].style.font='Other',x=>x.out[0].style.bold=false,x=>delete x.out[0].style,x=>x.out[0].unexpected=true]){
  const next=structuredClone(ordinary);mutate(next);assert.throws(()=>verify(next));
 }
});
