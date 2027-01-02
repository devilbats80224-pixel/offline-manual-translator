import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import manifest from '../src/trained-mozilla-public-release-assets.json' with {type:'json'};
import {trainedMozillaPublicAssetURL} from '../scripts/trained-mozilla-public-asset-release.mjs';
const H=file=>createHash('sha256').update(readFileSync(new URL('../src/'+file,import.meta.url))).digest('hex');
test('new current canonical index publishes independently while unchanged neural assets retain original immutable release bytes',()=>{
 const refs=[manifest.glue,...Object.values(manifest.assets)],current=manifest.assets['mozilla-native-index'],old=refs.filter(p=>p!==current);
 assert.equal(refs.length,7);assert.equal(old.length,6);
 assert.equal(manifest.associationFileSHA,H('reviewed-accepted-page-associations.json'));assert.equal(manifest.positiveIndexSHA,H('positive-approved-semantic-reference-index.json'));
 const group=JSON.parse(readFileSync(new URL('../src/approved-native-group-source-extent.json',import.meta.url)));assert.equal(group.associationFileSHA,manifest.associationFileSHA);assert.equal(group.positiveIndexSHA,manifest.positiveIndexSHA);
 assert.equal(current.file,'mozilla-native-index-r15.json');assert.equal(current.sha256,'684a7cb487617bda6269fa2d4c4c882506c3751cf27bf8e919f26a6d0e991ebf');assert.equal(current.bytes,5544877);assert.equal(manifest.releaseTag,'trained-native-zh-hant-semiconductor-20270102-r15');
 assert.equal(manifest.assets['mozilla-model'].sha256,'4d1f1bc7c0f8698091728f43b675b110c2dfcd9bfd2d99b392d8117717fbf22f');
 assert.equal(manifest.weightSource.sha256,'6b7342ff89809f7235dbf2bbc7fb2ab1b0c5a0070e96370741043b825f782168');
 const base='https://github.com/devilbats80224-pixel/offline-manual-translator/releases/download/';
 for(const p of old){assert.equal(p.releaseTag,'trained-native-zh-hant-semiconductor-20270102-r3');assert.equal(trainedMozillaPublicAssetURL(manifest,p),base+p.releaseTag+'/'+p.file);}
 assert.equal(trainedMozillaPublicAssetURL(manifest,current),base+manifest.releaseTag+'/'+current.file);
 assert.equal(manifest.weightSource.releaseTag,'trained-native-zh-hant-semiconductor-20270102-r3');
 assert.equal(trainedMozillaPublicAssetURL(manifest,manifest.weightSource),base+manifest.weightSource.releaseTag+'/trained-mozilla-source-weights.npz');
 assert.equal(manifest.weightSource.bytes,174186459);
 assert.equal(refs.some(p=>p.file===manifest.weightSource.file),false);
 assert.equal(new Set(refs.map(p=>p.file)).size,refs.length);
 for(const patch of [{releaseTag:'../../foreign'},{releaseTag:'https://foreign.invalid'},{file:'../outside'},{file:'..'},{sha256:'bad'},{bytes:0}])assert.throws(()=>trainedMozillaPublicAssetURL(manifest,{...current,...patch}),/Invalid/);
 assert.throws(()=>trainedMozillaPublicAssetURL({...manifest,publicDistribution:false},current),/Invalid/);
 const legacy={...manifest,releaseTag:old[0].releaseTag},pin={...old[0]};delete pin.releaseTag;assert.equal(trainedMozillaPublicAssetURL(legacy,pin),base+legacy.releaseTag+'/'+pin.file);
});
