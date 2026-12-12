#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
dir=model-cache/ocr
mkdir -p "$dir"
fetch(){
 local pkg="$1" version="$2" expected="$3" short="${1##*/}" file
 file="$dir/$short-$version.tgz"
 if ! printf '%s  %s\n' "$expected" "$file" | shasum -a 256 -c - >/dev/null 2>&1; then
   curl --proto '=https' --tlsv1.2 -fLsS --retry 2 --max-time 100 "https://registry.npmjs.org/$pkg/-/$short-$version.tgz" -o "$file.tmp"
   printf '%s  %s\n' "$expected" "$file.tmp" | shasum -a 256 -c -
   mv "$file.tmp" "$file"
 fi
}
fetch tesseract.js 7.0.0 9a93bf51c3387f945d10a24bf8b3a4bf2e45c7c7161b8242aafbaf9d3c4b606a
fetch tesseract.js-core 7.0.0 ba584355515eaff877552022853c0e71f2cb70466e759d1d6940484929718ee0
fetch @tesseract.js-data/eng 1.0.0 c9bddf2e2f0a214ac7918f3f4a3caf45e09ce8674fe26662ae7787ac8927f7bb
tar -xOf "$dir/tesseract.js-7.0.0.tgz" package/dist/tesseract.min.js > "$dir/frontend.js"
tar -xOf "$dir/tesseract.js-7.0.0.tgz" package/dist/worker.min.js > "$dir/worker.js"
tar -xOf "$dir/tesseract.js-core-7.0.0.tgz" package/tesseract-core-lstm.wasm.js > "$dir/core.js"
tar -xOf "$dir/eng-1.0.0.tgz" package/4.0.0_best_int/eng.traineddata.gz > "$dir/eng.gz"
{
 tar -xOf "$dir/tesseract.js-7.0.0.tgz" package/LICENSE.md
 tar -xOf "$dir/tesseract.js-7.0.0.tgz" package/dist/tesseract.min.js.LICENSE.txt
 tar -xOf "$dir/tesseract.js-7.0.0.tgz" package/dist/worker.min.js.LICENSE.txt
 tar -xOf "$dir/tesseract.js-core-7.0.0.tgz" package/LICENSE
} > "$dir/NOTICE.txt"
