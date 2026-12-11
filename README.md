# 紙上工序 · 維修手冊離線翻譯

單一 HTML，內嵌英翻中的模型、執行引擎和兩組可編輯設備詞表。首次開啟亦可斷網；不需要 Chrome 語言包、插件、登入或 API。檔案不出裝置，沒有雲端 fallback。

## 使用
以近期的桌面 Chrome 開啟 HTML，選取或拖入 PDF／DOCX／XLSX 後自動開始，譯好的頁面直接出現在畫面。優先用公司核准的電腦與軟體政策。若停在匯入或翻譯錯誤，不會外送或把部分結果當成整份完成。離開頁面會清除翻譯工作，不會把原檔儲存到瀏覽器資料庫。

- **PDF：**保留原頁、原圖片和原版面基底，用文字位置貼繁中。換行或字級裝不下的行保留英文，另外出待排清單。中文貼片是影像，原英文仍在 PDF 文字層；完整版預設在選檔後自動逐頁辨識 PDF 點陣圖片的英文，顯示繁中術語並可下載分頁對照；不改原圖、可能漏字，低信心請直接核對原圖。完整版選取純掃描 PDF 會自動辨識並做中英對照，不輸出冒充已翻完的 PDF；輕量版及 Word／Excel 圖片不支援 OCR。以來源頁和比例檢核，不保證所有 PDF 的文字覆蓋完全匹配。
- **DOCX：**輸出可再編輯 DOCX，保留未修改的圖、表、樣式和原包裝；因為翻譯文字長度，Word 可能自然重排行與頁。
- **XLSX：**輸出 XLSX，保留工作表、儲存格、樣式與公式。所見為正常格內文字；不修改 Excel 欄寬、不重算公式、不自動翻譯嵌在圖中的文字。
- 畫面可切換原文／繁中，不跳回文件開頭；PDF 可拖曳同一頁的原文與匯出版分隔線。也可另存逐塊中英 HTML 閱讀版。偵測到的操作指令、安全警語與條件保留原文，中文只在對照閱讀稿；規則不能保證抓到全部，實際維修以現行核准原文為準。

## 排版檢查

匯出會列出 PDF 原行數、以原字級估算的換行數、實際使用的行數及縮字比例；放不下保留原文。PDF 的原行距與文字框位置不變。Word / Excel 只報新增明確換行或文字膨脹風險，不宣稱已量到 Office 最後的換頁或欄位截字。可另存排版檢查清單。

## 本機開發與測試
`npm ci --ignore-scripts` → `bash scripts/fetch-model.sh`（含 OCR 資源）→ `npm run build`。只有**建置**才會取得公開模型；開啟生成的 HTML 不下載。模型和 WASM 的原始 SHA-256 固定在 `assets.sha256.json`，OCR 套件與資源指紋固定於建置腳本，包含上游授權聲明。OCR 只在完整版開啟，輕量版不附。產出於 `dist/`。

`npm test` 檢查資格、術語/數字保護及安全匯出。在已有 Chrome 的 Mac，例如 `CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node test/format-smoke.mjs`。CI 用同一份 SHA-256 產物在 Windows、macOS、Linux 的冷啟動 Chromium 驗證網頁載入後斷網與原格式匯出；只用自行生成的資料。公開手冊的逐份改進、整本與跨廠商驗收依 [驗收方式](docs/ACCEPTANCE.md)，不把快檢當成完整驗收。

術語來源見 [詞庫與出處](docs/TERMS.md)。模型：[OPUS-MT 英文→中文](https://huggingface.co/Helsinki-NLP/opus-mt-en-zh)（原模型 Apache-2.0），[Xenova ONNX 版本](https://huggingface.co/Xenova/opus-mt-en-zh/tree/046f55aec303cdee3e0318604406d4df20f1e8ea)。使用 Transformers.js、ONNX Runtime Web、OpenCC-JS、PDF.js、pdf-lib、fflate。手冊、測試產出、內部資料和模型二進位不進 Git。

## 批次與本機記憶
一次可匯入最多 6 份、合計 125 MB，逐份翻譯，切換文件不會停止進度。譯好的區塊會立即顯示；同一術語設定下，本批重複的原句會沿用已翻的結果。按「存本機工作快照」才會另存 `.paperflow`，內容包含原始文件、已完成譯文與術語表。開啟快照可繼續，無自動儲存、無連網。長文件也可在選檔前勾選「每次先翻一頁／區塊」，先核對並存快照，再從下一頁接續。請視快照為和原文相同的機密等級。

## 選配：輕量公司瀏覽器版本
`npm run build -- --lite` 產出同樣匯入、原格式匯出、批次切換和本機快照的單檔輕量版（約 2.3 MB）。它不附模型，只接受公司核准且已準備好的桌面 Chrome `Translator` 英翻繁中；未就緒會停下，不自行下載或改走雲端。可由核准的公司內網或靜態站點提供程式，仍不需要上傳原始文件。

Chrome 對未使用過翻譯功能的網頁可能隱藏下載狀態，因此輕量版無法只靠查詢判斷其他頁面是否用過語言包。不接受下載時，未回報可用就不呼叫翻譯引擎。完整版不受此限制。詳見 [Chrome 說明](https://developer.chrome.com/docs/ai/translator-api#model_download)。
