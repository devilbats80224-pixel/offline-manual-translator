# 公開設備手冊驗收順序

先完成一輪工研院公開名稱盤點（見 [詞庫來源](TERMS.md)），手冊按 **AMAT → ASML → Lam → KLA → TEL**。本表是持續核查的入口，不是所有原廠手冊已找到或已翻譯的保證。每份依 [驗收](ACCEPTANCE.md) 固定原檔指紋，辨認版本及相同檔案，區分拿到檔案、跑完草稿、正式通過。非公開或印有機密標記的內容不進語料；全份原檔與譯本不進 Git。

| 順序 | 來源入口 | 性質與範圍 |
| --- | --- | --- |
| 1. AMAT | [Foamtec 腔室保養公開索引](https://www.foamtecintlwcc.com/resources/vacuum-chamber-pm-procedures/) | 耗材商提供的保養程序，不是應用材料核准 SOP。21 個 AMAT 標示連結不等於 21 種程序，至少有 Quantum 版本重複。Endura Degas 第 3 代 18 頁是首個交付；第 1 代、Endura 蓋板、PVD、Producer、Centura 各另驗。 |
| 1. AMAT | [MIT Endura 5500 SOP](https://web.mit.edu/scholvin/www/mq753/Documents/SOP.endura.pdf)、[亞利桑那大學 P5000 SOP](https://wp.optics.arizona.edu/osccleanroom/wp-content/uploads/sites/66/2025/09/SOP.pdf)、[RIT P5000 TEOS SOP](https://nano-fab.git-pages.rit.edu/lab-user-information/Manuals/P5000_Chamber_A_TEOS.pdf) | 實驗室公開操作文件，不能當通用 OEM 維修規範。 |
| 1. AMAT | [My Applied 原廠入口](https://www.appliedmaterials.com/content/applied-materials/us/en/customer-portal) | 核准帳號才有個別機台文件；不登入、不算公開。 |
| 2. ASML | [RIT PAS 5500 操作手冊](https://nano-fab.git-pages.rit.edu/lab-user-information/Manuals/ASML_PAS_5500_Operations_Manual.pdf)、[Cornell 操作及訓練文件入口](https://www.cnfusers.cornell.edu/node/3) | 機構公開資料，與原廠維修手冊分開。 |
| 3. Lam | [MIT Rainbow SOP](https://web.mit.edu/scholvin/www/mq753/Documents/SOP.rainbow.pdf)、[Stanford Lam Poly 操作文件](https://nanoguide.stanford.edu/guide/docs/operating-instructions/lampoly-operating-instructions)、[Lam 原廠技術詞彙](https://www.lamresearch.com/technical-glossary/) | 文件與原廠詞表用途不同。不把產品型錄冒稱整冊維修手冊。 |
| 4. KLA | [Yale P-7 SOP](https://research.yale.edu/documents/kla-p-7-sop)、[Utah Tencor SOP](https://www.nanofab.utah.edu/wp-content/uploads/2022/12/Tencor-SOP-in-PDF-Format.pdf)、[UIC Tencor P-7 指南](https://ncf.uic.edu/wp-content/uploads/sites/819/2022/04/KLA-Tencor-P7-Stylus-Profiler-Manual.pdf) | 大學公開作業文件。另有一份可從機構網站取得、但封面標機密的 456 頁 P-17／P-7 文件，明確排除，不使用也不發佈。 |
| 5. TEL | [EPFL ACT-8 工具操作指引](https://www.epfl.ch/research/facilities/cmi/equipment/photolithography/tel-cleantrack-act-8/)、[Foamtec LITHIUS 保養應用說明](https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/tel-lithius-cleantrack-pm-eliminate-ipa.pdf)、[Foamtec TEL OXS 保養程序](https://www.foamtecintlwcc.com/wp-content/uploads/2026/06/tel-oxs-sop-by-foamtec-international.pdf) | 分別是實驗室／耗材商資料；ACT-8 規格表另列為規格，不能算操作手冊。 |

新耗材、型號或專用短語：先記該頁原詞、料號與原句功能，查原廠公開資料分辨品牌、材料、動作與設備，確認後加入共用詞和測試；沒有證據時在對照留下原詞，不猜。曾見的錯譯記成最小合成回歸，不從公開原文整批搬進模型提示或程式。
