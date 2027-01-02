#!/usr/bin/env bash
# Every formerly serial Android acceptance step belongs to exactly one lane.
set -euo pipefail
case "$LANE" in
  retrieval) expected=(GUIDE CATALOG KNOWN_BASE KNOWN) ;;
  automatic-context) expected=(AUTOMATIC AUTOMATIC_DEFAULT NATIVE_COMMON_FORMATS NATIVE_IMAGE_EPUB CONTEXT) ;;
  network-preview) expected=(PUBLIC_FALLBACK STREAMING CONSENT RECTANGLE) ;;
  sop) expected=(SOP) ;;
  *) echo "Unknown Android mobile lane: $LANE" | tee -a "$GITHUB_STEP_SUMMARY"; exit 1 ;;
esac
bad=0
for step in INTEGRITY BROWSER GUIDE CATALOG KNOWN_BASE KNOWN AUTOMATIC AUTOMATIC_DEFAULT NATIVE_COMMON_FORMATS NATIVE_IMAGE_EPUB CONTEXT PUBLIC_FALLBACK STREAMING SOP CONSENT RECTANGLE; do
  want=skipped
  if [[ "$step" == INTEGRITY || "$step" == BROWSER ]]; then want=success; fi
  for assigned in "${expected[@]}"; do if [[ "$step" == "$assigned" ]]; then want=success; fi; done
  actual="${!step-}"
  if [[ "$actual" != "$want" ]]; then
    printf 'Android mobile %s: %s expected=%s actual=%s.\n' "$LANE" "$step" "$want" "${actual:-missing}" | tee -a "$GITHUB_STEP_SUMMARY"
    bad=1
  fi
done
exit "$bad"
