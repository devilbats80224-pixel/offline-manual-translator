import test from 'node:test';
import assert from 'node:assert/strict';
import {matchOrdinaryRecoveredLatinLine as match} from '../src/ordinary-exact-recovered-visual.mjs';
import {matchBoundedNativeLineShows as strict} from '../src/native-recovered-line-matching.mjs';
test('actual Latin presentation ligatures expand only for ordinary exact owner, not neighboring or changed glyph',()=>{
 const scope=[108,530,510,545],row={text:'UltraSOLV® Sponge. This conﬁrms proper technique and ensures eﬀec�ve removal ',bounds:[108.8,531.5,508.31,544.71],eligible:true};
 const source='UltraSOLV® Sponge. This confirms proper technique and ensures effec�ve removal';
 assert.deepEqual(strict([row],scope,source),[]);
 assert.deepEqual(match([row],scope,source),[[0]]);
 assert.deepEqual(match([row],scope,source.replace('�','ti')),[]);
 assert.deepEqual(match([{...row,bounds:[10,20,40,50]}],scope,source),[]);
 assert.deepEqual(match([{...row,text:row.text.replace('UltraSOLV','ＵltraSOLV')}],scope,source),[]);
 assert.deepEqual(match([row,row],scope,source),[[0],[1]],'ambiguous source remains multi-match, caller refuses');
});
