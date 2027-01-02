import test from 'node:test';import assert from 'node:assert/strict';import {installChemicalLocalBlobWitness} from './chemical-local-blob-witness.mjs';
test('closed same-origin blob lifecycle differentiates live, revoked and foreign/unknown failure without changing URL behavior',()=>{
 const calls=[],local='blob:http://127.0.0.1:1234/a-private-uuid',foreign='blob:http://other.invalid/b-private-uuid';
 class U extends URL{static createObjectURL(value){assert.equal(this,U);calls.push(['create',value]);return value.url;}static revokeObjectURL(value){assert.equal(this,U);calls.push(['revoke',value]);return undefined;}}
 const realm={URL:U,location:{origin:'http://127.0.0.1:1234'}};
 installChemicalLocalBlobWitness(realm);
 const script={url:local,type:'text/javascript'},wasm={url:foreign,type:'application/wasm'};
 assert.equal(U.createObjectURL(script),local);assert.equal(U.createObjectURL(wasm),foreign);
 const check=realm.__qaChemicalBlobFailure;
 assert.deepEqual(check(local.slice(5)+' due to access control checks.'),{kind:'access-control',localBlob:true,type:'script',revoked:false});
 U.revokeObjectURL(local);assert.deepEqual(check(local+' due to access control checks.'),{kind:'access-control',localBlob:true,type:'script',revoked:true});
 assert.deepEqual(check(foreign+' due to access control checks.'),{kind:'access-control',localBlob:false});
 assert.deepEqual(calls,[['create',script],['create',wasm],['revoke',local]]);
 assert.equal(JSON.stringify(check(local+' private document text')).includes('private'),false);
});
