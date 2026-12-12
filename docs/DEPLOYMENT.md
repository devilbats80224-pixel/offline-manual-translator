# 正式入口與部署

- 平台：GitHub Pages（GitHub Actions 自訂工作流程）。
- 正式入口：https://devilbats80224-pixel.github.io/offline-manual-translator/
- 分支：所有改動先走 PR，最新提交必要檢查全綠才合併；PR 執行只驗證，不發布。
- 只有 main 實際提交在同一輪通過 Windows、macOS、Linux 與全部必要守門後才部署。不重建另一份 HTML，直接把驗證過的完整封裝當網站首頁；部署後讀回版本和整份 HTML 指紋。
- 公開內容只有工具首頁和版本資訊。測試手冊、使用者上傳的文件、翻譯及學習記憶不進部署包；網頁載入後在本機處理，不會把手冊傳至 GitHub。
- 2026-12-12：已開通 Pages 的 Actions 發布來源，尚未正式發布。
