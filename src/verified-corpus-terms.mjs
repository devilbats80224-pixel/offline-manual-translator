// Short, independently reviewed lexical entries. No manual pages or operation recipes.
const groups=[
[
 "cornell-asml-job-cheat-sheet",
 "^ASML Job Cheat Sheet$",
 "https://www.cnfusers.cornell.edu/sites/default/files/Equipment-Resources/ASML%20Job%20Cheat%20Sheet2020.pdf",
 {
  "edge exclusion": "晶圓邊緣排除區",
  "global alignment": "全域對準"
 },
 {
  "sha256": "4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f",
  "pages": {"edge exclusion":[3],"global alignment":[4]}
 }
],
[
 "lam-2300-exelan-graphite-electrode",
 "^LAM 2300 EXELAN FLEX(?: OXIDE ETCH)?$",
 "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-2300-electrode.pdf",
 {
  "lam 2300 exelan flex": "LAM 2300 EXELAN FLEX",
  "graphite electrode": "石墨電極",
  "oxide etch graphite electrode": "氧化物蝕刻用石墨電極",
  "after scotchbrite": "用 Scotch-Brite 清潔後",
  "after diamond scrubpad": "用鑽石研磨墊（Diamond ScrubPAD）清潔後",
  "scotchbrite": "Scotch-Brite"
 },
 {
  "sha256": "1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82",
  "pages": {
   "lam 2300 exelan flex": [
    1
   ],
   "graphite electrode": [
    1,
    2,
    3,
    4,
    5
   ],
   "oxide etch graphite electrode": [
    1,
    2
   ],
   "after scotchbrite": [
    1
   ],
   "after diamond scrubpad": [
    1
   ],
   "scotchbrite": [
    1
   ]
  }
 }
],
[
 "penn-profilm3d-met05-v1",
 "^Filmetrics Profilm3D White Light Interferometer$",
 "https://repository.upenn.edu/handle/20.500.14332/45917",
 {
  "autofocus": "自動對焦",
  "load/unload": "裝載／卸載",
  "scan top": "掃描上限",
  "scan bottom": "掃描下限",
  "emergency stop": "緊急停止",
  "current position": "目前位置",
  "set zero": "設為零點",
  "reset zero": "重設零點",
  "x-y stage": "X–Y 載台",
  "image intensity": "影像強度",
  "reset peak": "重設峰值",
  "starting image": "原始影像",
  "leveled image": "整平後的影像",
  "3-point": "三點整平",
  "facet": "以平面區域整平",
  "line profile orientation": "線段輪廓方向",
  "line width:": "線寬：",
  "step-height result:": "階差高度量測結果：",
  "use independent rectangles": "各自調整兩個矩形"
 },
 {
  "sha256": "6d88b710c3de4b1327916c20fa77e8e26c228ad41bbce28fbdfd8f71cc8fa1da",
  "pages": {
   "autofocus": [
    5,
    6
   ],
   "load/unload": [
    5,
    6
   ],
   "scan top": [
    5,
    6
   ],
   "scan bottom": [
    5,
    6
   ],
   "emergency stop": [
    6
   ],
   "current position": [
    5,
    6
   ],
   "set zero": [
    5,
    6
   ],
   "reset zero": [
    5,
    6
   ],
   "x-y stage": [
    6
   ],
   "image intensity": [
    6
   ],
   "reset peak": [
    6
   ],
   "starting image": [
    7
   ],
   "leveled image": [
    7
   ],
   "3-point": [
    7
   ],
   "facet": [
    7
   ],
   "line profile orientation": [
    7
   ],
   "line width:": [
    7
   ],
   "step-height result:": [
    7
   ],
   "use independent rectangles": [
    8
   ]
  }
 }
],
[
 "utah-tencor-p10",
 "^Tencor Profilometer SOP$",
 "https://www.nanofab.utah.edu/wp-content/uploads/2022/12/Tencor-SOP-in-PDF-Format.pdf",
 {
  "tencor profilometer sop": "Tencor 輪廓儀 SOP",
  "recipe editor": "量測配方編輯器",
  "scan recipe": "掃描配方",
  "scan data": "掃描資料",
  "export data": "匯出資料",
  "man load": "手動裝卸",
  "stylus xy": "觸針 XY 位置",
  "scan length": "掃描長度",
  "stylus force": "觸針施力",
  "range/resolution": "量測範圍／解析度",
  "profile type": "輪廓類型"
 },
 {
  "sha256": "f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793",
  "pages": {
   "tencor profilometer sop": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
   ],
   "recipe editor": [
    2,
    6
   ],
   "scan recipe": [
    1,
    2,
    4
   ],
   "scan data": [
    4,
    6
   ],
   "export data": [
    4
   ],
   "man load": [
    3,
    4,
    5
   ],
   "stylus xy": [
    5
   ],
   "scan length": [
    3,
    5,
    7
   ],
   "stylus force": [
    7
   ],
   "range/resolution": [
    7
   ],
   "profile type": [
    7
   ]
  },
  "compactPdfFields": ["recipe editor","scan recipe","scan data","export data","man load","stylus xy","scan length","stylus force","range/resolution","profile type"],
  "equipmentPage": "https://www.nanofab.utah.edu/wiki/profilometer-tencor-p-10/"
 }
],
[
 "amat-pvd-txz",
 "\\bAMAT\\s+PVD\\s+TxZ(?![A-Z0-9_-])\\b",
 "https://www.foamtecintlwcc.com/wp-content/uploads/2026/06/amat-pvd-txz-sop-by-foamtec-international.pdf",
 {
  "ft1301": "帶蓋清潔桶",
  "ht4754": "UltraSOLV® 海綿墊",
  "ht4536d-10-1": "360 號鑽石研磨墊",
  "ht4580d-10-1": "800 號鑽石研磨墊",
  "ht4580dc3-1": "800 號鑽石研磨盤",
  "ht4580dw-1": "800 號鑽石研磨帶",
  "ht5790s-ehs": "預浸超純水的 MiraSAT™ 無塵擦拭布",
  "ft901": "ErgoSCRUB® 研磨盤手柄",
  "ftpen-1": "ScrubWRIGHT® 研磨筆身",
  "lock-out/tag-out": "上鎖掛牌",
  "chamber body cleaning": "清潔腔體本體",
  "vacuum sealing surfaces": "真空密封面",
  "gas box": "氣體分配盒（Gas Box）",
  "mca heater": "MCA 加熱器",
  "waste disposal": "廢棄物處理"
 },
 {
  "sha256": "80a9dbd7c3b4c7e74c3508572c1fb9231078e355896fdf477b501792a64c307e",
  "pages": {
   "ft1301": [
    1
   ],
   "ht4754": [
    1
   ],
   "ht4536d-10-1": [
    1
   ],
   "ht4580d-10-1": [
    1
   ],
   "ht4580dc3-1": [
    1
   ],
   "ht4580dw-1": [
    1
   ],
   "ht5790s-ehs": [
    2
   ],
   "ft901": [
    2
   ],
   "ftpen-1": [
    2
   ],
   "lock-out/tag-out": [
    2
   ],
   "chamber body cleaning": [
    2
   ],
   "vacuum sealing surfaces": [
    3
   ],
   "gas box": [
    3
   ],
   "mca heater": [
    3
   ],
   "waste disposal": [
    4
   ]
  }
 }
],
 [
  "amat-hdp",
  "\\bAMAT\\s+(?:5200\\s+Centura\\s+)?(?:200\\s*MM\\s+)?HDP\\b",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-hdp-chamber-scrub-pm.pdf",
  {
   "hdp/cvd": "高密度電漿化學氣相沉積（HDP/CVD）",
   "hdp chamber dome": "HDP 腔體圓頂",
   "process residue": "製程殘留物",
   "chamber wall": "腔壁",
   "hazmat bag": "有害物質專用袋",
   "di water": "去離子水",
   "ipa": "異丙醇（IPA）",
   "loose deposition": "鬆動的沉積物",
   "final chamber polish": "腔體最後的細磨",
   "final wipe": "最後一道擦拭",
   "o-ring groove": "O 型環溝槽",
   "pump port": "抽氣口",
   "slit valve": "狹縫閥",
   "spare part": "備品",
   "ht4754": "UltraSOLV® 海綿墊",
   "ht4536d-10-1": "360 號鑽石研磨墊",
   "ht4536d": "360 號鑽石研磨墊",
   "ht4513pd-10-1": "1350 號鑽石研磨墊",
   "ht5790s-25": "MiraWIPES® 無塵擦拭布",
   "ht5790s": "MiraWIPES® 無塵擦拭布"
  },
  {"sha256":"0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a","pages":{"ipa":[1],"final wipe":[1],"hazmat bag":[2]}}
 ],
 [
  "amat-etchers",
  "\\bAMAT[®™*]*\\s+(?:(?:PLASMA\\s+)?ETCHERS?)\\b",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-etch.pdf",
  {
   "vacuum chamber": "真空腔體",
   "esc": "靜電吸盤",
   "pedestal": "基座",
   "ceramic focus ring": "陶瓷聚焦環",
   "baffle": "擋板",
   "di water": "去離子水",
   "ipa / isopropyl alcohol": "異丙醇（IPA）",
   "ht4532a-10": "320 號 UltraSOLV® 研磨墊",
   "ht4580a-10": "800 號 UltraSOLV® 研磨墊",
   "ht4520pa-10": "2000 號 UltraSOLV® 研磨墊",
   "ht4754": "UltraSOLV® 海綿墊",
   "ht4790-5": "UltraSOLV® 無塵布",
   "ht4580d-10": "800 號 UltraSOLV® 鑽石研磨墊",
   "ht174813pd": "研磨頭（ScrubTIP®）",
   "ht179060": "研磨頭（ScrubTIP®）",
   "ht4536d-10": "360 號 UltraSOLV® 鑽石研磨墊"
  }
 ],
 [
  "amat-5500-txz",
  "\\bAMAT\\s+5500\\s+TxZ\\b",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-txz-pm.pdf",
  {
   "process residue": "製程殘留物",
   "di water": "去離子水",
   "ipa": "異丙醇",
   "heater well": "加熱器凹槽",
   "slit valve": "狹縫閥",
   "pump port": "抽氣口",
   "opposing sealing surface": "相對的密封面",
   "showerhead": "噴淋頭",
   "quartz window": "石英視窗",
   "heater chuck": "加熱器承載盤",
   "o-ring groove": "O 型環溝槽",
   "ultrasolv swab": "UltraSOLV 泡棉拭子",
   "ultrasolv sponge": "UltraSOLV 海綿墊",
   "scrubpad": "研磨墊"
  }
 ],
 [
  "lam-4520",
  "\\bLAM\\s+4520\\b(?![\\s–—-]*XLE)",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-4520-oxide-etch.pdf",
  {
   "vacuum chamber": "真空腔體",
   "oxide etch chamber": "氧化物蝕刻腔體",
   "wafer chuck": "晶圓夾盤",
   "process-induced residue": "製程產生的殘留物",
   "deposition": "沉積物",
   "wet clean": "濕式清潔",
   "di water": "去離子水",
   "ipa": "異丙醇（IPA）",
   "chamber wall": "腔壁",
   "final wipe": "最後一道擦拭",
   "tool recovery": "機台恢復運轉",
   "ht4580d": "800 號鑽石研磨墊（ScrubPAD）",
   "ht4790": "UltraSOLV® 擦拭布",
   "ht4754": "UltraSOLV® 海綿墊",
   "ftpen-1": "ScrubWRIGHT™ 研磨筆",
   "ht4580dw-5": "800 號鑽石研磨帶（ScrubBelt®）",
   "ht5790s-5": "MiraWIPES® 無塵擦拭布",
   "ht5790s": "MiraWIPES® 無塵擦拭布"
  },
  {"sha256":"f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677","pages":{"ipa":[1],"tool recovery":[1]}}
 ],
 [
  "lam-9600",
  "\\bLAM\\s+9600\\b(?!\\s*PTX)",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-9600-metal-etch-super-clean-pm.pdf",
  {
   "vacuum chamber": "真空腔體",
   "chamber wall": "腔壁",
   "chamber door": "腔門",
   "pump port": "抽氣口",
   "di water": "去離子水",
   "ipa": "異丙醇（IPA）",
   "deposition": "沉積物",
   "slit valve": "狹縫閥",
   "o-ring groove": "O 型環溝槽",
   "sealing surface": "密封面",
   "ht4754": "UltraSOLV® 海綿墊",
   "ht4528d-10-1": "280 號鑽石研磨墊",
   "ht5790s-25": "MiraWIPES® 無塵擦拭布"
  }
 ],
 [
  "lam-9600-ptx",
  "\\bLAM\\s+9600\\s*PTX\\b",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/metal-etch-chamber-pm.pdf",
  {
   "metal etch chamber": "金屬蝕刻腔室",
   "chamber lid": "腔體上蓋",
   "process-induced residue": "製程產生的殘留物",
   "bare metal": "露出金屬底材",
   "di water": "去離子水",
   "ipa": "異丙醇（IPA）",
   "flaking": "剝落的碎屑",
   "hazmat container": "有害廢棄物收集容器",
   "vacuum sealed surface": "真空密封面",
   "pump-down": "抽真空",
   "final wipe": "最後一道擦拭",
   "ht4754": "UltraSOLV® 海綿墊",
   "ht4528d-10": "280 號鑽石研磨墊",
   "ht4528d": "280 號鑽石研磨墊",
   "ht4580d-10": "800 號鑽石研磨墊",
   "ht4580d": "800 號鑽石研磨墊",
   "ht179028d": "280 號 ScrubTIP® 研磨棒",
   "ht1000": "CleanWIPE® 清潔拭子",
   "ht5790s-25": "MiraWIPE® 無塵擦拭布",
   "ht5790s": "MiraWIPE® 高纖無塵布"
  }
 ],
 [
  "kla-p7",
  "\\b(?:KLA\\s+)?TENCOR\\s+P\\s*[-–]?\\s*7\\b",
  "https://wiki.nanofab.ucsb.edu/wiki/KLA_Tencor_P7_-_Basic_profile_instructions",
  {
   "stylus": "觸針",
   "chuck": "吸盤",
   "stage": "載台",
   "load/unload position": "裝卸位置",
   "manual load": "手動裝載",
   "scan recipe": "掃描配方",
   "scan trace": "掃描曲線",
   "leveling cursor": "調平游標",
   "measurement cursor": "量測游標",
   "st height": "段差高度",
   "export graph": "匯出圖形",
   "automatic calibration": "自動校正"
  }
 ],
 [
  "kla-p7",
  "\\b(?:KLA\\s+)?TENCOR\\s+P\\s*[-–]?\\s*7\\b",
  "https://ncf.uic.edu/wp-content/uploads/sites/819/2022/04/KLA-Tencor-P7-Stylus-Profiler-Manual.pdf",
  {
   "scan recipe": "掃描配方",
   "scan parameter definitions": "掃描參數設定",
   "applied force (mg)": "觸針施力（mg，依原介面）",
   "roughness waviness": "粗糙度／波紋度",
   "man load": "手動裝卸",
   "stage vacuum": "載台真空吸附",
   "focus": "對焦",
   "level": "整平",
   "meas": "量測",
   "calc": "計算",
   "stats": "統計",
   "export graph": "匯出圖表",
   "stylus": "觸針",
   "range/resolution": "量測範圍／解析度"
  }
 ],
 [
  "tel-unity-drm",
  "\\bTEL\\s+UNITY\\s*(?:2|II)\\s*DRM\\b",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/tel-unity-drm-chamber.pdf",
  {
   "electrostatic chuck (esc)": "靜電吸盤（ESC）",
   "anodized aluminum": "陽極處理鋁",
   "polyamide": "聚醯胺",
   "polymer residue": "聚合物殘留",
   "oxide residue": "氧化物殘留",
   "vacuum chamber": "真空腔體",
   "pedestal": "基座",
   "baffle": "擋板",
   "ceramic focus ring": "陶瓷聚焦環",
   "di water": "去離子水",
   "ht4754": "UltraSOLV® 海綿墊",
   "ht4790-5": "UltraSOLV® 無塵擦拭布"
  },
  {sha256:"5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630",pages:{baffle:[3]}}
 ],
 [
  "asml-duv",
  "\\bASML\\s+(?:STEPPER\\s*3\\b|PAS\\s*5500\\b|DUV\\s+STEPPER\\b)",
  "https://wiki.nanofab.ucsb.edu/wiki/ASML_Stepper_3_Standard_Operating_Procedure",
  {
   "deep-uv stepper": "深紫外光步進曝光機",
   "duv photoresist": "深紫外光光阻",
   "barc": "底部抗反射塗層",
   "non-contact chuck": "非接觸式夾盤",
   "reticle": "光罩",
   "reticle pod": "光罩盒",
   "material handler": "搬送系統",
   "wafer cassette": "晶圓盒",
   "batch id": "批次編號",
   "layer id": "層別編號",
   "numerical aperture": "數值孔徑",
   "focus offset": "焦點偏移量",
   "exposure dose": "曝光量",
   "focus-exposure matrix": "焦點－曝光量矩陣",
   "process window": "製程窗口",
   "process tolerance": "製程容差"
  }
 ] ,
 [
  "amat-endura-degas",
  "\\b(?:AMAT|APPLIED\\s+MATERIALS)\\s*ENDURA(?:\\s+PVD)?\\s+DEGAS\\b",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-degas-3rd-gen.pdf",
  {
   "degas heater assembly": "除氣加熱器總成",
   "degas heater lift ring": "除氣加熱器升降環",
   "center hole": "中央孔",
   "ht4500-dgas4": "除氣腔室保養套件",
   "ht9423": "CushionPAD® 緩衝墊",
   "ht4536d-10-1": "360 號鑽石研磨墊",
   "ht4536d": "360 號鑽石研磨墊",
   "ht4536dw-1": "360 號鑽石研磨帶",
   "ftpen-1": "ScrubWRIGHT™ 研磨筆身",
   "ht4754": "UltraSOLV® 海綿墊",
   "ht1732-5": "UltraSOLV® 清潔拭子",
   "ht1732": "UltraSOLV® 清潔拭子",
   "ht1511fc-5": "MiraSWABS® 清潔拭子",
   "ht5790s-25": "MiraWIPES® 無塵擦拭布",
   "ht4790-5": "UltraSOLV® 擦拭布"
  },
  {
   "sha256": "bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67",
   "pages": {
    "degas heater assembly": [
     2,
     3,
     11,
     12,
     18
    ],
    "degas heater lift ring": [
     2,
     14,
     17
    ],
    "center hole": [
     3
    ],
    "ht4500-dgas4": [
     1
    ],
    "ht9423": [
     1,
     2
    ],
    "ht4536d-10-1": [
     1
    ],
    "ht4536d": [
     3,
     8,
     10
    ],
    "ht4536dw-1": [
     1,
     10,
     16
    ],
    "ftpen-1": [
     1,
     10,
     16
    ],
    "ht4754": [
     1,
     3,
     5,
     8
    ],
    "ht1732-5": [
     1
    ],
    "ht1732": [
     3
    ],
    "ht1511fc-5": [
     1
    ],
    "ht5790s-25": [
     1
    ],
    "ht4790-5": [
     1
    ]
   }
  }
 ],
 [
  "amat-p5000-cvd",
  "\\b(?:AMAT|APPLIED\\s+MATERIALS)\\s*P5000\\s+CVD\\b",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-p5000.pdf",
  {
   "nitride passivation layer": "氮化物鈍化層",
   "wet wipe": "濕擦",
   "re-adhesion": "再次附著",
   "final wiping": "最後一道擦拭",
   "ht4536ds-10": "360 號開槽式鑽石研磨墊",
   "ht4536d-10": "360 號鑽石研磨墊",
   "ht4540s-10": "400 號開槽式碳化矽研磨墊",
   "ht4790": "UltraSOLV® 擦拭布",
   "ht5790s": "MiraWIPE® 無塵擦拭布",
   "ht1700": "UltraSOLV® 清潔拭子",
   "ht1701": "UltraSOLV® 清潔拭子"
  },
  {
   "sha256": "055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39",
   "pages": {
    "nitride passivation layer": [
     1
    ],
    "wet wipe": [
     1
    ],
    "re-adhesion": [
     1
    ],
    "final wiping": [
     1
    ],
    "ht4536ds-10": [
     1
    ],
    "ht4536d-10": [
     1
    ],
    "ht4540s-10": [
     1
    ],
    "ht4790": [
     1
    ],
    "ht5790s": [
     1
    ],
    "ht1700": [
     1
    ],
    "ht1701": [
     1
    ]
   }
  }
 ],
 [
  "lam-rainbow-9600-metal-etch",
  "\\bLAM\\s+RAINBOW\\s+9600\\b",
  "https://web.mit.edu/scholvin/www/mq753/Documents/SOP.rainbow.pdf",
  {
   "metal dry etcher": "金屬乾式蝕刻機",
   "single wafer processor": "單片式晶圓處理機台",
   "transfer arm": "傳送手臂",
   "entrance load lock": "入口裝載室",
   "transfer pressure": "傳送壓力",
   "rf power": "射頻電源",
   "exit load lock": "出口裝載室",
   "resist strip": "去光阻",
   "dry surface passivation": "乾式表面鈍化",
   "rinse station": "沖洗站",
   "wet passivation": "濕式鈍化",
   "spin-dried": "離心甩乾",
   "exit storage cassette": "出口晶圓匣",
   "hard alarm": "重大警報",
   "soft alarm": "非重大警報"
  },
  {
   "sha256": "27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b",
   "pages": {
    "metal dry etcher": [
     1
    ],
    "single wafer processor": [
     1
    ],
    "transfer arm": [
     1
    ],
    "entrance load lock": [
     1
    ],
    "transfer pressure": [
     1
    ],
    "rf power": [
     1
    ],
    "exit load lock": [
     1
    ],
    "resist strip": [
     1,
     2
    ],
    "dry surface passivation": [
     1
    ],
    "rinse station": [
     1
    ],
    "wet passivation": [
     1
    ],
    "spin-dried": [
     1
    ],
    "exit storage cassette": [
     1
    ],
    "hard alarm": [
     1
    ],
    "soft alarm": [
     1
    ]
   }
  }
 ],
 [
  "tel-oxs-etch",
  "\\bTEL\\s+OXS\\b",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2026/06/tel-oxs-app-note-by-foamtec-international.pdf",
  {
   "load lock": "裝載室",
   "ht4580d-10-1": "800 號鑽石研磨墊",
   "ht4580dw-1": "800 號鑽石研磨帶",
   "ftpen-1": "ScrubWRIGHT™ 研磨筆身",
   "ht4754": "UltraSOLV® 海綿墊",
   "ht5291k": "黑色 PolyCHECK® 檢查用擦拭布",
   "ht5790s100": "MiraSAT® 預浸異丙醇無塵擦拭布",
   "ht5723b-1": "MiraWIPE® 大型無塵擦拭布"
  },
  {
   "sha256": "74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03",
   "pages": {
    "load lock": [
     7
    ],
    "ht4580d-10-1": [
     1,
     4
    ],
    "ht4580dw-1": [
     1,
     5
    ],
    "ftpen-1": [
     1,
     5
    ],
    "ht4754": [
     1,
     4
    ],
    "ht5291k": [
     6,
     7
    ],
    "ht5790s100": [
     1,
     2,
     6,
     7
    ],
    "ht5723b-1": [
     1,
     2
    ]
   }
  }
 ],
 [
  "tel-oxs-etch",
  "\\bTEL\\s+OXS\\b",
  "https://www.foamtecintlwcc.com/wp-content/uploads/2026/06/tel-oxs-sop-by-foamtec-international.pdf",
  {
   "electrostatic chuck": "靜電吸盤",
   "load lock": "裝載室",
   "loose deposition": "鬆動的沉積物",
   "ht4580d-10-1": "800 號鑽石研磨墊",
   "ht4580dw-1": "800 號鑽石研磨帶",
   "ftpen-1": "ScrubWRIGHT™ 研磨筆身",
   "ht4754": "UltraSOLV® 海綿墊",
   "ht5291k-5": "黑色 PolyCHECK® 檢查用擦拭布",
   "ht5790s100": "MiraSAT® 預浸異丙醇無塵擦拭布",
   "ht5723b-1": "MiraWIPE® 大型無塵擦拭布"
  },
  {
   "sha256": "d206f100d3cb7a3fb0a4dcc83fff9445fd30f68af1dc46c418e5686e5506d3fb",
   "pages": {
    "electrostatic chuck": [
     1
    ],
    "load lock": [
     2
    ],
    "loose deposition": [
     1
    ],
    "ht4580d-10-1": [
     1
    ],
    "ht4580dw-1": [
     1
    ],
    "ftpen-1": [
     1
    ],
    "ht4754": [
     1
    ],
    "ht5291k-5": [
     1
    ],
    "ht5790s100": [
     1
    ],
    "ht5723b-1": [
     1
    ]
   }
  }
 ],
 [
 "amat-cmp-tungsten-oxide",
 "^(?:AMAT CMP )?TUNGSTEN AND OXIDE SLURRY CLEAN$",
 "https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-cmp-tungsten-oxide-cleaning.pdf",
 {
  "tungsten slurry": "鎢研磨液",
  "oxide slurry": "氧化物研磨液",
  "cmp pedestal": "CMP 承座",
  "new polishing pad": "新的拋光墊",
  "cmp polishing head": "CMP 拋光頭",
  "lexan panel": "Lexan 聚碳酸酯面板",
  "ceramic scraper": "陶瓷刮刀",
  "diamond scrubpad": "Diamond ScrubPAD 鑽石研磨墊",
  "scrubclean sponge": "ScrubCLEAN® 海綿",
  "ultrasolv sponge": "UltraSOLV® 海綿",
  "fs206": "FS206 ScrubCLEAN® 海綿",
  "slurry build-up": "堆積的研磨液",
  "scotch-brite residual": "Scotch-Brite 留下的殘屑"
 },
 {
  "sha256": "165a2166ea9a43845734524ad03aeea8474becbdb2cded4d0d540d30cae1e48b",
  "pages": {
   "tungsten slurry": [
    1,
    3
   ],
   "oxide slurry": [
    1,
    4
   ],
   "cmp pedestal": [
    1
   ],
   "new polishing pad": [
    1
   ],
   "cmp polishing head": [
    4
   ],
   "lexan panel": [
    1,
    5
   ],
   "ceramic scraper": [
    1
   ],
   "diamond scrubpad": [
    1,
    2,
    3,
    4
   ],
   "scrubclean sponge": [
    1,
    5
   ],
   "ultrasolv sponge": [
    1
   ],
   "fs206": [
    5
   ],
   "slurry build-up": [
    1,
    3
   ],
   "scotch-brite residual": [
    1,
    2
   ]
  }
 }
]
];

// Exact Foamtec AMAT 5500 TxZ deep-clean edition, public source and local
// page review. Do not add procedure parameters or resolve its conflicted IDs.
const amatTxzDeepCleanEdition='5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931';
const amatTxzDeepCleanTerms={
 'view port':['觀察窗',[1,4]],
 'edges of chamber seal':['腔室密封邊緣',[3]],
 'final wipe':['最後擦拭',[5]],
 'sealing surfaces':['密封面',[5]],
};
// Exact public Foamtec Lam 9600 Metal Etch application note, pp. 1 and 4:
// https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-9600-metal-etch.pdf
// Manufacturer corroborates the base HT174936D grit and tip family:
// https://www.foamtecintlwcc.com/products/vacuum-chamber-cleaning/abrasive-pads-and-accessories/scrubtip/
// The -1 spelling belongs to the source edition. No substitute SKU is inferred.
const lam9600MetalEtchEdition='c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe';
// Exact AMAT Etchers BOM source, public Foamtec source page 1. The printed
// Wipers SKU is a foam wiping product, not a MiraWIPE/general cloth alias.
// Replace only the stale reviewed reading for this bound occurrence.
const amatEtchersWiperEdition='2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8';
function exactAmatEtchersWiper(sections,digest){
 const section=sections?.[0],u=section?.units?.[22],box=u?.boxes?.[0];
 return digest===amatEtchersWiperEdition&&sections.length===3&&section.p===1&&section.view?.rotation===0&&
  u?.text==='\u0083 (4) HT4790-5 UltraSOLV® Wipers'&&u.orig===u.text&&u.boxes.length===1&&
  box?.noOverlay!==true&&[box?.x,box?.y,box?.w,box?.h].every((n,i)=>typeof n==='number'&&Number.isFinite(n)&&Math.round(n*1000)===[72000,260520,194376,13500][i]);
}
// Display-only tags from existing document identities: explicit exposure,
// PVD/CVD, etch, metrology, CMP and cleaning titles/editions. An unspecified
// equipment identity is deliberately unclassified, not guessed from its terms.
const displayProcessByCorpus={
 'cornell-asml-job-cheat-sheet':['黃光'],'asml-duv':['黃光'],
 'penn-profilm3d-met05-v1':['量測'],'utah-tencor-p10':['量測'],'kla-p7':['量測'],
 'amat-pvd-txz':['薄膜'],'amat-endura-degas':['薄膜'],'amat-p5000-cvd':['薄膜'],
 'lam-2300-exelan-graphite-electrode':['蝕刻'],'amat-etchers':['蝕刻'],
 'lam-4520':['蝕刻'],'lam-9600':['蝕刻','清洗'],'lam-9600-ptx':['蝕刻'],
 'lam-rainbow-9600-metal-etch':['蝕刻'],'tel-oxs-etch':['蝕刻'],
 'amat-cmp-tungsten-oxide':['清洗','CMP'],
};
// Read-only display of the existing reviewed source/target pairs. Source
// hashes are intentionally omitted; applicability remains in runtime proofs.
export function reviewedCorpusRelationRows(){
 const rows=groups.flatMap(([id,_heading,url,terms,evidence])=>Object.entries(terms).map(([source,target])=>({source,target,kind:'equipment',context:id.replaceAll('-',' '),url,pages:evidence?.pages?.[source]??[],processes:[...(displayProcessByCorpus[id]??['未分類'])]})));
 for(const [source,[target,pages]] of Object.entries(amatTxzDeepCleanTerms))rows.push({source,target,kind:'equipment',context:'AMAT 5500 TxZ 深度清潔',pages,processes:['清洗']});
 return rows;
}
export const verifiedCorpusTermCount=groups.reduce((n,row)=>n+Object.keys(row[3]).length,0)+Object.keys(amatTxzDeepCleanTerms).length+1;
function reviewedCorpusHeadings(sections){return (sections??[]).slice(0,3).flatMap(s=>(s.units??[]).slice(0,28)).map(x=>String(x.text??'').replace(/[®™*]/gu,'').normalize('NFKC').replace(/\s+/gu,' ').trim());}
export function reviewedCorpusScopeId(sections){
 const headings=reviewedCorpusHeadings(sections);
 const ids=new Set();
 const utahP10Revision=sections?.length===7&&[0,1].every(i=>{
  const h=(sections[i]?.units??[]).slice(0,5).map(u=>String(u.text??'').trim().replace(/\s+/gu,' '));
  return h.includes('Tencor Profilometer SOP')&&h.includes('Page '+(i+1)+' of 7')&&h.includes('Revision 1-051910');
 });
 const cmpCover=(sections?.[0]?.units??[]).slice(0,8).map(u=>String(u.text??'').normalize('NFKC').replace(/\s+/gu,' ').trim());
 const cmpHeading=cmpCover.some((h,i)=>/^AMAT CMP TUNGSTEN AND OXIDE SLURRY CLEAN$/iu.test(h)||
  /^AMAT CMP$/iu.test(h)&&/^TUNGSTEN AND OXIDE SLURRY CLEAN$/iu.test(cmpCover[i+1]??''));
 const cmpGuide=sections?.length===5&&cmpHeading&&
  (sections[4]?.units??[]).some(u=>/\bFS206\s+ScrubCLEAN\b/iu.test(u.text??''));
 const pennCover=(sections?.[0]?.units??[]).slice(0,8).map(u=>String(u.text??'').normalize('NFKC').replace(/\s+/gu,' ').trim());
 const pennProfilmRev=sections?.length===10&&pennCover.includes('Filmetrics Profilm3D White Light Interferometer')&&pennCover.includes('(MET-05)')&&pennCover.includes('Version 1.0.0, Updated 4/19/2023');
 const lamGraphiteHeading=cmpCover.some((h,i)=>/^LAM 2300 EXELAN FLEX$/iu.test(h)&&/^OXIDE ETCH GRAPHITE ELECTRODE$/iu.test(cmpCover[i+1]??''));
 const lamGraphiteEdition=sections?.length===5&&lamGraphiteHeading&&(sections[1].units??[]).slice(0,10).some(u=>/^LAM 2300 EXELAN GRAPHITE ELECTRODE PM PROCEDURE:?$/iu.test(String(u.text??'').normalize('NFKC').trim().replace(/\s+/gu,' ')));
 const cornellPageHas=(index,rule)=>(sections?.[index]?.units??[]).slice(0,18)
  .some(u=>rule.test(String(u.text??'').normalize('NFKC').trim().replace(/\s+/gu,' ')));
 const cornellJobGuide=sections?.length===15&&
  cornellPageHas(0,/^ASML Job Cheat Sheet$/iu)&&cornellPageHas(0,/^Job Definition$/iu)&&
  cornellPageHas(2,/^Wafer Layout$/iu)&&cornellPageHas(2,/^Cell Structure$/iu)&&
  cornellPageHas(3,/^Alignment Definition$/iu)&&cornellPageHas(3,/\bOptical and Global Alignment\b/iu)&&
  cornellPageHas(11,/^Strategy Selection$/iu)&&cornellPageHas(11,/\bReticle Alignment Method\b/iu);
 const reference=/^(?:see also|related(?: equipment| models?)?|other (?:equipment|models?)|compatible with|reference(?: only)?)(?:\b|:)/iu;
 for(const [id,rule] of groups)if((id!=='utah-tencor-p10'||utahP10Revision)&&(id!=='amat-cmp-tungsten-oxide'||cmpGuide)&&(id!=='penn-profilm3d-met05-v1'||pennProfilmRev)&&(id!=='lam-2300-exelan-graphite-electrode'||lamGraphiteEdition)&&(id!=='cornell-asml-job-cheat-sheet'||cornellJobGuide)&&headings.some(h=>h.length<=140&&!reference.test(h)&&
   !(id==='amat-hdp'&&/\b(?!200\s*mm\b)\d{2,4}\s*mm\b/iu.test(h))&&new RegExp(rule,'iu').test(h)))ids.add(id);
 return ids.size===1?[...ids][0]:null;
}
// Reprove a lexical value from its exact independently documented
// corpus edition, page and unique live equipment scope. This is not a
// general glossary match or a permission to publish a target sentence.
// Preserve historical edition records as exact evidence. Only an existing
// reviewed HT SKU's bounded graded abrasive label may change display spelling;
// do not rewrite arbitrary numbers, machine titles, part/serial numbers or
// any unverified user glossary entry.
function reviewedSkuGradeDisplay(key,value){
 if(!/^ht\d[a-z0-9]*(?:-[a-z0-9]+)*$/u.test(key)||typeof value!=='string')return value;
 const m=value.match(/^(\d{2,4}) 號\s*((?:UltraSOLV® |ScrubTIP® )?(?:開槽式)?(?:鑽石|碳化矽|氧化鋁)?研磨(?:墊|盤|帶|頭|棒)(?:（Scrub(?:PAD|Belt®|TIP®)）)?)$/u);
 return m?m[1]+' Grit '+m[2]:value;
}
export function verifiedReviewedCorpusLexicalOccurrence(sections,edition,page,key,value){
 try{
  if(!/^[a-f0-9]{64}$/u.test(edition??'')||!Number.isSafeInteger(page)||page<1||
     typeof key!=='string'||!key.length||typeof value!=='string'||!value.length)return null;
  const id=reviewedCorpusScopeId(sections);if(!id)return null;
  const found=groups.filter(row=>row[0]===id&&row[4]?.sha256===edition&&row[4].pages?.[key]?.includes(page)&&Object.hasOwn(row[3],key)&&(row[3][key]===value||reviewedSkuGradeDisplay(key,row[3][key])===value));
  return found.length===1?id:null;
 }catch{return null;}
}
export function reviewedCorpusTerms(sections,documentDigest){
 const id=reviewedCorpusScopeId(sections);if(!id)return new Map();
 const seen=new Map(),conflicts=new Set();
 for(const [candidate,,,entries] of groups)if(candidate===id){
  for(const [key,rawValue] of Object.entries(entries)){
   const value=reviewedSkuGradeDisplay(key,rawValue);
   if(seen.has(key)&&seen.get(key)!==value)conflicts.add(key);
   else seen.set(key,value);
  }
 }
 for(const k of conflicts)seen.delete(k);
 if(id==='amat-etchers'&&seen.get('ht4790-5')==='UltraSOLV® 無塵布'&&exactAmatEtchersWiper(sections,documentDigest))
  seen.set('ht4790-5','UltraSOLV® 無塵泡棉擦拭片');
 if(id==='amat-5500-txz'&&sections?.length===5&&documentDigest===amatTxzDeepCleanEdition)
  for(const [en,[zh]] of Object.entries(amatTxzDeepCleanTerms))if(!seen.has(en)&&!conflicts.has(en))seen.set(en,zh);
 if(id==='lam-9600'&&sections?.length===6&&documentDigest===lam9600MetalEtchEdition&&
  reviewedCorpusHeadings(sections).some(h=>/^LAM 9600 METAL ETCH(?: PM PROCEDURE:?)?$/iu.test(h))&&
  !seen.has('ht174936d-1')&&!conflicts.has('ht174936d-1'))
  seen.set('ht174936d-1','360 Grit 鑽石研磨頭（ScrubTIP®）');
 return seen;
}


// This is a visual-only choice. The reviewed bilingual text remains in the
// reading view. A new document, page, wording or additional modifier is not
// proof that an English label echoed in parentheses is redundant.
export function verifiedCompactPdfField(source,translated,documentDigest,page){
 if(typeof source!=='string'||typeof translated!=='string'||
    !/^[0-9a-f]{64}$/u.test(documentDigest??'')||!Number.isSafeInteger(page)||page<1)return null;
 const label=source.trim(),key=label.toLowerCase();
 const matches=groups.filter(row=>row[4]?.sha256===documentDigest&&
   row[4].compactPdfFields?.includes(key)&&row[4].pages?.[key]?.includes(page)&&Object.hasOwn(row[3],key));
 if(matches.length!==1)return null;
 const zh=matches[0][3][key];
 return translated===zh+'（'+label+'）'?zh:null;
}
