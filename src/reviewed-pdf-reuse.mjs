import {refreshReviewedScopedMaterial} from './pdf-native-scoped-literals.mjs';

// Read-only built-ins for individually reviewed passages in exact source PDFs.
// Case, punctuation, brands, quantities and clauses are never discarded. The
// PDF digest and every unit in a group must still match before any unit is used.
export async function reviewedUnitDigest(value) {
  if(!globalThis.crypto?.subtle)return null;
  const bytes=new TextEncoder().encode(value.normalize('NFC').replace(/\s+/gu,' ').trim());
  const hash=await globalThis.crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
}

export async function matchReviewedGroups(units,groups) {
  const out=new Map();
  if(!groups?.length||!globalThis.crypto?.subtle)return out;
  for(const group of groups){
    const candidates=group.map(([index,digest,text])=>({unit:units[index],digest,text}));
    if(candidates.some(x=>!x.unit||typeof x.unit.text!=='string'))continue;
    const pass=await Promise.all(candidates.map(async x=>(await reviewedUnitDigest(x.unit.text))===x.digest));
    if(!pass.every(Boolean))continue;
    const current=candidates.map(x=>refreshReviewedScopedMaterial(x.unit.text,x.text));
    if(current.every(text=>text!==null))for(const [index,x] of candidates.entries())out.set(x.unit,current[index]);
  }
  return out;
}

// Negative catalogue membership is a deterministic miss, not a proof that
// the source needs no translation. Keep membership and lookup on the same
// lexical module-owned table; this is not a file-name or normalized alias.
function reviewedGroupsForPage(fileDigest,page){
  if(typeof fileDigest!=='string'||!Object.hasOwn(scoped,fileDigest)||
     (typeof page!=='number'&&typeof page!=='string'))return null;
  const record=scoped[fileDigest];
  return Object.hasOwn(record,page)?record[page]:null;
}
export function hasReviewedPdfPage(fileDigest,page){
  const groups=reviewedGroupsForPage(fileDigest,page);
  return Array.isArray(groups)&&groups.length>0;
}
// Expose existing completed group membership for the read-only residual queue.
// No new entry, store authority, or change to existing runtime lookup.
export async function reviewedPdfCompleteGroups(fileDigest,page,units){
 const groups=reviewedGroupsForPage(fileDigest,page)??[],out=[];
 for(const group of groups){
  const matches=await matchReviewedGroups(units,[group]);
  out.push({indices:group.map(([index])=>index),matched:matches.size===group.length?group.map(([index])=>({index,target:matches.get(units[index])})):null});
 }
 return out;
}
export function lookupReviewedPdfPage(fileDigest,page,units) {
  return matchReviewedGroups(units,reviewedGroupsForPage(fileDigest,page));
}

const scoped=Object.freeze({
  // 200MM DPS selected confirmed passages; never transfers between editions.
  "4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61": {
  "1": [
    [
      [
        7,
        "29f3d46263a9eda92d843b58d7f5b4910449a6ae778623b0d95f0bbe7425919e",
        "有效率地完成 AMAT DPS® 腔體的預防保養，省去零件委外"
      ],
      [
        8,
        "4cf92b13f89de3112266447945c0060df2426c77913e15a96f2450d5e1e1343e",
        "清潔，藉此大幅降低每次保養成本。"
      ]
    ],
    [
      [
        5,
        "b38e1fa11e1f743f6f3d73a390f1b993781545a38861fb306435dee3e4039218",
        "AMAT DPS®* 200MM 腔體刷洗"
      ]
    ],
    [
      [
        12,
        "ba480155c4b5a5d7ada346b1f29e515e03cd4e61f000136f1664d55deff23514",
        "AMAT 金屬蝕刻　金屬蝕刻沉積物　DPS® 腔體"
      ]
    ],
    [
      [
        14,
        "a9c88707cdd1bc31204428fdff7dd1ce8456779fe6d660e168c1e8d3f85ade8e",
        "從蝕刻機拆下 DPS® 腔體，換上乾淨的 DPS® 腔體。用去離子水及異丙醇（IPA），以 15 至 20 張擦拭布擦拭蝕刻腔室下部和 ASP 腔室。"
      ]
    ],
    [
      [
        17,
        "953b90f328ceab251d2d577fda116424576e163a7580cd1e7d5e6a2b839e0962",
        "問題：DPS 腔體須送往廠外，委由零件清潔廠商清洗。"
      ]
    ],
    [
      [
        19,
        "a9c88707cdd1bc31204428fdff7dd1ce8456779fe6d660e168c1e8d3f85ade8e",
        "從蝕刻機拆下 DPS® 腔體，換上乾淨的 DPS® 腔體。用去離子水及異丙醇（IPA），以 15 至 20 張擦拭布擦拭蝕刻腔室下部和 ASP 腔室。"
      ]
    ],
    [
      [
        22,
        "5451d0d4940acad4cf80e987cf31f2d8e05bae4c4f389e44a054131e5d6dfe44",
        "解決方式：由客戶在廠內採用 Foamtec International 的保養方式清潔 DPS 腔體，節省成本。"
      ]
    ],
    [
      [
        24,
        "ffe02f2f1aec87af3965dfac78d7f939aefa1de843b7e1f15d70c32605039b2a",
        "AMAT DPS® 200MM 腔體預防保養套件"
      ]
    ],
    [
      [
        26,
        "d3bcc2530779d36b1fb935c0e11646700e1cd71ab57ff4eff5b2cff912ec35c6",
        "• (2) HT4754 UltraSOLV® 海綿"
      ]
    ],
    [
      [
        28,
        "ee1681d455993d9f6609aeb6220fc0f189e95d685383f70dc4853d618dce7be4",
        "• (1) HT179080D-1 800 號鑽石研磨頭（ScrubTIP®）"
      ]
    ],
    [
      [
        29,
        "65ee4b140a0000dd5ee897915c3ee03db8130755e4e8dc80244c8d724e07f63f",
        "• (2) HT5790S-5 MiraWIPE® 擦拭布 (10pc)"
      ]
    ],
    [
      [
        30,
        "ed2a6de53dbc3075781cab13de010faeb86999a7cacb13e59d04f3c4a3a508f9",
        "• (2) HT1501FC-5 MiraSWAB® 擦拭棒 (10pc)"
      ]
    ]
  ],
  "2": [
    [
      [
        2,
        "fea8eca3ab3d3d8a5133644d97b8669284a453e1b89aaa18726e8476496fc1aa",
        "AMAT DPS®* 200MM 腔體刷洗預防保養流程："
      ]
    ],
    [
      [
        5,
        "ccc21111e1bca287a36a5eaef4edf24b6969b3204d35a10d11dfe6bd961b47a8",
        "按照正確程序與安全規範，把 AMAT DPS® 腔體從蝕刻機拆下，備妥後再做濕式清潔。"
      ]
    ],
    [
      [
        7,
        "ae6b7347166e2a66e4e14fc80dc958d5ad10603ca045d90930b4b91518efd548",
        "必要時，用廠內核准的吸塵器先吸除 DPS® 腔體內過多的剝落碎屑，再做濕式清潔。"
      ]
    ],
    [
      [
        9,
        "06736fefd0bd5562e1103747f5355bf97115cdf4c04c0b3a7902a8f38f882ccc",
        "將去離子水倒入小容器，裝到 1/3 滿，再放在 DPS® 腔體旁（見圖 1）。"
      ]
    ],
    [
      [
        11,
        "76865f67c0cec2c9af3d4b30134f9b14147fc8e349e0a9bb1cb4be1343472ae9",
        "把 HT4754 UltraSOLV® 海綿放進裝有去離子水的容器裡，將海綿沾濕。"
      ]
    ],
    [
      [
        13,
        "84f42d23d7a076a61170c2c77fe85b97c35d944a0a144e5317c5cfb9a774f7e2",
        "用沾濕的 UltraSOLV® 海綿開始擦除 DPS® 腔體內壁的沉積物（見圖 2、3）。"
      ]
    ],
    [
      [
        14,
        "3bdc536ce473cc34655184ea621c7008b311eaeb7203287eac75c9bd1f8adb2d",
        "圖 1：準備清潔腔體時使用的 Foamtec International 產品"
      ]
    ],
    [
      [
        15,
        "ae8e6bb5394b9f41c3cedd3b07513a7165144dfe94a9e5c2083b9aca31ddb103",
        "圖 2、3：用沾濕的 UltraSOLV® 海綿擦除 DPS® 腔體的沉積物"
      ]
    ]
  ],
  "3": [
    [
      [
        2,
        "fea8eca3ab3d3d8a5133644d97b8669284a453e1b89aaa18726e8476496fc1aa",
        "AMAT DPS®* 200MM 腔體刷洗預防保養流程："
      ]
    ],
    [
      [
        4,
        "2e49e54b1d78837ca87141bff72a36718dbb2264333f749d8d84b12d63e5e77d",
        "要持續用去離子水沖洗 UltraSOLV® 海綿，把海綿上的沉積物沖掉（見圖 4、5）。"
      ]
    ],
    [
      [
        6,
        "34cf645007dfca7fb160a8dc383a15e73f5b351492a9a2da937c90210be4042b",
        "繼續用微濕的 UltraSOLV® 海綿擦拭 DPS® 腔體，視需要沖洗海綿。保持海綿濕潤，讓去離子水與腔體上的沉積物反應，使沉積物較容易去除。"
      ]
    ],
    [
      [
        8,
        "fce735d081fa8a70918a5ead5cd6dd86675de9a0695b7b398120875a26d7b3f5",
        "持續擦拭 DPS® 腔體 30 至 45 分鐘，或直到腔體各處較厚的沉積物全部清除。"
      ]
    ],
    [
      [
        10,
        "ac8f7771f4de71d504f7406c6222c3720551e7dc2242cbdb81c87e293a8cc06c",
        "將受污染的去離子水倒入核准的排水口，並在容器內重新裝入乾淨的去離子水。"
      ]
    ],
    [
      [
        12,
        "f36d56ecba6df86cea4f1cb118af0f4ddcfa682a61f48e4d09a2c1649bc84256",
        "把第 2 塊 UltraSOLV® 海綿與其中 1 塊 800 號鑽石研磨墊（ScrubPAD）放進去離子水容器（見圖 6）。"
      ]
    ],
    [
      [
        13,
        "2e6711d47631e918742bcebdd34e857ee4915babcf73ae9f88b10f97467b0bd1",
        "圖 4、5：用去離子水沖洗 UltraSOLV® 海綿"
      ]
    ],
    [
      [
        14,
        "c53584e4d186bd23d5182eed071dc27f258a7851f924d8b2a819d0d49d5ec075",
        "圖 6：將 UltraSOLV® 海綿和鑽石研磨墊（ScrubPAD）放入乾淨的去離子水"
      ]
    ]
  ],
  "4": [
    [
      [
        2,
        "fea8eca3ab3d3d8a5133644d97b8669284a453e1b89aaa18726e8476496fc1aa",
        "AMAT DPS®* 200MM 腔體刷洗預防保養流程："
      ]
    ],
    [
      [
        4,
        "7041348a540719d2b7962c5f03e4ee41abe0f46b5a2b7ab26e7ae75a7ddbdd22",
        "用沾濕的 800 號鑽石研磨墊（ScrubPAD）刷洗 DPS® 腔體內壁，清除剩下的沉積物（見圖 7）。"
      ]
    ],
    [
      [
        6,
        "7e9115a78a28acb98f912e3a5e281824cb6becc92c913d57e7e01a725084311c",
        "腔體內壁的沉積物開始鬆脫時，用沾濕的 UltraSOLV® 海綿把鬆脫的沉積物擦掉。"
      ]
    ],
    [
      [
        10,
        "b7037c7332132b40a5ab7b5b6697389024180a102c31dbacbc6bc76369bf67e8",
        "圖 10：把研磨墊（ScrubPAD）沿 UltraSOLV® 海綿表面拉過"
      ]
    ],
    [
      [
        11,
        "f672fd9920be63edc3d56e42182a371a662d37a8e9142af375fbec7ee9ae637f",
        "圖 7：用鑽石研磨墊（ScrubPAD）刷掉 DPS 腔體內剩餘的沉積物"
      ]
    ],
    [
      [
        12,
        "a1de0c2875b44c179524d66ceed526eab861ae70e71df75c261682fcd3a31adb",
        "圖 8：用 UltraSOLV® 海綿擦掉 DPS® 腔體上已鬆脫的沉積物"
      ]
    ]
  ],
  "5": [
    [
      [
        2,
        "fea8eca3ab3d3d8a5133644d97b8669284a453e1b89aaa18726e8476496fc1aa",
        "AMAT DPS®* 200MM 腔體刷洗預防保養流程："
      ]
    ],
    [
      [
        6,
        "0ac3e05411dc1c3840e640863ae808306c3cbc5774d1ad9ffad87e13209747e2",
        "重複步驟 11 - 14，刷洗 DPS® 腔體其餘區域。視需要沖洗 UltraSOLV® 海綿，並清掉 800 號鑽石研磨墊（ScrubPAD）上沾到的沉積物。"
      ]
    ],
    [
      [
        8,
        "da2726b93dd94085e37e8af7a1e2511b184a32b039a8e539ff04813b84f2b07b",
        "刷洗 20 – 30 分鐘後，取第 2 塊 800 號鑽石研磨墊（ScrubPAD），用上述做法刷洗 DPS® 腔體其餘區域，特別清理沉積物可能堆得較厚的位置（見圖 14）。"
      ]
    ],
    [
      [
        10,
        "ad8094ed5217cb720b026131a689c35ef90614d8dfedcb887cf4b8dd9cd13832",
        "務必拆下 DPS® 腔體四周轉角的檢修蓋板（見圖 15）。"
      ]
    ],
    [
      [
        13,
        "46fc6d2d597a74c6d2952bba26ac2dfaea9f2449874c74ff828ab24ec5cbd1dd",
        "圖 15：拆下 DPS® 腔體四周的檢修蓋板"
      ]
    ],
    [
      [
        14,
        "3bcbd0091ed600f8958f088c2604d5c19dee39d4856399931bc4cd7445f6ac22",
        "圖 14：刷除 DPS® 腔體內剩餘的沉積物"
      ]
    ]
  ],
  "6": [
    [
      [
        2,
        "fea8eca3ab3d3d8a5133644d97b8669284a453e1b89aaa18726e8476496fc1aa",
        "AMAT DPS®* 200MM 腔體刷洗預防保養流程："
      ]
    ],
    [
      [
        4,
        "ed028131e0a6dca45c881bbd6c45c8b073b0463c643962d95f32dc36dfd077ca",
        "把 800 號鑽石研磨墊（ScrubPAD）捲起，伸進 DPS® 腔體四周的孔洞。邊轉動研磨墊，邊來回拉動，把孔內累積的沉積物清掉（見圖 16）。"
      ]
    ],
    [
      [
        6,
        "215a8ce3d3c2e4101a6c5fb47dc07b8e2bafd434c50b0650ad1c0c98b319d509",
        "如果孔內還有沉積物，把 800 號鑽石研磨頭（ScrubTIP®）伸入孔內刷掉（見圖 17）。"
      ]
    ],
    [
      [
        8,
        "bf07ca7579a5f2b8ac14ac9e826ab07ef2346577d89b703d5f9a833cc1317d12",
        "要做 DPS 腔體最後擦拭前，先取一張 HT5790S MiraWIPE® 擦拭布，用去離子水浸透。"
      ]
    ],
    [
      [
        10,
        "644eaa8f802a024a6dcdfcc5c593cca66b00f30df4484ee19148b681f72830c3",
        "用浸透去離子水的 MiraWIPE® 擦拭布把整個 DPS® 腔體擦過一遍，包含全部內壁，以及腔體外側、頂部和底部（見圖 18、19）。"
      ]
    ],
    [
      [
        11,
        "c3fe5a9344145e0c216485de881b759b0105060c5c8082dad0d734c1f61b1dfa",
        "圖 16：用捲起的鑽石研磨墊（ScrubPAD）清除 DPS® 腔體各孔內的沉積物"
      ]
    ],
    [
      [
        12,
        "015245bd50b9f6e18b5641e0683857176d6ff4c3ad0067d3ad01bb419449214e",
        "圖 17：用 800 號鑽石研磨頭（ScrubTIP®）刷掉 DPS® 各孔內的沉積物"
      ]
    ],
    [
      [
        13,
        "2bceaf1d4cf48456dcbec7ef2493647151e5c077906bf422a7a22f5d61c1a092",
        "圖 18、19：用浸透去離子水的 MiraWIPE® 擦拭布擦拭整個 DPS® 腔體"
      ]
    ]
  ],
  "7": [
    [
      [
        7,
        "4be39350f8c552a26e35f9adfdf4c3181ba6cf77cc0f758753741c6ea59309a0",
        "原文強調：最後擦拭時使用 HT5790S MiraWIPES®，是有效去除"
      ],
      [
        8,
        "8b557294961cf6b6448e37e74a7202d6053c3f399da58656926679d59e71e02f",
        "DPS® 腔體內微粒缺陷的關鍵步驟。"
      ]
    ],
    [
      [
        2,
        "fea8eca3ab3d3d8a5133644d97b8669284a453e1b89aaa18726e8476496fc1aa",
        "AMAT DPS®* 200MM 腔體刷洗預防保養流程："
      ]
    ],
    [
      [
        4,
        "951b153910b597aa33ceea7e0af455e31f6eb2988a84bb1271259ced1f683fcd",
        "再取一張 MiraWIPE® 擦拭布，用異丙醇（IPA）浸透，再用這張布重複步驟 21。"
      ]
    ],
    [
      [
        10,
        "4d090c6a61018eb5ec263dcc5e0be2587e1feef23b6457294540fb02f7a72716",
        "如下圖，Foamtec 的 MiraWIPE® 比廠內標準擦拭布更能去除關鍵表面的沉積物。原文將最後擦拭列為保養最關鍵的一步（見圖 20a、20b）。"
      ]
    ],
    [
      [
        12,
        "7c8866a2bd3442ecf965a165315fa330eb9f837cae3eb23bf04896938952d068",
        "圖 20b：用現行廠內擦拭布擦完整個腔體後，再用 HT5790S MiraWIPES® 擦到的微粒"
      ]
    ],
    [
      [
        13,
        "9e6fb1e0590da6e6cf3782df5db34425867aa41c887e9a06ffa87ca779820ca4",
        "原文指出：使用 MiraWIPES® 是減少缺陷及改善機台恢復的關鍵步驟。"
      ]
    ],
    [
      [
        17,
        "29546dd1a9b1b3d0f15485b5f2b02f0dcd32ae31641c8ffca6b6cf66f2fc8010",
        "用異丙醇（IPA）浸透 HT5790S MiraWIPE® 擦拭布，擦拭 DPS® 腔體的所有區域。"
      ]
    ],
    [
      [
        15,
        "4b77c31e4fb36ca1d17b2ec4c3a25157b1e6ec302786526091d4d7ce3f5c3657",
        "最後擦拭前，務必先換上一副新手套。"
      ]
    ]
  ],
  "8": [
    [
      [
        2,
        "fea8eca3ab3d3d8a5133644d97b8669284a453e1b89aaa18726e8476496fc1aa",
        "AMAT DPS®* 200MM 腔體刷洗預防保養流程："
      ]
    ],
    [
      [
        4,
        "bab2e9cf888749dcbd078ee2d0002dfbd0ab0c2c2e92d9aa73a5379798c1b5ce",
        "用浸透異丙醇（IPA）的 HT1511FC MiraSWABS® 擦拭棒擦遍不易觸及的區域，包含 DPS® 腔體所有 O 型環周圍（見圖 21）。"
      ]
    ],
    [
      [
        5,
        "711e6aa7cd7cc7756c4c289ccf26c68e2a072823aca1a469de7c382560ce13f0",
        "圖 21：用 MiraSWAB® 擦拭棒清潔 DPS® 腔體的 O 型環區域"
      ]
    ],
    [
      [
        7,
        "07be112128e92d50ed275229b6a57d10b500ae0e997f442735d30bdd96c8b198",
        "如果現場有烘箱且時間允許，將 DPS® 腔體放入烘箱 4 至 6 小時，再裝回 AMAT Centura®* 蝕刻機。"
      ]
    ]
  ]
},
  "d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3": {
    "3": [
      [
        [
          5,
          "bd94a0de77b60520012bd69f977638ee9a255c9f7cb0298c779c4a6d1277b98f",
          "也可以把研磨墊（ScrubPAD）沿同一方向拉過 UltraSOLV® 海綿墊，把研磨墊上沾到的沉積物清掉（見圖 3、4、5）。"
        ]
      ]
    ]
  },
  "5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630": {
    "2": [
      [
        [
          6,
          "2e17d27a77cbb6b364df9f39674891e4fcaff312e6fafc897e0f0e7c9e94efe3",
          "先用吸塵器把腔體吸過，再用微濕的 HT4754 UltraSOLV® 海綿墊擦拭腔體，去掉沒有黏牢的殘留物。"
        ]
      ]
    ]
  },
  // UIC P7 page 1 calls this mg setting “Pressure”; page 2 calls it
  // applied force. KLA source: KLA_AppNote_Stylus_Sensor_Technology-1.pdf.
  // Only the complete exact specification in this edition is corrected.
  "1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51": {
    "1": [
      [
        [4, "c69ceaa3e680a2583c2437965112174a8b59a0fac7f8e1faf6ac494f8d1b5eb4",
          "• 取樣率：1 – 2000 Hz • 掃描速度：2 – 25000 μm/sec • 觸針施力：0.5 – 2 mg（原文標為 Pressure）"]
      ]
    ],
    "5": [
      [
        [
          3,
          "80425086de6b3729627cf976e5b6c7ad655388c0bb9d92ccaa5d591ee01aaf78",
          "23. 要調零並把曲線調平，點 Level（整平），再拖曳曲線圖上方的兩個標記，"
        ],
        [
          4,
          "a5cb9d388c29cb77dfee5246b33898022c091eef5a66a1f3a43c949a04501b65",
          "分別對準兩塊同高度區域；必要時拉寬標記範圍，"
        ],
        [
          5,
          "eb4aef2f2b738901d61e6432cde18c1951607e4a69ae08fde15c08ea5b9fdac3",
          "最後再點一次 Level。"
        ]
      ],
      [
        [
          6,
          "5b27fb235fe550a7d64cf7059c8c718fd3fd372b6f2274d73d29d0faada9b20e",
          "24. 要量階差高度，調整 Meas（量測）的兩個標記：一個對準台階底部，"
        ],
        [
          7,
          "e5520aad17dd8e52695dc3a1ae16d77895c2b07cf1d3fef1e7de36434943391b",
          "另一個對準台階頂部；有需要就拉寬標記範圍。"
        ],
        [
          8,
          "1e655d5a076209508feaae5a962c06b1d91fe1e2a5452e150867f6eed3b8e33d",
          "量到的階差高度會顯示在介面左側。"
        ]
      ]
    ]
  }
});
