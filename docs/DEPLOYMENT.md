# 正式入口與部署

- 平台：GitHub Pages（GitHub Actions 自訂工作流程）。
- 正式入口：https://devilbats80224-pixel.github.io/offline-manual-translator/
- 分支：所有改動先走 PR，最新提交必要檢查全綠才合併；PR 執行只驗證，不發布。
- 只有 main 實際提交在同一輪通過 Windows、macOS、Linux 與全部必要守門後才部署。不重建另一份 HTML，直接把驗證過的完整封裝當網站首頁；部署後讀回版本和整份 HTML 指紋。
- CI 共用功能回歸使用一份暫時無模型合成測試封裝，僅在 CI 產物中存在，不是產品選項，也不發布至 Pages。正式工具僅完整離線版及 SOP 原有入口。
- 公開內容只有工具首頁和版本資訊。測試手冊、使用者上傳的文件、翻譯及學習記憶不進部署包；網頁載入後在本機處理，不會把手冊傳至 GitHub。
- 2026-12-12：已開通 Pages 的 Actions 發布來源，尚未正式發布。
- 2026-12-12：正式入口已上線。首發提交 `e058574cb8e6d6e19f4c93e4ff8d7f116e73b1b2`，Actions `48939955173` 通過並成功讀回。公開首頁 SHA-256 為 `ef035b9c6db15b840d9ad674f2b1050d7953dc3d4c3f19868e31cdbb545efc96`。
