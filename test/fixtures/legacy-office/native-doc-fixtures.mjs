// Authored genuine Word97 synthetic source, keeping the public fixture's
// original two-row/six-cell native table and its actual formatting records.
import assert from 'node:assert/strict';
import CFB from '../../../src/vendor/cfb-legacy-office/index.mjs';
import {createNativeDocSource} from '../../../src/legacy-doc-native.mjs';
export function createNativeDocFixtures(original){
 const initial=createNativeDocSource(original);
 const plain=Buffer.from(initial.serialize(initial.owners.map(o=>({index:o.index,source:o.text,target:o.role==='cell'?'儲存格 '+o.index:o.index===0?'Wafer':'Chamber'}))));
 const native=createNativeDocSource(plain);assert.equal(native.owners.length,8);
 // A real authored bold split within the first word, using MS-DOC CHPX
 // sprmCFBold. This deliberately cannot assign translation to native runs.
 const compound=CFB.read(plain,{type:'array'}),entry=CFB.find(compound,'WordDocument'),w=Buffer.from(entry.content),t=Buffer.from(CFB.find(compound,'1Table').content),f=w.readUInt32LE(154+12*8),p=t.readUInt32LE(f+8)*512;
 assert.equal(w[p+511],1);assert.equal(w[p+8],0);const min=w.readUInt32LE(24),max=w.readUInt32LE(28);assert.equal(w.readUInt32LE(p),min);assert.equal(w.readUInt32LE(p+4),max);
 w.writeUInt32LE(min+4,p+4);w.writeUInt32LE(max,p+8);w[p+12]=0;w[p+13]=250;w[p+500]=3;w[p+501]=0x35;w[p+502]=0x08;w[p+503]=1;w[p+511]=2;
 entry.content=w;entry.size=w.length;const held=Buffer.from(CFB.write(compound,{type:'array'})),parsed=createNativeDocSource(held);assert.equal(parsed.owners[0].text,'Wafer');assert.equal(parsed.owners[0].editable,false);
 return {plain,held};
}
