import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {decodeCoreCatalogueBytes} from '../src/core-catalogue-decode.mjs';
import {encodeLiteReadingCatalogue} from '../scripts/lite-catalog-pack.mjs';
import {frameSourceAssets} from '../src/public-draft-first-preview.mjs';
import {coreDraftCatalogues} from '../scripts/core-draft-catalog-pack.mjs';
const h=x=>createHash('sha256').update(x).digest('hex');
test('all four exact compressed catalogues decode byte-for-byte with either browser decoder',async()=>{
 for(const file of [...coreDraftCatalogues,...frameSourceAssets.map(x=>'src/'+x)]){
  const packed=encodeLiteReadingCatalogue(await readFile(file,'utf8')),before=Uint8Array.from(atob(packed),c=>c.charCodeAt(0));
  assert.equal(h(decodeCoreCatalogueBytes(packed)),h(before),file);
  const original=Object.getOwnPropertyDescriptor(Uint8Array,'fromBase64');
  try{
   Object.defineProperty(Uint8Array,'fromBase64',{value:undefined,configurable:true});
   assert.equal(h(decodeCoreCatalogueBytes(packed)),h(before),file+' indexed fallback');
   assert.throws(()=>decodeCoreCatalogueBytes('!'));
  }finally{if(original)Object.defineProperty(Uint8Array,'fromBase64',original);else delete Uint8Array.fromBase64;}
 }
 assert.throws(()=>decodeCoreCatalogueBytes('!'));
});
