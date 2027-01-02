// Exact current source-approved printed grit and independently retained full document title. Historical alternatives remain audit-only.
export const currentFo22GritRevision=Object.freeze({
  "edition": "f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04",
  "page": 4,
  "kind": "body",
  "evidenceSHA": "ac058bab63e4e34d78501335d6428829ff8498511ef81c5580436f05d12374a7",
  "pairOrdinal": 815,
  "ordinal": 5,
  "sourceSHA": "2243ab45381a135f9bd8dee17625ed2e2280f23e0bcdbd5a0397ed6904ac592c",
  "priorTargetSHA": "677d8079c9ef8640e69ad1b822bb43b61e2a7b76a9e09915ab9c3ddeb1a5ee8d",
  "priorEvidenceSHA": "9f129d98747f47368f6cd04a1c61f9844fbe9a6c77826e81f77365231352ef04",
  "targetSHA": "dc2c33a0cca9c989f8b43b9f3cc91ffaae1b9d1b58339a8fbca14ea81666fee4",
  "translation": "HT4528D 280 Grit 鑽石研磨墊（Diamond ScrubPAD）開始沾到沉積物時，把研磨墊在沾濕的無塵清潔海綿（UltraSOLV® Sponge）表面拉過，把墊上的沉積物留在海綿上（見圖 6、7、8）。",
  "role": "fo22-source-printed-280-grit-current-projection",
  "actualNormalizedTargetSHA": "b73ed06d6b7fc37c55abf2773c2906df2fab53a54588d9d0a29cb72645693002",
  "sourceOnly": true,
  "paintAuthority": false,
  "saveAuthority": false,
  "automaticStore": false
});
export const currentUtahFullTitleRecovery=Object.freeze({
  "canonicalPairOrdinal": 2183,
  "retiredDuplicatePairOrdinal": 3619,
  "sourceSHA": "bf712241bb07272e0cbcc21799d3b790ac5216f752c0e4cf27f0b13b1554a070",
  "targetSHA": "9b98a413af31c1de50f1d8fd688fd82353418de945917660c775020dd7e1c366",
  "retiredTargetSHA": "5d668cbbf94b33075fc4d99d33b33ca06021b539b51e1e7cb0a3144ac7ae3cdc",
  "canonicalSourceKey": "8b37a798be726ffe64ef3bf8670effff96847b4ffd83ce03dc22fd5687c560fc",
  "edition": "f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793",
  "origins": [
    {
      "edition": "f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793",
      "page": 4,
      "kind": "body",
      "evidenceSHA": "1e4f2d80095346c640a395481b0330b85e16070bb26069b4010e4ffbf2097d37"
    },
    {
      "edition": "f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793",
      "page": 3,
      "kind": "body",
      "evidenceSHA": "9c7a373565b36aa78ae4bfbafcca05b6e4eda621a60affe1120a99d5e3b3d3ee"
    },
    {
      "edition": "f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793",
      "page": 5,
      "kind": "body",
      "evidenceSHA": "c1065684504e80ae4a06eed99bee89929cd5f6957695d1602744642842edcc21"
    },
    {
      "edition": "f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793",
      "page": 6,
      "kind": "body",
      "evidenceSHA": "f02abd2618c82e960c589d6ec951061a531b7b77fc6a9b62cf13ae2c163237b7"
    },
    {
      "edition": "f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793",
      "page": 7,
      "kind": "body",
      "evidenceSHA": "9a0f6d712c68356bb201cae6a10a09d8b9c1d9a60a29db437c77c839a0820526"
    },
    {
      "edition": "f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793",
      "page": 1,
      "kind": "body",
      "evidenceSHA": "ffbb9aa9d930f25862956ba2061802d8b57fc88ad5cc5311ef290eb083e9bf82"
    },
    {
      "edition": "f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793",
      "page": 2,
      "kind": "body",
      "evidenceSHA": "94ed385b771466525691a2aadd578f69c3e750e53fb929f2a4f4cf1195d8854d"
    }
  ],
  "retiredOrigin": {
    "edition": "f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793",
    "page": 1,
    "kind": "body",
    "evidenceSHA": "ffbb9aa9d930f25862956ba2061802d8b57fc88ad5cc5311ef290eb083e9bf82"
  },
  "actualNormalizedTargetSHA": "7042334015d7fa5d690a7698c707a5539218d75e6c197170a51ef2f34d62ac79",
  "sourceOnly": true,
  "paintAuthority": false,
  "saveAuthority": false,
  "automaticStore": false
});

// The full title was independently reviewed at all seven original pages;
// the competing shorter row has the very same p1 origin. Only that exact
// duplicate is retired. An unrecognized/changed pair remains ambiguous.
export function currentUtahDuplicateTitleProof(pack){
 const r=currentUtahFullTitleRecovery,a=pack?.pairs?.[r.canonicalPairOrdinal],old=pack?.pairs?.[r.retiredDuplicatePairOrdinal],same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 return !!a&&!!old&&a.sourceSHA===r.sourceSHA&&a.targetSHA===r.targetSHA&&a.translation==='Tencor 輪廓儀操作規程（Profilometer SOP）'&&same(a.origins,r.origins)&&old.sourceSHA===r.sourceSHA&&old.targetSHA===r.retiredTargetSHA&&old.translation==='Tencor 輪廓儀操作規程（SOP）'&&same(old.origins,[r.retiredOrigin])&&a.origins.some(o=>same(o,r.retiredOrigin));
}
