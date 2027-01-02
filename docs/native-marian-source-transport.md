# 原生 Marian 來源標記（65001 版）

現役 ONNX 的詞彙維度為 65,001，<unk> 是 ID 1、</s> 是 ID 0、<pad> 為 ID 65000。現有 Xenova tokenizer.json 的詞彙 ID 表與原始 Helsinki-NLP 詞彙表一致，但 JS Unigram 來源近似路徑的 unk_id 是 2（逗號），而且原來源模型的 piece score / 正規化字元表並不等於共用目標詞彙表。來源傳輸不能直接以近似 tokenizer 替代原生來源 SPM。

assets/native-marian-source-v1.json 由公開 Apache-2.0 [OPUS-MT 英文→中文](https://huggingface.co/Helsinki-NLP/opus-mt-en-zh) 的來源 source.spm（SHA-256 5775ddc9e3ff2fae91554da56468ad35ff56edaba870fea74447bc7234bfdaa8）及 vocab.json（SHA-256 f1832ca38f7aa158b9a944ff583e4901e6b37d9d4ad9241f03838e636e9cfb03）的公開資料重建，不含任何使用者來源、手冊譯文或模型權重。原生來源正規化與 Unigram 分詞依 [SentencePiece v0.2.1 原始碼](https://github.com/google/sentencepiece/tree/v0.2.1/src)（Apache-2.0），Darts binary unit 格式源於 Darts-clone（BSD-3-Clause）。本地 JS 實作不執行或下載第三方原生程式。

資源 SHA-256 固定於 assets.sha256.json，建置與引擎載入皆查核其原始位元組。資源使用原有模型群組按需取得、無損 gzip；不在入口 UI 載入。執行環境維持現有 Xenova ONNX 與目標 tokenizer 的解碼流程，不替換權重。原文不轉小寫，不截斷；按原生 ID 傳入 ONNX。若舊版模型或詞彙維度不符，直接拒絕混用。尚未發佈的擴詞彙訓練候選應建立另一組經驗證的來源資料版本、目標解碼表與模型權重，不向現役 65001 維模型送出較大的 ID。

重現資源：持有上述已授權的兩份原始公開資料，在另行準備的維護環境以 Python sentencepiece 的 protobuf 定義執行 scripts/prepare-native-marian-source.py source.spm vocab.json --output source.json。它只解析公開 tokenizer 資料，確認輸入與輸出指紋，不下載模型或資料。正常產品建置、開啟與翻譯均不需要 Python 或 SentencePiece 原生程式。

驗收僅代表原生來源 ID 傳輸一致、核准來源優先與現役 ONNX 形狀匹配，不代表未核准新語境的原始生成譯文已通過語意驗收。原生模型的重新驗收依然必要。
