import test from 'node:test';import assert from 'node:assert/strict';
import {manufacturerDetailGrants,exactNamedLookupRequests} from './approved-named-public-lookup-receipt.mjs';
test('actual SKU provider search receipt permits only its returned exact official product detail',()=>{
 const generic='vacuum chamber calibration',sku='HT179080D',s='https://www.foamtecintlwcc.com/wp-json/wp/v2/search?search=HT179080D&per_page=30&_fields=id%2Ctitle%2Curl%2Csubtype',detail='https://www.foamtecintlwcc.com/wp-json/wp/v2/product/8?_fields=id%2Clink%2Ctitle%2Ccontent';
 const grants=manufacturerDetailGrants(s,[{id:8,title:sku,subtype:'product'},{id:9,title:'other',subtype:'product'}],sku),options={generic,sku,grants};
 assert.equal([s,detail].every(u=>/vacuum(?:\+|%20)chamber(?:\+|%20)calibration|HT179080D|api\.tavily\.com\/search/i.test(u)),false,'the old oracle rejects the genuine returned resource ID');
 assert.equal(exactNamedLookupRequests([s,detail],options),true);
 assert.equal(exactNamedLookupRequests([detail],options),false);assert.equal(exactNamedLookupRequests([s,detail],{...options,grants:[]}),false);
 assert.equal(exactNamedLookupRequests([s,detail.replace('/8?','/9?')],options),false);assert.equal(exactNamedLookupRequests([s,detail.replace('www.foamtecintlwcc.com','foreign.example')],options),false);
 assert.equal(exactNamedLookupRequests([s,detail+'&q=private'],options),false);assert.equal(exactNamedLookupRequests(['https://api.crossref.org/works?query.bibliographic=private'],options),false);
 assert.deepEqual(manufacturerDetailGrants(s.replace(sku,'another'),[{id:8,title:sku,subtype:'product'}],sku),[]);
});
