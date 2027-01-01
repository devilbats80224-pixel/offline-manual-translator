#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rev=046f55aec303cdee3e0318604406d4df20f1e8ea
url="https://huggingface.co/Xenova/opus-mt-en-zh/resolve/$rev"
node --input-type=module -e 'import fs from "node:fs"; for (const x of Object.keys(JSON.parse(fs.readFileSync("assets.sha256.json")))) if (!x.startsWith("runtime.") && x!=="native-source-tokenizer.json") console.log(x)' |
while IFS= read -r f; do
  mkdir -p "model-cache/$(dirname "$f")"
  expected=$(node -p "require('./assets.sha256.json')[process.argv[1]]" "$f")
  if [[ -f "model-cache/$f" ]] && printf '%s  %s\n' "$expected" "model-cache/$f" | shasum -a 256 -c - >/dev/null; then continue; fi
  curl --proto '=https' --tlsv1.2 -fLsS --retry 2 --max-time 150 "$url/$f" -o "model-cache/$f.tmp"
  printf '%s  %s\n' "$expected" "model-cache/$f.tmp" | shasum -a 256 -c -
  mv "model-cache/$f.tmp" "model-cache/$f"
done
# The required build step also provisions the hash-pinned offline OCR bundle.
bash scripts/fetch-ocr.sh
