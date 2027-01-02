import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {ordinarySourceTrademarkMarker,trademarkMarkerTargetStyles} from '../src/ordinary-local-target-reflow.mjs';
function fixture(){
 const a={str:'®',transform:[8,0,0,8,52,70],width:7,height:8,fontName:'symbol',hasEOL:false},b={str:'*',transform:[8,0,0,8,59,70],width:4,height:8,fontName:'normal',hasEOL:false},last={i:103,text:'®',eligible:true,bounds:[52,68,59,77]},mark={i:106,text:'*',eligible:true,bounds:[59,68,63,77]};
 return {source:'Cleaning TestBrand®',target:'清潔 TestBrand® 用品',raw:[{str:'Cleaning TestBrand'},a,b],rows:[{i:99,text:'Cleaning TestBrand',eligible:true,bounds:[2,61,52,74]},last,mark],owned:[[0,1]],groups:[[99,103]],current:()=>true};
}
test('unassigned original raised footnote sign travels with an unchanged exact trademark, not detached at stale position',()=>{
 const a=fixture(),marker=ordinarySourceTrademarkMarker(a);assert.ok(marker?.current());assert.equal(marker.visualTarget,'清潔 TestBrand®* 用品');assert.equal(a.target,'清潔 TestBrand® 用品','canonical target unchanged');assert.equal(marker.rawIndex,2);assert.equal(marker.show.i,106);assert.equal(marker.paintAuthority,false);assert.equal(marker.saveAuthority,false);
 const styles=trademarkMarkerTargetStyles([{start:0,end:a.target.length,ink:'#000000'}],marker,{ink:'#123456',bold:false,italic:false});assert.equal(styles[1].start,marker.insert);assert.equal(styles[1].end,marker.insert+1);assert.equal(styles[1].ink,'#123456');assert.equal(styles[2].start,marker.insert+1);
 const code=fs.readFileSync(new URL('../src/pdf-local-multiline-preview.mjs',import.meta.url),'utf8');assert.match(code,/markerOwner\.rows\.some\(r=>r\?\.indices\.includes\(trademarkMarker\.rawIndex\)\)/);assert.match(code,/ordinaryVisualSelectedModeZeroShowsDisjoint\(trace,\[\.\.\.ids,trademarkMarker\.show\.i\]\)/);assert.match(code,/groups\[0\]\.push\(trademarkMarker\.show\.i\)/);assert.match(code,/natural\.lines\.join\(''\)!==trademarkMarker\.visualTarget/);
});
test('foreign or ambiguous source punctuation, changed current or target trademark, and different baseline are not inferred',()=>{
 for(const change of [a=>a.raw[2].str='!',a=>a.raw[2].transform[5]=66,a=>a.raw[2].transform[4]=61,a=>a.rows[2].eligible=false,a=>a.rows[2].text='?',a=>a.current=()=>false,a=>a.target='清潔另一品牌',a=>a.target+=' TestBrand®',a=>a.target+='*']){
  const a=fixture();change(a);assert.equal(ordinarySourceTrademarkMarker(a),null);
 }
});
