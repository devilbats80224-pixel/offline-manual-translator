import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {readVerifiedCleaningClause} from '../src/verified-maintenance-phrases.mjs';
const known='Follow the approved procedures and safety guidelines to shut down and vent the entire Oxide Etch Chamber.';
test('complete chamber shutdown and vent preserve the stated safety condition and object',async()=>{
 const a=await renderText(known,new Map(),async()=>assert.fail('closed native action must not call model'),{maintenanceContext:true});
 assert.equal(a.text,'依照核准的操作程序及安全規範，將整個氧化物蝕刻 Chamber 停機並解除真空。');
});
test('do not invent a procedure, assume a different target, or turn a restrictive instruction into a command',()=>{
 for(const source of [
  known.replace('approved procedures and safety guidelines','approved procedures'),
  known.replace('the entire Oxide Etch Chamber','the transfer module'),
  known.replace('and vent','without venting'),
  known.replace('and vent','and purge'),
  known.replace('to shut down','before you shut down'),
  known.replace('vent the entire','vent only part of the'),
  known.replace(/\.$/u,' using nitrogen.'),
 ])assert.equal(readVerifiedCleaningClause(source),null);
});

test('isolated native safety emphasis follows the exact unique Chinese phrase without moving onto another word',async()=>{
 const {pdfEmphasisPlan}=await import('../src/pdf-style.mjs');
 const regular={bold:false,italic:false,ink:'rgb(0, 0, 0)'};
 const emphasis={...regular,bold:true,italic:true};
 const input=[
  {...regular,text:'Follow the approved procedures and'},
  {...emphasis,text:'safety guidelines'},
  {...regular,text:'to shut down and vent'},
  {...regular,text:'the entire Oxide Etch Chamber'},
 ];
 const tr=readVerifiedCleaningClause(known);
 assert.deepEqual(pdfEmphasisPlan(input,tr),{base:regular,spans:[{target:'安全規範',...emphasis}]});
 assert.equal(pdfEmphasisPlan(input,tr+'安全規範'),null);
 assert.equal(pdfEmphasisPlan(input,tr.replace('安全規範','清潔說明')),null);
 assert.equal(pdfEmphasisPlan(input.map(x=>x.bold?{...x,text:'safety gloves'}:x),tr),null);
});
