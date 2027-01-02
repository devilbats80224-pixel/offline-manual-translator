import test from 'node:test';import assert from 'node:assert/strict';
import {projectCurrentExactRetainedOperationalCorrection as correct} from '../src/current-exact-retained-operational-correction.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
const rows=[
  [
    "foamtec-19",
    7,
    5,
    "Ensure to effectively wipe down the entire buffer region using the Foamtec HT5790S MiraWIPES®",
    "務必使用 Foamtec HT5790S MiraWIPES® 高纖無塵布，有效擦拭整個 Buffer 區域。",
    "務必使用豐美國際 HT5790S MiraWIPES® 高纖無塵布，有效擦拭整個緩衝區。",
    "buffer|foamtec|MiraWIPES"
  ],
  [
    "foamtec-19",
    7,
    7,
    "When entire buffer PM is completed and just before the buffer lid is closed, perform one last FINAL WIPE of all critical areas and vacuum sealing surfaces with the HT5790S MiraWIPES®",
    "Buffer 全部 PM 完成後，在關閉 Buffer 上蓋前，使用 HT5790S MiraWIPES® 高纖無塵布對所有關鍵區域及真空密封表面進行最後一次擦拭。",
    "緩衝腔全部保養完成後，在關閉緩衝腔上蓋前，使用 HT5790S MiraWIPES® 高纖無塵布對所有關鍵區域及真空密封表面進行最後一次擦拭。",
    "buffer|MiraWIPES"
  ],
  [
    "foamtec-24",
    2,
    10,
    "Take 140 Grit Diamond ScrubPAD and moisten with DI water",
    "取 140 號鑽石研磨墊，用去離子水沾濕。",
    "取 140 Grit 鑽石研磨墊，用去離子水沾濕。",
    "grit|ScrubPAD"
  ],
  [
    "foamtec-24",
    2,
    14,
    "Fig 2 & 3: 140 Grit Diamond ScrubPAD cleaning off top of electrode",
    "圖 2、3：用 140 號鑽石研磨墊清潔電極上表面。",
    "圖 2、3：用 140 Grit 鑽石研磨墊清潔電極上表面。",
    "grit|ScrubPAD"
  ],
  [
    "foamtec-03",
    9,
    2,
    "PM PROCEDURE USING FOAMTEC'S PM KIT (CONT’D):",
    "使用 FOAMTEC 保養套件的保養程序（續）：",
    "使用豐美國際保養套件的保養程序（續）：",
    "foamtec|PM kit"
  ]
];
test('actual three retained source corrections preserve roles, model titles, source and target custody',()=>{
 for(const [id,p,i,s,old,want,key] of rows){assert.equal(correct(s,old),want,id+' '+p+':'+i);assert.equal(projectRequiredTerminology(s,old),want);assert.equal(correct(s+' X',old),old);assert.equal(correct(s,old+' X'),old+' X');assert.equal(correct(s,old,{userKeys:new Set([key.split('|')[0]])}),old);}
 const model='AMAT WXP BUFFER ANNUAL PM PROCEDURE (CONT’D):',title='AMAT WXP BUFFER 年度預防保養程序（續）：';assert.equal(correct(model,title),title);assert.equal(projectRequiredTerminology(model,title),title);
});
