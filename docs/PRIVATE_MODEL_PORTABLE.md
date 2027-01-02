# 私有本機模型可攜候選（未公開、未部署）
 
- 官方公開頁及其已部署引擎保持原狀。此候選用於本機、沒有雲端模型上傳或隱含授權變更。
- 已驗證的完整私有 HTML 可直接離線使用，其模型已內嵌。另提供獨立的私有可攜 HTML 候選（只攜帶相同產品、程式、核准關聯權威及必要顯示資源，不內嵌六個大型翻譯模型資產）；後者使用一份 `.pdmodel` 私有模型套件。兩者是不同用途，不替換既有完整 HTML。
- 資產清單含原生引擎精確版本、目前核准權威檔及其正向索引 SHA-256、六個資產的大小與 SHA-256。清單全字節比較並驗證 SHA-256，依清單順序讀取本機 Blob 的各原始資產片段，模型初始化前驗證實際字節指紋。沒有快取或跨來源猜測；缺檔、錯版或資產損壞均不改用舊模型。
- 使用者可選擇「匯入私有模型套件」，選檔後不先讀取整個模型；實際需要翻譯時才讀取。關閉頁面後不自動保留模型檔案或路徑。相同套件能複製至另一台使用者裝置，在該機開啟匹配私有 HTML 並選檔。公開網頁不具備此私有權威 pack，不能宣稱等同完整候選。
- 私有建置（當實際資源允許後，僅在本機、非 CI）：`TRAINED_MOZILLA_LOCAL_MANIFEST=... node build.mjs --trained-mozilla-portable`。輸出在獨立本機 `dist/trained-mozilla-portable`；不改既有公開或完整私有封裝。套件生成：`node scripts/trained-mozilla-portable-package.mjs <private-manifest> src/reviewed-accepted-page-associations.json src/positive-approved-semantic-reference-index.json <local-output.pdmodel>`。不覆寫已有套件。
- 此路線的實際裝置冷開、模型讀取及首次翻譯、記憶體、穩定度、原格式 Save/reopen 必須另外實測，源碼通過不代表已交付。
- Mozilla 上游模型與原生引擎 MPL 2.0（https://github.com/mozilla/translations）；外部分發修改的上游軟體須遵守來源提供義務（https://www.mozilla.org/en-US/MPL/2.0/）。公開手冊存取不是將訓練語料／新權重發給第三方的授權。未經使用者授權與權利審查，不公開私有權威、套件或訓練權重，不變更存取控制。
