import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
import {execFileSync} from 'node:child_process';
const historicalSeedBytes=execFileSync('git',['cat-file','blob','d7941058d4e4af00ecba85b471c60af6a50065c8']);
const seed=JSON.parse(historicalSeedBytes);
const backfill=JSON.parse(execFileSync('git',['cat-file','blob','54e4aa1111dae62038bc94b4136d5dc12a6b8774']));
import {verifiedPublicSource,verifiedPublicQuerySource,prepareVerifiedPublicExcerpt} from '../src/verified-public-query.mjs';
import {readReviewedPublicContextualSeedPage} from '../src/reviewed-public-contextual-seed.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const heldEdition='817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc';
test('exact canonical 51 editions and 384 pages admit internal source identity, never broaden original external query scope',async()=>{
 const bytes=await readFile(new URL('../src/public-manual-source-manifest.json',import.meta.url));
 assert.equal(H(bytes),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 assert.equal(manifest.manifestSHA,'c541d06f9f639a0164397b11d2cb610c4b4939c925ad427cfaa6b44715c65168');
 assert.equal(manifest.rows.length,51);assert.equal(manifest.rows.reduce((n,r)=>n+r.pages,0),384);
 assert.equal(new Set(manifest.rows.map(r=>r.sha256)).size,51);
 for(const r of manifest.rows)assert.equal(verifiedPublicSource(r.sha256),r.sourceUrl);
 const queryPairs=manifest.rows.filter(r=>verifiedPublicQuerySource(r.sha256)===r.sourceUrl).map(r=>[r.sha256,r.sourceUrl]).sort((a,b)=>a[0].localeCompare(b[0]));
 assert.equal(queryPairs.length,21);assert.equal(H(JSON.stringify(queryPairs)),'f98da762327eadf67ea03721713a3c3c1fc0d7e79136b3a9e7c84e10716c4b62');
 assert.equal(verifiedPublicSource(heldEdition),manifest.rows.find(r=>r.sha256===heldEdition).sourceUrl);
 assert.equal(verifiedPublicQuerySource(heldEdition),null);
 const sameNameWrongVersion=heldEdition.slice(0,-1)+(heldEdition.endsWith('0')?'1':'0');assert.equal(verifiedPublicSource(sameNameWrongVersion),null);
 const text='Inspect the roller alignment before operation.';
 assert.equal(prepareVerifiedPublicExcerpt({documentDigest:heldEdition,sections:[{units:[{text}]}],page:1,text}),null);
 const {researchVerifiedPublicExcerpt}=await import('../src/public-excerpt-research.mjs');
 assert.equal(await researchVerifiedPublicExcerpt({documentDigest:heldEdition,sections:[{units:[{text}]}],page:1,text},()=>assert.fail('new internal source must not send excerpt')),null);
 // Identity alone cannot create an owner/context or target relation.
 assert.equal((await readReviewedPublicContextualSeedPage({doc:{fileDigest:heldEdition,renderComparison(){}},section:{p:1,units:[{text,orig:text,tr:null}]},profile:'fab',scope:'fab:document-'+heldEdition})).size,0);
});
test('only exact prior-reviewed source-context target fingerprints enter the bundled candidate',async()=>{
 const bytes=historicalSeedBytes;
 assert.equal(H(bytes),'3a543c9df3cee6d391685c6e7691797c8bdf8bf220933e1cde62eba4318e6609');assert.equal(seed.schema,'reviewed-public-contextual-seed-v1');assert.equal(seed.rows.length,362);
 const baseline={schema:seed.schema,rows:seed.rows.slice(0,127)};assert.equal(H(JSON.stringify(baseline,null,2)+'\n'),'dcb99a996e85cd45ae5ba01f0bbdcf53b521fb45ff945d91926783461eeebd6e');
 const queryPairs=manifest.rows.filter(r=>verifiedPublicQuerySource(r.sha256)===r.sourceUrl).map(r=>[r.sha256,r.sourceUrl]).sort((a,b)=>a[0].localeCompare(b[0]));
 assert.equal(H(JSON.stringify(queryPairs)),'f98da762327eadf67ea03721713a3c3c1fc0d7e79136b3a9e7c84e10716c4b62');
 const priorQueryEditions=new Set(queryPairs.map(r=>r[0]));
 const fields=['scope','edition','page','unitSha','targetSha','pageSha','reviewSha','translation'].sort();
 const seen=new Set(),prior=new Set(backfill.rows.map(r=>JSON.stringify([r.edition,r.page,r.sourceSHA]))),targets=new Map();
 for(const r of backfill.rows){const a=targets.get(r.sourceSHA)??new Set();a.add(r.targetSHA);targets.set(r.sourceSHA,a);}
 for(const r of seed.rows){assert.deepEqual(Object.keys(r).sort(),fields);assert.equal(H(r.translation),r.targetSha);assert.ok(verifiedPublicSource(r.edition));assert.equal(verifiedPublicQuerySource(r.edition),priorQueryEditions.has(r.edition)?verifiedPublicSource(r.edition):null);assert.ok([r.edition,r.unitSha,r.targetSha,r.pageSha,r.reviewSha].every(x=>/^[a-f0-9]{64}$/.test(x)));assert.ok(['fab:document-','litho:document-'].some(prefix=>r.scope===prefix+r.edition));const k=JSON.stringify([r.edition,r.page,r.unitSha]);assert.equal(seen.has(k)||prior.has(k),false);seen.add(k);const a=targets.get(r.unitSha)??new Set();a.add(r.targetSha);targets.set(r.unitSha,a);assert.equal(a.size,1);}
 assert.equal(new Set(seed.rows.map(r=>r.edition)).size,42);
 assert.equal(new Set(seed.rows.map(r=>r.edition+':'+r.page)).size,195);
});

test('nine newly current-source-reproved prior v2 entries append without displacing the original107',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,107)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'6dc797da80b43104c37ee426999e345dbe14745fb7d35c68a977aa3cbf646a56');
 const added=seed.rows.slice(107,116);
 assert.equal(added.length,9);
 assert.deepEqual(added.map(r=>[r.edition.slice(0,12),r.page]),[['1e08aa896827',4],['1e08aa896827',14],['1e08aa896827',17],['6b257c08507a',3],['6b257c08507a',5],['6b257c08507a',6],['6b257c08507a',7],['6b257c08507a',8],['8fa2fec27191',7]]);
 assert.ok(added.every(r=>/^[a-f0-9]{64}$/.test(r.reviewSha)&&H(r.translation)===r.targetSha));
});

test('eleven corrected or unchanged prior targets append only after actual current source and terminology reproof',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,116)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'da17d00a3cb66955aea17099ebbda805c54addafa38ea57114b15559e1bb580b');
 const added=seed.rows.slice(116,127);assert.equal(added.length,11);
 assert.equal(H(JSON.stringify({schema:seed.schema,rows:added})+'\n'),'adb025f6488542a0f548872bfa2513246d294fd70b012a3a6118dfccc1f23c02');
 assert.ok(added.every(r=>H(r.translation)===r.targetSha&&/^[a-f0-9]{64}$/.test(r.reviewSha)));
});


test('two historically untranslated exact source rows add independently reviewed full Chinese context without expanding query permission',()=>{
 const expected=[["c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3",2,"af3913c4d56ab6358107cf20548572d9b1eb56ebe4fd5e68145b25111e51ca88","75e2312a66a04690f7e6da77c70772e7cc048d186eaaead41f54c6cc8bf468bd","90972f6310cd8a9f97ae6abdcf4a2fc0f458366540a47610f8b5fb38b6e5169a","d6b3d128d211d01ddea15351f80c616dd4cf6e20fa9e8d63c4fe3eca12533fcd"],["59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a",7,"002c936b214c2e6215bbf461b6ef908b47bf007353206957dfc67fde572469a8","af796057c1a479902ceb56b17ff5f6f99201d6b3f5a6e56cb047dce90f3cee2b","8738f7aedd8be20a9f808c8de58a35bcd34c4a4c24c3f915b02a5e7b076d041d","3763d5ab751f06638066f3ea267635f8ff29b691c946de29806c11e1d070214e"]];
 const added=seed.rows.slice(127,129);assert.deepEqual(added.map(r=>[r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),expected);
 assert.ok(added.every(r=>H(r.translation)===r.targetSha));assert.match(added[0].translation,/WxP 腔室/u);assert.doesNotMatch(added[0].translation,/Chamber/iu);
 assert.match(added[1].translation,/Diamond ScrubPAD/u);assert.doesNotMatch(added[1].translation,/手持/u);
 assert.equal(verifiedPublicQuerySource(added[0].edition),verifiedPublicQuerySource(seed.rows[0].edition));assert.equal(verifiedPublicQuerySource(added[1].edition),null);
});


test('two formerly lexical-held exact prior targets append after actual corrected current policy',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,129)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'889a5fe1b574c82a953d9930bf38e91ba4b627532e5467fc6f8187db59c58a37');
 const added=seed.rows.slice(129,131);
 assert.deepEqual(added.map(r=>[r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),[["e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3",6,"b9ad4a1d5d27054d00cc7f2af450f183d942caf3c1d9725530bdf12d87be88b6","9a6078d3d2b845af6d97f919f2dd9a0ec85e6dfeb977cd19e17d7d96c167ba8b","1d13057b1303e959d21d05055c381bcb6487eb7f2616b9102fd5e9dfd33ffa6e","b8a62e551cf609fc8545e6236f47ad4c797be52bade3677f94ff1376034af774"],["b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3",5,"e3c24ccf15d8d34b15a16dd39c643b85a539b937a898a9eb6f26be3cefb60742","48dc3e0ea30a255244d4d6c25af625efc2eccd78ba1745d949c1f90668583870","cbd3f79049e7b666ac3bad3e5aa933272eb392fa5222c9b50cd52603b1a8171f","ae50b18ab4431d7021bbf7e06d57008438092a0eea30c0cba5403bf64a5ee197"]]);
 assert.ok(added.every(r=>H(r.translation)===r.targetSha));
});

test('13 additional prior independently reviewed exact retained source-context targets preserve prior131',()=>{
 const baseline={schema:seed.schema,rows:seed.rows.slice(0,131)};assert.equal(H(JSON.stringify(baseline,null,2)+'\n'),'e19445ed4996fcf0f73f06719e16ce7bba39b3ffb6c8d50592a9493b974ce0c9');
 const added=seed.rows.slice(131,144),expected=[["4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f",3,"3e3ec904f282df85a444e268ebb3cad499881c8d0a5d817c5b48edf32251915c","ee0175959a46a5f965f04fb27c6fcc5707aca00f63005025dfa35ca319966412","0a6f6f2629e459b31d88a80dfefad1682d83e36fcdbdeea3dca7c8b424b4f267","7de973fb18dec8e72e5ba654e6f9f7dea0aa77448623d3f68df13caa8a1ddb5a"],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042",2,"de8229fe3d5299dacdad0e5f4a4c20d6de475066f98d0ce352fada2c96c96137","78b836481c3a9e3540990ae78010892eb4a108daf5204f547f58a84222db3619","2e6d45d6f349d964800ba915f01bfcd361f80d6e38d772b4d4381323f771f6c7","264225264a443966d8d72beddd9c59b0852d2f9ba46eb4b9f5f60019920b7481"],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042",3,"3669ad2e3006a637a962eea402ded5170691b2cfbd7a240ca1677ab35e1b9501","84bd4d89e222c7567a90d74d5059acfc1fe64a77b5fab529e08d207837a10c5f","513dfdc1402530aa9a4645fa57d9379f25cc67a7480b6c332808b1860d399804","ddcf214d11f6b94302b45a711472dcdb8e249169bf5be122b44f13260b6d0581"],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042",5,"746c4b736cf374124c03883b4559ce95855f5044e2d6afca058909515401ac44","dddb13ee2be6f5a7622ffcb967c4041cfacad8004ca2dbe7001358d69ed1ff37","a3c18fcab34d28939e41b724fc84499b625b6158c66f7ed7dbe81748d62cbb4a","220c657f101579850c70fe96e856179fc85d7ffe64efed9e983888812a5c9d5a"],["6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7",3,"927601f3853f90c2d4de2554d410ef7d9b15d9ac18e57cd9c3d81d3f61ba421c","92e54db9c58a1a38ae598345feba4577e72dfc28af0c1b8f6a8356211ba6ab58","0742fce58eba54bc25cb2294d4156d1947e384de473148a3d4791fb63640ddf3","f1a86af2643b127af3c8ec2135a0ef21ba20a7887871ea5cbe92a3c792a15512"],["6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7",8,"43741a50d2c9faf34ada0013ebf7fdb36c82589d4e66b4c21a974f06b2900f1a","0078d0f221efbf9d8ea9519efe8589cd2cdb870fdfb9ad74215fc797048e4572","5ac33bd903879470c4be23cc463c0eb62b92da9aada51007c24b282f2ff38080","5891d75b1b315cee913c21df68311136912de9229d14a51d5d73e6d5d2aee0dc"],["74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03",3,"6c23f8160981657e51aa292d3f9b7960af1661c2e19ef1eea647f49405aafc3b","19bba17d0f2c3e17adf4ecbc1db0b46a14b229ddbc99f3fa2d95d0b4fdf3be7e","8079cdbcedb7fd18904b51c36a5c20add7712d2a87b21302dfea02a5cf77f3c5","b8485542ed9e49b94ef01aefe0e47fde58584700f7a95c32d56c340cb35304b7"],["d206f100d3cb7a3fb0a4dcc83fff9445fd30f68af1dc46c418e5686e5506d3fb",3,"0c0025e07172f8ddf59886a51e7cc7a2c9ad94ffdaf5301550b98aee205b55d1","fe07ce4c1d368b904885629e31453e01af6941f1a894fa2d8ff11ae304ae2ccd","38f1aa2c2b5ef1ffd36dc920d5303d19b493c73686e5ddc2a3c0159bfbee1c23","5f8ec4b2532863f450849835ac4bb3af518a2a2a2a68b8c617c59fdc2b1730c5"],["c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3",3,"6545d82c68a391ff0123fd4b6c13bf010c451f7b31271294cf5979a50c9c34fb","e92477e710e2caf43c1c322f812dad934a2519dfca8cea8816a1c98958d01011","3520d4ffca3c4975c11dc798dd700a616e1fc830b7cbc0a4aeed28eec0a84117","15d54397d7031ee9ed7d688a8530f87c4ff5b6ea99f5e58889a5d27bca597693"],["009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73",3,"518cd46eb745c6e340be8e2a6ba373099d60ef1a054875969634a8d02f74bf1d","44d8b5ad886c97c561be8a3eeb354a7cfe3ab258f35d8a701b4440ff5a409e0a","dc208c680e6b1293de7a6db642a6b957d075501bed2534f5d3aa2b290f7b8fb0","ba6f2fc7c85cb0e99666d04db59dabe314250bf5d0d2cd8baf34399b53c57822"],["e39aad0ef6b51cc4a807fc5705a3cc2367cd511fea639813693fff9104ed5ee3",1,"4f85ee75fa974367667e328cfef410c10c99d8430c263def82ada215bbffc592","fdb60bcb14bfc4871ffc715c718e881235647087602868e3ba195a1b9e91989f","f7c116134793fbe98cea52c038627871e3fd3379912e60fc6f21d4e47e9596aa","6c977adae908aecf9d5459ffa3872b9e2c2094d15f5a29dd20b9234fab92a5f0"],["27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b",1,"6f856f508c60e57fbffd48216105fa5608044dfd4e877490e54ce8e919182bba","114e7e34cce937a5bb04d39525a190283a7aa4fa9e8e1fb67985c2afdbfe577f","b592a14ac17a18ae9be9cd1c18e35c0f937e0eb0d8e06c63e5582d1ba069c00e","c8e7eed35654437d12c89dcb73d5253241a0226faa69a73aa8c218fdfbf30167"],["288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3",1,"4053a9cac3b054220d165592a76d0527f4ec78babcd0bccf5c9733fe1690984b","9fded2ec14602a1c703c3ad09a6c5a3413927372f939c0ee84b35ccdb71dcf50","d4c80f272af2d13e304e4299afbea81e6e8cc88e111d1fae2b7ef662b65543c5","aeead3fc248eee060de855567cc828cd4e52da2bfd3550a8a50d49cf2ee90bd6"]];
 assert.deepEqual(added.map(r=>[r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),expected);
 assert.ok(added.every(r=>H(r.translation)===r.targetSha));const wxp=added.find(r=>r.unitSha.startsWith('6545d82c'));assert.match(wxp.translation,/WXP 腔室 PM/u);assert.doesNotMatch(wxp.translation,/Chamber/iu);
});

test('five independently current source and role reproof additions retain the exact prior144',()=>{
 const baseline={schema:seed.schema,rows:seed.rows.slice(0,144)};assert.equal(H(JSON.stringify(baseline,null,2)+'\n'),'f0419c3e6cea15161a619aa3db045273460763774ec14f1719ec43888bb01855');
 const added=seed.rows.slice(144,149),expected=[["4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f",3,"5163656d650c754852cb5f1fe10579583f772b9349f04aa39dd0e1603a6f786e","e61d05a0bc348a03931691705db67b7860bf0c261dee66596ad7bd3ee6bc4dc1","0a6f6f2629e459b31d88a80dfefad1682d83e36fcdbdeea3dca7c8b424b4f267","ceaa537010153e11f099f9f944e46f5ad80933598731437050a1abfad351377f"],["0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a",1,"0fe8b31119da4196f5fad275b000e30c416a32129427b5d6fd20c16cb63eaed5","c417a83b83a9cd06ef7d31d19276ce53ffd46522e96d4e655efc2fae6b4836f3","dfb6c89225727ad15153aecf108e5b88715d46ff7e8a74beddee33eaa69080ea","01b6b3c85409e62d400d6aec097d4d0c2fb82ae9a0bb5875e3b6c98ec5e8bdbc"],["0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a",2,"ceae25d063a5642ccf052e9425153008567f1d3385a9652a56b5988806d88041","dc139170767d3ecc80005bb232ad0c93cc9ce3474d74578d6d2cfb2fdd7cdfe6","3b924d8bbc96e28c3f22629f59aa7a2f785f159baf8528441494950777d08456","89898ea0562818f56dff0d0c9f30546891fa5ad039170329ca81faefe79ed4bd"],["f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677",1,"73484b02f594d1584620de311016f2f58cb387bac89c72282b3484b8ee46bb8f","962cd17f988686a7dc6766f4d0d6cc4b425a86a8c45b53f574aeaa9beaa6a72c","410769f70020553beee36d529aff6c7850d1bebd4369e32d0852d7f6e890c108","e3a95197922fde31af0c38ff01d0de3f7126ca77f3fc6e0f844ca6b80b8f0ccb"],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042",3,"f157201b00de2c9c6a634263cb613cb13d780ff2232f55c6d4974906a416e57a","b9301ddf744c98477f3bd98ea7f3d3298f5e12d06ac302f6426e1b5b7dab44b2","513dfdc1402530aa9a4645fa57d9379f25cc67a7480b6c332808b1860d399804","110985b774c624245ba563024d9d7dd8407a30a64d6686f613cb7b5f7ff2ee90"]];
 assert.deepEqual(added.map(r=>[r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),expected);assert.ok(added.every(r=>H(r.translation)===r.targetSha));
});

test('three prior rows with actual current whole source context preserve the exact prior149',()=>{
 const baseline={schema:seed.schema,rows:seed.rows.slice(0,149)};assert.equal(H(JSON.stringify(baseline,null,2)+'\n'),'6a0123a37c9aa98246f48dd44584b2a0c4089f04de200a3f1ca6029b6cdd409e');
 const added=seed.rows.slice(149,152),expected=[["e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf",2,"64f8c96f20fb34fbf4db73e58dbfe8d335a7577f3c96bd5a9730fa8c35c9bc6f","3113b373362cf65b70c29f3b2ec2303a9067710f21d7b08fa19d27fb29189d25","9c3c8df3cda60a35e6c97224456823f3956075a6d7a09da5ecbd41e5a84204bf","3929d276e8974be32584ba5dad649f9d66c08945856854aa0e7c461776aec1b2"],["311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9",1,"3cc60694e81fedf681b247be5ba628e1abdfc094261ce0a4a7c1059dba48318d","4733e3302dc93f06f1793f6045043b92d36293558848ff07064a4181771b7bf5","7045584e15952de5e36e752b84f443db9fd6d347b4db4fe4007f528b7f9090b9","738b8d92de09dd4a6f19f0ed6a00fa3c23f5c11456c2a4dc6894037175cf08ea"],["311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9",9,"6b21038bed918f8d74ffe9ca60bdfe931811f5de170d1dc696e54f8a21138be6","65baca27b10b5a5fc48c623c5adf6e758f0db071627e8dcffd2feecbde51050b","7cea6b566b468c799a39e5190c05b14b7c2fe721ae8b51a8caaf0578e2095261","3eb2a16cae4fc8551d9ef763e2d6216f574cda4911298365298d42ec19b2df90"]];
 assert.deepEqual(added.map(r=>[r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),expected);assert.ok(added.every(r=>H(r.translation)===r.targetSha));
});


test('three final lexical-held exact targets preserve prior152 after actual corrected current reproof',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,152)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'2019591e759e3f83888c43c6091d4bd609ba26ddb081931e10a7a880ff32fc10');
 const added=seed.rows.slice(152,155);
 assert.deepEqual(added.map(r=>[r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),[["f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677",1,"b727d13725edfdeab647e38b713f21a87b5d9163f957ea84d802176b174880b7","742bd54499d898abc28083689ddb86cc68dea29f5771815d2879e07deb7d3483","410769f70020553beee36d529aff6c7850d1bebd4369e32d0852d7f6e890c108","d502027d80ea59f10302fdd25b6cec0e0280a52808cb1800207aa2bb12ddeef4"],["47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef",12,"62eb5c2bdb027d04be5b41907dff37945f3a5912ebd8ff8d90bc412cf54ddaaf","2354b546a28e8e2af32d1dde8a7e60273916ff39a82f8f1983604570f7c3659d","540fd7661961d437b7833c3f93ca24effefe36e56e7dee9a3611a39f21f9b61f","a96c1edb376311b1cb2dd9cd79749624c4109ae7bfc2976fffc046e40572523a"],["1d868d583cf795292b20658601aab07d0e36960c072ca77d3ed3755e3b4338f4",5,"574cbe07c187eab0a99d8181b8291e7769472e1bf188ae8ba39e7e3e061278d1","f9b1df40b92bb4938e6e3577fa8ba226b8eb2258cb495ba9fcdb70f41d557428","5a9f96770e499bf0e3816a991a351f8c27921f78e9e931d7be76569fca6b60ac","2b4e8f985bb4315acd18f1f327b377dc7ae2a129c9ce7876fc65c68453d27cc5"]]);
 assert.ok(added.every(r=>H(r.translation)===r.targetSha));
});

test('one repeated scoped lexical role appends without displacing exact155',()=>{
 const baseline={schema:seed.schema,rows:seed.rows.slice(0,155)};assert.equal(H(JSON.stringify(baseline,null,2)+'\n'),'112c353056a78256c14a60f2923bbe967c4729c5467bf3fd90a676eecf24df0c');
 const added=seed.rows.slice(155,156),expected=[["5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630",3,"2962b7334a56a5208c7ca2ee5142319537fff3fa1018d5dfb670e0da78911781","bb9dafe71f9ad685986d124154114e3d2a2a66c9f1c04129d0c31517f39086ab","c36561bc7b79eefb3d0d761f3f46207bf104acabf9f90bf10e389b2ddc580033","786c63d41081a51b6b977df4bbc55ebfe71579167de9cd919e2712acbe6eb35a"]];
 assert.deepEqual(added.map(r=>[r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),expected);assert.ok(added.every(r=>H(r.translation)===r.targetSha&&r.translation.split('擋板').length===3));
});

test('27 independently corrected current source-owner and selected-page-reviewed targets append without changing previous156',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,156)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'1bd9a740f1ff754c88aeabca10a32558b689a1c7578f25a14517accd97857462');
 const added=seed.rows.slice(156,183);assert.equal(added.length,27);
 const tuple=r=>[r.scope,r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha];
 assert.equal(H(JSON.stringify(added.map(tuple))),'e3ac4ebb0118f9c883421ea2fec73b5d44a9236e8881122c18bce6611ca8f9a7');
 assert.equal(new Set(added.map(r=>r.unitSha)).size,27);assert.equal(new Set(added.map(r=>r.edition)).size,14);assert.equal(new Set(added.map(r=>r.edition+':'+r.page)).size,21);
 const existingSources=new Set([...prior.rows.map(r=>r.unitSha),...backfill.rows.map(r=>r.sourceSHA)]);
 for(const row of added){assert.equal(existingSources.has(row.unitSha),false);assert.equal(H(row.translation),row.targetSha);assert.ok(verifiedPublicSource(row.edition));}
});

test('P0 exact current reviewed target bindings append fifteen without displacing prior183',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,183)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'92db264d27190ff426c73f62898f67b1d7a238dfabe961a9b92407d68892b2f0');
 const added=seed.rows.slice(183,198);assert.equal(added.length,15);
 assert.equal(H(JSON.stringify(added.map(r=>[r.scope,r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]))),'45fd6d319e80b4e9ec4f4dd6ae45c8e9ad7e56512c34f6ffb72189ac22de68eb');
 assert.ok(added.every(r=>H(r.translation)===r.targetSha&&verifiedPublicSource(r.edition)));
});

test('P1 sixty-four independently reviewed current source bindings append without replacing P0 or earlier target associations',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,198)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'466092a02025c6a411100692262c946bd7a0523247d6b8bab919d792788fceca');
 const added=seed.rows.slice(198,262);assert.equal(added.length,64);
 assert.equal(H(JSON.stringify(added.map(r=>[r.scope,r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]))),'79964330123608d0a8de992c41ca62046f4fc5d0f847a745643e497e11879f5b');
 assert.ok(added.every(r=>H(r.translation)===r.targetSha&&verifiedPublicSource(r.edition)));
});

test('P2 twenty-seven independently reviewed current source bindings retain all prior262 and no query permission changes',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,262)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'fe9b869d10e336ada9e49dd3fb66bc8807170105b2ca14c24773e26e576c5d97');
 const added=seed.rows.slice(262,289);assert.equal(added.length,27);
 assert.equal(H(JSON.stringify(added.map(r=>[r.scope,r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]))),'c9f1d116e6a5a9fd84c773a6662d1f808806e614c0dd94d3f90af5bc15508aae');
 assert.ok(added.every(r=>H(r.translation)===r.targetSha&&verifiedPublicSource(r.edition)));
});

test('P3 forty-one current independently reviewed source bindings append without altering prior289, ownership, or query authority',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,289)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'ed296ab90bdf9e17feae2223dadd5ca7d49b0838e975ed8f253a086df37e102f');
 const added=seed.rows.slice(289,330);assert.equal(added.length,41);
 assert.equal(H(JSON.stringify(added.map(r=>[r.scope,r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]))),'60cae1932205e008e50b49c4393f7a468b4b050d690a63bcb64972236a48642a');
 assert.ok(added.every(r=>H(r.translation)===r.targetSha&&verifiedPublicSource(r.edition)));
});

test('P4 twenty-six actual selected current owner bindings preserve previous330 exactly, no new query authority',()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,330)};
 assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'0ce0a4fe28e12a795a7538653cd4953edea92fbf53f30ebee48481002ef3be1f');
 const added=seed.rows.slice(330,356);assert.equal(added.length,26);
 assert.equal(H(JSON.stringify(added.map(r=>[r.scope,r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]))),'c7604118e0d7a762f36268e43122fa9478948d506d0644523c5151b92695733f');
 assert.ok(added.every(r=>H(r.translation)===r.targetSha&&verifiedPublicSource(r.edition)));
});

test('P5 Fo33 two actual current owner and whole-profile reproof records append without broader scope or query authority',async()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,356)};assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'1a933b68b1649bf5e7058cb9fe0cd0a7bdec78117793a838875ca3d50e870e82');
 const added=seed.rows.slice(356,358);assert.deepEqual(added.map(r=>[r.scope,r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),[["fab:document-59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a","59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a",1,"85842dbf07e455db77ef9afad3fb8bdd08bbcd04293ce78db068085cc940a0b9","47dec4a33525ec4223bf4125078b18656bca21bdc0f128e3309cbb3124dd5903","9c200c5ef656e2add371d1d37e8d0b0dc22a906c4f2ab9aad8518ecfc6490256","7843bcf68b03992b93b9d65facec7df7fa9b5b8137e7af6ac622ae57b45692cd"],["fab:document-59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a","59d42b5af1b75860e635233d988bef6182cba92b07302a07b9a68f3d7009244a",8,"222f3d8d38c275c7093956b8d6285dd21e49f861ee963ee5127e580def7aaf11","82c4629aee47994b36c3213a93224a2c71a19f150b567d224fc60ed545354b1d","b0990aaba6b730311659f01a8bce8bd128870cabcc6f197213d07dde61c1ac78","ad79795a02f6a1426bd2abb1f49e93ef32e996bdd6e3880a0b2b634e41b07c6c"]]);
 assert.ok(added.every(r=>H(r.translation)===r.targetSha&&verifiedPublicSource(r.edition)));
 for(const r of added){const doc={fileDigest:r.edition,renderComparison(){}},section={p:r.page,units:[]};assert.equal((await readReviewedPublicContextualSeedPage({doc,section,profile:'litho',scope:r.scope})).size,0);assert.equal((await readReviewedPublicContextualSeedPage({doc,section,profile:'fab',scope:r.scope})).size,0,'missing current live proof stays held');}
});

test('P6 Fo14 exact terminal source/context rows append without displacing seed358',async()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,358)};assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'1a417b570eedf1c26cdc4c479ff3b9eff0b4b97806dd1d7956a3884ce1fe7e8e');
 const added=seed.rows.slice(358,360);assert.deepEqual(added.map(r=>[r.scope,r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),[["fab:document-6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7","6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7",2,"b853f57aec9a9d54eaf6ab23e779e30996329f04f61747389a8963c5c8ac8263","4e991d96d01429558f89affbcfc765fc26dbf37b869b523aef97ad604be15f44","9956215b76f0d41b59632d09b22b0e865555c0c309f4e1f6a5394f060e40dec3","578d1ae121656a844fd0a44f4ae31b1dbb2e84785f897d4a0288abfb6a943148"],["fab:document-6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7","6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7",8,"8d85129c7b2556d3347ff9687e10882fc43a7f21f16376e5ecbc56b6b68bb542","2ac183ae5e6417a979699781807b85cec09d6cadb6dfc0c7ebea7397d03ed982","5ac33bd903879470c4be23cc463c0eb62b92da9aada51007c24b282f2ff38080","b5b3b5a9acf4fd8b798c86d026dbdc070ee9124a9e12a5d1ab7bf104d19579e1"]]);
 assert.ok(added.every(r=>H(r.translation)===r.targetSha&&verifiedPublicSource(r.edition)));
 for(const r of added){const doc={fileDigest:r.edition,renderComparison(){}},section={p:r.page,units:[]};assert.equal((await readReviewedPublicContextualSeedPage({doc,section,profile:'litho',scope:r.scope})).size,0,'wrong profile');assert.equal((await readReviewedPublicContextualSeedPage({doc,section,profile:'fab',scope:r.scope})).size,0,'missing current live proof');}
});
test('actual existing contextual binding distinguishes a terminal page neighbor from genuine document end',async()=>{
 const {createContextualReviewEntry,contextualPageDigest,verifyReviewedContextualSeedPageBindings}=await import('../src/private-contextual-reviewed-batch.mjs');
 const edition='7'.repeat(64),scope='fab:document-'+edition,source='Inspect the component.',translation='檢查零組件。',unit=(text,y=30)=>({text,orig:text,boxes:[{x:20,y,w:100,h:12,noOverlay:false}]}),section=(p,units)=>({p,view:{rotation:0},units});
 const mk=tail=>{const s=section(1,[unit('Previous step.',50),unit(source)]),t=tail===null?null:section(2,[unit(tail)]);return {doc:{fileDigest:edition,sections:t?[s,t]:[s]},section:s};};
 const make=async tail=>{const a=mk(tail),b=await createContextualReviewEntry({scope,source,translation,association:{edition,page:1,rotation:0,pageSha:await contextualPageDigest(a.section),boxes:[[20,30,100,12]],neighbors:[H('Previous step.'),tail===null?null:H(tail)]}});assert.ok(b);const r=b.association;return {scope,edition,page:1,unitSha:r.unitSha,targetSha:r.targetSha,pageSha:r.pageSha,reviewSha:r.reviewSha,translation};};
 const check=async(row,tail)=>{const a=mk(tail);return (await verifyReviewedContextualSeedPageBindings([row],{...a,ordinals:[1]})).size;};
 const cross=await make('Continue the procedure.'),end=await make(null);
 assert.equal(await check(cross,'Continue the procedure.'),1);
 assert.equal(await check(cross,'Stop the procedure.'),0,'wrong adjacent first owner stays held');
 assert.equal(await check(cross,null),0,'missing genuine next page stays held');
 assert.equal(await check(end,null),1);
 assert.equal(await check(end,'Continue the procedure.'),0,'false document end stays held');
});

test('P7 Fo16 exact current-page reviews append two without reviving historical page digests',async()=>{
 const prior={schema:seed.schema,rows:seed.rows.slice(0,360)};assert.equal(H(JSON.stringify(prior,null,2)+'\n'),'fb1f264888a85e451f5c60e0326d536cd0b78fc1696b9b76dac7c2bfb2afe534');
 const added=seed.rows.slice(360);assert.deepEqual(added.map(r=>[r.scope,r.edition,r.page,r.unitSha,r.targetSha,r.pageSha,r.reviewSha]),[["fab:document-9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac","9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac",1,"2228c3de8235d52fba433b550192a60ff98146242ee5cd3b01a7f5f67290fa18","088e1839f805941b9aad7ef760a9dd0649189a6b0ebf4a044c580aab5bb3283a","07b3d735a02555b4d1439406813cdbef6c3ce7af1f68ee0e0b458ace770004b1","498f5c18d9cbf1f5a61e15282e9bb672c8127c9148b091589684eadc98b360c4"],["fab:document-9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac","9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac",2,"f2782fffb6c97d1cdf0364dc9eb7723c98824afad3935a50631e82ea18ca9605","7b32a10a328cee2327f646caa511ab8ba3404974392619b1fc2555f4fe611141","f7603e32f4fd75587917901add3a5818994659d4ed78368efea0723f07193c9e","4dfe49d72e09e7cba3d834c3525ded2c3cbb918524dc5a3130840e43e177c63a"]]);
 const oldPages=["5bcdf5443dc12238d818e8050998cd9cc161ffb5ac11e9d97440b9b2cb789ebd","e8f4876043f1763201c83f65afe2b3f37e5f7662b0c0ab752046a9d2d56c0237"],oldReviews=["7fdbf52b2ac229e43a38c6fb3a22b20e5cb0a0699bc45395435ae9f1b39a717c","c0e4e2154e58d7610d5d14230b90199a4dc02de63cbf706f5572a3ae3101c6ee"];assert.ok(added.every((r,i)=>r.pageSha!==oldPages[i]&&r.reviewSha!==oldReviews[i]&&H(r.translation)===r.targetSha&&verifiedPublicSource(r.edition)));
 for(const r of added){const doc={fileDigest:r.edition,renderComparison(){}},section={p:r.page,units:[]};assert.equal((await readReviewedPublicContextualSeedPage({doc,section,profile:'litho',scope:r.scope})).size,0);assert.equal((await readReviewedPublicContextualSeedPage({doc,section,profile:'fab',scope:r.scope})).size,0);}
});
test('actual reviewed source binding rejects stale whole page even with exact same target owner and immediate neighbors',async()=>{
 const {createContextualReviewEntry,contextualPageDigest,verifyReviewedContextualSeedPageBindings}=await import('../src/private-contextual-reviewed-batch.mjs');
 const edition='8'.repeat(64),scope='fab:document-'+edition,source='Inspect the component.',translation='檢查零組件。';
 const unit=(text,y)=>({text,orig:text,boxes:[{x:20,y,w:100,h:12,noOverlay:false}]});
 const make=other=>{const section={p:1,view:{rotation:0},units:[unit(other,90),unit('Previous step.',70),unit(source,50),unit('Continue the procedure.',30)]};return {doc:{fileDigest:edition,sections:[section]},section};};
 const pin=async other=>{let x=make(other),e=await createContextualReviewEntry({scope,source,translation,association:{edition,page:1,rotation:0,pageSha:await contextualPageDigest(x.section),boxes:[[20,50,100,12]],neighbors:[H('Previous step.'),H('Continue the procedure.')]}});assert.ok(e);let a=e.association;return {scope,edition,page:1,unitSha:a.unitSha,targetSha:a.targetSha,pageSha:a.pageSha,reviewSha:a.reviewSha,translation};};
 const old=await pin('Earlier heading.'),current=await pin('Updated heading.');
 assert.notEqual(old.pageSha,current.pageSha);assert.notEqual(old.reviewSha,current.reviewSha);assert.equal(old.unitSha,current.unitSha);assert.equal(old.targetSha,current.targetSha);
 const check=async(row,other)=>{const d=make(other);return (await verifyReviewedContextualSeedPageBindings([row],{...d,ordinals:[2]})).size;};
 assert.equal(await check(old,'Earlier heading.'),1);assert.equal(await check(old,'Updated heading.'),0);assert.equal(await check(current,'Updated heading.'),1);assert.equal(await check(current,'Earlier heading.'),0);
});
