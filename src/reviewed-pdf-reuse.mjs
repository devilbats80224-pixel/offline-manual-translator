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
    if(pass.every(Boolean))for(const x of candidates)out.set(x.unit,x.text);
  }
  return out;
}

export function lookupReviewedPdfPage(fileDigest,page,units) {
  const record=Object.hasOwn(scoped,fileDigest)?scoped[fileDigest]:null;
  return matchReviewedGroups(units,record?.[page]);
}

const scoped=Object.freeze({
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
