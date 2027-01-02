import {pdfFontTraits} from '../src/pdf-style.mjs';
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b), require=(ok,message)=>{if(!ok)throw Error(message);};
const assert={ok:require,equal:(a,b,message)=>require(a===b,message),deepEqual:(a,b,message)=>require(equal(a,b),message)};

// The leased ordinary source transcript now includes independently consumed
// authored style roles. Compare every original strict logical field exactly;
// the ONLY additional field permitted here for the RIT plain source is
// style, independently re-bound from actual original PDF graphics state.
export function assertOrdinaryRitTranscriptCorrespondence({strict,ordinary,page,list,OPS}){
 assert.ok(strict&&ordinary&&Array.isArray(strict.out)&&Array.isArray(ordinary.out),'both native source transcripts must exist');
 assert.equal(strict.out.length,ordinary.out.length,'complete original SHOW roster');
 const {out:oldRows,...oldPage}=strict,{out:newRows,...newPage}=ordinary;
 assert.deepEqual(newPage,oldPage,'all non-annotated source transcript fields');
 const styleByShow=new Map(),stack=[];let state={ink:'#000000',font:null};
 for(const [i,op] of list.fnArray.entries()){
  const args=list.argsArray[i];
  if(op===OPS.save)stack.push({...state});
  if(op===OPS.restore){assert.ok(stack.length,'source graphics restore requires live state');state=stack.pop();}
  if(op===OPS.setFont)state.font=page.commonObjs.get(args[0]);
  if(op===OPS.setFillRGBColor||op===OPS.setFillGray)state.ink=/^#[0-9a-f]{6}$/iu.test(args?.[0])?args[0].toLowerCase():null;
  else if([OPS.setFillColor,OPS.setFillColorN,OPS.setFillColorSpace,OPS.setFillCMYKColor].filter(Number.isInteger).includes(op))state.ink=null;
  if(op===OPS.showText)styleByShow.set(i,state.ink&&typeof state.font?.name==='string'&&state.font.name&&state.font.missingFile===false?{ink:state.ink,font:state.font.name,...pdfFontTraits(state.font)}:null);
 }
 assert.equal(stack.length,0,'source graphics state complete');assert.equal(styleByShow.size,oldRows.length,'style source must cover the exact original SHOW roster');
 for(const [i,row] of newRows.entries()){
  assert.ok(Object.hasOwn(row,'style'),'current SHOW is missing independently consumed style role');
  const {style,...original}=row;
  assert.deepEqual(original,oldRows[i],'native source correspondence at exact SHOW '+oldRows[i]?.i);
  assert.ok(styleByShow.has(row.i),'original SHOW is absent');
  assert.deepEqual(style,styleByShow.get(row.i),'source-owned authored style at exact SHOW '+row.i);
 }
}
