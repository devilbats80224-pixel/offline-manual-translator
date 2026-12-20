import assert from 'node:assert/strict';
import test from 'node:test';
import {proveWrappedNativeCaption,wrappedNativeCaptionDraft} from '../src/pdf-wrapped-native-caption.mjs';

const ops=Object.fromEntries(['beginText','endText','beginMarkedContentProps','endMarkedContent','constructPath','setTextMatrix','setCharSpacing','setWordSpacing','setFont','moveText','showText'].map((name,i)=>[name,i+1]));
const text=t=>[[...t].map(unicode=>({unicode}))];
const matrix=(x,y)=>[new Float32Array([10,0,0,10,x,y])];
const head={text:'Fig 12b: CLEANED actuator',x:150,y:200,h:10,eol:true,styleRuns:[{fontName:'strong',x:150,y:200,w:36},{fontName:'body'}]};
const tail={text:'piston',x:150,y:188,w:28,h:10,styleRuns:[{fontName:'body'}]};
const fixture=()=>[
 ['beginText',null],['beginMarkedContentProps',['Span',10]],['setTextMatrix',matrix(150,200)],
 ['showText',text('Fig 12b')],['endMarkedContent',null],['endText',null],['constructPath',[22]],
 ['beginText',null],['beginMarkedContentProps',['P',11]],['setTextMatrix',matrix(186,200)],
 ['showText',text(': CLEANED ')],['moveText',[4,0]],['setFont',['body',1]],['showText',text('actuator ')],
 ['moveText',[-7.6,-1.2]],['showText',text('piston')],['setFont',['strong',1]],
 ['moveText',[2.8,0]],['showText',text(' ')],['endMarkedContent',null],['endText',null],
];
const list=a=>({fnArray:a.map(([op])=>ops[op]),argsArray:a.map(([,arg])=>arg)});
const proof=(a,b,f)=>proveWrappedNativeCaption(a,b,list(f),ops);

test('joins a wrap only when anchored by independent figure glyph and one marked native text block',()=>{
 const f=fixture(),before=JSON.stringify(f);
 const p=proof(head,tail,f);
 assert.deepEqual(p,{figure:'12b',headerOp:3,bodyOp:13,tailOp:15,textOps:[3,10,13,15,18],underlineOp:6});
 assert.equal(JSON.stringify(f),before,'Extractor must not touch source vector/style ops');
 assert.deepEqual(wrappedNativeCaptionDraft({text:head.text+' piston',verifiedWrappedCaption:p,boxes:[{...head,noOverlay:true},{...tail,noOverlay:true}]}),
   {text:'圖 12b：清潔後的致動器活塞',review:false,caution:false});
 assert.equal(wrappedNativeCaptionDraft({text:head.text+' piston',verifiedWrappedCaption:p,boxes:[head,tail]}),null);
 assert.equal(wrappedNativeCaptionDraft({text:head.text+' piston',boxes:[head,tail]}),null);
});

test('independently printed or ambiguous figure/continuation remains untouched',()=>{
 assert.equal(proof({...head,text:'Fig 12a: DIRTY actuator piston'},tail,fixture()),null);
 assert.equal(proof(head,{...tail,x:53},fixture()),null);
 assert.equal(proof(head,{...tail,text:'valve'},fixture()),null);
 assert.equal(proof(head,{...tail,styleRuns:[{fontName:'other'}]},fixture()),null);
 const f=fixture();f[14]=['endText',null];assert.equal(proof(head,tail,f),null);
 const g=fixture();g[14]=['beginMarkedContentProps',['P',12]];assert.equal(proof(head,tail,g),null);
 const h=fixture();h[3]=['showText',text('Fig 12a')];assert.equal(proof(head,tail,h),null);
 const i=fixture();i[8]=['beginMarkedContentProps',['Span',12]];assert.equal(proof(head,tail,i),null);
 assert.equal(proof(head,tail,[...fixture(),...fixture()]),null);
});
