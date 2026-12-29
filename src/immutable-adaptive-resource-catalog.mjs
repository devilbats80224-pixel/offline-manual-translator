// Source-only independently measured immutable resource graph certificates.
// Generic traversal limits stay unchanged. A candidate certificate does not
// grant paint, semantic authority, or Save. The producer must independently
// establish exact original bytes, page scope, full graph digest, distinct
// indirect-reference count, raw resource byte count, and a bounded traversal
// with unchanged cycle/depth rules. Runtime must re-read and match every
// certificate field before the normal resource/type/SHOW/optical gates.
// Future arbitrary manuals: derive candidate graphs from the same runtime
// extraction + independent resource inventory; a certificate admission flow
// must validate exact closure and negative cases. Do not learn permissions
// from a failed read or automatically accumulate unreviewed exceptions.
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const records=Object.freeze([
 Object.freeze({edition:'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac',page:1,graphSHA:'280f737826c9e1fd5424ad5ac9096db94cfeb8f6052e34b284a76ef29e8945e5',refs:103,rawBytes:474886,maxNodes:60000,evidenceSHA:'534b8e0794798957ad0e588b350f2d3678015b8738b412e0bfac63c0972d945d'}),
 Object.freeze({edition:'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac',page:2,graphSHA:'c8cb827b664aeba54aa7b7b684b18a638b97ed7c511b4cd33fd73d820c199267',refs:66,rawBytes:298635,maxNodes:60000,evidenceSHA:'534b8e0794798957ad0e588b350f2d3678015b8738b412e0bfac63c0972d945d'})
]);
const valid=r=>hex(r.edition)&&hex(r.graphSHA)&&hex(r.evidenceSHA)&&Number.isSafeInteger(r.page)&&r.page>=1&&r.page<=24&&Number.isSafeInteger(r.refs)&&r.refs>64&&r.refs<=128&&Number.isSafeInteger(r.rawBytes)&&r.rawBytes>0&&r.rawBytes<=512*1024&&Number.isSafeInteger(r.maxNodes)&&r.maxNodes>20000&&r.maxNodes<=60000;
const keys=new Set(records.map(r=>r.edition+':'+r.page));
if(keys.size!==records.length||!records.every(valid))throw Error('immutable-resource-catalog-invalid');
export function immutableAdaptiveResourceCertificate(edition,page){
 if(!hex(edition)||!Number.isSafeInteger(page))return null;
 return records.find(r=>r.edition===edition&&r.page===page)??null;
}
export function matchesImmutableAdaptiveResourceCertificate(cert,graph){
 return records.includes(cert)&&valid(cert)&&graph?.digest===cert.graphSHA&&graph?.refs===cert.refs&&graph?.bytes===cert.rawBytes;
}
