import test from 'node:test';import assert from 'node:assert/strict';import {currentPreviewHasLinkedImageReading} from './public-image-reading-current-preview.mjs';
const claim={page:12,source:'99% IPA',target:'99% 異丙醇（IPA）'},stage={page:'12',ready:'true',imagesReady:'true',visualDraftSnapshot:'true',pageNote:'本頁繁中原位草稿已完成，可以框選對照。'},pairs={source:[claim.source],target:[claim.target]},valid={page:12,claim,stage,pairs};
test('actual linked current image reading is accepted even with new generic preview status',()=>assert.equal(currentPreviewHasLinkedImageReading(valid),true));
test('stale page, pending images, absent or wrong reading and duplicate pairs fail',()=>{
 for(const opts of [{stage:{...stage,page:'11'}},{stage:{...stage,imagesReady:'false'}},{stage:{...stage,updating:'true'}},{pairs:{source:[],target:[]}},{pairs:{...pairs,target:['90% 異丙醇（IPA）']}},{pairs:{source:[claim.source,claim.source],target:[claim.target,claim.target]}}])assert.equal(currentPreviewHasLinkedImageReading({...valid,...opts}),false);
});
