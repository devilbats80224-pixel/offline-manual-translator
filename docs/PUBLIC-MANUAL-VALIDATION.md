# 公開手冊翻譯、查證與詞庫上線

- **先辨識來源，再引用內容**：記錄來源頁、公開檔的 SHA-256、版本和頁數。對已知公開版本，可擷取必要的詞、句或短段上網查證；這是查詢，不是公開該段。相同檔名、機型或標題不代表另一份手冊也可以外傳。非公開或無法證實公開的原稿、檔名和原文不得送到通用搜尋。
- **用準確版本驗證**：記錄目前正式 Pages 的 commit 與 HTML SHA-256；在全新瀏覽器用相同正式 HTML 啟動、當地選檔，分開記錄文字、圖字、預覽及人工校對的頁數。
- **每份手冊一起處理新增詞條**：記錄詞義、適用機型／製程、來源、頁數和處置。來源和用法對得上才收；查不到或結果衝突時不硬加、不把譯文停住。公開網站只收可重用的獨立譯名、範圍、來源連結及比對資料，不放手冊全文、原頁、整份譯文或私人修訂。
- **上線才算可用**：新增詞至少測同機型會套用、相似機型不會套錯；必須通過正式候選的各平台檢查，然後查回正式網站版本及該詞的實際輸出。完成機翻、通過術語測試與全冊校對是三個不同狀態。

## 已執行案例：Lam 2300 Exelan Flex 氧化物蝕刻石墨電極

[公開來源：Foamtec 應用指引](https://www.foamtecintlwcc.com/wp-content/uploads/2023/09/lam-2300-electrode.pdf)，5 頁，原檔 SHA-256 `1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82`。這是公開供應商指引，不是 Lam 原廠批准的操作流程。以正式站 commit `53593e9daf06360d20941304635d768a7fb86584` 取得 5 頁全新本機初稿，當時沒有該版限定詞庫。另查到 [3M Scotch-Brite 工業用手持研磨墊](https://www.3m.com/3M/en_US/metalworking-us/products/flat-stock/hand-pads/)，核對清潔耗材的名稱及兩張對照圖的意思。

候選包已在相同原檔重新驗過 6 筆詞條，處理機型名、石墨電極及短圖說；石墨電極與同系列的加熱盤保養不共用。此案例不代表整冊的安全條件、步驟與圖字已校對。

### 網頁自行查詢的範圍
公開原稿必須與已查證來源的檔案內容一致。這個版本可將核對不到的短段交給 [Crossref 公開文獻查詢](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)，不等待結果才翻譯；查詢不送檔名、原檔或私人內容，未確認公開的同名檔也不送。查詢只暫時使用選出的原文字，保留的是查詢指紋、公開來源與可利用的對應詞，不是手冊段落。先顯示可能相關文獻；只有能對上獨立查證過的英中術語才寫進本機詞庫，用於同份公開手冊下次翻譯。查不到、逾時或關閉網路都不阻止原流程。此來源不是任意網頁搜尋，也不證明某項原廠零件或操作正確。

### Evidence-backed learning for new vocabulary

The site identifies a candidate from an already verified public PDF, then looks
for independent semiconductor etch evidence in Crossref. The independent
Taiwanese wording comes from the National Academy for Educational Research
(國家教育研究院), 2026, **國家教育研究院-機械工程學術名詞**, catalog record
[15447](https://data.gov.tw/dataset/15447), metadata version 2026-08-12. Data is
used under the [Taiwan Open Government Data License v1.0](https://data.gov.tw/license);
this app filters and normalizes an evidence subset and does not imply agency endorsement.
The exact upstream CSV hash and originating row are included in the derived asset.
`python3 -B scripts/build-naer-maintenance-evidence.py --check` checks the asset
against the official pinned CSV. An upstream revision needs a new reviewed hash.

The dataset is evidence, not a fallback glossary. No candidate wakes the translation
model or changes an instruction. Only a limited set of non-procedural noun families
with exact supporting etch context and a matching literature title can be learned.
A record holds the identifier, scoped English term, approved data row, and bounded
literature evidence, not the user's document text. The same browser can apply it to
another verified PDF only if the same eligible vocabulary and scope actually appear.
A miss, an adjacent meaning, a blocked request, a new browser, or disabled lookup
does not expand technical content. This is not a general search or model training.

### Cornell ASML job-programming guide (verified public version)

- Correct accession is Cornell's 15-page **ASML Job Cheat Sheet 2020**,
  not the separate Cornell operation guide excluded for access information.
  Match download SHA-256 to the vetted original before any lookup.
- Two terms are reviewed only in the documented wafer-layout and lithography
  controls: **Edge Exclusion** (晶圓邊緣排除區) and **Global Alignment** (全域對準).
  Evidence is [Lam Research's Taiwanese reference](https://www.lamresearch.com/zh-hant/product/coronus-product-family/),
  [Taiwan patent TWI873398B](https://patents.google.com/patent/TWI873398B/en),
  and [TW202507438A](https://patents.google.com/patent/TW202507438A/en).
  This neither changes operating values nor marks the manual's full translation reviewed.
- Search remains independent of loading or export. Automatic learning of new
  terms is still restricted to the verified etch vocabulary scope; adding a
  lithography guide to the source registry doesn't extend that learning scope.
