# 每份手冊都用來改進共用翻譯器

默認只選檔一次，網頁自行辨別格式、正文與可辨識圖區，再用內文區分術語。不得先拆頁、切詞庫或手補譯文才算一鍵驗收。

## 每份文件的驗收回合

1. 固定來源網址、原檔 SHA-256、候選程式版本、輸入類型、總頁／段數與採用的詞庫。跨廠牌至少含黃光、蝕刻、量測的未調校整冊；Endura 只當固定回歸，不代替其他廠牌。
2. 用冷瀏覽器、完全斷網、預設操作跑整份。逐頁分開記錄：正文是否擷取、圖上的英文是否找到、譯文是否保留語意、實際成品有無放回原位。包含截圖、表頭、角標、警語及型號。只在閱讀對照有中文不算原版面已翻。
3. 把每個問題定位到擷取、辨識、語意／詞庫、或排版。檢查動作、物件、條件、先後、禁止、數字與單位；品牌和料號不漏，英文專名的合理保留不算漏翻。保留頁數、頁尺寸、圖面及用途；驗失誤清單以成品實際畫面為準。
4. 明確記錄改的是共用邏輯、術語，還是版型規則。不能靠新增一本手冊的全文、改譯文檔或把單一廠商當成所有版型來通過。可隔離重現的問題先加 CI 回歸，修正後重跑原手冊及另一份不同版型；下一份新樣本重走本流程。
5. 尚未釐清或可安全翻而未翻的問題仍列待修，包含不確定的圖文。區分排版、辨識和語意是否通過，不能以頁數、沒有網路請求、或 CI 綠燈取代人工對讀。未校對的作業內容不取代正式 SOP。

完整公開手冊與譯文留本機，不進公開 Git；回歸測試以自行生成的最小資料保留同樣結構與失敗條件。公司文件不可上傳、寫進測試或 CI 日誌。手機版面可用 Chromium 模擬，但上傳／引擎／手勢／匯出應另做手機真機驗證。

## 將程式回歸與整庫驗收分開

- **GitHub Actions／程式回歸**：由必要的 `npm test` 和瀏覽器檢查驗收合成案例及指定回歸。輸出不能代表整冊合格。
- **整庫翻譯驗收**：先由不同於實作者的人依原檔建立逐頁清冊，檢查正文、表格、圖說／圖片文字，每項按位置列出。另由非實作者比對核准中文、實際顯示及獨立重開的匯出。看不清楚就列未驗，不能把剪裁掉的字、舊英文字或尚未打開的匯出標成完成。
- 逐段核准「閱讀譯文」與允許的精簡「原位譯文」；數字單位、型號、料號原樣保留，一行有料號不等於整行可免翻。禁止、條件、動作和先後都由獨立對讀，不以有中文或字數判斷。
- 本機驗收程式以預定版本及固定來源清冊核對每頁、每項，以及翻譯站、SOP 兩個預覽與重開 PDF 三份畫面證據。它驗證證據齊備、內容與核准記錄一致和檔案指紋，不會自行證明人工判斷正確。驗收記錄與截圖、匯出檔都留本機，不進公開 repo 或 CI 日誌。

```sh
node scripts/verify-manual-corpus.mjs pinned-manifest.json independent-inventory.json private-output-proof.json independent-approval.json <approval-sha-from-reviewer> private-artifacts/ private-raster-witness.json
```

清冊用 `cases` 固定原檔 SHA 和頁數；獨立盤點每頁標記正文、表格及圖字（確定沒有才能標記無）。每項譯文、原位、裁切及重開證據的欄位格式見合成驗收測試。原始證據檔按 SHA-256 命名：預覽 `.png`，重開的匯出原檔 `.pdf`。資料不齊、版本不符、自我核對、漏字或版位異常時回傳非零，摘要只列代號／頁數／欄位與失敗原因。沒通過這關，不得把程式 CI 全綠說成全冊合格。

獨立核對人提供核准檔及其指紋，綁定 `catalogSHA`、`inventorySHA`、`proofSHA`、候選提交 `build`、實作者 `translator`、盤點者 `inventoryReviewer` 、輸出核對者 `outputReviewers`、私有來源／成品讀回指紋 `rasterWitnessSHA` 和獨立讀回者 `readbackReviewers`。指紋必須從核對人取得，不得由實作者自行重算重送來認可修改。沒有這份外部核對，就只能檢查資料一致性，不能簽發整庫通過。

### Evidence at the original row position

Keep the existing local evidence index. Each reviewed PDF source is read back from the private artifact folder by its exact source SHA (`<sha>.pdf`). For each page add `geometry: {view, rotation, userUnit}` from the actual source PDF. Each row supplies its source-PDF rectangle `rect: [xMin,yMin,xMax,yMax]`, independently reviewed `sourceCropSha` and independently reviewed `visibleCropSha: {translator,sop,export}`. These are deterministic cropped RGBA digests from `scripts/manual-corpus-pixels.mjs`, not full-image file hashes or OCR. Use full-page PNG captures without viewer chrome; reuse one capture file for multiple rows. Keep the proof's per-surface file digest as well.

The CLI independently opens the source PDF, checks the source rectangle and original crop pixels, and recrops both preview PNGs to that rectangle. For export it reopens the actual PDF bytes with pinned PDF.js, checks geometry against the source, and renders the matching page at 72 DPI before checking the row crop. Valid image/PDF headers or identical page counts cannot replace matching crop evidence. An old capture without sufficient page/coordinate provenance is not automatically approved; recapture only that missing evidence. A reviewer must still verify translation meaning, critical values, actions, order, negation, placement, and clipping. The code cannot prove which visual content a human approved merely from a typed flag or replace that review.

The renderer uses local PDF.js font, CMap, and codec data from the locked package. At the same export render scale, an exact source-identical crop cannot pass for a row marked for translation.

零項目的空白頁，同樣要以原檔實際頁碼與幾何重新開啟：72 DPI 原頁與空白證明均須為相同尺寸的全白像素，且原頁不含 PDF 原生文字。照片、圖面或水印等非空白內容不能用空白畫面代替盤點。

原檔有 PDF 原生字時，驗收另以鎖定的 PDF.js 擷取字區幾何，確認每個非空白字串的完整可見範圍都由已核對來源裁切的清冊矩形涵蓋。可用合併段落矩形，或用相鄰的表格欄位共同覆蓋；只碰到一角、中心點或有缺口不能通過。每頁用原稿座標判定，頁面轉向不能規避此檢查。若幾何無法可靠取得（例如擷取器未能定位直書）或超出單頁運算上限，保留待驗，不以猜測補齊。摘要只報文件代號、頁碼和錯誤類型，不輸出原文。這項檢查不能發現只有像素、沒有原生字的內容；掃描、照片、圖表仍須獨立盤點圖文與辨識證據，不因無原生字而視為完整。審核人仍須核對清冊內容確實對應矩形，不能用幾何通過代替逐項語意核准。

### Raster and rendered-language hold (mandatory for each nonblank page)

The final command also takes a seventh argument, the **private raster witness**.
Include its SHA-256 as approval.rasterWitnessSHA and nominate readbackReviewers
(independent of the translator). The independent release reviewer supplies the
approval-file SHA through the existing trusted, out-of-band mechanism. SHA-256
binds bytes; it does not authenticate the identity or honesty of the reviewer
by itself. A missing witness, unavailable reader, incomplete region, uncertain
glyph or unverified target must leave the release **on hold**.

The witness has schema:1, the exact candidate build, a reader descriptor
engine/configSHA/languages, and documents of id/sourceSha/pages. For each
nonblank page supply page, geometry (view, rotation, userUnit) and state reviewed
only once independently checked. The source record has artifact (original PDF
SHA), rasterSha (manualCropSha of the freshly rendered full PDF page using
the full page view), scanBox (that view), source reviewer, areas, and lines.
Areas form an explicit complete non-overlapping tiling of the page, each
reviewed-text with one or more OCR candidate lines, or reviewed-no-text when
an independent visual review actually found no translatable text. Blank or
unreadable OCR does not by itself authorize reviewed-no-text. Include mixed
PDFs: check the full raster, not just native text. Candidate lines use id/area/
owner/box/text/confidence/state (text, uncertain, or non-text-reviewed). An
uncertain candidate blocks acceptance. Geometry gives literal page-point
bounds [xMin,yMin,xMax,yMax]. An owner is an independently inventoried source
slot. Wrapped rows can map multiple source lines to one box only with matching
ordered prose and protected tokens; duplicated printed rows remain distinct.

For every slot the outputs array needs one independently observed record per
translator, sop and export surface: slot, surface, artifact (original full
PNG/PDF SHA), reviewer, state, scanBox, scanSha (manualCropSha in that physical
window) and visible lines (box/text/confidence). Crop around the actual slot
with at least 8 points horizontally and 10 vertically, capped at the page
edge; scan the bounded neighboring area too so a displaced English copy isn't
missed. For export, reopen actual PDF bytes before rendering/reading, not a
cached preview. Use a local reader selected by the reviewer (including
Traditional Chinese and English) with config/model/version captured by
configSHA. Hold uncertain OCR results for an independent visual reading
instead of deleting low-confidence lines. Current v1 accepts only aligned
complete expected positive text from the witnessed crop and all residual
checks; ambiguous matches and unrecognized areas remain pending. Exact
unchanged original glyph pixels also reject a changed larger crop. No raw
manual text or screenshots go in hosted logs.

Declare already-approved preserved terms in each translated slot with
typedLiterals [{kind,text}], exactly corresponding to protected and
englishLiterals. This recognizes constrained stock/model IDs, numbers,
quantities, units, URLs and curated fixed terms, not prose chosen after the
fact. Positive protected anchors retain full spelling and occurrence counts.
Non-target words in neighboring lines do not prove positive text at the
original position. The signed independent producer must check semantic meaning
and fluency; matching recorded text does not make OCR reliable and cannot
prove an approver found every image region.

Linux CI exercises the gate with synthetic independently witnessed raster and
PDF fixtures. It does not require a Mac OCR service, fabricate real-manual
receipts, or promote a partial historical capture. Keep all real receipts and
actual image/PDF artifacts local; their digests are not permission to share.

## 本機驗收工具的分工

階段排程、來源候選和例外檢視可縮小重跑範圍。它們不會產生獨立核准，也不能填補上面的私有光柵與成品證據。只有實際已驗的階段收據才可重用；歷史 OCR、旋轉頁補抽、例外網頁及核對代號仍是材料，不是逐段、整頁或整冊通過。

### 改動範圍驗收（同一手冊不因無關修正重驗）

`manual-corpus-impact.mjs` 是本機排程工具，不會執行翻譯、不會讀開手冊，也不會替代上面的完整驗收。每次候選版本先對所有頁面排輕量快速檢查（預期頁是否可到達、應有畫面是否存在）；深度檢查只做本次受影響階段，並保留人工待查，不將未做的檢查標成通過。

```sh
node scripts/manual-corpus-impact.mjs private-current-stages.json private-previous-stages.json
# 本機檢視工作清單；沒有相容舊收據時，第二個參數可用 -
node scripts/manual-corpus-impact.mjs private-current-stages.json - --steps
```

- 候選 `schema:1`。 `keys` 分開記錄 `native,raster,segment,rules,glossary,layout,translator,sop,export` 的 SHA-256（含該階段實際設定及相依元件）。`cases` 每份含相同代號 `id`、原檔 `sourceSha`、按原稿順序的 `pages`。每頁用 `page,mode,geometry,inventory,rows`：`geometry` 是頁框／旋轉／比例指紋；`inventory` 是來源盤點的完整位置及段落清單指紋，不能用頁數代替。尚未證明沒有原生字或圖字時，`mode` 用 `unknown` 或 `hybrid`，不假設其中一套擷取不受影響。
- 每項 `rows` 存 `id,segment,terms`（原始段落及其位置指紋，不含原文）。只有實際擷取／查詞流程可證明**依存候選完整**時，才填 `terms`；`glossaryTerms` 為查詢鍵及該鍵結果指紋，含已確知的查無結果。詞庫新增後可能影響到一個之前未命中的鍵，不能只存舊命中。分不出依存時用 `null`，整份詞庫指紋變就重查該項。`[]` 只用於已證明完全不依賴詞庫的段落。詞庫規範或查詢演算法的版本記在 `rules`。
- 舊收據 `{schema:1,checks:[{at,key,proof,result}]}`；`at,key` 由上次清單取得；`proof` 是獨立產生的本機階段收據指紋（未讀回收據本體不等於驗證其真偽），`result` 必須取自實際外部階段檢查，不可從清單回填 `passed`。 `passed` 只准重用完全相符、無衝突的證據，`failed` 重查，`manual` 為未改動的既有疑點（上游待人工時，下游不得算作通過）。擷取或來源指紋變更會使受影響頁重新進入自動檢查，即使之前人工待查。結果只列代號、階段、動作與指紋，不輸出原文。
- 對既有 51 份的既有證據逐項沿用：只能重用能綁回相同階段和來源的已驗資料；只有頁數、或曾打開整頁的紀錄，仍可提供頁面檢查清單，但不能轉成翻譯、原位或匯出已通過。工具不會改寫既有證據。每頁快速檢查不代表和逐項內容、版位核對相同。

### 舊來源觀測可先做自動分流，不等於驗收

```sh
node scripts/manual-corpus-census.mjs private-pinned-queue.json private-source-pins.json <private-pin-receipt-sha256> private-archive/
# --steps 額外輸出本機候選清冊：只含頁碼、候選行代號、指紋與狀態
```

清冊工具會讀原 PDF 的位元組指紋與頁框、頁數、方向（不重新渲染、不跑 OCR）；對照既有來源 OCR 與同資料夾的結果摘要。來源釘選檔用 `schema:1,queueSha,legacyRecipe,documents`，其中 `legacyRecipe` 為封存的 `independent-readback.swift` 雜湊，`documents[id]` 提供 `legacySha,resultSha`。封存 OCR 最初未逐頁記來源 SHA，只能沿用為「與來源配對的 OCR 候選」，不能當時推定整頁盤點完整或翻譯核准。本機釘選能偵測檔案自釘選後變動，不替歷史資料追加獨立核准。

已知舊 OCR 是空白、另有來源重抽結果時，用選定頁碼與原檔 SHA 的 `recovery`（原稿 OCR、原稿頁框證據、抽取程式三者各自需要檔案和釘選 SHA）。替代證據逐頁核對來源角色、完整檔案 SHA、頁數、頁碼、方向與原稿實際頁框。個別來源無法對帳、舊擷取座標旋轉／單位不確定、頁框有舊偏移，均列自動待重抽；有字候選但暫不可信座標者另外計數，不能當空白。沒擷取到字不是「無內容」。低信心候選單獨計數，供自動分流到針對性複查，不得批次刪掉。

工具只對指定階段做資料辨識。候選行可用於術語、警語與漏字的分流；沒有產生上節的正式 `inventory` 或階段通過收據。再次跑翻譯、畫面比較與人工複核，仍應按受影響的階段及相符證據來決定，不能由目前候選觀測數量宣告整頁通過。

已指定需要重新定位的 90°／270° 頁可單獨用本機 macOS Vision 擷取，勿改舊封存：

```sh
swift scripts/manual-corpus-rotated-vision.swift /path/to/source.pdf opaque-id <source-sha256> <swift-recipe-sha256> <comma-separated-page-numbers> > private-rotated-source.jsonl
```

一次最多 11 個指定頁。程式需讀完全相同的來源／程式指紋，Quartz 正向投影到旋轉後的原稿 crop，再把 Vision 辨識框反投影，寫出原稿座標。與頁框、旋轉、紙張座標不相符就保留待查。釘選檔可在特定文件使用 `rotationRecovery` 提供 `sourceSha,pages,ocrPath,ocrSha,recipePath,recipeSha`。匯入時另外以獨立 JS 座標公式驗每框和實際 PDF 原頁的幾何，兩套座標不符不採用。段落、圖文、實際版位、閱讀及翻譯內容仍不因此核准；舊觀測順序也不會用來冒充新的讀序。

### 人工只看標出的例外與對照

`manual-review-viewer.mjs` 將已找出的問題及少量已核對的對照案例輸出成單一**私有離線網頁**。上方清單可跳到該頁、該問題標記的原位藍框；也能連續向下看，手機窄版再將證據欄垂直排列。不要求重翻、重跑 OCR 或上傳手冊。頁面沒有網路連線能力；不要分享含私有手冊截圖的 HTML。

```sh
node scripts/manual-review-viewer.mjs private-exceptions.json <private-manifest-sha> private-artifacts/ private-local-review.html
```

輸入使用 `schema:1`、`cases[{id,page,sourceSha,geometry,flags}]` 和 `captures`。每項例外有 `id,state,stage,reason,roi,references`；`roi=[left,top,width,height]` 是 已核對的**畫面**左上角歸一化座標（不是 PDF 的左下角原始座標），`references` 是已截圖的代號。證據含 `id,page,sourceSha,geometry,frame,surface,fileSha`，除原稿外另填 `renderSha`（實際匯出檔或版本產物指紋，按證據類型），PNG 使用同頁、不含外框的畫面。工具只接受大小與指紋相符的檔案；坐標、頁號或來源不相符不能擺在一起。僅對已指定的例外、待驗、獨立核對的區塊顯示；`resolved-reference` 是區塊對照，不是全頁通過。沒有可用截圖的待驗項可保留，不能當作通過。這個頁面不是審核簽章，也不自行判斷中文意義或是否漏翻。
