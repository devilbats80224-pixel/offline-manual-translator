// Reviewed whole-original preservation measurement, not a paint or Save
// certificate. The source hash must already be verified from actual fixed
// original bytes. Each original canonical object and trailer is independently
// re-read and compared with the derivative by the existing preservation proof.
// Future manuals should receive these measurements from a bounded independent
// local inventory after raw custody and canonical parity are verified, then
// a validated immutable certificate tied to that exact source/page; do not
// silently learn a certificate from a failed graph or generalize its budget.
const hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
const rows=Object.freeze([
 Object.freeze({sourceSHA:'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac',page:1,sourceBytes:5440848,graphSHA:'da433e768aa271365ff688e2144f7678bb706ec794621286376c0b03bea70bed',trailerSHA:'02b0c8816a23ac338c99367fa633c9dc14f75eecd70e2620ea478078e9b469be',nodes:163918,refs:417,rawBytes:2653566,maxObjectNodes:4834,evidenceSHA:'f3310679ab199289c25a59b86fa854a714808d94fb8a69b12ac08ac86384b702'}),
 Object.freeze({sourceSHA:'9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac',page:2,sourceBytes:5440848,graphSHA:'f2673e53cb340b66438c6d2ec7dc8a4ab087b63c3afa00de3d52d2b1c368576f',trailerSHA:'02b0c8816a23ac338c99367fa633c9dc14f75eecd70e2620ea478078e9b469be',nodes:163918,refs:417,rawBytes:2653566,maxObjectNodes:4834,evidenceSHA:'a6b09928902fc3ed91f577acb17b2fddd38ce01afa38d3d9b3319bc17d48eef6'})
]);
const valid=r=>hex(r.sourceSHA)&&hex(r.graphSHA)&&hex(r.trailerSHA)&&hex(r.evidenceSHA)&&Number.isSafeInteger(r.page)&&r.page>=1&&r.page<=24&&Number.isSafeInteger(r.sourceBytes)&&r.sourceBytes>0&&r.sourceBytes<=16*1024*1024&&Number.isSafeInteger(r.nodes)&&r.nodes>60000&&r.nodes<=300000&&Number.isSafeInteger(r.refs)&&r.refs>0&&r.refs<=512&&Number.isSafeInteger(r.rawBytes)&&r.rawBytes>0&&r.rawBytes<=r.sourceBytes&&Number.isSafeInteger(r.maxObjectNodes)&&r.maxObjectNodes>0&&r.maxObjectNodes<=60000&&r.maxObjectNodes<=r.nodes;
if(!rows.every(valid)||new Set(rows.map(x=>x.sourceSHA+':'+x.page)).size!==rows.length)throw Error('immutable-original-preservation-catalog');
export function immutableOriginalPreservationCertificate(sourceSHA,page,sourceBytes){
 return rows.find(r=>r.sourceSHA===sourceSHA&&r.page===page&&r.sourceBytes===sourceBytes)??null;
}
export function matchesOriginalPreservationCertificate(cert,{graphSHA,trailerSHA,nodes,refs,rawBytes,maxObjectNodes}={}){
 return rows.includes(cert)&&valid(cert)&&cert.graphSHA===graphSHA&&cert.trailerSHA===trailerSHA&&cert.nodes===nodes&&cert.refs===refs&&cert.rawBytes===rawBytes&&cert.maxObjectNodes===maxObjectNodes;
}
// The existing omission graph allows at most one fresh direct Content
// stream per changed selected slot. Its canonical node count is at most 2:
// the stream itself plus optional /Filter; /Length is already excluded.
// An indirect /Contents array may be replaced by one new array with the
// same number of references. No other fresh objects receive any budget.
export function selectedOmissionNodeAllowance(contents){
 const refs=contents?.refs,kind=contents?.kind;
 if(!Array.isArray(refs)||refs.length<1||refs.length>8||new Set(refs).size!==refs.length||!['single','direct-array','indirect-array'].includes(kind)||kind==='single'&&refs.length!==1)return null;
 return 2*refs.length+(kind==='indirect-array'?1+refs.length:0);
}
