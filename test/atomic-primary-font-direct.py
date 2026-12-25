#!/usr/bin/env python3
"""Diagnostic-only alternate official transport after signed index proof.

The ordinary producer and all consumers are untouched. Only the previously
verified exact public font may be transferred; no mirror configuration,
credential, signature bypass, or fallback package is accepted.
"""
import hashlib
import importlib.util
import json
import os
import pathlib
import re
import ssl
import sys
import tempfile
import time
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("existing_font_artifact", ROOT / "scripts/ubuntu-cjk-font-artifact.py")
FONT = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(FONT)
EXPECTED_SHA = "7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c"
EXPECTED_SIZE = 61229778
EXPECTED_VERSION = "1:20230817+repack1-3"
EXPECTED_PATH = "pool/main/f/fonts-noto-cjk/fonts-noto-cjk_20230817+repack1-3_all.deb"
BASE = "https://archive.ubuntu.com/ubuntu/"

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def exact_evidence(evidence):
    return isinstance(evidence, dict) and all(evidence.get(k) == v for k,v in {
        "schema": FONT.SCHEMA,"package": FONT.PACKAGE,"version":EXPECTED_VERSION,"architecture":"all",
        "sha256":EXPECTED_SHA,"size":EXPECTED_SIZE,"filename":EXPECTED_PATH}.items())

def transfer_exact(response, target, expected_url, size, digest, deadline):
    # Validate both response identity and byte count during transfer. No
    # response body/error data or transport addresses are logged.
    lengths = response.headers.get_all("Content-Length") or []
    codings = response.headers.get_all("Content-Encoding") or []
    if response.status != 200 or response.geturl() != expected_url or lengths != [str(size)] or codings not in ([],["identity"]):
        FONT.fail("official-https-envelope", "expected exact response identity and bounded byte length")
    h = hashlib.sha256(); total = 0
    with target.open("xb") as handle:
        while True:
            if time.monotonic() > deadline:
                FONT.fail("official-https-time", "bounded transfer exhausted")
            chunk = response.read(min(1024*1024,size-total+1))
            if not chunk:
                break
            total += len(chunk)
            if total > size:
                FONT.fail("official-https-size", "response exceeded authenticated package size")
            h.update(chunk);handle.write(chunk)
    if total != size or h.hexdigest() != digest:
        FONT.fail("official-https-package", "download differs from signed package length or SHA-256")

def prepare(directory):
    # This is the already reviewed signed Release -> Packages chain. No
    # download until both that independent check and the old exact pin pass.
    evidence = FONT.metadata()
    if not exact_evidence(evidence):
        FONT.fail("official-https-pin", "current signed candidate differs from previous verified font")
    if directory.exists() or directory.is_symlink():
        FONT.fail("official-https-directory", "expected unused staging directory")
    with tempfile.TemporaryDirectory(dir=directory.parent) as scratch:
        target = pathlib.Path(scratch) / "font.deb"
        url = BASE + evidence["filename"]
        opener = urllib.request.build_opener(NoRedirect(), urllib.request.HTTPSHandler(context=ssl.create_default_context()))
        request = urllib.request.Request(url, headers={"Accept-Encoding":"identity"},method="GET")
        deadline = time.monotonic()+150
        print("font-artifact: alternate exact official HTTPS package transfer (150s wall bound)", flush=True)
        with opener.open(request, timeout=25) as response:
            transfer_exact(response,target,url,evidence["size"],evidence["sha256"],deadline)
        FONT.check_deb(target,evidence)
        directory.mkdir(mode=0o700)
        target.rename(directory / "font.deb")
        (directory / "receipt.json").write_text(json.dumps(evidence,sort_keys=True)+"\n")
    # Existing install independently revalidates signed metadata, package
    # controls, SHA, exact local dpkg version/files and zh-TW font presence.
    FONT.install(directory, evidence["sha256"])
    output = os.environ.get("GITHUB_OUTPUT")
    if not output:
        FONT.fail("producer-output", "missing same-run diagnostic output")
    with open(output,"a",encoding="utf-8") as handle:
        handle.write(f"package-sha={evidence['sha256']}\n")

def main():
    if len(sys.argv)!=2:
        return 2
    try:
        os.umask(0o077)
        prepare(pathlib.Path(sys.argv[1]).absolute())
        return 0
    except FONT.FontError as exc:
        print(exc,file=sys.stderr);return 1
    except (OSError,ValueError,TypeError):
        print("font-artifact: official-https-transfer failed (bounded authenticated package unavailable)",file=sys.stderr);return 1

if __name__=="__main__":
    raise SystemExit(main())
