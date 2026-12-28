import test from 'node:test';
import assert from 'node:assert/strict';
import {readApprovedNativeCaptionRelation as read} from '../src/approved-native-caption-relations.mjs';
test('same technical unloading caption uses actual alternate scrub-complete context, no invented action',()=>{
 const caption='Fig 12: Unloading technique',tail='onto UltraSOLV® Sponge';
 const clean='Fig 11: Clean, unloaded Diamond ScrubPAD',done='Fig 13: Chamber Scrub Complete';
 const prep='After the chamber has been cleaned, use rinsed UltraSOLV® Sponge and wipe and prepare the chamber for FINAL IPA WIPE (See Fig 13)';
 const tools='Diamond ScrubPAD & UltraSOLV® Sponge are ONLY the products for the scrub portion of PM. Note time:';
 const a={prev:clean,prev2:prep,next:tail,next2:done,next3:tools};
 const b={prev:caption,prev2:clean,prev3:prep,next:done,next2:tools};
 assert.equal(read(caption,a),'圖 12：卸除研磨墊上沾附的殘留物');
 assert.equal(read(tail,b),'至 UltraSOLV® 無塵清潔海綿上。');
 assert.equal(read(caption,{...a,prev2:prep.replace('has been cleaned','has not been cleaned')}),null);
 assert.equal(read(tail,{...b,prev3:prep.replace('has been cleaned','has not been cleaned')}),null);
 assert.equal(read(caption,{...a,next3:'unrelated tools'}),null);
 assert.equal(read(tail,{...b,next:'unrelated operation'}),null);
 const loaded='Fig 13: Loaded Diamond ScrubPAD';
 assert.equal(read(caption,{prev:clean,next:tail,next2:loaded}),'圖 12：卸除研磨墊上沾附的殘留物');
 assert.equal(read(tail,{prev:caption,prev2:clean,next:loaded}),'至 UltraSOLV® 無塵清潔海綿上。');
});

