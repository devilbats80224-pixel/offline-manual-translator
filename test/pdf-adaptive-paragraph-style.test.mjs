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
