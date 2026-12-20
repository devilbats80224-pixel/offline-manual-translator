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
node scripts/verify-manual-corpus.mjs pinned-manifest.json independent-inventory.json private-output-proof.json independent-approval.json <approval-sha-from-reviewer> private-artifacts/
```

清冊用 `cases` 固定原檔 SHA 和頁數；獨立盤點每頁標記正文、表格及圖字（確定沒有才能標記無）。每項譯文、原位、裁切及重開證據的欄位格式見合成驗收測試。原始證據檔按 SHA-256 命名：預覽 `.png`，重開的匯出原檔 `.pdf`。資料不齊、版本不符、自我核對、漏字或版位異常時回傳非零，摘要只列代號／頁數／欄位與失敗原因。沒通過這關，不得把程式 CI 全綠說成全冊合格。

獨立核對人提供核准檔及其指紋，綁定 `catalogSHA`、`inventorySHA`、`proofSHA`、候選提交 `build`、實作者 `translator`、盤點者 `inventoryReviewer` 和輸出核對者 `outputReviewers`。指紋必須從核對人取得，不得由實作者自行重算重送來認可修改。沒有這份外部核對，就只能檢查資料一致性，不能簽發整庫通過。

### Evidence at the original row position

Keep the existing local evidence index. Each reviewed PDF source is read back from the private artifact folder by its exact source SHA (`<sha>.pdf`). For each page add `geometry: {view, rotation, userUnit}` from the actual source PDF. Each row supplies its source-PDF rectangle `rect: [xMin,yMin,xMax,yMax]`, independently reviewed `sourceCropSha` and independently reviewed `visibleCropSha: {translator,sop,export}`. These are deterministic cropped RGBA digests from `scripts/manual-corpus-pixels.mjs`, not full-image file hashes or OCR. Use full-page PNG captures without viewer chrome; reuse one capture file for multiple rows. Keep the proof's per-surface file digest as well.

The CLI independently opens the source PDF, checks the source rectangle and original crop pixels, and recrops both preview PNGs to that rectangle. For export it reopens the actual PDF bytes with pinned PDF.js, checks geometry against the source, and renders the matching page at 72 DPI before checking the row crop. Valid image/PDF headers or identical page counts cannot replace matching crop evidence. An old capture without sufficient page/coordinate provenance is not automatically approved; recapture only that missing evidence. A reviewer must still verify translation meaning, critical values, actions, order, negation, placement, and clipping. The code cannot prove which visual content a human approved merely from a typed flag or replace that review.

The renderer uses local PDF.js font, CMap, and codec data from the locked package. At the same export render scale, an exact source-identical crop cannot pass for a row marked for translation.

零項目的空白頁，同樣要以原檔實際頁碼與幾何重新開啟：72 DPI 原頁與空白證明均須為相同尺寸的全白像素，且原頁不含 PDF 原生文字。照片、圖面或水印等非空白內容不能用空白畫面代替盤點。

原檔有 PDF 原生字時，驗收另以鎖定的 PDF.js 擷取字區幾何，確認每個非空白字串的完整可見範圍都由已核對來源裁切的清冊矩形涵蓋。可用合併段落矩形，或用相鄰的表格欄位共同覆蓋；只碰到一角、中心點或有缺口不能通過。每頁用原稿座標判定，頁面轉向不能規避此檢查。若幾何無法可靠取得（例如擷取器未能定位直書）或超出單頁運算上限，保留待驗，不以猜測補齊。摘要只報文件代號、頁碼和錯誤類型，不輸出原文。這項檢查不能發現只有像素、沒有原生字的內容；掃描、照片、圖表仍須獨立盤點圖文與辨識證據，不因無原生字而視為完整。審核人仍須核對清冊內容確實對應矩形，不能用幾何通過代替逐項語意核准。
