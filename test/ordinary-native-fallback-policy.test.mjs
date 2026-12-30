import test from 'node:test';
import assert from 'node:assert/strict';
import {deferOrdinaryOptionalNativeFallback as defer} from '../src/ordinary-native-fallback-policy.mjs';
test('a true attempted ordinary visual-only owner does not block mounting already verified content, without replacing native Save',()=>{
 const row={ordinaryDraftOwner:{}},sourceSession={},fastRows=[row],base={direct:true,explicitSave:false,row,sourceSession,fastRows};
 assert.equal(defer(base),true);
 for(const key of ['group','recoveredRunIn','reviewedCompletePair','primaryReading','mark']){const special={...row,[key]:true};assert.equal(defer({...base,row:special,fastRows:[special]}),false);}
 assert.equal(defer({...base,sourceSession:null}),false);assert.equal(defer({...base,fastRows:[]}),false);assert.equal(defer({...base,direct:false}),false);assert.equal(defer({...base,explicitSave:true}),false);
 assert.equal(defer({...base,backgroundOrdinaryVisual:true}),true);
 assert.equal(defer({...base,backgroundOrdinaryVisual:true,explicitSave:true}),false);
});
