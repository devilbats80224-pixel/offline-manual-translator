# 核對的半導體專業翻譯語料與關聯庫：公開模型發布

本次發布候選僅使用可公開的核對專業詞句／關聯、原生選項索引、模型與執行資源。原始 PDF、整頁原文／譯文圖檔收藏、未核對的完整草稿和訓練日誌不得進入新公開封裝。舊歷史不改寫、不新增完整原圖發布。

來源模型取自 Mozilla 官方 MPL 2.0 訓練權重，另有實際核准資料訓練證明：先期 2019 列與後期 6558 列皆由核准詞句或同一核准詞句的受保護傳輸表示衍生，非另行匯入私有資料。後期 6558 列包括 3400 完整核准、436 核准來源 scope、4 來源角色、782 字典及 1936 受保護訓練表示。9158 來源關聯皆屬 51 份指定公開出版者 edition。無陌生來源、敏感路徑、email、憑證型態或私網地址。來源清冊仍以原始文件哈希、來源頁和核准證據辨識。

R4 候選公版執行時從目前權威 3808 原始序位只保留 3758 現行核准語句組；50 筆退休 target 完全去除文字及原來源關聯，只保存不可選用的原序位與哈希作一致性識別。6550 筆現行來源 scope 已核對 native index；4876 筆現行 seed 保留，35 筆過期 seed 不載入。2 筆現行來源目標已依核准證據更正。R4 新增 1 筆經目前原稿範圍核對的料號連接詞語意（兩個料號保留），僅該確切來源可選擇；未改神經權重、詞彙編碼和既有 3757 筆原生路徑。R4 release 僅新增版本化原生選項索引，六個未變的執行與模型資產依原本 R3 release tag 及 SHA-256 共用，避免重複上傳、下載或覆蓋。未變的[訓練來源權重 NPZ](https://github.com/devilbats80224-pixel/offline-manual-translator/releases/download/trained-native-zh-hant-semiconductor-20270102-r3/trained-mozilla-source-weights.npz)（174,186,459 bytes，SHA-256 `6b7342ff89809f7235dbf2bbc7fb2ab1b0c5a0070e96370741043b825f782168`）也明確綁定 R3 release tag。它不是瀏覽器執行時資產；日常下載維持七個執行資產，不會重複下載原始訓練權重。同一正式發行仍由原有來源與 CI/CD 驗證流程管理。Fo23 只保留已核准的現行 target。完整頁原圖和未核准 draft 不放在新編譯入的 browser runtime catalogue；實際使用者上傳原稿才產生預覽及原格式匯出。

本機候選指令：在 model-cache/trained-mozilla-public 使用 exact manifest 所列資產版本後，node build.mjs --trained-mozilla-public。真正的公開資產尚未發布前，不能假稱可以下載；node scripts/fetch-trained-mozilla-public.mjs 僅會讀取指定 repo 內每個資產明確綁定的 exact 公開 release，逐資產大小與 SHA-256 核對。正式 required CI 必須以新 public candidate 的實際產物驗收，保留其它既有產品/regression 檢查，不以舊私有 archive 成功取代。既有 GitHub Pages URL 與授權範圍不改；所有必要檢查在最新提交全綠才可合併與部署。
