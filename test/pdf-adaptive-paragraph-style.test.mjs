import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveAdaptiveParagraphStyles} from '../src/pdf-adaptive-paragraph-style.mjs';
import {isPublisherResidueToolReflowSource,resolvePublisherResidueToolCommittedTarget} from '../src/publisher-residue-tool-relations.mjs';
// Independently invented source, no actual manual content or placement claim.
const source='Inspect the inventory of ceramic tiles.',target='檢查陶瓷磚的庫存。',base={bold:false,italic:false,ink:'#000000'};
test('neutral ordinary style and wrong source/current/foreground refuse without a reviewed mixed role',()=>{
 const args={source,target,runs:[{text:source,...base}],approvedTargetCurrent:()=>true};
 assert.deepEqual(resolveAdaptiveParagraphStyles(args),{baseStyle:base,styles:[]});
 assert.equal(resolveAdaptiveParagraphStyles({...args,approvedTargetCurrent:()=>false}),null);
 assert.equal(resolveAdaptiveParagraphStyles({...args,runs:[{text:source+' extra',...base}]}),null);
 assert.equal(resolveAdaptiveParagraphStyles({...args,runs:[{text:source,...base,ink:'#ff0000'}]}),null);
 assert.equal(isPublisherResidueToolReflowSource(source),false);
 assert.equal(resolvePublisherResidueToolCommittedTarget(source,{prev:'Step 3:'},target),null);
});

test('actual lithography keyboard key and exact matching obligation keep authored target emphasis without guessing mixed typography',async()=>{
 const packs=(await import('../src/public-draft-result-pack.json',{with:{type:'json'}})).default;
 const body=packs.find(p=>p.id==='asml-cornell-job-programming').body[6],b={ink:'#000000',bold:true,italic:false},bi={...b,italic:true};
 // Independently read actual source raw SHOW runs from the fixed public
 // original, with their exact authored font roles. No paint claim here.
 const groups={
  2:[['Image ID – the name of each Image on the reticle. Type in the Image name and press <',base],['Enter',b],['>.',base]],
  3:[['Default Reticle ID – the Barcode on the reticle. It',base],['must',bi],['match the reticle to be used. Asterisks can be used as',base],['Wild Cards. Type in the Barcode information and press <',base],['Enter',b],['>.',base]],
  4:[['Image Size – the extents in X and Y of each Image. Use Wafer scale values. Type in each value to use and',base],['press <',base],['Enter',b],['>.',base]],
  6:[['Type in each value to use and press <',base],['Enter',b],['>.',base]]
 };
 for(const [i,rr] of Object.entries(groups)){
  const source=body.lines[i],target=body.result[i],runs=rr.map(([text,style])=>({text,...style})),args={source,target,runs,approvedTargetCurrent:()=>true,committedTarget:target};
  const r=resolveAdaptiveParagraphStyles(args);assert.ok(r,i);assert.deepEqual(r.baseStyle,base);
  assert.deepEqual(r.styles.map(s=>[target.slice(s.start,s.end),s.bold,s.italic]),i==='3'?[['必須',true,true],['Enter',true,false]]:[['Enter',true,false]]);
  assert.equal(resolveAdaptiveParagraphStyles({...args,target:target+' <Enter>'}),null);
  assert.equal(resolveAdaptiveParagraphStyles({...args,target:target.replace('<Enter>','<Exit>')}),null);
  assert.equal(resolveAdaptiveParagraphStyles({...args,approvedTargetCurrent:()=>false}),null);
  if(i==='3')assert.equal(resolveAdaptiveParagraphStyles({...args,target:target.replace('必須','可以')}),null);
 }
});
