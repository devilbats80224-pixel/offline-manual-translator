#!/usr/bin/env bash
# Aggregate required check: exact source package, run and attempt for all four.
set -euo pipefail
root="$1"
fail(){ printf 'Android lane receipt: %s\n' "$1" | tee -a "$GITHUB_STEP_SUMMARY"; exit 1; }
[[ "$GITHUB_SHA" =~ ^[0-9a-f]{40}$ && "$GITHUB_RUN_ID" =~ ^[1-9][0-9]*$ && "$GITHUB_RUN_ATTEMPT" =~ ^[1-9][0-9]*$ && "$PUBLISHER_BUNDLE_ID" =~ ^[1-9][0-9]*$ && "$PUBLISHER_BUNDLE_DIGEST" =~ ^(sha256:)?[0-9a-f]{64}$ && "$PUBLISHER_MANIFEST_SHA" =~ ^[0-9a-f]{64}$ ]] || fail 'invalid current run or bundle identity'
shopt -s nullglob dotglob
files=("$root"/*)
[[ "${#files[@]}" == 4 ]] || fail "expected 4 unique lane receipts, actual ${#files[@]}"
for lane in retrieval automatic-context network-preview sop; do
  file="$root/android-mobile-$lane.receipt"
  [[ -f "$file" && ! -L "$file" ]] || fail "missing/foreign lane $lane"
  cmp -s "$file" <(printf '%s\n' "$lane" "$GITHUB_SHA" "$PUBLISHER_MANIFEST_SHA" "$GITHUB_RUN_ID" "$GITHUB_RUN_ATTEMPT" "$PUBLISHER_BUNDLE_ID" "$PUBLISHER_BUNDLE_DIGEST") || fail "wrong source, bundle or attempt for lane $lane"
done
printf 'All four Android lanes verified against current exact bundle and run.\n' >> "$GITHUB_STEP_SUMMARY"
