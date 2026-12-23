import test from 'node:test';
import assert from 'node:assert/strict';
import * as styles from '../src/pdf-style.mjs';

const ops=Object.fromEntries('constructPath beginText setTextMatrix setFillRGBColor setCharSpacing setWordSpacing showText'.split(' ').map((n,i)=>[n,i+1]));
const box={x:90,y:60,w:150,h:11};
const source='• (2) ZX4180-8 MiraWIPE®';
const text='• (2) ZX4180-8 高纖無塵布';
const mark={pathIndex:0,box:[115,58.5,165,59],ink:'#0070c0',boundSku:{code:'ZX4180',baseY:60}};
const raw={str:'(2) ZX4180-8 MiraWIPE',transform:[11,0,0,11,108,60],width:122,height:11,fontName:'f'};
const raised={str:'®',transform:[7,0,0,7,230,65],width:6,height:7,fontName:'f'};
const glyph=(unicode,width)=>({unicode,width,isSpace:unicode===' '});
const tm=(s,x,y)=>[new Float32Array([s,0,0,s,x,y])];
const fnArray=['constructPath','beginText','setTextMatrix','setFillRGBColor','setCharSpacing','setWordSpacing','showText','setTextMatrix','setCharSpacing','setWordSpacing','showText'].map(k=>ops[k]);
const parsed=[glyph('-',400),glyph('8',600),glyph(' ',300),...Array.from('MiraWIPE',x=>glyph(x,575))];
const argsArray=[null,null,tm(11,165,60),['#000000'],[0],[0],[parsed],tm(7,230,65),[0],[0],[[glyph('®',900)]]];
const font={fontMatrix:[.001,0,0,.001,0,0],vertical:false,isType3Font:false};
const plan=(list={fnArray,argsArray},marks=[mark],runs=[raw,raised],change=text)=>styles.pdfNativeNamedSupplyTail?.(list,ops,marks,runs,box,source,change,font)??null;

test('split native BOM admits only the exact attached registered mark beside its verified name',()=>{
 const r=plan();
 assert.ok(r,'merged PDF style items require source operator evidence, not a line-wide ink guess');
 assert.equal(r.paint,'高纖無塵布');
 assert.equal(r.code,'ZX4180-8');
 assert.ok(r.rect[0]>176&&r.rect[0]<180);
 assert.deepEqual(r.operators,[6,10]);
 assert.ok(r.rect[2]>230);
});

test('foreign underlines, neighboring operators, altered numbers and unsupported font fall closed',()=>{
 assert.equal(plan(undefined,[{...mark,boundSku:{...mark.boundSku,code:'ZX4181'}}]),null);
 assert.equal(plan(undefined,[mark,mark]),null);
 assert.equal(plan(undefined,undefined,undefined,text.replace('-8','-9')),null);
 const wrong=argsArray.slice();wrong[3]=['#1347c7'];
 assert.equal(plan({fnArray,argsArray:wrong}),null);
 const badWords=argsArray.slice();badWords[6]=[[...parsed,glyph('X',600)]];
 assert.equal(plan({fnArray,argsArray:badWords}),null);
 assert.equal(plan(undefined,undefined,[raw,raised,{...raised,str:'outside',transform:[7,0,0,7,210,64]}]),null);
 const separated=argsArray.slice();separated[7]=tm(7,240,65);
 assert.equal(plan({fnArray,argsArray:separated},[mark],[raw,{...raised,transform:[7,0,0,7,240,65]}]),null);
 assert.equal(styles.pdfNativeNamedSupplyTail?.({fnArray,argsArray},ops,[mark],[raw,raised],box,source,text,{...font,isType3Font:true})??null,null);
});

test('brand and attached mark erase only if separate operator knockout proves the owned crop blank',()=>{
 const w=16,h=10,all=()=>new Uint8ClampedArray(w*h*4).fill(255);
 const full=all(),paper=all(),knockout=all(),draw=(a,x,y)=>a.fill(0,(y*w+x)*4,(y*w+x)*4+3);
 for(let x=3;x<=9;x++)for(let y=3;y<8;y++)draw(full,x,y);
 draw(full,10,3);draw(full,11,2); // no horizontal gap required
 assert.equal(styles.pdfNativeSupplyPaperProof?.(full,paper,knockout,w,h),true);
 draw(knockout,11,2); // undeclared native mark or foreign ink
 assert.equal(styles.pdfNativeSupplyPaperProof(full,paper,knockout,w,h),false);
 draw(full,0,2); // crop would cut adjacent or incomplete ink
 assert.equal(styles.pdfNativeSupplyPaperProof(full,paper,all(),w,h),false);
});

test('cold catalogue reading and unscoped supply reading produce the same safe native name tile',async()=>{
 const [{deriveConsumableTerms},{resolveScopedLexicalTerms},{renderText}]=await Promise.all([
  import('../src/document-consumables.mjs'),import('../src/scoped-lexical-resolution.mjs'),import('../src/core.mjs'),
 ]);
 const catalogue=deriveConsumableTerms([{units:[{text:source}]}]);
 const reviewed=new Map([['zx4180-8','MiraWIPES® 無塵擦拭布']]);
 const resolved=resolveScopedLexicalTerms({catalogueValidated:true,reviewedValidated:true,defaults:new Map(),current:new Map(),catalogue,reviewed});
 assert.deepEqual([...resolved.conflicts],[]);
 const out=await renderText(source,resolved.terms,()=>assert.fail('approved label must not call model'));
 assert.equal(out.text,'• (2) ZX4180-8 高纖無塵布');
 assert.ok(plan(),'control shape must configure a real bounded tile');
 assert.deepEqual(plan(undefined,undefined,undefined,out.text),plan());
 for(const altered of [out.text.replace('(2)','(3)'),out.text.replace('-8','-9'),out.text+' ®',
  out.text.replace('高纖無塵布','泡棉擦拭片'),out.text+' 或棉花棒'])
  assert.equal(plan(undefined,undefined,undefined,altered),null);
});
