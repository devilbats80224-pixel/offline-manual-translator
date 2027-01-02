import {compileReconstructedFixture,compileSourceExtraction} from './source-extraction-closure.mjs';
import {recordNativeItemOwnership,nativeLineSourceProjection} from '../src/native-item-ownership.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readReticleUnloadUiPair,readReticleUnloadUiWhole} from '../src/publisher-equipment-ui-relations.mjs';
import {printedNumericInvariant,printedNumericTokens} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import reviewedComplete from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import {publicReconstructedBodyPages,preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,closedReconstructedNativeOwnerPartition,readPublicReconstructedNativeOwnerGroups} from '../src/public-reconstructed-body-reading.mjs';
const approvedAtomicPages=new Map([
 ['1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122:8',{pageSHA:'29773492039982980e8ea22487c2073fed2093771711247c98060be73c3b92b7',sourceSHA:'be328782f6eca75621cc8e581e97ac4519f493ac39aeb9f3daa0e3338d225107',members:3}],
 ['d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286:6',{pageSHA:'73c35e3ea5dbb4bb0a42fa5089f24072485f79ec86bea0405da0d383a1ec9d8c',sourceSHA:'6ad1c5df23ae257c3e63f497b1cf43c4e4c290d3fe6a67e2815eb82f7eb459de',members:2}],
 ['0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a:2',{pageSHA:'67094865df6eef414452519a79e1fd76b9eadec9de0b9e4c8df1dcd1598cb0ab',sourceSHA:'3612507aea1895af964dc79147f3dae3d39cb448e5abbdeeaa467127c2bc0a40',members:2}],
 ['0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a:4',{pageSHA:'bcda55b1a8ac0802430e6a18f17f23be1fefec13e501d03b0c42afe3e0ea8164',sourceSHA:'05ab40a4b2df83fd5d7e12c6e4f32e33e68a077eaa6b8f8fb1366b50d18ec9c5',members:2}],
 ['1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51:5',{pageSHA:'395c2a2e728940da15410b10984339dc08ca5bc629f8185d415e3ae337827628',sourceSHA:'b8ac2255d34c35e5671291cc76c81bb1b13a4b6ef988ec904425bf0dd92df0c6',members:3}],
 ['3b4c5d049ec50a503afe9a433796409d278b45cea4843f46334073a5c8fe1db4:4',{pageSHA:'e5512b95990be783e3812e540c3ea4b50020a23d4aab599ca460b5e08582bc9d',sourceSHA:'0e7b4a65cf99a8c950a5b26fc94423f3e859e000d87c43cd4ed57ab5d6ce7b28',members:2,coexisting:true}]
]);
const approvedCurrentPages=new Map([
 ['5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7:1',{pageSHA:'6b688883ab09acea6df3a49fd3b730bb110cd03eaa67ba3e4c58caef1da57994',sourceSHA:'f06d66540c98750e012717e4a39e4695071d8f10164d0c531f03f5314f451274',members:2}],
 ['5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7:3',{pageSHA:'5940cb0f1e193aa9a156ceb226f730b21469af67922f1f9a8d71718d4cfc5355',sourceSHA:'43797cf2b317100a4d133e720dd89fa261d4e2b4cd9b5a6c1324f94ffc815938',members:2}],
 ['5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7:7',{pageSHA:'baab7def4eda54b39bcd81b915daf25145c884fe9513ddce4518438b98d0ae99',sourceSHA:'8514124c9a8bfc5773b678539279cdf09a2de8fcc81defa9243d9a6e6746e181',members:2}],
 ['91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4:7',{pageSHA:'f6878db10c0eb1e9d6d5e714e59c171cfaeef0be3a6c668a748134265a8e69e4',sourceSHA:'8eb76785fb5de3e2294f4d05f5b07d48443b2a91a61fc28d31c36ca45027cfc2',members:2,edge:true}],
 ['288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3:9',{pageSHA:'ccef8580bc3e05cafbc1be0660a5029cbf2dd8435e0ca800ec4a93ba11560930',sourceSHA:'3b0d41349bbcfc57db0f28db1ffe41c804cb399d60aeb22fb246bc495f9a5b91',members:1,terminal:true}],
 ['fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f:1',{pageSHA:'2726b42d7ff795e37a38cffbfeb8f30c9ad2eb289efd9c4c3362c3f88f131681',sourceSHA:'271bdb91328f3f61a592ccb5a5cdfafaddd20e899500e3879a3e3361c01279fb',members:1,boundarySingleton:true}]
]);
const approvedCurrentShapePages=new Map([["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042:1",{"pageSHA":"b79354db33fe9b1887ab63f7536b43c18c3af0b8a6b9e86f2cccca1eff8e1093","groups":2,"members":3,"roles":[["9c4d618741fe45147826596eb3fe9d6001dadcc5106d7e62c0b2ce20f3facc0c","closed-paragraph-v1"],["69c6aa067aa658dbf768218f0954ea913ae44fc08e9dc6cd853634789c2d8fdf",null]]}],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042:6",{"pageSHA":"196f0ab1bd37dcdfa89c5571750a0b8424e5a0dff212af1c0d41ad93be051e32","groups":2,"members":3,"roles":[["465c20450a8c89963b4e1fe31596bd59ad583b3196414c5ddcca8989d7457fdf","closed-paragraph-v1"],["1edce077d8e8ae0d4f8de2c5f238723fee981793966f000c009c47decf46b9c1",null]]}],["74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c:3",{"pageSHA":"3a92fbd5ce6a0af383c1b6d800c5df447ba65e1ae1daafe424acc9ddf192969b","groups":1,"members":2,"roles":[["f2a4d59b585bcc96999171b15b3a0bd124b60f16923ec498d06986c8fd20900b",null]]}],["74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c:4",{"pageSHA":"964f670231fd78997304aab20b86f16c708347d729d595bbcf96d1a96bbaed18","groups":1,"members":2,"roles":[["1f2047148ec9fac6b515f052342b5ad50cb90aac5ee6ecb67246c0f97a8c0cdf",null]]}],["74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c:7",{"pageSHA":"9a17f3cc2ea8281ea3cafbf7d39a170d90a53c6eb9b444950f11de800281eafd","groups":2,"members":4,"roles":[["d14513222ef845adfc7dbb722722eeb2b95cbb6e9dbd73c489806521e2e7877f",null],["6016522eefd1c0fac2e5806d7a42882b5f9cabd55cc1f00aeb10b2eda4a2942f",null]]}],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042:4",{"pageSHA":"bfed403fe36c9687c0a5117ac830fcaac67d3404208380002eb81e30e396c847","groups":3,"members":3,"roles":[["f8c5c4a4291e051eafac4d94d885d362960dd062c6a8f2d4dad98cd8fef1be51","closed-paragraph-v1"],["67f629f6d2a1883c03f1e284e8f5cd2bca648591b3474dd7f8e4405200ce7300","closed-paragraph-v1"],["12beda256169ffed90330531b4793cfe8f17b38880b55245425ead462625ee7c","closed-paragraph-v1"]]}],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042:10",{"pageSHA":"bfdecf0c8c8653a0cc7b1500503b7284359c427a4ee5bf0f28e4a9b815580a29","groups":1,"members":1,"roles":[["6262b540def7bb4dd3eb61f3f4aba4e4e72680787331be234fe57183786c6522","closed-paragraph-v1"]]}],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042:11",{"pageSHA":"5283df61e3e6e4c1b02ee31aca2c82b8f718e2cfc4f9b36de7a793cf19c84715","groups":1,"members":1,"roles":[["84ef7be63dfc9d2d6eba527d69d0a6b8b73ab693f4c8bd8b2130f76811fbd680","closed-paragraph-v1"]]}],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042:12",{"pageSHA":"4fb92a1e985d302213e0dcb4cbad428b1c439f3f66f0a4f2fc9b29ae63e8c9ea","groups":1,"members":1,"roles":[["23f12ecfc919ca36a59c4449ac10ce1237af029d961573589bce29c4691565ac","closed-paragraph-v1"]]}],["00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042:13",{"pageSHA":"6d3d91cea85344005d06c67a3ff7527d7388c8ae13350b5fc2808a5683c64a4c","groups":1,"members":1,"roles":[["c46d87d43d33339c2fadd8bd7ad0c802f65e6757efd1bc5cbe70f60aeb696b85","closed-paragraph-v1"]]}],["9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784:6",{"pageSHA":"89cbf99fea1437f4be16b873620dd7ee979ef20ea3197ba5f17d96b56fcd015b","groups":2,"members":4,"roles":[["ab3c88c8ea3a7e5ff292056de7f3ed77372cdf5a2c4d9e31da7c0cc538c51487",null],["2d4431cf9f3e8576d22203080b19da32415509be799269d703a6c730f9a45376",null]]}]]);
const approvedAdditionalReviewedPages=new Map([["cdbbb2b056c4b96c6743f881d3f8bfde0c1ede949a8d6f70f1948b507b293178:5",{"pageSHA":"b7ddac61fb7ac20385fcb083530750f05d705d4fd167583d88f9e0f9028fa7d7","groups":3,"members":3,"roles":[["77530a101178fa55241d352033d8bdb6724524c9eed5c608f14db271945ed879","reviewed-typed-label-v1"],["765bc84c85f0adf72fab72345b2f7f86c30234a2c1d7e669831d34a12492e08e","reviewed-typed-label-v1"],["c2adfbc08f709f955190050da77811a769fb1dadb4cf8dfa4a0cb72dc789973b","closed-standalone-v1"]]}],["1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122:10",{"pageSHA":"809a4825507d964f8e03c6982f8f31691349fecd096145a5f679bf063af5ce4e","groups":1,"members":2,"roles":[["50f03c8f475a1804b5b1604d2828d3b91185ceb38a36710efa3cfe2f683b5ad0",null]],"caption":true}],["9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac:1",{"pageSHA":"380522c05ec3c2e2d4f0714df7b7b41b8e985d4d3e486c06a71c0c72b670c7b2","groups":1,"members":1,"roles":[["c341c7fe1027f9487e8019198223ad7af0b9cfe1564d41c7e7c4d139cd0226f3","reviewed-typed-label-v1"]]}],["d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286:1",{"pageSHA":"da7a5836ebff342bbfc987de6558f2ace4602d75e650d897278af089e84c0938","groups":3,"members":3,"roles":[["d00cac15001d02bf839fa51e610db831dd0159d300a0fe06f31286405f779d24","reviewed-typed-label-v1"],["629869095718326d3b8794474eb7914f41d41930a9374e8ac6c6d8d13b19a240","reviewed-typed-label-v1"],["c341c7fe1027f9487e8019198223ad7af0b9cfe1564d41c7e7c4d139cd0226f3","reviewed-typed-label-v1"]]}],["bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67:12",{"pageSHA":"608ab49367a7d00ec74e2abafea16762e96cc25514a22cd0a6e56b583c18f3c9","groups":1,"members":1,"roles":[["c27993282c8ed2d00949718795fd9c0ffd85aaecbe1c84e142c685ebb5b69538","reviewed-typed-label-v1"]]}],["bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67:18",{"pageSHA":"8ccce2c7c599b19cf0efcafed59899195ad8eb3404c0966c0c04bd87f8f4b197","groups":1,"members":1,"roles":[["fe63637e7676ced9354bc6b74447bb7d66cd80c7107db1b89830c8b7e9b6d11a","reviewed-typed-label-v1"]]}],["da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680:1",{"pageSHA":"015349255e145d717a7b4607c2b499a24a2f1bc8e60773dd9d4b370e6e361466","groups":1,"members":1,"roles":[["d3e9e98865011ab3229c970ad45cd1846795c649124ff593eaa3e713755a2722","reviewed-typed-label-v1"]],"coexisting":true}],["d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3:3",{"pageSHA":"ccb57c8b9bc1136ccb220dd6eabb6d6509b901650fef7394e286bb8b82c0e460","groups":1,"members":1,"roles":[["14b5480230826abb55913b6f1a427591336bde7fbdd8027552fd4c0561e4ab7b","reviewed-typed-label-v1"]]}]]);
const pageKey=p=>p.edition+':'+p.page;
const exactSHA=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
test('only exact source-only group metadata, no full source text, no authority or inferred painting',async()=>{
 const baselinePages=reviewedComplete.pages.filter(p=>!approvedAtomicPages.has(pageKey(p))&&!approvedCurrentPages.has(pageKey(p))&&!approvedCurrentShapePages.has(pageKey(p))&&!approvedAdditionalReviewedPages.has(pageKey(p))),base=new Set([...catalog,...baselinePages].map(pageKey));
 assert.equal(base.size,147);
 for(const [key,p] of approvedAtomicPages)assert.equal(base.has(key),p.coexisting===true);
 for(const key of approvedCurrentPages.keys())assert.equal(base.has(key),false);
 for(const key of approvedCurrentShapePages.keys())assert.equal(base.has(key),true);
 for(const [key,entry] of approvedAdditionalReviewedPages)assert.equal(base.has(key),entry.coexisting===true);
 const expected=new Set([...base,...approvedAtomicPages.keys(),...approvedCurrentPages.keys(),...approvedAdditionalReviewedPages.keys()]);
 assert.equal(publicReconstructedBodyPages.length,expected.size);assert.deepEqual(new Set(publicReconstructedBodyPages.map(pageKey)),expected);
 for(const p of publicReconstructedBodyPages)assert.deepEqual(Object.keys(p).sort(),['edition','page','pageCount','rawCount','rotation']);assert.equal(catalog.reduce((n,g)=>n+g.affected.length,0),206);assert.equal(catalog.reduce((n,g)=>n+g.members.length,0),154);
 for(const g of catalog){assert.ok(Object.isFrozen(g));assert.match(g.rawSHA,/^[a-f0-9]{64}$/);assert.match(g.nativeSHA,/^[a-f0-9]{64}$/);
  for(const x of g.members){assert.equal(Object.hasOwn(x,'source'),false);assert.match(x.sourceSHA,/^[a-f0-9]{64}$/);if(x.slices)assert.ok(x.slices.every(([i,k,n])=>x.indices.includes(i)&&k>=0&&n>0));}
 }
 const atomic=catalog.find(g=>g.edition==='c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe'&&g.page===5);
 assert.ok(atomic);assert.equal(atomic.members.length,1);assert.equal(atomic.affected.length,3);
 assert.deepEqual(atomic.members[0].nativeIndices,atomic.affected.map(r=>r.index));
 assert.equal(atomic.members[0].sourceSHA,'61bb1bffde83ddbc7f4fb47f9454fa002b26f827a5c458801153514469447bb2');
 assert.equal(atomic.members[0].targetSHA,'7f36a6dcaacc8a291669d5c65ee0e416f38e673fea0909a6e13a355d3f2ccec9');
 assert.doesNotMatch(atomic.members[0].target,/金屬拉鏈/u);
 assert.equal(readPublicReconstructedBodyReading({}),null);
 let calls=0;const section={get p(){calls++;return 1;}};
 assert.equal(await preparePublicReconstructedBodyReading({source:new Uint8Array([1]),edition:catalog[0].edition,pageCount:catalog[0].pageCount,raw:{items:[]},section}),null);
 assert.equal(calls,0);
});

test('independently reviewed native complete groups add exact whole readings, never source text or primary rows',()=>{
 const hash=x=>createHash('sha256').update(x).digest('hex'),valid=s=>/^[a-f0-9]{64}$/u.test(s);
 assert.equal(reviewedComplete.reviewReceiptSHA,'6a15710ea91ff9578b8476b571c6e620eeb160be2a2c379342e070da6e24066a');
 assert.equal(reviewedComplete.additionalReviewReceiptSHA,'e91e108ac7c322f84df970e20501ffd1fe15bff6764c8f3b7df208fecd92d775');
 assert.equal(reviewedComplete.ownerProofVersion,2);assert.equal(reviewedComplete.remainingReviewReceiptSHA,'81d807ef8f67b7ddb0bfb474bbb9361dbdc1d6191546ee5edd4d347c1c5b739b');
 assert.equal(reviewedComplete.supersessionReviewReceiptSHA,'90ee8f8d0651826a8a846b7fb85b093551c4e56812a5e0c531fc6ea608b12151');
 assert.equal(reviewedComplete.mitRainbowReviewReceiptSHA,'866a413983044145e3b14831b9259502c816fabf74b8ef34208c66b8665880cd');
 assert.equal(reviewedComplete.ritFo21ReviewReceiptSHA,'c129b8d50e4ad53f5d5ebd962f336d49a4b4e633a173486e099da9eeb9dac56a');
 assert.equal(reviewedComplete.arizonaP5000ReviewReceiptSHA,'3972961a6e6db915e68a6f58f5e95a8abd568eb0d1609de3cffcbd989c539f2c');
 assert.equal(reviewedComplete.remainingPartialReviewReceiptSHA,'60b0aad20389f09221d1f03ce95794bf3997830e3d9e9424a1adf646a543f137');
 assert.equal(reviewedComplete.nonoverlapEightReviewReceiptSHA,'07c7f3aa89b5cca63e6e67ff9c402a53314cd903f2f1c3dc6a85460cc9ea890a');
 assert.equal(reviewedComplete.nonoverlapOrderedNumericReviewReceiptSHA,'292085612fb872c89f8451445405cb667dad79f82c059aca8c884f40e44b2935');
 assert.equal(reviewedComplete.cornellIntactGroupPeerReceiptSHA,'99158a05f8c81fc2d379cc43f646d88350b38a3d96b63e15af8617f9e06e9055');assert.equal(reviewedComplete.closedFragmentReviewReceiptSHA,'7c538a482833caa4467d6400ba0341aa9ac26808473324710ae50573287a93f2');const baselinePages=reviewedComplete.pages.filter(p=>!approvedAtomicPages.has(pageKey(p))&&!approvedCurrentPages.has(pageKey(p))&&!approvedCurrentShapePages.has(pageKey(p))&&!approvedAdditionalReviewedPages.has(pageKey(p)));
 assert.equal(baselinePages.length,65);assert.equal(exactSHA(baselinePages),'2295fe24ac54fca7bc21d8b7a26dfca3839eb9a4e77bbdd07e3417009971698e');
 assert.equal(reviewedComplete.pages.length,baselinePages.length+approvedAtomicPages.size+approvedCurrentPages.size+approvedCurrentShapePages.size+approvedAdditionalReviewedPages.size);
 const seenAtomic=new Set(),seenCurrent=new Set(),seenShape=new Set(),seenAdditional=new Set();let groups=0,members=0,coexisting=0;
 const scoped=(key,value,scope)=>({keySHA:hash(key),valueSHA:hash(value),targetTermSHA:hash(value),kind:'reviewed-scoped-source-lexical',scopeSHA:hash(scope)});
 const exactAssociations=new Map([
  ['7494ce40ab313a2eda98ef2f69288bd31cedfb243fabe0a742c3aeb79b841073',{edition:'1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122',targetSHA:'baaa5101518403045448652215d5642003f4b6f9786aa8bab728cd5e96aadd1f',pins:[{keySHA:hash('ht5790s'),valueSHA:hash('高纖無塵布（MiraWIPE）（HT5790S）'),targetTermSHA:hash('高纖無塵布')}]}],
  ['00bf74660885a0827ff579ccd47c0b4181c55053253a7268f84566122baa5347',{edition:'27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b',targetSHA:'cb37f33cd884c6fa209be68dd49558ffb8311903a1fa296ead3282d4b917f90e',beforeProvider:{profile:'fab',scope:'fab:edition-local-27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b'},pins:[scoped('exit load lock','出口裝載室','lam-rainbow-9600-metal-etch'),scoped('resist strip','去光阻','lam-rainbow-9600-metal-etch'),scoped('dry surface passivation','乾式表面鈍化','lam-rainbow-9600-metal-etch')]}],
  ['d9e47ffce241b31fb4f40c5cbbdf147e49783147864967c574d9f4a58075a0c4',{edition:'165a2166ea9a43845734524ad03aeea8474becbdb2cded4d0d540d30cae1e48b',targetSHA:'ce017722fbc54d7d3f632eee5572a1e1e7dc547f0bfa2a48fa0e18c9459c70d5',pins:[scoped('oxide slurry','氧化物研磨液','amat-cmp-tungsten-oxide')]}]
 ]);
 const exactRoles=new Map([["db98199da8c2c3117e3ae156af27980001427025a3bfc19294775dede7a03ce6",{"edition":"7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451","page":1,"targetSHA":"f98107532e7d1d6465d3537cf1b918e2d2f8ae8968637bd760af178b55549cd9","indices":[17,18,19],"closedFragmentRole":{"role":"duration-label-v1","qaSourceSHA":"db98199da8c2c3117e3ae156af27980001427025a3bfc19294775dede7a03ce6"}}],["9c316b631fda1a4ed57166e803c787db23c01b106debedaaeb356b912b759b95",{"edition":"009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73","page":7,"targetSHA":"b2a179b285b6df6b0b19d16659e2966d3cd750c5b9f086d30221d428c3e2a7d2","indices":[10],"singleMemberMainRole":"closed-standalone-v1"}],["4b30273d9c1a6c1e983fcd82b55ba0d68fdb41a7f80f5d9e6f727b8042073bc5",{"edition":"311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9","page":1,"targetSHA":"95ec859ec4d972089b6ec6806df3975e40674abc8c2b38d1a29e7e69e63f3784","indices":[17],"singleMemberMainRole":"closed-paragraph-v1"}],["d5c5375f8352f2874affc1008da25d876e3084187ea0e79799382de43086dd53",{"edition":"311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9","page":6,"targetSHA":"14f5f326b4eaee98607b633f77c748f129cda1b8327e857afa977cbd2211acfb","indices":[13],"singleMemberMainRole":"numbered-batch-field-v1"}],["812d4aa78f1f782b3b13b77ff0ec75bdebe793a51b953cdea5d29b42d6d42aec",{"edition":"311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9","page":9,"targetSHA":"d7fc34dfbb6317df4326f4fbd005b77dabc4ac683849e3f1bf5e71298ebc5e70","indices":[7],"singleMemberMainRole":"numbered-complete-v1"}],["1978118d7596ba20d8279bc8f7be76abd7ee1f4d73ce0278fddbd1d589cbdff3",{"edition":"817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc","page":1,"targetSHA":"be4e6f91ebc85a88812a03b3243235bdb98e884a519777cdb99b4563c7e86fd4","indices":[8],"singleMemberMainRole":"numbered-colon-v1"}],["fa5ccbc5f86e2d8d401b8b058c03e5f9974401e7cf6306cb7ca2cf3f0ef60ee7",{"edition":"817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc","page":3,"targetSHA":"e262ad8c2154466eee7202b3fa5958925ec5c9ac41d995551348327dcca48e4b","indices":[1],"singleMemberMainRole":"numbered-complete-v1"}],["22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b",{"edition":"055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39","page":1,"targetSHA":"8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592","indices":[9,10,11,12,13],"closedFragmentRole":{"role":"raised-degree-procedure-v1","qaSourceSHA":"c43df67eabec0d5a4a0ac78e8593fe7bb92cc4455988a65f5b67b52f1150cf1c","degreeRaw":{"indices":[42,43,44],"rawSHAs":["446717374e71b6da6cdc825b291eea2ea8202b07a6c5471340c10b0f22c49399","4b8987597a2ee0f16a0765e80932afd5bf8bc5db0d7ebd408a5be80dda5798e6","6dae0b40514dada44b2557effa1189ac709b53b0b455a2a8ecd95fe65d27ed5f"]},"priorTargetSHA":"8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592"}}]]),seenRoles=new Set();
 const seenAssociations=new Set();
 for(const page of reviewedComplete.pages){
  assert.ok(Object.isFrozen(page));assert.ok([page.edition,page.rawSHA,page.nativeSHA,page.fontPartitionSHA].every(valid));const old=catalog.find(g=>g.edition===page.edition&&g.page===page.page);
  const shape=approvedCurrentShapePages.get(pageKey(page)),additional=approvedAdditionalReviewedPages.get(pageKey(page));
  if(old){coexisting++;assert.equal(old.rawSHA,page.rawSHA);if(shape){assert.equal(old.nativeGroups,true);assert.equal(Object.hasOwn(old,'primaryGroups'),false);assert.notEqual(old.nativeSHA,page.nativeSHA);assert.equal(old.rawCount,page.rawCount);assert.equal(old.rotation,page.rotation);assert.equal(old.pageCount,page.pageCount);}else assert.equal(old.nativeSHA,page.nativeSHA);}
  if(shape){assert.ok(old&&!seenShape.has(pageKey(page)));seenShape.add(pageKey(page));assert.equal(exactSHA(page),shape.pageSHA);assert.equal(page.groups.length,shape.groups);assert.equal(page.groups.reduce((n,g)=>n+g.rows.length,0),shape.members);assert.deepEqual(page.groups.map(g=>[g.sourceSHA,g.singleMemberMainRole??null]),shape.roles);}
  if(additional){assert.equal(!!old,additional.coexisting===true);assert.ok(!seenAdditional.has(pageKey(page)));if(old){assert.ok(Array.isArray(old.primaryGroups));assert.equal(old.rawSHA,page.rawSHA);assert.equal(old.nativeSHA,page.nativeSHA);assert.ok(page.groups.every(g=>g.rows.every(r=>!old.affected.some(a=>a.index===r.index))));}seenAdditional.add(pageKey(page));assert.equal(exactSHA(page),additional.pageSHA);assert.equal(page.groups.length,additional.groups);assert.equal(page.groups.reduce((n,g)=>n+g.rows.length,0),additional.members);assert.deepEqual(page.groups.map(g=>[g.sourceSHA,g.singleMemberMainRole??null]),additional.roles);}
  const seen=new Set(shape?[]:old?.affected.map(r=>r.index)??[]);
  for(const g of page.groups.filter(g=>g.associationSourceGlossary)){
   const expected=exactAssociations.get(g.sourceSHA);assert.ok(expected);assert.ok(!seenAssociations.has(g.sourceSHA));seenAssociations.add(g.sourceSHA);
   assert.equal(page.edition,expected.edition);assert.equal(page.page,1);assert.equal(g.targetSHA,expected.targetSHA);assert.deepEqual(g.associationSourceGlossary,expected.pins);assert.deepEqual(g.beforeProvider,expected.beforeProvider);
  }
  for(const g of page.groups){
   const expectedKeys=g.associationSourceGlossary?['associationSourceGlossary',...(g.beforeProvider?['beforeProvider']:[]),'nextSHA','previousSHA','rows','sourceSHA','target','targetSHA']:g.beforeProvider?['beforeProvider','nextSHA','previousSHA','rows','sourceSHA','target','targetSHA']:g.singletonBeforeProvider?['nextSHA','previousSHA','rows','singletonBeforeProvider','sourceSHA','target','targetSHA']:g.previousBoundary?['nextSHA','previousBoundary','previousSHA','rows','sourceSHA','target','targetSHA']:g.nextBoundary?['nextBoundary','nextSHA','previousSHA','rows','sourceSHA','target','targetSHA']:g.supersedes?['nextSHA','previousSHA','rows','sourceSHA','supersedes','target','targetSHA']:['nextSHA','previousSHA','rows','sourceSHA','target','targetSHA'];
   const atomicPage=approvedAtomicPages.get(pageKey(page));
   if(atomicPage){
    assert.equal(page.groups.length,1);assert.ok(!seenAtomic.has(pageKey(page)));seenAtomic.add(pageKey(page));
    assert.equal(exactSHA(page),atomicPage.pageSHA);assert.equal(g.sourceSHA,atomicPage.sourceSHA);assert.equal(g.rows.length,atomicPage.members);
    assert.equal(g.atomicSemanticRole.kind,'reviewed-v3-atomic-complete-v1');assert.equal(g.atomicSemanticRole.members.length,g.rows.length);
    for(const member of g.atomicSemanticRole.members){assert.deepEqual(Object.keys(member).sort(),['reviewSha','target','targetSha']);assert.ok(valid(member.reviewSha));assert.equal(hash(member.target),member.targetSha);}
    expectedKeys.push('atomicSemanticRole');
   }
   const currentPage=approvedCurrentPages.get(pageKey(page));
   if(currentPage){
    assert.equal(page.groups.length,1);assert.ok(!seenCurrent.has(pageKey(page)));seenCurrent.add(pageKey(page));
    assert.equal(exactSHA(page),currentPage.pageSHA);assert.equal(g.sourceSHA,currentPage.sourceSHA);assert.equal(g.rows.length,currentPage.members);
    if(currentPage.edge){assert.deepEqual(g.edgeCompleteRole,{kind:'reviewed-complete-imperative-v1',scope:'fab:document-'+page.edition});assert.equal(g.nextBoundary.ownerProof,'single-native-line-v2');assert.equal(g.nextBoundary.stop,'separate-page-header-v1');expectedKeys.push('edgeCompleteRole');}
    if(currentPage.terminal){assert.deepEqual(g.documentTerminalRole,{kind:'reviewed-complete-document-terminal-v1',scope:'fab:document-'+page.edition});assert.equal(page.page,page.pageCount);assert.equal(g.nextSHA,null);assert.equal(g.singleMemberMainRole,'numbered-complete-v1');expectedKeys.push('documentTerminalRole','singleMemberMainRole');}
    if(currentPage.boundarySingleton){assert.ok(g.singletonBeforeProvider&&g.nextBoundary);expectedKeys.push('nextBoundary');}
   }
   if(additional?.caption){assert.deepEqual(g.typedCaptionRole,{kind:'reviewed-complete-typed-caption-v1',scope:'fab:document-'+page.edition});assert.equal(g.rows.length,2);expectedKeys.push('typedCaptionRole');}
   if((shape||additional)&&g.singleMemberMainRole){assert.ok(['closed-paragraph-v1','closed-standalone-v1','reviewed-typed-label-v1'].includes(g.singleMemberMainRole));assert.equal(g.singleMemberMainRole,(shape??additional).roles.find(x=>x[0]===g.sourceSHA)?.[1]);assert.equal(g.rows.length,1);expectedKeys.push('singleMemberMainRole');}
   const role=exactRoles.get(g.sourceSHA);
   if(role){assert.ok(!seenRoles.has(g.sourceSHA));seenRoles.add(g.sourceSHA);assert.equal(page.edition,role.edition);assert.equal(page.page,role.page);assert.equal(g.targetSHA,role.targetSHA);assert.deepEqual(g.rows.map(r=>r.index),role.indices);
    const key=role.closedFragmentRole?'closedFragmentRole':'singleMemberMainRole';assert.deepEqual(g[key],role[key]);expectedKeys.push(key);}
   assert.deepEqual(Object.keys(g).sort(),expectedKeys.sort());assert.ok([g.sourceSHA,g.targetSHA].every(valid));if(g.previousBoundary){assert.equal(g.previousSHA,null);assert.equal(g.rows[0].index,0);assert.equal(g.previousBoundary.page,page.page-1);assert.ok([g.previousBoundary.nativeSHA,g.previousBoundary.lastSourceSHA,g.previousBoundary.lastOwnerSHA].every(valid));}else assert.ok(valid(g.previousSHA));if(g.nextBoundary){assert.equal(g.nextSHA,null);assert.equal(g.nextBoundary.page,page.page+1);assert.ok([g.nextBoundary.nativeSHA,g.nextBoundary.firstSourceSHA,g.nextBoundary.firstOwnerSHA].every(valid));}else if(!currentPage?.terminal)assert.ok(valid(g.nextSHA));assert.equal(hash(g.target),g.targetSHA);if(g.beforeProvider)assert.deepEqual(g.beforeProvider,exactAssociations.get(g.sourceSHA)?.beforeProvider??{profile:'fab',scope:null});
   for(const r of g.rows){assert.deepEqual(Object.keys(r).sort(),['index','ownerSHA','sourceSHA']);assert.ok(valid(r.sourceSHA)&&valid(r.ownerSHA));if(seen.has(r.index)){assert.equal(g.supersedes?.index,r.index);const prior=old.members.find(x=>x.index===r.index);assert.equal(g.supersedes.sourceSHA,prior.sourceSHA);assert.equal(g.supersedes.targetSHA,prior.targetSHA);assert.ok(g.target.includes(prior.target));}else seen.add(r.index);members++;}
   groups++;
  }
 }
 assert.deepEqual([...seenAtomic].sort(),[...approvedAtomicPages.keys()].sort());assert.deepEqual([...seenCurrent].sort(),[...approvedCurrentPages.keys()].sort());assert.deepEqual([...seenShape].sort(),[...approvedCurrentShapePages.keys()].sort());assert.deepEqual([...seenAdditional].sort(),[...approvedAdditionalReviewedPages.keys()].sort());assert.equal(groups,85+approvedAtomicPages.size+approvedCurrentPages.size+[...approvedCurrentShapePages.values(),...approvedAdditionalReviewedPages.values()].reduce((n,p)=>n+p.groups,0));assert.equal(members,138+[...approvedAtomicPages.values(),...approvedCurrentPages.values(),...approvedCurrentShapePages.values(),...approvedAdditionalReviewedPages.values()].reduce((n,p)=>n+p.members,0));assert.equal(coexisting,19+approvedCurrentShapePages.size+[...approvedAdditionalReviewedPages.values()].filter(p=>p.coexisting===true).length);assert.deepEqual([...seenRoles].sort(),[...exactRoles.keys()].sort());assert.deepEqual([...seenAssociations].sort(),[...exactAssociations.keys()].sort());
});
test('actual app reading-only adapter keeps canonical rows, vetoes stale companion and correction, no stored authority',async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{guardDomainSenseDraft}=await import('../src/domain-candidate-admission.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>0&&b>a);
 const body={label:'PDF 第 1 頁',lines:['Settings','List'],result:['設定','清單']},native={label:body.label,units:body.lines.map(text=>({text}))};
 const proof={readings:[{source:'Settings',target:'設定'},{source:'List',target:null,index:1,retainTargetSHA:createHash('sha256').update('清單').digest('hex')}],affectedRows:[{index:0}]};
 const job={doc:{fileDigest:'a'.repeat(64),sections:[native],publicReconstructedBodyReadingAt:()=>proof},sections:[body]};
 let revision=0,overridden=false;
 const bindings={coverageRevision:()=>[revision],termsFor:()=>new Map(),memoryScopeFor:()=> 'litho',fileCorrectionScope:()=> 'litho:document-'+'a'.repeat(64),scopeFor:()=> 'litho',
  sourceConflictFor:()=>false,findScopedCorrection:()=>overridden?'other':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups:()=>null,readPublicPrimaryBodyReading:()=>null};
 const run=new Function(...Object.keys(bindings),app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings));
 const before=JSON.stringify(body),result=await run(job,body);assert.ok(result);assert.equal(result.current(),true);assert.deepEqual(result.section.result,['設定','清單']);assert.equal(JSON.stringify(body),before);
 revision++;assert.equal(result.current(),false);
 let pending=run(job,body);body.result[1]='錯誤';assert.equal(await pending,null);body.result[1]='清單';
 overridden=true;assert.equal(await run(job,body),null);overridden=false;
 body.lines[0]='Foreign';assert.equal(await run(job,body),null);body.lines[0]='Settings';
 assert.equal((await run(job,body)).current(),true);
});

test('actual app duration supplement is visible on reading card alone and a scoped override holds only that supplement',async()=>{
 const {guardDomainSenseDraft}=await import('../src/domain-candidate-admission.mjs');
 const {reviewedMemoryOverridePresent}=await import('../src/reviewed-memory-revalidation.mjs');
 const {compatibleReviewedParagraphTerms}=await import('../src/source-semantic-group.mjs');
 const {domainCandidateIndex}=await import('../src/domain-candidate-admission.mjs');
 const {parseGlossary}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);
 const body={label:'PDF 第 1 頁',lines:['Settings','Fragment A','Fragment B'],result:['設定','Fragment A','Fragment B']},native={label:body.label,units:body.lines.map(text=>({text}))};
 const durationReadings=[{source:'33 minutes using Atlas Lab products with DI water',target:'耗時 33 分鐘，使用 Atlas Lab 的產品搭配去離子水。',indices:[1,2]}];
 const proof={readings:[{source:'Settings',target:'設定'}],affectedRows:[{index:0}],durationReadings};
 let live=proof;const job={profile:'litho',doc:{fileDigest:'a'.repeat(64),sections:[native],publicReconstructedBodyReadingAt:()=>live},sections:[body]};
 let overridden=false,active=[],terms=domainCandidateIndex(parseGlossary(defaultTerms('litho')));
 const bindings={coverageRevision:()=>[1],termsFor:()=>terms,activePrivateEntriesFor:()=>active,reviewedMemoryOverridePresent,compatibleReviewedParagraphTerms,memoryScopeFor:()=> 'litho',fileCorrectionScope:()=> 'litho:document-'+'a'.repeat(64),scopeFor:()=> 'litho',sourceConflictFor:()=>false,findScopedCorrection:(_c,_scope,source)=>overridden&&source==='Fragment A'?'other':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups:()=>null,readPublicPrimaryBodyReading:()=>null};
 const run=new Function(...Object.keys(bindings),'let memoryPending=false;'+app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings)),before=JSON.stringify(body);
 const all=await run(job,body);assert.deepEqual(all.section.result,['設定',durationReadings[0].target]);assert.equal(JSON.stringify(body),before);
 const expected=['設定'];
 for(const [scope,source] of [['litho',durationReadings[0].source],['litho:document-'+'a'.repeat(64),'Fragment A']]){
  active=[{scope,source,translation:'deliberately wrong sense'}];
  assert.deepEqual((await run(job,body)).section.result,expected,'raw active source must hold only supplement');
  assert.equal(all.current(),false);active=[];assert.equal(all.current(),false,'observed reversal cannot revive stale card');
 }
 const beforeTerm=await run(job,body);
 terms=new Map(terms);terms.set('di water','一般水');
 assert.deepEqual((await run(job,body)).section.result,expected);
 assert.equal(beforeTerm.current(),false);
 terms=domainCandidateIndex(parseGlossary(defaultTerms('litho')));assert.equal(beforeTerm.current(),false);
 const custom=new Map(terms);Object.defineProperty(custom,'userKeys',{value:new Set(['di water'])});terms=custom;
 assert.deepEqual((await run(job,body)).section.result,expected,'relevant user term intent must not be bypassed even if default value matches');
 const unrelated=new Map(terms);Object.defineProperty(unrelated,'userKeys',{value:new Set(['missing unrelated noun'])});terms=unrelated;
 assert.equal((await run(job,body)).section.result.length,2);
 overridden=true;assert.deepEqual((await run(job,body)).section.result,expected);
 live={...proof,durationReadings:undefined};assert.equal(all.current(),false);assert.deepEqual((await run(job,body)).section.result,['設定']);
});

test('actual supplemental card obeys existing reading-side selector without replacing native body',async()=>{
 const {readFile}=await import('node:fs/promises');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const shell=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 const a=app.indexOf('  if(j)void reconstructedBodySection(j,s).then('),b=app.indexOf('  const liveTerms=',a);
 assert.ok(a>0&&b>a);
 const job={},section={},added=[],el={isConnected:true,append:x=>added.push(x)};
 const document={createElement:tag=>({tag,dataset:{},children:[],append(...xs){this.children.push(...xs);}})};
 const {readReconstructedFullRawDraftSection}=await import('../src/native-main-body-projection.mjs');
 assert.equal(readReconstructedFullRawDraftSection({doc:job.doc,body:section}),null,'existing supplemental card carries no private full raw draft');
 const run=new Function('j','s','current','el','document','reconstructedBodySection','readReconstructedFullRawDraftSection',app.slice(a,b));
 run(job,section,job,el,document,async()=>({current:()=>true,section:{label:'review',result:['設定'],lines:['Settings']}}),readReconstructedFullRawDraftSection);
 await Promise.resolve();
 assert.equal(added.length,1);
 const [title,target,source]=added[0].children;
 assert.equal(title.textContent,'review');assert.equal(target.textContent,'設定');assert.equal(source.textContent,'Settings');
 assert.equal(target.dataset.side,'translation');assert.equal(source.dataset.side,'source');
 assert.match(shell,/#reading-pane\[data-side="translation"\] pre\[data-side="source"\],#reading-pane\[data-side="source"\] pre\[data-side="translation"\]\{display:none\}/u);
});

test('actual reconstructed reading download opens the existing collapsed disclosure before clicking',async()=>{
 const {readFile}=await import('node:fs/promises');
 const browser=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');
 const shell=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
 assert.match(shell,/<details[^>]*id="document-actions"/u);
 const a=browser.indexOf('async function verifyReconstructedDownload('),b=browser.indexOf('async function openWorkspaceTools(',a);assert.ok(a>0&&b>a);
 let open=false,disclosures=0,downloads=0;
 const more={getAttribute:async name=>{assert.equal(name,'open');return open?'':null;},locator:selector=>{assert.equal(selector,':scope > summary');return {click:async()=>{open=true;disclosures++;}};}};
 const {createHash}=await import('node:crypto'),H=x=>createHash('sha256').update(x).digest('hex');
 const {reconstructedReadingRoles,resolveReconstructedReadingRoles,reconstructedRoleStamp,collectReconstructedExportSections,verifyReconstructedPrimaryRows,verifyReconstructedSupplementalRows}=await import('./public-reconstructed-reading-roles.mjs');
 const primary={index:0,sourceSHA:H('Primary source'),targetSHA:H('主要譯文')},supplemental={sourceSHA:H('Supplemental source'),targetSHA:H('補充譯文')};
 const roles=reconstructedReadingRoles([{page:1,members:[primary,supplemental],primaryGroups:[{member:0,rows:[primary]}]}]);
 const sections=[{label:'PDF 第 1 頁',source:'Primary source',target:'主要譯文'},{label:'PDF 第 1 頁 · 核對來源閱讀（原圖未覆蓋）',source:'Supplemental source',target:'補充譯文'}];
 const renderMarkup=rows=>rows.map(r=>'<section><h2>'+r.label+'</h2><pre>'+r.target+'</pre><details><pre>'+r.source+'</pre></details></section>').join('');
 let exported=sections;
 const view={locator:selector=>selector==='#document-actions'?more:selector==='#reading'?{isVisible:async()=>open,isEnabled:async()=>true}:assert.fail(selector),
  evaluate:async(fn,markup)=>{
   // Synthetic parser fixture for the actual extracted browser callback,
   // not a claim about live rendering. Preserve every role and row.
   assert.equal(markup,renderMarkup(exported));
   class DOMParser{parseFromString(input,mime){assert.equal(input,markup);assert.equal(mime,'text/html');return {querySelectorAll:selector=>{
    assert.equal(selector,'section');return exported.map(r=>({querySelector:key=>({textContent:({'h2':r.label,':scope > details > pre':r.source,':scope > pre':r.target})[key]})}));
   }};}}
   return new Function('DOMParser','markup','return ('+fn.toString()+')(markup);')(DOMParser,markup);
  }};
 const downloaded=async(_,v,id)=>{assert.equal(v,view);assert.equal(id,'#reading');assert.ok(open,'download must not click hidden control');downloads++;return Buffer.from(renderMarkup(exported));};
 const run=new Function('isReconstructed','downloaded','reconstructedRoles','need','row','collectReconstructedExportSections','verifyReconstructedPrimaryRows','verifyReconstructedSupplementalRows','resolveReconstructedReadingRoles','reconstructedRoleStamp','exactCurrentReconstructedRoleStamp',browser.slice(a,b)+'return verifyReconstructedDownload;')(true,downloaded,roles,assert.ok,{pages:1},collectReconstructedExportSections,verifyReconstructedPrimaryRows,verifyReconstructedSupplementalRows,resolveReconstructedReadingRoles,reconstructedRoleStamp,reconstructedRoleStamp(roles));
 await run({},view);await run({},view);
 assert.equal(disclosures,1);assert.equal(downloads,2);
 exported=[sections[0],sections[0],sections[1]];await assert.rejects(()=>run({},view),/duplicate reading download body page/);
 exported=[sections[1]];await assert.rejects(()=>run({},view),/reading download body page count/);
 exported=[sections[0]];await assert.rejects(()=>run({},view),/exact source-only card count/);
 assert.equal(disclosures,1);
});


test('four exact complete BOM readings retain quantities, SKU order, original units and no new authority',async()=>{
 const {createHash}=await import('node:crypto'),hash=s=>createHash('sha256').update(s).digest('hex'),numeric=s=>s.normalize('NFKC').match(/[-+−]?\d+(?:[.,]\d+)*/gu)??[];
 const recipes=[
  ['055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',[17,18,19,20,21,22],[
   ['7e3b22236c34db3d1d3b36febc67cedab3d62a47643045596c451de0f9152658','b34e359f14c579c3b118bfaff63e1fda60d8743831a312474638b6a47e1f4e83',['1','4536','-10']],
   ['d8e04b06341afe8e3d02403a5ed90bd4908045f005c73f8a2edcd6d1af779dc1','1a21fd00c88ab9b7414a314218141adf7e4ace40fa8334479c9432e2fe2324f3',['1','4540','-10']]]],
  ['da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680',[22,23],[['ab2c7afc6116ae407ff2ad43899fd60a529717ebed75cde86da6cc53c8e3138b','ef0ebd3655c32f9367bd3c00b3ada871a9ecbb5ed07559c8d9553531d0475d34',['1','4513','-10','1350','1','4512','1200']]]],
  ['74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',[13],[['11cbd63957afd6af053a163fb4ac65381ec966b492d3b78f03ccb8522fc3f6c3','1d0c3387573b099eea7b9d894b9a868efbf22c52df37ff4bc73b5cffc913586c',['2','5790','100','100','2','4580','-10','-1','800','1','-1','1','4580','-1','800','1','4754','1','5291','-5','5']]]]
 ];
 for(const [edition,affected,expected] of recipes){
  const g=catalog.find(x=>x.edition===edition&&x.page===1);assert.ok(g);assert.deepEqual(g.affected.map(r=>r.index),affected);assert.equal(g.members.length,expected.length);
  for(let i=0;i<expected.length;i++){
   const [sourceSHA,targetSHA,tokens]=expected[i],m=g.members[i];assert.equal(m.sourceSHA,sourceSHA);assert.equal(m.targetSHA,targetSHA);assert.equal(hash(m.target),targetSHA);
   assert.deepEqual(numeric(m.target),tokens);assert.equal(Object.isFrozen(m),true);assert.throws(()=>{m.target+=' 999';},TypeError);
   assert.equal(Object.hasOwn(m,'source'),false);
  }
 }
 assert.equal(catalog.some(g=>g.edition==='d206f100d3cb7a3fb0a4dcc83fff9445fd30f68af1dc46c418e5686e5506d3fb'&&g.members.some(m=>m.sourceSHA==='11cbd63957afd6af053a163fb4ac65381ec966b492d3b78f03ccb8522fc3f6c3')),false,'APPNOTE BOM may not become SOP authority');
});

test('canonical primary rows keep original pixels and report explicit unplaced only for translated rows',async()=>{
 const {readFile}=await import('node:fs/promises');
 const src=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const a=src.indexOf('          const primaryReading=readPublicPrimaryBodyReading(t);'),b=src.indexOf('          if(!t.tr||t.tr===t.orig)continue;',a);
 assert.ok(a>0&&b>a);
 const rows=[{orig:'part',boxes:[{}]},{orig:'HT4536DS-10',boxes:[{}]},{orig:'other',boxes:[{}]}],overflow=[],layout=[],paint=[];
 const marks=new Map([[rows[0],{text:'料件',literal:false}],[rows[1],{text:'HT4536DS-10',literal:true}]]);
 const run=new Function('rows','overflow','layout','readPublicPrimaryBodyReading','paint','displayRows','const s={p:1};for(const t of rows){'+src.slice(a,b)+'paint.push(t.orig);}');
 run(rows,overflow,layout,t=>marks.get(t),paint,[]);
 assert.deepEqual(paint,['other']);assert.equal(layout.length,1);assert.equal(overflow[0],layout[0]);assert.equal(layout[0].state,'unsupported-layout');assert.equal(layout[0].translation,'料件');
});

test('TEL Unity exact reviewed continuation is one primary group, no source or target substitution',async()=>{
 const {createHash}=await import('node:crypto'),hash=x=>createHash('sha256').update(x).digest('hex');
 const g=catalog.find(x=>x.edition==='5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630'&&x.page===3);
 assert.deepEqual(g.affected.map(r=>r.index),[8,9]);assert.deepEqual(g.members[0].nativeIndices,[8,9]);assert.equal(g.members.length,1);assert.equal(g.primaryGroups.length,1);
 const group=g.primaryGroups[0];assert.equal(group.member,0);assert.deepEqual(group.joiners,[' ']);
 assert.deepEqual(group.rows.map(r=>[r.index,r.sourceSHA,r.targetSHA,r.literal]),[[8,"d080ced82041394967022a549967fa1b67e8744d429bcf5baa4f8f6d2a266131","00ff4e9264ab5e617ea1b48577393b905b9e11249ca3c2237c1547b2edd82457",false],[9,"89dea49f1315c3216e88be30ea202ac0841e96bc37a62b0af0fa85ae98a34622","9895052d3438de7c2c3f4eed2af52b0c228ef94af201f7a358d3d39f27d5dfd3",false]]);
 assert.equal(group.rows.map(r=>r.target).join(' '),g.members[0].target);assert.equal(hash(g.members[0].target),'98fe3c00447f08b4db64a4bf653cbc14f98d1e94d0086005ed97e6622a24a337');assert.equal(g.members[0].sourceSHA,'0d039d81aab54b52b07e3bab57cbe229c2741da92dfe24f749978e3f2dcf0bd6');for(const r of group.rows)assert.equal(hash(r.target),r.targetSHA);
});

test('nine independently reviewed TEL Lithius mixed-prose singleton members retain exact primary source and target identity',async()=>{
 const {createHash}=await import('node:crypto'),hash=x=>createHash('sha256').update(x).digest('hex');
 const entries=catalog.filter(g=>g.edition==='1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122');
 assert.deepEqual(entries.flatMap(g=>g.members.map(m=>[g.page,m.index,m.sourceSHA,m.targetSHA])),[[1,24,"143a7ddebb0e73f890a2dcc0a9faa621ef60076e962bca1c16e4c086d91256db","ea9203076466701a7c12f179d9b1e9b32dcc75d4d6f4d59a9bf662735b439fa6"],[2,3,"bf149f31ec6999a227d4d9adc2da3fbd87bebe82e9f96afca7a5d7d95f997c3b","4d722adea6374d88162939e2a981f6a440a7b82a39e6a203dc7aac1ca1f85744"],[3,3,"a2b9c05328618bc53cf85d326b7f2bb249bb63c293a603c67d0b4c94a648f592","84a687e703eeca2123ce6b0ee2f76e4b23f41e84d0fbccde910b694624644c0a"],[9,5,"dcc8d6fd2e497d623ea3a215a2d89a402c3a007e82e8e9f018042bc6d1dad4dc","50cb79605fe17000b25c688b437033f9cebac0e785537a68a79ab8a230c4a36d"],[12,11,"ae162b23e77316f69990d0ef96beee71b8ee819884943df8f5890a75e8545c9e","f9135cfb11ca8cd6fd858b0609cdeccf323ed6348ef417c686a5f43c466573e5"],[13,7,"b3e5bd5f4a41e7646ed8e6626ddd90c34dc28b318361f701ed8782c96f386b89","4cdc1a053e50681546adc9f22cbb687103cfa7f7966750073e3072f5f6376316"],[15,9,"f5c4f6d9f72500f9814f25fd8608cf650384736120166dd0617c2c4813874618","23ec3718bec0faa0c4425de18d39b622e8f4507c1573b0c43db1acefb9141070"],[16,12,"799e9712432c20af7fcf04dbda82a38e6fe1672709a2683c2f9c3a68cbe92c22","a808226e9a3038a33e33ed34c6caf612693aecdf04155db41af9cc723c06b912"],[16,8,"8c75f43d18b5c9e075ad35f7d51c7efffdad98ff541579358006a28e53098593","8a2ba6c22e9d15808fa38b32b64cf64d997310684c942ee54f735f7dc1df2eaa"]]);
 for(const g of entries){assert.deepEqual(g.affected,g.members.map(m=>({index:m.index,sourceSHA:m.sourceSHA})));assert.deepEqual(g.primaryGroups,g.members.map((m,member)=>({member,rows:[{...m,literal:false}],joiners:[]})));
  for(const m of g.members){assert.equal(hash(m.target),m.targetSHA);assert.equal(Object.hasOwn(m,'source'),false);}
 }
});

test('explicit grouped source-only partitions bind disjoint complete native clauses, never primary or overlapped rows',async()=>{
 const H=x=>createHash('sha256').update(x).digest('hex'),source=new Uint8Array([4,5,6]),edition=H(source);
 const labels=['Source first','Source second','Retained legacy','Next first','Next second','Unrelated'];
 const raw={items:labels.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,100-i*12],width:70,height:10,hasEOL:true}))};
 const section={p:1,view:{rotation:0},units:labels.map((text,i)=>({text,orig:text,boxes:[{x:20,y:100-i*12,w:70,h:10}]}))};
 const hashes=section.units.map(u=>H(u.text)),targetA='第一組完整閱讀',targetB='第二組完整閱讀';
 const g={edition,pageCount:1,page:1,rotation:0,rawCount:raw.items.length,rawSHA:H(JSON.stringify(raw.items.map(x=>[x.str,x.dir,x.transform,x.width,x.height,x.hasEOL]))),
  nativeSHA:H(JSON.stringify([1,0,section.units.map(x=>[x.text,x.orig,x.boxes.map(b=>[b.x,b.y,b.w,b.h,false])])])),
  affected:[0,1,3,4].map(index=>({index,sourceSHA:hashes[index]})),nativeGroups:true,
  members:[{nativeIndices:[0,1],sourceSHA:H(labels.slice(0,2).join(' ')),targetSHA:H(targetA),target:targetA},
  {index:2,sourceSHA:hashes[2],targetSHA:null,retainTargetSHA:H('既有閱讀')},
  {nativeIndices:[3,4],sourceSHA:H(labels.slice(3,5).join(' ')),targetSHA:H(targetB),target:targetB}]};
 const compile=await compileReconstructedFixture();
 const api=entry=>compile([entry]);
 const args={source,edition,pageCount:1,raw,section,sections:[section]};
 const live=api(structuredClone(g)),token=await live.preparePublicReconstructedBodyReading(args),proof=live.readPublicReconstructedBodyReading(token);
 assert.ok(proof);assert.equal(proof.readings.length,3);assert.equal(proof.affected,4);assert.equal(proof.paintAuthority,false);assert.equal(proof.ownerApproved,false);assert.equal(proof.automaticStore,false);
 assert.deepEqual(proof.readings.map(r=>r.targetSHA),[H(targetA),null,H(targetB)]);assert.equal(live.readPublicReconstructedPrimaryGroups(proof,{edition,section,sections:args.sections}),null);
 const bad=[
  q=>q.members[2].nativeIndices=[1,2],q=>q.members[2].nativeIndices=[3,3],q=>q.members[2].nativeIndices=[4,3],
  q=>q.members[2].nativeIndices=[3,5],q=>q.members[2].nativeIndices=[3],q=>q.affected.pop(),
  q=>q.affected.push({index:5,sourceSHA:hashes[5]}),q=>q.affected.splice(2,0,{index:2,sourceSHA:hashes[2]}),
  q=>q.affected[2]=q.affected[1],q=>q.members.reverse(),q=>q.members[2].sourceSHA=hashes[3],
  q=>q.members[2].target+='x',q=>q.members[1].index=1,q=>q.members[1].retainTargetSHA=undefined,
  q=>q.primaryGroups=[],q=>q.nativeGroups=false,q=>q.members[0].index=0,q=>q.members[2].indices=[3,4],
 ];
 for(const [i,mutate] of bad.entries()){const altered=structuredClone(g);mutate(altered);assert.equal(await api(altered).preparePublicReconstructedBodyReading(args),null,'partition mutation '+i);}
 section.units[4].boxes[0].x+=.001;assert.equal(live.readPublicReconstructedBodyReading(token),null);assert.equal(await live.preparePublicReconstructedBodyReading(args),null);
});

test('Cornell exact previously held groups preserve source-only role and all-or-none atomic membership',async()=>{
 const currentCornellTarget=m=>{
 if(m.sourceSHA==='465c20450a8c89963b4e1fe31596bd59ad583b3196414c5ddcca8989d7457fdf'){
  assert.equal(m.joinedCandidateTargetSHA,'e35b3997bcc4bf76e220704148937f1f5ec1236f9861635280e004692becdae6');return 'cce0cfce794ea4d8004c8c976bbfdb90a4abaffde1b5fd53cdfaeecaba0b700c';
 }
 if(m.sourceSHA==='23f12ecfc919ca36a59c4449ac10ce1237af029d961573589bce29c4691565ac'){
  assert.equal(m.joinedCandidateTargetSHA,'2448a0d2ba295050e3f77b85e8928bca5d43a05c40d95f84d2da422b016e583e');return '32bceef62229eda41d59e6bd884054cf754a0058cb2171548a7c4af8edf4c3ea';
 }
 return m.joinedCandidateTargetSHA;
};

 const locators=(await import('./cornell-held20-source-locators.json',{with:{type:'json'}})).default;
 const entries=catalog.filter(g=>g.edition===locators.edition);
 assert.equal(entries.length,8);assert.equal(entries.reduce((n,g)=>n+g.members.length,0),16);assert.equal(entries.reduce((n,g)=>n+g.affected.length,0),20);
 for(const p of locators.pages){const g=entries.find(g=>g.page===p.page);assert.ok(g.nativeGroups&&!Object.hasOwn(g,'primaryGroups'));
  assert.equal(g.rawSHA,p.rawSHA);assert.equal(g.nativeSHA,p.nativeSHA);
  assert.deepEqual(g.members.map(m=>[m.sourceSHA,m.targetSHA,m.nativeIndices??[m.index]]),p.members.map(m=>[m.sourceSHA,currentCornellTarget(m),m.rows.map(r=>r.index)]));
  assert.deepEqual(g.affected,p.members.flatMap(m=>m.rows.map(({index,sourceSHA})=>({index,sourceSHA}))));
 }
 assert.equal(entries.some(g=>g.page===2||g.page===3||g.page===8),false);
});

test('Fo32 two consecutive native source members stay one supplemental condition reading',()=>{
 const g=catalog.find(x=>x.edition==='3b4c5d049ec50a503afe9a433796409d278b45cea4843f46334073a5c8fe1db4'&&x.page===5);
 assert.ok(g.nativeGroups&&!Object.hasOwn(g,'primaryGroups'));assert.deepEqual(g.affected.map(x=>x.index),[7,8]);assert.equal(g.members.length,1);
 assert.deepEqual(g.members[0].nativeIndices,[7,8]);assert.equal(g.members[0].sourceSHA,'7c3cb7b0b3b4feec0574489ab404c8a564b2f9d4aca7ad1e5b4aaf6b626f4078');
 assert.equal(g.members[0].targetSHA,'c5b806cab3c802c9d1e3719d30bb8c7a7a2198eb745c1258f016d2b7754e6a7c');
 assert.equal(createHash('sha256').update(g.members[0].target).digest('hex'),g.members[0].targetSHA);assert.match(g.members[0].target,/直到.*不再/u);
});

test('Fo11 source-specific degree supplement keeps the original two primary BOM groups intact',()=>{
 const g=catalog.find(r=>r.edition.startsWith('055856c9')&&r.page===1),q=g.supplementalNativeGroup;
 assert.deepEqual(g.affected.map(r=>r.index),[17,18,19,20,21,22]);assert.equal(g.members.length,2);assert.equal(g.primaryGroups.length,2);
 assert.deepEqual(g.primaryGroups.map(r=>r.member),[0,1]);assert.deepEqual(q.affected.map(r=>r.index),[9,10,11,12,13]);
 assert.equal(q.sourceSHA,'22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b');assert.equal(q.projectedSourceSHA,'c43df67eabec0d5a4a0ac78e8593fe7bb92cc4455988a65f5b67b52f1150cf1c');
 assert.equal(q.targetSHA,'8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592');assert.equal(createHash('sha256').update(q.target).digest('hex'),q.targetSHA);
 assert.equal(catalog.filter(x=>Object.hasOwn(x,'supplementalNativeGroup')).length,1);
});

test('RIT reference model suffix exact source-role primary reading retains all printed models and one /300 title',()=>{
 const g=catalog.find(r=>r.edition==='311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9'&&r.page===1);
 assert.equal(g.referenceModelSuffix,true);assert.equal(catalog.filter(r=>Object.hasOwn(r,'referenceModelSuffix')).length,1);assert.deepEqual(g.affected.map(r=>r.index),[13]);assert.equal(g.members.length,1);assert.equal(g.primaryGroups.length,1);
 const m=g.members[0];assert.equal(m.sourceSHA,'147cab704a7cc7f2e82b11f6d0210fcba7fd9abcb7b08df26957c17c0e475fa9');assert.equal(m.targetSHA,'30073f94c0e75cfb50d28dbf0c482c7d61b45d75a3bc65f3385f69fb47f984be');assert.equal(createHash('sha256').update(m.target).digest('hex'),m.targetSHA);
 assert.deepEqual(printedNumericTokens(m.target),['5500','5500','5500','5500','300']);assert.equal((m.target.match(/\/300/g)||[]).length,1);assert.deepEqual(g.primaryGroups[0].rows,[{...m,literal:false}]);
});

test('KLA Utah reference table label keeps exact source row and printed table/page sequence in corrected recipe reading',async()=>{
 const g=catalog.find(x=>x.edition==='f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793'&&x.page===2);
 assert.deepEqual(g.affected.map(x=>x.index),[17]);assert.equal(g.members.length,1);assert.equal(g.primaryGroups.length,1);
 const m=g.members[0];assert.equal(m.sourceSHA,'3ed107b18b393df6d4626041166932263dbd61b0fbac209f9874e9acb856ef11');assert.equal(m.targetSHA,'f27a68326e032e4ddc28ad9a35638cb8f4d3218d371d7fd906aec3e6390717f9');assert.equal(createHash('sha256').update(m.target).digest('hex'),m.targetSHA);
 assert.deepEqual(m.target.match(/\d+/g),['1','7']);assert.match(m.target,/預設配方參數/u);assert.deepEqual(g.primaryGroups[0].rows,[{...m,literal:false}]);
 const {default:pack}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{readAcceptedPageAssociation,readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs');
 const d=pack.find(x=>x.rawSHA===g.edition),source=d.body[1].lines[17],approved=readAcceptedPageAssociation({edition:g.edition,page:2,kind:'body',source}),positive=readPositiveApprovedSense(source,{edition:g.edition,page:2,kind:'body'});
 assert.equal(approved.sourceSHA,m.sourceSHA);assert.equal(approved.targetSHA,m.targetSHA);assert.equal(approved.translation,m.target);assert.equal(positive.scope,'exact-source-origin');assert.equal(positive.targetSHA,m.targetSHA);
 assert.notEqual(m.target,'表 1，預設配方參數 7');assert.equal(readAcceptedPageAssociation({edition:g.edition,page:3,kind:'body',source}),null);assert.equal(readAcceptedPageAssociation({edition:g.edition,page:2,kind:'body',source:source+' x'}),null);
});

test('four exact complete groups retain all adjacent native members, two raised roles only in original TEOS edition',()=>{
 const specs=[['f0d40bf2',1,[18,19],'a232c55d'],['91eb5db3',6,[14,15,16],'674c0ecf'],['5b3e3c74',2,[7,8,9],'548d4f60'],['5b3e3c74',5,[14,15,16,17],'6e3dded4']];
 for(const [ed,page,indices,sha] of specs){const g=catalog.find(x=>x.edition.startsWith(ed)&&x.page===page);assert.equal(g.nativeGroups,true);assert.equal(Object.hasOwn(g,'primaryGroups'),false);const paired=ed==='91eb5db3',m=g.members.find(r=>r.targetSHA.startsWith(sha));assert.equal(g.members.length,paired?3:1);
  assert.deepEqual(g.affected.map(r=>r.index),paired?[9,11,...indices]:indices);assert.deepEqual(m.nativeIndices,indices);assert.ok(m.targetSHA.startsWith(sha));assert.equal(createHash('sha256').update(m.target).digest('hex'),m.targetSHA);
  assert.equal(g.raisedDegreeNativeGroup===true,ed==='5b3e3c74');}
 assert.equal(catalog.filter(g=>g.raisedDegreeNativeGroup===true).length,2);
});

test('Fo14 repeated final wipe groups supplement four unchanged primary caption recipes',()=>{
 const ed='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',scopes=[[4,[12],null],[5,[6,7],12],[6,[6],10],[7,[6,7],10],[8,[7,8],18]];
 for(const [page,indices,primary] of scopes){const g=catalog.find(x=>x.edition===ed&&x.page===page),m=primary===null?g.members[0]:g.finalWipeSupplement;
  assert.ok(m);assert.deepEqual((primary===null?g.affected:m.affected).map(r=>r.index),indices);assert.equal(createHash('sha256').update(m.target).digest('hex'),m.targetSHA);
  assert.match(m.target,/HT5790S-EHS MiraSAT™ MiraWIPE®/u);assert.match(m.target,/直到擦拭布上沒有可見殘留物/u);
  if(primary!==null){assert.deepEqual(g.affected.map(r=>r.index),[primary]);assert.deepEqual(g.primaryGroups[0].rows.map(r=>r.index),[primary]);assert.equal(g.primaryGroups[0].rows[0].targetSHA,'3a146d30e34e937e42cd17c908f4cb91a8dffe248f4d7ec061a0f66e46bddbbd');}}
});

test('same-page native reading partitions preserve disjoint independently reviewed outcomes, wipes and existing condition',()=>{
 for(const [edition,page,groups] of [['9c0cd91b',6,[[5,6],[11,12],[20]]],['7aa52f49',9,[[6],[8]]],['91eb5db3',6,[[9],[11],[14,15,16]]],['e0d1ddd1',7,[[6,7],[9]]],['59d42b5a',13,[[5],[9]]],['288d7fb5',6,[[8],[10],[12]]],['288d7fb5',7,[[7],[9]]]]){
  const g=catalog.find(r=>r.edition.startsWith(edition)&&r.page===page);assert.equal(g.nativeGroups,true);assert.equal(Object.hasOwn(g,'primaryGroups'),false);assert.deepEqual(g.affected.map(r=>r.index),groups.flat());assert.deepEqual(g.members.map(r=>r.nativeIndices??[r.index]),groups);
 }
 const fo11=catalog.find(r=>r.edition.startsWith('055856c9')&&r.page===1);assert.deepEqual(fo11.primaryGroups.map(g=>g.member),[0,1]);assert.deepEqual(fo11.affected.map(r=>r.index),[17,18,19,20,21,22]);assert.deepEqual(fo11.supplementalNativeGroup.affected.map(r=>r.index),[9,10,11,12,13]);assert.deepEqual(fo11.fo11WipeSupplement.affected.map(r=>r.index),[15]);
});

import {wettingScopes} from './wetting-rinsing-drying-source-fixture.mjs';
test('fourteen reviewed complete wetting/rinsing/drying source groups preserve exact partitions',()=>{
 assert.equal(wettingScopes.length,14);for(const q of wettingScopes){const g=catalog.find(x=>x.edition===q.edition&&x.page===q.page),member=g.members.find(m=>m.index===q.index);assert.equal(g.nativeGroups,true);assert.ok(!Object.hasOwn(g,'primaryGroups'));assert.equal(member.sourceSHA,q.sourceSHA);assert.equal(member.targetSHA,q.targetSHA);assert.equal(createHash('sha256').update(member.target).digest('hex'),q.targetSHA);assert.ok(g.affected.some(a=>a.index===q.index&&a.sourceSHA===q.sourceSHA));}
});

import {scrubScopes} from './scrub-sequence-condition-source-fixture.mjs';
test('nineteen reviewed complete scrub source groups include atomic continuations and preserve legacy AMAT membership',()=>{
 assert.equal(scrubScopes.length,19);assert.equal(scrubScopes.reduce((n,q)=>n+q.indices.length,0),24);for(const q of scrubScopes){const g=catalog.find(x=>x.edition===q.edition&&x.page===q.page),group=q.id==='amat-wxp-wxz-correct'?g.amatScrubSupplement:g,member=group.members.find(m=>m.sourceSHA===q.sourceSHA);assert.ok(member);assert.ok(!Object.hasOwn(g,'primaryGroups'));assert.deepEqual(member.nativeIndices??[member.index],q.indices);assert.equal(member.targetSHA,q.targetSHA);assert.equal(createHash('sha256').update(member.target).digest('hex'),q.targetSHA);assert.ok(q.indices.every(i=>group.affected.some(a=>a.index===i)));}
 const g=catalog.find(x=>x.edition.startsWith('c3282c49')&&x.page===3);assert.deepEqual(g.members.map(m=>m.index),[16,17]);assert.deepEqual(g.affected.map(r=>r.index),[17]);assert.deepEqual(g.amatScrubSupplement.members.map(m=>m.index),[5,7,13]);assert.deepEqual(g.amatScrubSupplement.affected.map(r=>r.index),[5,7,13]);
});

import {recoveryScopes} from './wipe-recovery-procedure-source-fixture.mjs';
test('seventeen exact recovery readings preserve disjoint partitions and original Fo11 primary and supplements',()=>{
 assert.equal(recoveryScopes.length,17);assert.equal(recoveryScopes.reduce((n,q)=>n+q.indices.length,0),22);for(const q of recoveryScopes){const g=catalog.find(x=>x.edition===q.edition&&x.page===q.page),mixed=q.id==='foamtec-11',member=mixed?g.fo11NitrideSupplement:g.members.find(m=>m.sourceSHA===q.sourceSHA);assert.ok(member);assert.deepEqual(member.nativeIndices??[member.index],q.indices);assert.equal(member.sourceSHA,q.sourceSHA);assert.equal(member.targetSHA,q.targetSHA);assert.equal(createHash('sha256').update(member.target).digest('hex'),q.targetSHA);assert.ok(q.indices.every(i=>(mixed?member.affected:g.affected).some(a=>a.index===i)));}
 const g=catalog.find(x=>x.edition.startsWith('055856c9')&&x.page===1);assert.deepEqual(g.primaryGroups.map(m=>m.member),[0,1]);assert.deepEqual(g.affected.map(r=>r.index),[17,18,19,20,21,22]);assert.deepEqual(g.supplementalNativeGroup.affected.map(r=>r.index),[9,10,11,12,13]);assert.deepEqual(g.fo11WipeSupplement.affected.map(r=>r.index),[15]);assert.deepEqual(g.fo11NitrideSupplement.affected.map(r=>r.index),[3,4,5,6]);
});

test('nineteen actual independently reviewed native singleton opt-ins preserve exact source and target roles',()=>{
 const pins=reviewedComplete.pages.flatMap(p=>p.groups.filter(g=>g.singletonBeforeProvider).map(g=>[g.targetSHA.slice(0,8),g.rows.length,g.singletonBeforeProvider,p.edition]));
 assert.deepEqual(pins.filter(x=>!x[2].structure).map(x=>x[0]).sort(),['148ce86d','63be86c6','67260e0c','69dfd724','99dcb1e0','f2711d56','fc80a927']);assert.deepEqual(pins.filter(x=>x[2].structure==='closed-standalone').map(x=>x[0]).sort(),['3003b06e','52c1b974','5a9ebd78','6ed6e31a','83ab1d6e','8c61306d','90e96d6a','914c9fcc','e3b3109c','e9cdc2d6','e9db3b48']);assert.deepEqual(pins.filter(x=>x[2].structure==='closed-printed-observation').map(x=>x[0]),['fb2e5403']);assert.equal(reviewedComplete.singletonGlossaryReviewReceiptSHA,'8c0c16e1048c6329a35926323552b4265e8f2abfc86c83a8d33408f2b6c06cd2');assert.deepEqual(pins.filter(x=>x[2].sourceGlossary).map(x=>x[0]).sort(),['914c9fcc','e9db3b48']);assert.deepEqual(pins.filter(x=>x[2].scope?.includes(':edition-local-')).map(x=>x[0]).sort(),["63be86c6", "67260e0c", "69dfd724", "6ed6e31a", "99dcb1e0", "fc80a927"]);assert.ok(pins.every(([sha,n,r,edition])=>n===1&&['fab','litho'].includes(r.profile)&&r.scope=== (['5a9ebd78','e3b3109c'].includes(sha)?'fab:lam-2300-exelan-flex-hotplate-oxide':["63be86c6", "67260e0c", "69dfd724", "99dcb1e0", "6ed6e31a", "fc80a927"].includes(sha)?r.profile+':edition-local-'+edition:null)));
});

test('closed raw reconstruction binds complete disjoint native owners without inventing a member target',()=>{
 const H=s=>createHash('sha256').update(s).digest('hex');
 const rawRows=[['Inspect '],['the seal'],[' unrelated'],['.']],nativeRows=[['Inspect','Inspect',[]],['the seal.','the seal.',[]],['unrelated','unrelated',[]]];
 const row=(ordinal,indices)=>Object.freeze({ordinal,indices:Object.freeze(indices),sourceSHA:H(nativeRows[ordinal][0]),role:'native-extraction-source-items-only'});
 const ownership={itemCount:4,rows:[row(0,[0]),row(1,[1,3]),row(2,[2])]},affected=[{index:0,sourceSHA:H('Inspect')},{index:1,sourceSHA:H('the seal.')}],member={indices:[0,1,3],slices:[[0,0,8],[1,0,8],[3,0,1]]};
 const args={member,rawRows,nativeRows,ownership,affected},proof=closedReconstructedNativeOwnerPartition(args);
 assert.ok(proof);assert.equal(proof.source,'Inspect the seal.');assert.deepEqual(proof.ordinals,[0,1]);assert.deepEqual(proof.rawIndices,[0,1,3]);assert.equal(proof.paintAuthority,false);
 assert.equal(closedReconstructedNativeOwnerPartition({...args,member:{indices:[0,1],slices:[[0,0,8],[1,0,8]]}}),null,'partial owner cannot consume remaining original ink');
 assert.equal(closedReconstructedNativeOwnerPartition({...args,member:{...member,slices:[[0,0,7],[1,0,7],[3,0,1]]}}),null,'partial nonblank character refused');
 assert.equal(closedReconstructedNativeOwnerPartition({...args,member:{...member,slices:[[0,0,8],[1,0,8],[1,0,1],[3,0,1]]}}),null,'duplicate source slice refused');
 assert.equal(closedReconstructedNativeOwnerPartition({...args,ownership:{itemCount:4,rows:[row(0,[0]),row(1,[1,3,2]),row(2,[2])]}}),null,'foreign raw owner refused');
 assert.equal(closedReconstructedNativeOwnerPartition({...args,ownership:{itemCount:4,rows:[row(0,[0]),row(1,[1,3]),row(2,[3])]}}),null,'duplicate native owner refused');
 assert.equal(closedReconstructedNativeOwnerPartition({...args,affected:[affected[0]]}),null,'unreviewed owner refused');
 assert.equal(closedReconstructedNativeOwnerPartition({...args,ownership:{itemCount:4,rows:[row(0,[0]),null,row(2,[2])]}}),null,'missing owner refused');
 assert.equal(closedReconstructedNativeOwnerPartition({...args,ownership:{...ownership,itemCount:5}}),null,'foreign raw page item count refused');
 assert.deepEqual(readPublicReconstructedNativeOwnerGroups({readings:[],hasRawNativeOwnerGroups:true},{doc:{sections:[],renderComparison(){}},page:1}),[],'structural proof cannot mint private reading authority');
});

test('actual closed raw owner bridge projects one complete reviewed BODY reading and never overwrites independent rows',async()=>{
 const H=s=>createHash('sha256').update(s).digest('hex'),source=new Uint8Array([1,2,3,4,5]),edition=H(source),texts=['Inspect',' the seal.'],target='檢查密封件。';
 const raw={items:texts.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,80-i*20],width:i?50:35,height:10,hasEOL:true,fontName:'f'}))};
 const boxes=raw.items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false})),units=boxes.map(b=>({...b,boxes:[b],tr:null,put(v){this.tr=v;}}));
 const view={width:220,height:120,rotation:0,transform:[1,0,0,-1,0,120],viewBox:[0,0,220,120],convertToPdfPoint:(x,y)=>[x,120-y]};
 const section={p:1,label:'PDF 第 1 頁',view,units},rightUnit={text:'before starting.',orig:'before starting.',tr:null},rightSection={p:2,label:'PDF 第 2 頁',units:[rightUnit]},sections=[section,rightSection],logical=texts.join('');
 recordNativeItemOwnership(raw,section,new Map(boxes.map((b,i)=>[b,[i]])));
 const rawRows=raw.items.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL]),nativeRows=units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])]);
 const catalogue={edition,pageCount:2,page:1,rotation:0,rawCount:raw.items.length,rawSHA:H(JSON.stringify(rawRows)),nativeSHA:H(JSON.stringify([1,0,nativeRows])),
  affected:units.map((u,index)=>({index,sourceSHA:H(u.text)})),members:[{sourceSHA:H(logical),targetSHA:H(target),target,indices:[0,1],slices:[[0,0,texts[0].length],[1,0,texts[1].length]]}]};
 // Existing test-only catalogue seam; actual production private proof and
 // actual native owner recorder are unchanged. No caller target can mint it.
 const compiled=await compileReconstructedFixture(),api=compiled([catalogue]),token=await api.preparePublicReconstructedBodyReading({source,edition,pageCount:2,raw,section,sections});
 assert.ok(token);const sourceProof=api.readPublicReconstructedBodyReading(token),doc={fileDigest:edition,sections,renderComparison(){throw Error('no paint');},publicReconstructedBodyReadingAt:()=>api.readPublicReconstructedBodyReading(token)};
 const owned=api.readPublicReconstructedNativeOwnerGroups(sourceProof,{doc,page:1});assert.equal(owned.length,1);assert.deepEqual(owned[0].ordinals,[0,1]);assert.equal(owned[0].text,target);
 const mainURL=new URL('../src/native-main-body-projection.mjs',import.meta.url),mainSource=await readFile(mainURL,'utf8');
 const compile=await compileSourceExtraction({sourceURL:mainURL,source:mainSource,body:mainSource.replace(/^import .*;$/gmu,'').replace(/export /gu,''),mockImports:['readPublicReconstructedNativeOwnerGroups'],suffix:'return {prepareNativeMainBodyProjection,prepareReconstructedBodyOwnerDrafts,readNativeMainBodyProjection};'});
 const main=compile({readPublicReconstructedNativeOwnerGroups:api.readPublicReconstructedNativeOwnerGroups});
 const body={label:section.label,lines:units.map(u=>u.text),result:units.map(u=>u.text),unresolved:[true,true]},terms=parseGlossary(defaultTerms('fab'));
 const args={doc,body,records:[],current:()=>true,reconstructed:{terms,profile:'fab',current:()=>true,blocked:()=>false,excludedOrdinals:[]}};
 let fixedCalls=0,memoryCalls=0;
 const earlyArgs={doc,section,terms,profile:'fab',current:()=>true,blocked:()=>false,established:async()=>{fixedCalls++;return false;},automatic:async()=>{memoryCalls++;return false;}};
 const early=await main.prepareReconstructedBodyOwnerDrafts(earlyArgs);assert.equal(early.size,2);assert.equal(early.get(units[0]),early.get(units[1]));assert.ok(early.get(units[0]).current());assert.equal(fixedCalls,2);assert.equal(memoryCalls,2);assert.equal(early.get(units[0]).paintAuthority,false);assert.equal(early.get(units[0]).automaticStore,false);assert.equal(Object.hasOwn(early.get(units[0]),'target'),false);
 assert.equal((await main.prepareReconstructedBodyOwnerDrafts({...earlyArgs,established:async u=>u===units[1]})).size,0);
 assert.equal((await main.prepareReconstructedBodyOwnerDrafts({...earlyArgs,automatic:async u=>u===units[1]})).size,0);
 assert.equal((await main.prepareReconstructedBodyOwnerDrafts({...earlyArgs,blocked:(_u,s)=>s===logical})).size,0);
 const projection=main.prepareNativeMainBodyProjection(args);assert.ok(projection);assert.deepEqual(projection.result,[target,'']);assert.deepEqual(body.result,body.lines);assert.deepEqual(body.unresolved,[true,true]);assert.ok(units.every(u=>u.tr===null));assert.equal(projection.rawReconstructedGroups.length,1);assert.equal(projection.groups.length,0);assert.equal(projection.splitGroups,undefined);
 const crossURL=new URL('../src/native-cross-page-main-projection.mjs',import.meta.url),crossSource=await readFile(crossURL,'utf8'),crossCompile=await compileSourceExtraction({sourceURL:crossURL,source:crossSource,body:crossSource.replace(/^import .*;$/gmu,'').replace(/export /gu,''),mockImports:['readReviewedCrossPageCurrent','readNativeMainBodyProjection'],suffix:'return {prepareCrossPageMainProjection,readCrossPageMainProjection};'});
 // Controlled cross-boundary claim, actual current private raw main receipt.
 // The old composer overwrote the selected last owner; the new one holds it.
 const crossProof={sourceOnly:true,paintAuthority:false,automaticStore:false,ownerApproved:false,members:[{page:1,index:1},{page:2,index:0}],source:units[1].text+' '+rightUnit.text,target:'開始前的密封件。'};
 const crossApi=crossCompile({readReviewedCrossPageCurrent:p=>p===crossProof?crossProof:null,readNativeMainBodyProjection:main.readNativeMainBodyProjection});
 const rightBody={label:rightSection.label,lines:[rightUnit.text],result:[rightUnit.text],unresolved:[true]},pair=crossApi.prepareCrossPageMainProjection({doc,proof:crossProof,left:body,right:rightBody,current:()=>true});assert.ok(pair);
 assert.equal(crossApi.readCrossPageMainProjection(pair,projection,null),null,'cross-page boundary must not consume same raw owner');

 assert.equal(main.prepareNativeMainBodyProjection({...args,reconstructed:{...args.reconstructed,blocked:(_u,s)=>s===logical}}),null);
 assert.equal(main.prepareNativeMainBodyProjection({...args,reconstructed:{...args.reconstructed,excludedOrdinals:[1]}}),null);
 units[1].put('獨立原位譯文');assert.equal(main.prepareNativeMainBodyProjection(args),null);assert.equal((await main.prepareReconstructedBodyOwnerDrafts(earlyArgs)).size,0);assert.equal(early.get(units[0]).current(),false);assert.equal(projection.current(),false);units[1].put(null);assert.equal(early.get(units[0]).current(),false);assert.equal(projection.current(),false);
 const freshBody={...body,lines:body.lines.slice(),result:body.result.slice(),unresolved:body.unresolved.slice()},freshArgs={...args,body:freshBody},fresh=main.prepareNativeMainBodyProjection(freshArgs);assert.ok(fresh);
 freshBody.result[1]='獨立譯文';freshBody.unresolved[1]=false;assert.equal(main.prepareNativeMainBodyProjection(freshArgs),null);assert.equal(fresh.current(),false);freshBody.result[1]=freshBody.lines[1];freshBody.unresolved[1]=true;assert.equal(fresh.current(),false);

 const terminalBody={...body,lines:body.lines.slice(),result:body.result.slice(),unresolved:body.unresolved.slice()},terminalArgs={...args,body:terminalBody};
 let outerCalls=0;const counted=main.prepareNativeMainBodyProjection({...terminalArgs,current:()=>{outerCalls++;return true;}});assert.ok(counted);const terminalCount=outerCalls;assert.ok(terminalCount>1);
 const changedBody={...terminalBody,lines:terminalBody.lines.slice(),result:terminalBody.result.slice(),unresolved:terminalBody.unresolved.slice()};outerCalls=0;
 assert.equal(main.prepareNativeMainBodyProjection({...terminalArgs,body:changedBody,current:()=>{if(++outerCalls===terminalCount)units[1].put('最後回呼的獨立譯文');return true;}}),null);assert.equal(units[1].tr,'最後回呼的獨立譯文');units[1].put(null);
 let callsToCheck=0,mutateAt=Infinity;const stickyBody={...terminalBody,lines:terminalBody.lines.slice(),result:terminalBody.result.slice(),unresolved:terminalBody.unresolved.slice()},sticky=main.prepareNativeMainBodyProjection({...terminalArgs,body:stickyBody,current:()=>{if(++callsToCheck===mutateAt)units[1].put('後續原位譯文');return true;}});
 assert.ok(sticky);callsToCheck=0;assert.equal(sticky.current(),true);mutateAt=callsToCheck;callsToCheck=0;assert.equal(sticky.current(),false);units[1].put(null);mutateAt=Infinity;assert.equal(sticky.current(),false);
 // Same exact complete raw source but separated by an unrelated native
 // owner. Without an independent ordering receipt its main projection is held.
 const gapRaw={items:[texts[0],'Independent row',texts[1]].map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,80-i*20],width:50,height:10,hasEOL:true,fontName:'f'}))};
 const gapBoxes=gapRaw.items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false})),gapUnits=gapBoxes.map(b=>({...b,boxes:[b],tr:null})),gapSection={p:1,label:section.label,view,units:gapUnits},gapSections=[gapSection,rightSection];
 recordNativeItemOwnership(gapRaw,gapSection,new Map(gapBoxes.map((b,i)=>[b,[i]])));
 const gapRawRows=gapRaw.items.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL]),gapNative=gapUnits.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])]);
 const gapCatalogue={...catalogue,rawCount:3,rawSHA:H(JSON.stringify(gapRawRows)),nativeSHA:H(JSON.stringify([1,0,gapNative])),affected:[0,2].map(index=>({index,sourceSHA:H(gapUnits[index].text)})),members:[{...catalogue.members[0],indices:[0,2],slices:[[0,0,texts[0].length],[2,0,texts[1].length]]}]};
 const gapApi=compiled([gapCatalogue]),gapToken=await gapApi.preparePublicReconstructedBodyReading({source,edition,pageCount:2,raw:gapRaw,section:gapSection,sections:gapSections}),gapProof=gapApi.readPublicReconstructedBodyReading(gapToken),gapDoc={fileDigest:edition,sections:gapSections,renderComparison(){}};
 assert.ok(gapProof?.readings.length===1);assert.deepEqual(gapApi.readPublicReconstructedNativeOwnerGroups(gapProof,{doc:gapDoc,page:1}),[]);assert.equal(gapProof.hasRawNativeOwnerGroups,undefined);
 assert.deepEqual(api.readPublicReconstructedNativeOwnerGroups({...sourceProof},{doc,page:1}),[]);
});

test('actual full raw owner draft recovers omitted glyphs once and remains provisional on a noncontiguous source',async()=>{
 const H=s=>createHash('sha256').update(s).digest('hex'),source=new Uint8Array([9,2,3,4,5]),edition=H(source),texts=['XInspect','Independent row',' the seal.'],target='檢查密封件。';
 const raw={items:texts.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,80-i*20],width:60,height:10,hasEOL:true,fontName:'f'}))};
 const boxes=raw.items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false})),units=boxes.map(b=>({...b,boxes:[b],tr:null,put(v){this.tr=v;}}));
 const view={width:220,height:120,rotation:0,transform:[1,0,0,-1,0,120],viewBox:[0,0,220,120],convertToPdfPoint:(x,y)=>[x,120-y]};
 const section={p:1,label:'PDF 第 1 頁',view,units},sections=[section],logical='Inspect the seal.';
 recordNativeItemOwnership(raw,section,new Map(boxes.map((b,i)=>[b,[i]])));
 const rawRows=raw.items.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL]),nativeRows=units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])]);
 const catalogue={edition,pageCount:1,page:1,rotation:0,rawCount:3,rawSHA:H(JSON.stringify(rawRows)),nativeSHA:H(JSON.stringify([1,0,nativeRows])),
  affected:[0,2].map(index=>({index,sourceSHA:H(units[index].text)})),members:[{sourceSHA:H(logical),targetSHA:H(target),target,indices:[0,2],slices:[[0,1,7],[2,0,texts[2].length]]}]};
 const compiled=await compileReconstructedFixture(),api=compiled([catalogue]),token=await api.preparePublicReconstructedBodyReading({source,edition,pageCount:1,raw,section,sections});
 assert.ok(token);const proof=api.readPublicReconstructedBodyReading(token),doc={fileDigest:edition,sections,renderComparison(){throw Error('no paint');},publicReconstructedBodyReadingAt:()=>api.readPublicReconstructedBodyReading(token)};
 assert.equal(api.readPublicReconstructedNativeOwnerGroups(proof,{doc,page:1}).length,0);
 const groups=api.readPublicReconstructedFullRawGroups(proof,{doc,page:1});assert.equal(groups.length,1);assert.equal(groups[0].source,'XInspect  the seal.');assert.deepEqual(groups[0].ordinals,[0,2]);assert.equal(groups[0].contiguous,false);assert.equal(Object.hasOwn(groups[0],'target'),false);assert.equal(groups[0].paintAuthority,false);
 assert.deepEqual(api.readPublicReconstructedFullRawGroups({...proof},{doc,page:1}),[]);
 const mainURL=new URL('../src/native-main-body-projection.mjs',import.meta.url),mainSource=await readFile(mainURL,'utf8');
 const compile=await compileSourceExtraction({sourceURL:mainURL,source:mainSource,body:mainSource.replace(/^import .*;$/gmu,'').replace(/export /gu,''),mockImports:['readPublicReconstructedFullRawGroups'],suffix:'return {prepareReconstructedFullRawDrafts,commitReconstructedFullRawDrafts,readReconstructedFullRawDraftSection};'});
 const main=compile({readPublicReconstructedFullRawGroups:api.readPublicReconstructedFullRawGroups}),terms=parseGlossary(defaultTerms('fab'));
 let calls=0,active=true;const revised='檢查 X 密封件。',args={doc,section,terms,profile:'fab',current:()=>active,committedCurrent:()=>true,blocked:()=>false,established:async()=>false,automatic:async()=>false,translate:async(text)=>{calls++;assert.equal(text,groups[0].source);return {text:revised};}};
 assert.equal((await main.prepareReconstructedFullRawDrafts({...args,blocked:(_u,s)=>s===groups[0].source})).size,0);assert.equal(calls,0);
 units[2].put('獨立文字');assert.equal((await main.prepareReconstructedFullRawDrafts(args)).size,0);assert.equal(calls,0);units[2].put(null);
 assert.equal((await main.prepareReconstructedFullRawDrafts({...args,established:async u=>u===units[2]})).size,0);assert.equal(calls,0);
 assert.equal((await main.prepareReconstructedFullRawDrafts({...args,translate:async()=>({text:'Untranslated'})})).size,0);
 const drafts=await main.prepareReconstructedFullRawDrafts(args);assert.equal(calls,1);assert.equal(drafts.size,2);assert.equal(drafts.get(units[0]),drafts.get(units[2]));assert.equal(drafts.has(units[1]),false);
 const body={label:section.label,lines:units.map(u=>u.orig),result:units.map(u=>u.orig),unresolved:[true,true,true]};
 // Execute the actual product's OUTER page commit lexical scope, not a
 // manually assembled direct helper invocation. coverageDoc exists only
 // inside preparePageDraft and must never be referenced at this call site.
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('        const fullRawTokens=[...new Set(drafts.map(d=>d.fullRawDraft).filter(Boolean))].filter(token=>token.current());'),b=app.indexOf('        if(labelGroupDrafts.some',a);
 assert.ok(a>=0&&b>a);
 const commitBlock=new Function('drafts','j','entry','commitReconstructedFullRawDrafts',app.slice(a,b)),appDrafts=units.map(u=>({u,fullRawDraft:drafts.get(u)}));
 assert.throws(()=>commitBlock(appDrafts,{doc:{...doc}},body,main.commitReconstructedFullRawDrafts),/原始整組文字或用語已變更/u,'foreign outer document must still be held');
 assert.doesNotThrow(()=>commitBlock(appDrafts,{doc},body,main.commitReconstructedFullRawDrafts),'actual page commit uses its own exact current document');active=false;
 assert.equal(main.commitReconstructedFullRawDrafts({doc,body:{...body},tokens:[drafts.get(units[0])]}),false);
 const reading=main.readReconstructedFullRawDraftSection({doc,body});assert.deepEqual(reading.section.result,[revised]);assert.deepEqual(reading.section.lines,[groups[0].source]);assert.equal(reading.section.review,true);assert.deepEqual(body.result,body.lines);assert.ok(units.every(u=>u.tr===null));assert.equal(main.readReconstructedFullRawDraftSection({doc,body:{...body}}),null);
 units[2].put('獨立文字');assert.equal(main.readReconstructedFullRawDraftSection({doc,body}),null);units[2].put(null);assert.equal(main.readReconstructedFullRawDraftSection({doc,body}),null);
});

test('exact current closed logical role reuses approved source-only reading before model and refuses contradictory raw draft',async()=>{
 const H=s=>createHash('sha256').update(s).digest('hex'),source=new Uint8Array([7,4,2,9,3]),edition=H(source),texts=['XNEW','Independent row',' PROCEDURE :'],logical='NEW PROCEDURE :',target='新作業程序：';
 const raw={items:texts.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,80-i*20],width:60,height:10,hasEOL:true,fontName:'f'}))};
 const boxes=raw.items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false})),units=boxes.map(b=>({...b,boxes:[b],tr:null,put(v){this.tr=v;}}));
 const view={width:220,height:120,rotation:0,transform:[1,0,0,-1,0,120],viewBox:[0,0,220,120],convertToPdfPoint:(x,y)=>[x,120-y]};
 const section={p:1,label:'PDF 第 1 頁',view,units},sections=[section];recordNativeItemOwnership(raw,section,new Map(boxes.map((b,i)=>[b,[i]])));
 const rawRows=raw.items.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL]),nativeRows=units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])]);
 const catalogue={edition,pageCount:1,page:1,rotation:0,rawCount:3,rawSHA:H(JSON.stringify(rawRows)),nativeSHA:H(JSON.stringify([1,0,nativeRows])),
  affected:[0,2].map(index=>({index,sourceSHA:H(units[index].text)})),members:[{sourceSHA:H(logical),targetSHA:H(target),target,indices:[0,2],slices:[[0,1,3],[2,0,texts[2].length]]}]};
 const compiled=await compileReconstructedFixture(),api=compiled([catalogue]),token=await api.preparePublicReconstructedBodyReading({source,edition,pageCount:1,raw,section,sections});
 assert.ok(token);const proof=api.readPublicReconstructedBodyReading(token),doc={fileDigest:edition,sections,renderComparison(){throw Error('no paint');},publicReconstructedBodyReadingAt:()=>api.readPublicReconstructedBodyReading(token)};
 const groups=api.readPublicReconstructedFullRawGroups(proof,{doc,page:1});assert.equal(groups.length,1);assert.equal(groups[0].source,'XNEW  PROCEDURE :');assert.equal(groups[0].prior.source,logical);assert.equal(groups[0].prior.target,target);
 const mainURL=new URL('../src/native-main-body-projection.mjs',import.meta.url),mainSource=await readFile(mainURL,'utf8');
 const compile=await compileSourceExtraction({sourceURL:mainURL,source:mainSource,body:mainSource.replace(/^import .*;$/gmu,'').replace(/export /gu,''),mockImports:['readPublicReconstructedFullRawGroups'],suffix:'return {prepareReconstructedFullRawDrafts,commitReconstructedFullRawDrafts,readReconstructedFullRawDraftSection};'});
 const main=compile({readPublicReconstructedFullRawGroups:api.readPublicReconstructedFullRawGroups}),terms=parseGlossary(defaultTerms('fab'));
 let calls=0,active=true,blocked=false;const args={doc,section,terms,profile:'fab',current:()=>active,committedCurrent:()=>true,blocked:(_u,s)=>blocked&&s===logical,established:async()=>false,automatic:async()=>false,translate:async()=>{calls++;return {text:'目前沒有新程序：'};}};
 blocked=true;assert.equal((await main.prepareReconstructedFullRawDrafts(args)).size,0);blocked=false;assert.equal(calls,0,'current logical-source override precedes canonical and model');
 const changedTerms=new Map(terms);Object.defineProperty(changedTerms,'userKeys',{value:new Set(['procedure'])});
 assert.equal((await main.prepareReconstructedFullRawDrafts({...args,terms:changedTerms})).size,0);assert.equal(calls,0,'explicit relevant current term remains owned by user');
 units[2].put('獨立譯文');assert.equal((await main.prepareReconstructedFullRawDrafts(args)).size,0);units[2].put(null);assert.equal(calls,0);
 const drafts=await main.prepareReconstructedFullRawDrafts(args);assert.equal(drafts.size,2);assert.equal(calls,0,'verified prior logical role bypasses raw model');
 const body={label:section.label,lines:units.map(u=>u.orig),result:units.map(u=>u.orig),unresolved:[true,true,true]};
 assert.ok(main.commitReconstructedFullRawDrafts({doc,body,tokens:[drafts.get(units[0])]}));active=false;
 assert.equal(main.readReconstructedFullRawDraftSection({doc,body}),null,'no wrong raw model provisional duplicate');
 const canonical=main.readReconstructedFullRawDraftSection({doc,body,canonical:true});assert.ok(canonical?.current());assert.deepEqual(canonical.section.lines,[logical]);assert.deepEqual(canonical.section.result,[target]);assert.equal(canonical.sourceOnly,true);assert.equal(canonical.paintAuthority,false);assert.equal(canonical.automaticStore,false);
 assert.deepEqual(canonical.groups.map(g=>[g.rawSourceSHA,g.logicalSourceSHA,g.targetSHA,g.ordinals]),[[H(groups[0].source),H(logical),H(target),[0,2]]]);
 const unrelated={...groups[0].prior},supplement={current:()=>true,records:[groups[0].prior,unrelated],section:{lines:[logical,logical],result:[target,target]}};
 const filtered=canonical.withoutDuplicates(supplement);assert.deepEqual(filtered.records,[unrelated]);assert.deepEqual(filtered.section.result,[target],'same text from another owner is not suppressed');
 assert.deepEqual(body.result,body.lines);assert.ok(units.every(u=>u.tr===null));units[2].put('獨立譯文');assert.equal(canonical.current(),false);units[2].put(null);assert.equal(canonical.current(),false);assert.equal(main.readReconstructedFullRawDraftSection({doc,body,canonical:true}),null);
});

test('exact standalone URL logical role is shown before unrelated model work using genuine pending source receipt',async()=>{
 const H=s=>createHash('sha256').update(s).digest('hex'),source=new Uint8Array([8,5,2,6,7]),edition=H(source),texts=['ZInspect','Qhttps://example.',' the seal.','test/path'];
 const logical='Inspect the seal.',target='檢查密封件。',url='https://example.test/path';
 const raw={items:texts.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,100-i*20],width:80,height:10,hasEOL:true,fontName:'f'}))};
 const boxes=raw.items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false})),units=boxes.map(b=>({...b,boxes:[b],tr:null,put(v){this.tr=v;}}));
 const view={width:220,height:140,rotation:0,transform:[1,0,0,-1,0,140],viewBox:[0,0,220,140],convertToPdfPoint:(x,y)=>[x,140-y]};
 const section={p:1,label:'PDF 第 1 頁',view,units},sections=[section];recordNativeItemOwnership(raw,section,new Map(boxes.map((b,i)=>[b,[i]])));
 const rawRows=raw.items.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL]),nativeRows=units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])]);
 const catalogue={edition,pageCount:1,page:1,rotation:0,rawCount:4,rawSHA:H(JSON.stringify(rawRows)),nativeSHA:H(JSON.stringify([1,0,nativeRows])),
  affected:units.map((u,index)=>({index,sourceSHA:H(u.text)})),members:[
   {sourceSHA:H(logical),targetSHA:H(target),target,indices:[0,2],slices:[[0,1,7],[2,0,texts[2].length]]},
   {sourceSHA:H(url),targetSHA:H(url),target:url,indices:[1,3],slices:[[1,1,texts[1].length-1],[3,0,texts[3].length]]}
  ]};
 const compiled=await compileReconstructedFixture(),api=compiled([catalogue]),token=await api.preparePublicReconstructedBodyReading({source,edition,pageCount:1,raw,section,sections});
 assert.ok(token);const proof=api.readPublicReconstructedBodyReading(token),doc={fileDigest:edition,sections,renderComparison(){throw Error('no paint');},publicReconstructedBodyReadingAt:()=>api.readPublicReconstructedBodyReading(token)},job={doc,sections:[]};
 const groups=api.readPublicReconstructedFullRawGroups(proof,{doc,page:1});assert.equal(groups.length,2);assert.equal(groups[0].prior.source,logical);assert.equal(groups[1].prior.source,url);
 const mainURL=new URL('../src/native-main-body-projection.mjs',import.meta.url),mainSource=await readFile(mainURL,'utf8');
 const compile=await compileSourceExtraction({sourceURL:mainURL,source:mainSource,body:mainSource.replace(/^import .*;$/gmu,'').replace(/export /gu,''),mockImports:['readPublicReconstructedFullRawGroups'],suffix:'return {prepareReconstructedFullRawDrafts,commitReconstructedFullRawDrafts,readReconstructedFullRawDraftSection,readPendingReconstructedCanonical};'});
 const main=compile({readPublicReconstructedFullRawGroups:api.readPublicReconstructedFullRawGroups}),terms=parseGlossary(defaultTerms('fab'));
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('const pendingRawCanonicalCards=new Map();'),b=app.indexOf('function refreshReviewedCrossPageCards()',a);assert.ok(a>=0&&b>a);
 const added=[],results={append(el){el.isConnected=true;added.push(el);}},document={createElement:tag=>({tag,dataset:{},children:[],isConnected:false,append(...xs){this.children.push(...xs);},remove(){this.isConnected=false;}})};
 const ui=new Function('readPendingReconstructedCanonical','$','document','current','cancelled',app.slice(a,b)+'return {mount:mountPendingRawCanonicalCard,refresh:refreshPendingRawCanonicalCards,clear:clearPendingRawCanonicalCards,select:j=>{current=j;}};')(main.readPendingReconstructedCanonical,id=>{assert.equal(id,'results');return results;},document,job,false);
 let calls=0,pending=null,active=true,blocked=false,events=[];
 const args={doc,section,terms,profile:'fab',current:()=>active,committedCurrent:()=>true,blocked:(_u,s)=>blocked&&s===url,established:async()=>false,automatic:async()=>false,
  translate:async(s)=>{events.push('unknown-model');calls++;assert.equal(s,groups[0].source);return {text:'檢查 Z 密封件。'};},
  onCanonicalReady:receipt=>{events.push('canonical-ready');assert.equal(calls,0);pending=main.readPendingReconstructedCanonical({doc,section,receipt});assert.ok(pending?.current());assert.deepEqual(pending.section.result,[url]);assert.deepEqual(pending.groups[0].memberSourceSHAs,[H(units[1].orig),H(units[3].orig)]);assert.equal(pending.groups[0].role,'standalone-url');assert.equal(pending.paintAuthority,false);assert.equal(pending.automaticStore,false);assert.equal(main.readPendingReconstructedCanonical({doc:{...doc},section,receipt}),null);assert.equal(main.readPendingReconstructedCanonical({doc,section,receipt:{}}),null);
   assert.ok(ui.mount(job,section,receipt));assert.equal(job.sections.length,0);assert.equal(added.at(-1).dataset.nativeFullRawCanonicalPending,'true');assert.equal(added.at(-1).children[1].textContent,url);ui.select({});ui.refresh();assert.equal(added.at(-1).isConnected,false,'foreign visible selection clears pending card');ui.select(job);assert.ok(ui.mount(job,section,receipt));}};
 const drafts=await main.prepareReconstructedFullRawDrafts(args);assert.deepEqual(events,['canonical-ready','unknown-model']);assert.equal(calls,1);assert.equal(drafts.size,4);assert.ok(pending.current());assert.equal(job.sections.length,0);
 const body={label:section.label,lines:units.map(u=>u.orig),result:units.map(u=>u.orig),unresolved:[true,true,true,true]};assert.ok(main.commitReconstructedFullRawDrafts({doc,body,tokens:[...new Set(drafts.values())]}));
 assert.equal(pending.current(),false);ui.refresh();assert.equal(added.at(-1).isConnected,false,'pending card cleared at final commit');active=false;
 assert.deepEqual(main.readReconstructedFullRawDraftSection({doc,body,canonical:true}).section.result,[url]);assert.deepEqual(main.readReconstructedFullRawDraftSection({doc,body}).section.result,['檢查 Z 密封件。']);assert.deepEqual(body.result,body.lines);
 // Explicit current logical-role correction does not block the unrelated
 // whole draft, but must prevent the URL prior/model projection.
 active=true;blocked=true;events=[];calls=0;pending=null;
 const held=await main.prepareReconstructedFullRawDrafts(args);assert.equal(held.size,2);assert.deepEqual(events,['unknown-model']);assert.equal(held.has(units[1]),false);
 // A foreign selection clears the actual pending UI; observed owner drift
 // during callback prevents any later unrelated model request.
 blocked=false;calls=0;events=[];let revoked;
 const stale=await main.prepareReconstructedFullRawDrafts({...args,onCanonicalReady:receipt=>{revoked=main.readPendingReconstructedCanonical({doc,section,receipt});assert.ok(revoked?.current());units[3].put('獨立譯文');assert.equal(revoked.current(),false);units[3].put(null);}});
 assert.equal(stale.size,0);assert.equal(calls,0);assert.equal(revoked.current(),false);
 const {printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs');
 assert.equal(printedLiteralPolicy('HT4500-LAMHP1',{maintenanceContext:true}).role,'known-context-part');
 assert.equal(printedLiteralPolicy('HT4500-LAMHP1',{maintenanceContext:true}).approved,true);
 assert.equal(printedLiteralPolicy('HT999999-OTHER',{maintenanceContext:true}).approved,false);
 assert.equal(printedLiteralPolicy('UNREVIEWED BRAND WORD',{maintenanceContext:true}).approved,false);
});

test('exact reviewed source-byte lease uses fixed full word equality, preserving subviews, tail and sticky refusal',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8'),a=code.indexOf('const sourceTypedPrototype='),b=code.indexOf('const plainCrossArray=',a);
 assert.ok(a>=0&&b>a);const body=code.slice(a,b);
 const capture=new Function(body.replace(/^export /gmu,'')+'return captureExactSourceBytes;')();
 for(const offset of [0,1,4,7]){
  const backing=new ArrayBuffer(99),source=new Uint8Array(backing,offset,79);for(let i=0;i<source.length;i++)source[i]=(i*37)&255;
  for(const at of [0,1,3,4,29,31,32,63,64,76,77,78]){
   const lease=capture(source);assert.ok(lease);assert.equal(lease.current(),true);source[at]^=1;assert.equal(lease.current(),false);source[at]^=1;assert.equal(lease.current(),false);
  }
  const lease=capture(source);if(offset>0)new Uint8Array(backing)[offset-1]^=1;assert.equal(lease.current(),true);
 }
 const source=new Uint8Array([1,2,3,4,5]);const lease=capture(source);let getters=0;
 Object.defineProperty(source,'buffer',{configurable:true,get(){getters++;return new ArrayBuffer(5);}});
 assert.equal(lease.current(),false);assert.equal(getters,0);delete source.buffer;assert.equal(lease.current(),false);
 const sub=new Uint8Array(new ArrayBuffer(20),4,7),good=capture(sub);Object.defineProperty(sub.buffer,'byteLength',{configurable:true,get(){getters++;return 0;}});
 assert.equal(good.current(),true);assert.equal(getters,0);
 structuredClone(sub.buffer,{transfer:[sub.buffer]});assert.equal(good.current(),false);assert.equal(good.current(),false);
 const mutable=new Uint8Array(10),owned=capture(mutable);Object.defineProperty(owned.bytes,'buffer',{get(){getters++;return new ArrayBuffer(10);}});assert.equal(owned.current(),true);assert.equal(getters,0);owned.bytes[9]=2;assert.equal(owned.current(),false);owned.bytes[9]=0;assert.equal(owned.current(),false);
 const realSize=new Uint8Array(2793081),full=capture(realSize);assert.ok(full);for(let i=0;i<20;i++)assert.equal(full.current(),true);realSize[2793080]=3;assert.equal(full.current(),false);
 assert.doesNotMatch(body,/Uint8Array\.prototype\.every\.call\(bytes/u,'no per-byte callback on the full original current path');
});

test('actual primary reading and group reader chain retains every source-current check',async()=>{
 const reading=await readFile(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8'),phrases=await readFile(new URL('../src/public-technical-phrases.mjs',import.meta.url),'utf8');
 const extract=(text,start,end)=>{const a=text.indexOf(start),b=text.indexOf(end,a);assert.ok(a>=0&&b>a);return text.slice(a,b).replace(/^export /gmu,'');};
 const sourceLease=new Function(extract(reading,'const sourceTypedPrototype=','const plainCrossArray=')+'return captureExactSourceBytes;')()(new Uint8Array(2793081));
 const token={},unit={tr:null},section={p:1,units:[unit]},sections=[section],edition='same-original',group=Object.freeze([]),tokens=new WeakMap(),proofs=new WeakMap();
 let scans=0,reviewed=false;const p={edition,section,sections,pageCount:1,graph:sections.slice(),primaryGroups:group,ordinary:{readings:[]},reviewedScope:{readings:[]},current:()=>{scans++;return sourceLease.current();},reviewedCurrent:()=>reviewed&&p.current()};tokens.set(token,p);
 const own=(x,k)=>!!Object.getOwnPropertyDescriptor(x,k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(x,k),'value'),dense=(a,max)=>Array.isArray(a)&&a.length<=max&&Reflect.ownKeys(a).length===a.length+1&&a.every((_,i)=>own(a,String(i))),equalRefs=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const read=new Function('tokens','proofs','own','dense','equalRefs',extract(reading,'export function readPublicReconstructedBodyReading(', 'export function readPublicReconstructedNativeOwnerGroups(')+extract(reading,'function primaryDocumentCurrent(', '// Native layout supplies')+extract(reading,'export function readPublicReconstructedPrimaryGroups(','// The private original-source receipt')+'return {readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups};')(tokens,proofs,own,dense,equalRefs);
 const primary=()=>read.readPublicReconstructedPrimaryGroups(read.readPublicReconstructedBodyReading(token),{edition,section,sections});
 const technicalTokens=new WeakMap(),primaryMarks=new WeakMap(),technicalToken={},target=Object.freeze({text:'測試'}),members=[unit];
 technicalTokens.set(technicalToken,{ownerPins:new Map(),state:{},groupsByUnit:new Map([[unit,members]]),primaryUnits:new Set(members),primaryCurrent:()=>primary()===group,overridden:()=>false,readings:new Map([[unit,target]])});
 primaryMarks.set(unit,{token:technicalToken,members,readings:[target]});
 const readMark=new Function('tokens','primaryMarks','live',extract(phrases,'export function publicTechnicalPhraseReading(', 'export function publicTechnicalPhraseForSource(')+extract(phrases,'export function readPublicPrimaryBodyReading(', 'export function commitPublicPrimaryBodyReadings(')+'return readPublicPrimaryBodyReading;')(technicalTokens,primaryMarks,()=>true);
 // Exact owner current path calls this primary marker from the cover and
 // its own source check, then re-reads the independently proved groups.
 for(const mode of [false,true]){reviewed=mode;scans=0;assert.equal(readMark(unit),target);assert.equal(readMark(unit),target);assert.equal(primary(),group);assert.equal(scans,mode?9:6);}
});
