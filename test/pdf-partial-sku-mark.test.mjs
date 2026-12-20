import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as style from '../src/pdf-style.mjs';
const {pdfVectorMarks,pdfPartialSkuDecoration}=style;
const ops=Object.fromEntries(['save','restore','clip','constructPath','beginText','endText','setFillRGBColor','setFont','setCharSpacing','setTextMatrix','showText','endMarkedContent','beginMarkedContentProps','eoFill','fill'].map((k,i)=>[k,i+1]));
const code='AB123CD',full=code+'-7-2',ink='#0070c0',matrix=x=>[Float32Array.from([12,0,0,12,x,102])],glyph=x=>[Array.from(x,unicode=>({unicode}))];
const rect=[ops.eoFill,[Float32Array.from([0,80,100,1,130,100,1,130,101,1,80,101,4])],Float32Array.from([80,100,130,101])];
const runs=[{text:code,x:80,y:102,w:50,h:12},{text:'-7-2 900 Grit',x:130,y:102,w:83,h:12}];
const translated='改用 '+full+' 900 號研磨墊。';
const fake=(color=ink,payload=rect,restart=130)=>{
 const rows=[['save'],['clip'],['constructPath',[99]],['beginText'],['setFillRGBColor',[color]],['setFont'],['setCharSpacing'],['setTextMatrix',matrix(80)],['showText',glyph(code)],['endText'],['restore'],['setFillRGBColor',[ink]],['constructPath',payload],['endMarkedContent'],['beginMarkedContentProps'],['save'],['clip'],['constructPath',[99]],['beginText'],['setFillRGBColor',['#000000']],['setFont'],['setTextMatrix',matrix(restart)],['showText',glyph('-')]];
 return {fnArray:rows.map(x=>ops[x[0]]),argsArray:rows.map(x=>x[1])};
};
test('even-odd blue rule belongs only to the isolated prefix of the full printed identifier',()=>{
 const list=pdfVectorMarks(fake(),ops);
 assert.equal(list.length,1);
 const [plan]=pdfPartialSkuDecoration(list,runs,translated);
 assert.equal(plan.code,code);
 assert.equal(plan.fullCode,full);
 assert.equal(plan.mark.pathIndex,12);
 assert.equal(plan.mark.ink,ink);
 assert.equal(plan.baseY,102);
});
test('mismatched color, geometry, suffix, repeated output or source ambiguity cannot rebind the rule',()=>{
 for(const v of [fake('#000000'),fake(ink,rect,132)])assert.deepEqual(pdfVectorMarks(v,ops),[]);
 const marks=pdfVectorMarks(fake(),ops);
 assert.equal(pdfPartialSkuDecoration(marks,runs,translated.replace('-7-2','-7-3')),null);
 assert.equal(pdfPartialSkuDecoration(marks,runs,translated+' '+full),null);
 assert.equal(pdfPartialSkuDecoration([...marks,...marks],runs,translated),null);
});
