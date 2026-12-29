import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {gunzipSync} from 'node:zlib';import {encodeLiteReadingCatalogue} from '../scripts/lite-catalog-pack.mjs';import {coreDraftCatalogues} from '../scripts/core-draft-catalog-pack.mjs';
test('all actual full-product draft catalogues have lossless compact transport and no change to reading contents',async()=>{
 for(const f of coreDraftCatalogues){const raw=await readFile(f,'utf8'),packed=encodeLiteReadingCatalogue(raw);assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(packed,'base64')).toString()),JSON.parse(raw));assert.ok(packed.length<raw.length);}
});
