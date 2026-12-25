#!/usr/bin/env bash
set -euo pipefail

# Ubuntu hosted runners only. Keep APT's configured authenticated distribution
# and the exact font package, not an alternate provider or unverified cache.
echo 'font-setup: probe exact zh-TW font'
if families="$(timeout --kill-after=5s 30s fc-list ':lang=zh-tw' family)"; then
  :
else
  status=$?
  echo "font-setup: probe failed (expected successful fc-list; exit=$status)" >&2
  exit 1
fi
if [[ -z "$families" ]]; then
  echo 'font-setup: install fonts-noto-cjk (APT authenticated; 180s wall bound)'
  # The timer must own the privileged APT process group so SIGKILL can stop it.
  if sudo timeout --kill-after=10s 180s apt-get -o Acquire::http::Timeout=30 -o Acquire::https::Timeout=30 -o Acquire::Retries=2 install -y fonts-noto-cjk; then
    :
  else
    status=$?
    echo "font-setup: install failed (expected completed authenticated fonts-noto-cjk install; exit=$status)" >&2
    exit 1
  fi
fi
echo 'font-setup: verify exact zh-TW font'
if families="$(timeout --kill-after=5s 30s fc-list ':lang=zh-tw' family)"; then
  if ! test -n "$families"; then
    echo 'font-setup: verify failed (expected nonempty zh-TW font family; actual=empty)' >&2
    exit 1
  fi
else
  status=$?
  echo "font-setup: verify failed (expected successful fc-list; exit=$status)" >&2
  exit 1
fi
echo 'font-setup: ready'
