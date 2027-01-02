import test from 'node:test';import assert from 'node:assert/strict';import {currentReusePageReady} from './current-reuse-preview-evidence.mjs';
const stage={page:'2',ready:'true',imagesReady:'true',visualDraftSnapshot:'true',nativeProofDeferred:'true',renderPath:'visual-draft-snapshot'},evidence={page:2,rendered:true,partial:false,imageReviewHeld:false,bodyUnresolved:[],imageUnresolved:[],bodyPlacementMissing:[],bodyReadingHeld:[],imagePlacementMissing:[],imageReadingHeld:[],holds:[]},valid={page:2,selected:'2',stage,evidence,frames:[[920,1200],[920,1200]]};
test('completed actual snapshot and direct frame are equivalent; no forced plot eviction',()=>{
 assert.equal(currentReusePageReady(valid),true);
 assert.equal(currentReusePageReady({...valid,stage:{...stage,visualDraftSnapshot:'false',nativeProofDeferred:'false',renderPath:'direct'},evidence:null}),true);
});
test('stale or unfinished snapshots, unresolved source and blank dimensions fail',()=>{
 for(const change of [{selected:'3'},{frames:[[0,0],[920,1200]]},{stage:{...stage,updating:'true'}},{evidence:{...evidence,partial:true}},{evidence:{...evidence,bodyReadingHeld:[1]}},{evidence:{...evidence,imageReviewHeld:true}},{evidence:null}])assert.equal(currentReusePageReady({...valid,...change}),false);
});
