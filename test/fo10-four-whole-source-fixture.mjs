// Four independently reviewed complete groups, never separate fragments.
// Existing native source-reading fixture calls this on the same original
// page. Hashes and geometry only; no raw original text or private report.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups} from '../src/public-reconstructed-body-reading.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const edition='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf';
const expected=[{"sourceSHA":"685dfdfeed80d859037e777f4abeea134bc99e29a2e1e1521855de3e3e090f74","targetSHA":"685dfdfeed80d859037e777f4abeea134bc99e29a2e1e1521855de3e3e090f74","indices":[0,1,45],"slices":[[0,0,3],[1,1,10],[45,1,9]],"native":[{"index":0,"sourceSHA":"566217851a8ab91f3afb146b6d34e0d22427f2972b8d95d352d5053ccbe33d09","boxes":[[37.5606273,762.9,77.02802269999998,12]]},{"index":17,"sourceSHA":"9d264b1982de28e610e933f272b89f7038320a245b7ac0196e7679eedf8e9b57","boxes":[[108.6,762.9,55.645794999999964,12]]}],"literal":true,"boundaries":[{"leftIndex":0,"rightIndex":1,"uniqueOverlapChars":[1],"removeFromRight":1,"signedSeparationPt":-8.647610599999993,"baselineDriftPt":0},{"leftIndex":1,"rightIndex":45,"uniqueOverlapChars":[1],"removeFromRight":1,"signedSeparationPt":-5.9886499999999785,"baselineDriftPt":0}]},{"sourceSHA":"f8b7eea9419d4bc49d3a77489aea2b65ed362202ce4e7a861a88021c17a03583","targetSHA":"8d4560db9e01d914d3ad28d40c25efa4c404f454a17a455bcf27ed2ef326f5b0","indices":[210,234,247,253],"slices":[[210,0,9],[234,1,11],[247,1,11],[253,1,1]],"native":[{"index":70,"sourceSHA":"20007768ab54170f6288905402e24fa25f9f95a127bb976c49a7a2a92040e7fa","boxes":[[408.0006273,762.9,50.328022699999906,12]]},{"index":80,"sourceSHA":"3f42af6843a4cec0184147a5f7f555346eef3233652489b35aae008d63bb7251","boxes":[[452.34,762.9,65.97792120000003,12]]},{"index":87,"sourceSHA":"deec9a25315b575b8624107394300cc60d9a1677f07eb1fc98b9a41685f08b7f","boxes":[[513,762.9,61.64958939999997,12]]},{"index":91,"sourceSHA":"40cb4b342f4525e4b53ead63a36c0c3ec923d23e79bacaa724663932a19b721f","boxes":[[571.38,762.9,9.34865000000002,12]]}],"literal":false,"boundaries":[{"leftIndex":210,"rightIndex":234,"uniqueOverlapChars":[1],"removeFromRight":1,"signedSeparationPt":-5.98864999999995,"baselineDriftPt":0},{"leftIndex":234,"rightIndex":247,"uniqueOverlapChars":[1],"removeFromRight":1,"signedSeparationPt":-5.317921200000001,"baselineDriftPt":0},{"leftIndex":247,"rightIndex":253,"uniqueOverlapChars":[1],"removeFromRight":1,"signedSeparationPt":-3.2695893999999726,"baselineDriftPt":0}]},{"sourceSHA":"32bdd35b3bdacb7a4afdc71821ea6dab65898fa2c892214515c844022419d689","targetSHA":"44821ee1ac2eb4f495d4229acf059a7df8473dafb99b87340a2c56dfc7a43a3d","indices":[10,56,83],"slices":[[10,0,2],[56,1,8],[83,0,4]],"native":[{"index":5,"sourceSHA":"38cebf4836a918cb5a42873deff4065fe36689cbfd0a3e862ede3ebff766807e","boxes":[[99.0603,291.84,16.354216199999996,12]]},{"index":22,"sourceSHA":"5ba0eba6e73b6da74e559dc72decae4f624648a5838ef80881d2c9ccba8ddff6","boxes":[[108.3,291.8401,62.82965408000008,12]]},{"index":33,"sourceSHA":"444a74a69d8fa8bed862d972c3ada807f120b4c669920d584b526dd780a9373a","boxes":[[171.05766409999998,291.84,24.39009580000004,12]]}],"literal":false,"boundaries":[{"leftIndex":10,"rightIndex":56,"uniqueOverlapChars":[1],"removeFromRight":1,"signedSeparationPt":-7.114516199999997,"baselineDriftPt":0.00010000000003174137},{"leftIndex":56,"rightIndex":83,"uniqueOverlapChars":[],"removeFromRight":0,"signedSeparationPt":-0.07198998000009738,"baselineDriftPt":-0.00010000000003174137}]},{"sourceSHA":"36574ef0bdd764b76b06df33769f0a094180cc6b628414bcca892593813cfdfc","targetSHA":"cb67aa544eafb2cdd2d8dcbbe49f44d8a100b97ffd16cb23193d86e8d87b1078","indices":[13,59,87,127,172],"slices":[[13,0,4],[59,1,9],[87,1,9],[127,1,8],[172,1,2]],"native":[{"index":8,"sourceSHA":"ffbe94eab3555f8c66d34814b158b2cc42124c9440e9855e7a5a493c6c0fa717","boxes":[[85.56254460000001,190.4401,30.47365619999998,12]]},{"index":23,"sourceSHA":"c4dc43fe047aa2833aec123418d4d6da5e2f94c01d636ccb3697db8ec14b74c2","boxes":[[118.02048988,219.4201,54.21765832000001,12],[117.12,204.9601,55.22503590000002,12],[107.7,190.44,65.13065719999999,12]]},{"index":34,"sourceSHA":"fd3d7afdd24f10d69bb0e870b9a2ff60a7dbdc35d8631f5d8d637205b877bdcd","boxes":[[166.98,219.4201,61.845081210000046,12],[166.5,204.9601,67.95451620000003,12],[163.62,190.44,70.74681610000005,12]]},{"index":45,"sourceSHA":"7d21890f4e618a2c2669db7f6a1a5f10166d189c3cbbbb4f920db3ce996867de","boxes":[[227.34,204.9601,58.26750050999996,12],[225.3,190.44,65.33620079999997,12]]},{"index":58,"sourceSHA":"4bf822932af5ac4c711efab6acd60045d9fc0f8dc94392e67f0b000a16fcfa96","boxes":[[282.3,190.44,21.485086749999994,12]]}],"literal":false,"boundaries":[{"leftIndex":13,"rightIndex":59,"uniqueOverlapChars":[1],"removeFromRight":1,"signedSeparationPt":-8.336200799999986,"baselineDriftPt":-0.00010000000000331966},{"leftIndex":59,"rightIndex":87,"uniqueOverlapChars":[1],"removeFromRight":1,"signedSeparationPt":-9.210657199999986,"baselineDriftPt":0},{"leftIndex":87,"rightIndex":127,"uniqueOverlapChars":[1],"removeFromRight":1,"signedSeparationPt":-9.06681610000004,"baselineDriftPt":0},{"leftIndex":127,"rightIndex":172,"uniqueOverlapChars":[1],"removeFromRight":1,"signedSeparationPt":-8.336200799999972,"baselineDriftPt":0}]}];
const retained=[{"member":6,"sourceSHA":"50c46b2f9fae3eb6599001d87b88029c210506628e4fdcc693dd98ae89c41e9f","targetSHA":"ec869a7d920206255114a153d4534be29173e66b6789e7c007822f53a70bcd86"},{"member":0,"sourceSHA":"3a2ae9579417d307e6a6c9df3e238b3e4e33a442fff74f4650d33f1641c8e7cc","targetSHA":"c92286bd6be9b4b00ba5b3d655dabf13c0a2fe4ef4c6a3c2289c1f3ba5af37e6"}];
export async function verifyFo10FourWholeReadings({args,token,proof,entry}){
 if(args.edition!==edition||args.section.p!==1)return {groups:0,negatives:0};
 assert.equal(entry.members.length,13);assert.equal(entry.affected.length,25);
 assert.equal(proof.readings.length,13);assert.equal(readPublicReconstructedPrimaryGroups(proof,{edition,section:args.section,sections:args.sections}),null);
 const rawUsed=new Set(entry.members.slice(0,9).flatMap(m=>m.indices)),nativeUsed=new Set();
 for(const old of retained){
  assert.equal(entry.members[old.member].sourceSHA,old.sourceSHA);assert.equal(entry.members[old.member].targetSHA,old.targetSHA);
 }
 let negatives=0;
 for(const [i,g] of expected.entries()){
  const m=entry.members[9+i],r=proof.readings[9+i];
  assert.equal(m.sourceSHA,g.sourceSHA);assert.equal(m.targetSHA,g.targetSHA);
  assert.deepEqual(m.indices,g.indices);assert.deepEqual(m.slices,g.slices);
  assert.equal(r.sourceSHA,g.sourceSHA);assert.equal(H(r.source),g.sourceSHA);assert.equal(H(r.target),g.targetSHA);
  assert.equal(r.sourceOnly,true);assert.equal(r.paintAuthority,false);assert.equal(r.ownerApproved,false);assert.equal(r.automaticStore,false);
  if(g.literal)assert.equal(r.source,r.target);else assert.deepEqual(translationIssues(r.source,r.target,true),[]);
  for(const j of g.indices){assert.equal(rawUsed.has(j),false);rawUsed.add(j);}
  for(const n of g.native){
   assert.equal(nativeUsed.has(n.index),false);nativeUsed.add(n.index);
   const u=args.section.units[n.index];assert.equal(H(u.text),n.sourceSHA);assert.deepEqual(u.boxes.map(b=>[b.x,b.y,b.w,b.h]),n.boxes);
   assert.ok(entry.affected.some(a=>a.index===n.index&&a.sourceSHA===n.sourceSHA));
   assert.equal(proof.readings.some(x=>x.sourceSHA===n.sourceSHA),false,'no new standalone fragment reading');
  }
  for(const b of g.boundaries){
   const a=args.raw.items[b.leftIndex],z=args.raw.items[b.rightIndex],matches=[];
   for(let n=1;n<=Math.min(a.str.length,z.str.length);n++)if(a.str.endsWith(z.str.slice(0,n)))matches.push(n);
   assert.deepEqual(matches,b.uniqueOverlapChars);assert.equal(Math.abs(z.transform[4]-a.transform[4]-a.width-b.signedSeparationPt)<1e-8,true);
   assert.equal(Math.abs(z.transform[5]-a.transform[5]-b.baselineDriftPt)<1e-8,true);
  }
  const raw=args.raw.items[g.indices[0]],old=raw.str;raw.str=old+'!';
  assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);raw.str=old;negatives+=2;
  const u=args.section.units[g.native[0].index],text=u.text;u.text=u.orig='Foreign native';
  assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);u.text=u.orig=text;negatives+=2;
 }
 assert.equal(nativeUsed.size,14);
 assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);negatives++;
 const a=expected[0].indices[0],b=expected[0].indices[1],old=args.raw.items[b];args.raw.items[b]=args.raw.items[a];
 assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);args.raw.items[b]=old;negatives+=2;
 assert.ok(readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading(args)));return {groups:4,negatives};
}
