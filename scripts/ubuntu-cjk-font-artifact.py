#!/usr/bin/env python3
"""One authenticated public Ubuntu Noto CJK package per hosted workflow run.

No external mirror override, arbitrary .deb, fallback download in consumers,
or weaker zh-TW font verification. Package hash comes from the configured
APT metadata on both the producer and every consumer.
"""
import hashlib
import json
import os
import pathlib
import re
import stat
import subprocess
import sys
import tempfile

PACKAGE = "fonts-noto-cjk"
SCHEMA = "ubuntu-noble-cjk-package-v1"
# GitHub's Ubuntu 24 runner uses the official fixed local mirror list:
# https://github.com/actions/runner-images/blob/ubuntu24/20261129.29/images/ubuntu/scripts/build/configure-apt-sources.sh
# Only that exact route can substitute for the previously admitted origins.
RUNNER_MIRROR = "mirror+file:/etc/apt/apt-mirrors.txt"
MIRROR_FILE = pathlib.Path("/etc/apt/apt-mirrors.txt")
ORIGIN = re.compile(r"^(?:https?://(?:azure\.archive\.ubuntu\.com|archive\.ubuntu\.com|security\.ubuntu\.com)/ubuntu|mirror\+file:/etc/apt/apt-mirrors\.txt)/? noble(?:-updates|-security)?/main (?:amd64|all) Packages$")
MIRROR_LINES = (
    ("http://azure.archive.ubuntu.com/ubuntu/", "priority:1"),
    ("https://archive.ubuntu.com/ubuntu/", "priority:2"),
    ("https://security.ubuntu.com/ubuntu/", "priority:3"),
)
VERSION = re.compile(r"^[0-9A-Za-z.+:~\-]{1,100}$")
SHA = re.compile(r"^[0-9a-f]{64}$")
MAX_BYTES = 100 * 1024 * 1024
APT = ["-o", "Acquire::http::Timeout=30", "-o", "Acquire::https::Timeout=30", "-o", "Acquire::Retries=2",
       "-o", "Acquire::AllowInsecureRepositories=false", "-o", "Acquire::AllowDowngradeToInsecureRepositories=false",
       "-o", "APT::Get::AllowUnauthenticated=false"]

class FontError(Exception):
    pass

def fail(stage, detail):
    raise FontError(f"font-artifact: {stage} failed ({detail})")

def run(stage, argv, capture=False, cwd=None):
    try:
        result = subprocess.run(argv, cwd=cwd, env={**os.environ, "LC_ALL": "C"}, check=False,
                                stdout=subprocess.PIPE if capture else None,
                                stderr=subprocess.PIPE if capture else None, text=capture)
    except OSError:
        fail(stage, "required command unavailable")
    if result.returncode:
        fail(stage, f"expected successful command; exit={result.returncode}")
    return result.stdout if capture else None

def deb822(text):
    for paragraph in text.strip().split("\n\n"):
        fields = {}
        for line in paragraph.splitlines():
            if not line[:1].isspace() and ": " in line:
                key, value = line.split(": ", 1)
                if key in fields:
                    fail("apt-metadata", "duplicate package field")
                fields[key] = value
        yield fields

def binary_run(stage, argv):
    try:
        result = subprocess.run(argv, env={**os.environ, "LC_ALL": "C"}, check=False,
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    except OSError:
        fail(stage, "required command unavailable")
    if result.returncode:
        fail(stage, f"expected successful command; exit={result.returncode}")
    return result.stdout

def verify_runner_mirror_text(data):
    # This root-managed file configures APT's transport, NOT package
    # provenance. Do not require a literal runner-image build-time format:
    # actual cloud initialization can rewrite lines, comments or priorities.
    # No raw addresses or content leave the current runner. Only the
    # independent signed Release -> exact Packages -> .deb chain below
    # grants package identity; APT itself enforces authenticated download.
    known = {uri.rstrip("/") for uri, _ in MIRROR_LINES}
    counts = {"lines": 0, "comments": 0, "blank": 0, "known": 0, "other": 0, "noncanonical": 0}
    for line in data.decode("ascii", "replace").splitlines():
        counts["lines"] += 1
        fields = line.split()
        if not fields:
            counts["blank"] += 1
        elif fields[0].startswith("#"):
            counts["comments"] += 1
        else:
            counts["known" if fields[0].rstrip("/") in known else "other"] += 1
            if tuple(fields) not in MIRROR_LINES:
                counts["noncanonical"] += 1
    return counts

def verify_runner_mirror_file():
    try:
        fd = os.open(MIRROR_FILE, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
        try:
            st = os.fstat(fd)
            if not stat.S_ISREG(st.st_mode) or st.st_uid != 0 or st.st_mode & 0o022 or st.st_nlink != 1 or not 0 < st.st_size <= 1024:
                fail("apt-mirror-list", "expected bounded root-owned regular mirror list")
            data = os.read(fd, 1025)
            after = os.fstat(fd)
            if len(data) != st.st_size or (st.st_dev, st.st_ino, st.st_size, st.st_mtime_ns, st.st_ctime_ns) != (after.st_dev, after.st_ino, after.st_size, after.st_mtime_ns, after.st_ctime_ns):
                fail("apt-mirror-list", "configured mirror list changed during read")
        finally:
            os.close(fd)
    except OSError:
        fail("apt-mirror-list", "missing fixed configured mirror list")
    counts = verify_runner_mirror_text(data)
    print("font-artifact: configured root-owned transport metadata " +
          " ".join(f"{name}={value}" for name, value in counts.items()), flush=True)

def signed_index_metadata(evidence, list_root=pathlib.Path("/var/lib/apt/lists"),
                          keyring=pathlib.Path("/usr/share/keyrings/ubuntu-archive-keyring.gpg")):
    # The consumer must independently verify the signed Release and the
    # decompressed Packages bytes, not merely trust the producer's receipt.
    targets = run("apt-indices", ["timeout", "--kill-after=5s", "30s", "apt-get", "indextargets"], True)
    candidate_paths = set()
    if any(location.split()[0].rstrip("/") == RUNNER_MIRROR for location in evidence["origins"]):
        verify_runner_mirror_file()
    for location in evidence["origins"]:
        base, branch, arch, kind = location.split()
        suite = branch.split("/")[0]
        expected_uri = f"{base.rstrip('/')}/dists/{suite}/main/binary-amd64/Packages"
        for item in deb822(targets):
            if item.get("URI") != expected_uri:
                continue
            required = {"MetaKey": "main/binary-amd64/Packages", "Origin": "Ubuntu", "Label": "Ubuntu",
                        "Codename": "noble", "Suite": suite, "Architecture": "amd64",
                        "Component": "main", "Trusted": "yes"}
            mismatches = [key for key, value in required.items() if item.get(key) != value]
            if mismatches:
                fail("apt-indices", "candidate index lacks exact trusted Ubuntu origin; fields=" + ",".join(mismatches))
            index = pathlib.Path(item.get("Filename", ""))
            if index.parent != list_root or not regular(index):
                fail("apt-indices", "missing configured regular package index")
            suffix = f"_dists_{suite}_main_binary-amd64_Packages"
            match = re.fullmatch(r"([A-Za-z0-9._-]+)"+re.escape(suffix)+r"(?:\.(?:lz4|gz|xz))?", index.name)
            if not match:
                fail("apt-indices", "unexpected configured package index name")
            release = list_root / (match.group(1)+f"_dists_{suite}_InRelease")
            if not regular(release) or not regular(keyring):
                fail("signed-release", "missing Ubuntu signed release or archive keyring")
            candidate_paths.add((index, release, suite))
    if not candidate_paths:
        fail("apt-indices", "expected exact trusted Ubuntu package index")
    print(f"font-artifact: structured trusted candidate indices={len(candidate_paths)}", flush=True)
    matched = False
    for index, release, suite in sorted(candidate_paths):
        signed = binary_run("signed-release", ["timeout", "--kill-after=5s", "30s", "gpgv", "--keyring", str(keyring), "--output", "-", str(release)])
        if not signed or len(signed) > 1024 * 1024:
            fail("signed-release", "missing bounded signed release payload")
        lines = signed.decode("utf-8", "strict").splitlines()
        for field, value in [("Origin", "Ubuntu"), ("Label", "Ubuntu"), ("Codename", "noble"), ("Suite", suite)]:
            if lines.count(f"{field}: {value}") != 1:
                fail("signed-release", "signed release origin/suite differs")
        hashes = []
        in_sha = False
        for line in lines:
            if line == "SHA256:":
                in_sha = True
                continue
            if line and not line[0].isspace():
                in_sha = False
            if in_sha:
                m = re.fullmatch(r"\s+([0-9a-f]{64})\s+(\d+)\s+main/binary-amd64/Packages", line)
                if m:
                    hashes.append((m.group(1), int(m.group(2))))
        if len(hashes) != 1 or not 0 < hashes[0][1] <= 32 * 1024 * 1024:
            fail("signed-index", "expected bounded SHA-256 in signed Release")
        data = binary_run("signed-index", ["timeout", "--kill-after=5s", "30s", "/usr/lib/apt/apt-helper", "cat-file", str(index)])
        if (hashlib.sha256(data).hexdigest(), len(data)) != hashes[0]:
            fail("signed-index", "configured Packages bytes differ from signed Release")
        for paragraph in data.split(b"\n\n"):
            if not paragraph.startswith(b"Package: fonts-noto-cjk\n"):
                continue
            entry = next(deb822(paragraph.decode("utf-8", "strict")))
            if entry.get("Version") != evidence["version"]:
                continue
            if any(entry.get(k)!=v for k,v in {"Package": PACKAGE, "Architecture": "all", "Filename": evidence["filename"], "Size": str(evidence["size"]), "SHA256": evidence["sha256"]}.items()):
                fail("signed-package", "package record differs from signed index")
            matched = True
    if not matched:
        fail("signed-package", "candidate package absent from independently verified signed index")
    print("font-artifact: exact Ubuntu archive signature, Packages hash and candidate package verified", flush=True)

def metadata():
    policy = run("apt-policy", ["timeout", "--kill-after=5s", "30s", "apt-cache", "policy", PACKAGE], True)
    candidates = re.findall(r"^\s*Candidate:\s*(\S+)\s*$", policy, re.M)
    if len(candidates) != 1 or not VERSION.fullmatch(candidates[0]) or candidates[0] == "(none)":
        fail("apt-policy", "expected one authenticated candidate version")
    version = candidates[0]
    active = False
    origins = []
    for line in policy.splitlines():
        version_line = re.fullmatch(r"\s*(?:\*\*\*\s+)?(\S+)\s+\d+\s*", line)
        if version_line:
            active = version_line.group(1) == version
            continue
        entry = re.fullmatch(r"\s*\d+\s+(.+)\s*", line)
        if active and entry:
            location = entry.group(1).strip()
            if location == "/var/lib/dpkg/status":
                continue
            if not ORIGIN.fullmatch(location):
                fail("apt-policy", "candidate source outside configured official Ubuntu noble main")
            origins.append(location)
    if not origins:
        fail("apt-policy", "expected official Ubuntu package origin")
    output = run("apt-metadata", ["timeout", "--kill-after=5s", "30s", "apt-cache", "show", "--no-all-versions", f"{PACKAGE}={version}"], True)
    records = []
    for paragraph in output.strip().split("\n\n"):
        fields = {}
        for line in paragraph.splitlines():
            if not line[:1].isspace() and ": " in line:
                key, value = line.split(": ", 1)
                if key in fields:
                    fail("apt-metadata", "duplicate package field")
                fields[key] = value
        if fields.get("Package") != PACKAGE or fields.get("Version") != version or fields.get("Architecture") != "all":
            continue
        name = fields.get("Filename", "")
        digest = fields.get("SHA256", "")
        size = fields.get("Size", "")
        # A preinstalled exact version may also have a dpkg-status-only
        # record. It grants no archive authority; an independent complete
        # repository record and signed index must still match.
        if not name and not digest and not size and fields.get("Status") == "install ok installed":
            continue
        if not re.fullmatch(r"pool/main/f/fonts-noto-cjk/[A-Za-z0-9.+:%~_\-]+\.deb", name) or not SHA.fullmatch(digest) or not size.isascii() or not size.isdigit() or not 0 < int(size) <= MAX_BYTES:
            fail("apt-metadata", "expected exact public package path, SHA-256 and bounded size")
        records.append((digest, int(size), name))
    if not records or len(set(records)) != 1:
        fail("apt-metadata", "missing or conflicting authenticated package metadata")
    digest, size, name = records[0]
    evidence = {"schema": SCHEMA, "package": PACKAGE, "version": version, "architecture": "all",
                "sha256": digest, "size": size, "filename": name, "origins": sorted(set(origins))}
    signed_index_metadata(evidence)
    return evidence

def regular(path):
    try:
        return stat.S_ISREG(path.lstat().st_mode) and not path.is_symlink()
    except OSError:
        return False

def check_deb(path, evidence):
    if not regular(path) or path.stat().st_size != evidence["size"]:
        fail("package", "expected regular package with authenticated size")
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    if digest.hexdigest() != evidence["sha256"]:
        fail("package", "SHA-256 differs from authenticated APT metadata")
    for field, expected in (("Package", PACKAGE), ("Version", evidence["version"]), ("Architecture", "all")):
        value = run("package-control", ["timeout", "--kill-after=5s", "30s", "dpkg-deb", "-f", str(path), field], True).strip()
        if value != expected:
            fail("package-control", f"unexpected {field}")

def install(directory, expected_sha):
    if not SHA.fullmatch(expected_sha):
        fail("artifact-pin", "missing same-run producer package SHA-256")
    if not directory.is_dir() or directory.is_symlink() or sorted(x.name for x in directory.iterdir()) != ["font.deb", "receipt.json"]:
        fail("artifact-shape", "expected exactly the package and receipt")
    receipt = directory / "receipt.json"
    if not regular(receipt) or receipt.stat().st_size > 4096:
        fail("artifact-receipt", "missing bounded receipt")
    try:
        supplied = json.loads(receipt.read_text())
    except (ValueError, OSError):
        fail("artifact-receipt", "invalid receipt")
    current = metadata()
    if not isinstance(supplied, dict) or set(supplied) != set(current) or any(supplied.get(k) != v for k, v in current.items() if k != "origins"):
        fail("artifact-receipt", "package identity differs from local authenticated APT metadata")
    origins = supplied.get("origins")
    if not isinstance(origins, list) or not origins or not all(isinstance(x, str) and ORIGIN.fullmatch(x) for x in origins) or supplied["sha256"] != expected_sha:
        fail("artifact-pin", "wrong authenticated origin or same-run hash")
    package = directory / "font.deb"
    check_deb(package, current)
    # No network, package fallback or exposed credentials. Root owns the
    # timer for the local package install; exact package checked above.
    run("local-install", ["sudo", "timeout", "--kill-after=10s", "90s", "dpkg", "--install", str(package)])
    status = run("installed-package", ["timeout", "--kill-after=5s", "30s", "dpkg-query", "-W", "-f=${Status}\n${Version}", PACKAGE], True)
    if status.strip() != f"install ok installed\n{current['version']}":
        fail("installed-package", "expected exact installed package/version")
    verify = run("installed-files", ["timeout", "--kill-after=5s", "30s", "dpkg", "-V", PACKAGE], True)
    if verify.strip():
        fail("installed-files", "installed package verification differs")
    families = run("zh-tw-font", ["timeout", "--kill-after=5s", "30s", "fc-list", ":lang=zh-tw", "family"], True)
    if not families.strip():
        fail("zh-tw-font", "expected nonempty Traditional Chinese font family; actual=empty")
    print("font-artifact: ready exact authenticated same-run package and zh-TW")

def cache_key(evidence):
    # Callers obtain evidence only after current signed Release / Packages
    # verification. Transport origins may change, package bytes may not.
    fields = [evidence[k] for k in ("schema", "package", "version", "architecture", "filename", "size", "sha256")]
    return "ubuntu-noble-cjk-v1-" + hashlib.sha256(json.dumps(fields, separators=(",", ":")).encode()).hexdigest()


def write_output(key, value):
    output = os.environ.get("GITHUB_OUTPUT")
    if not output:
        fail("producer-output", "missing same-run workflow output")
    with open(output, "a", encoding="utf-8") as handle:
        handle.write(f"{key}={value}\n")


def cached_package(cache, destination, evidence):
    # Cached transport is untrusted. Never install from the cache path or
    # restore a receipt. Open the exact regular file relative to its bounded
    # directory, copy to the owned scratch, and verify the copied package.
    if not os.path.lexists(cache):
        return False
    try:
        fd = os.open(cache, os.O_RDONLY | os.O_NOFOLLOW | os.O_DIRECTORY | os.O_CLOEXEC)
        try:
            parent = os.fstat(fd)
            if not os.path.samestat(parent, cache.lstat()) or sorted(os.listdir(fd)) != ["font.deb"]:
                fail("cache-shape", "expected exactly one regular cached package")
            with os.fdopen(os.open("font.deb", os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW | os.O_CLOEXEC, dir_fd=fd), "rb") as source:
                before = os.fstat(source.fileno())
                if not stat.S_ISREG(before.st_mode) or before.st_nlink != 1 or before.st_size != evidence["size"]:
                    fail("cache-package", "expected regular single-link authenticated package size")
                count = 0
                with destination.open("xb") as out:
                    for chunk in iter(lambda: source.read(1024 * 1024), b""):
                        count += len(chunk)
                        if count > evidence["size"]:
                            fail("cache-package", "cached package changed during copy")
                        out.write(chunk)
                pin = lambda x: (x.st_dev, x.st_ino, x.st_size, x.st_mtime_ns, x.st_ctime_ns, x.st_mode, x.st_nlink)
                after = os.fstat(source.fileno())
                current = os.stat("font.deb", dir_fd=fd, follow_symlinks=False)
                if count != evidence["size"] or pin(before) != pin(after) or pin(before) != pin(current) or not os.path.samestat(parent, cache.lstat()) or sorted(os.listdir(fd)) != ["font.deb"]:
                    fail("cache-package", "cached package or directory changed during copy")
        finally:
            os.close(fd)
    except OSError:
        fail("cache-package", "missing or unsafe cached package")
    check_deb(destination, evidence)
    return True


def prepare(directory, cache=None, expected_cache_key=None):
    evidence = metadata()
    if directory.exists() or directory.is_symlink():
        fail("producer-directory", "expected unused artifact directory")
    if (cache is None) != (expected_cache_key is None) or cache is not None and (cache == directory or expected_cache_key != cache_key(evidence)):
        fail("cache-key", "current authenticated package identity differs")
    hit = False
    with tempfile.TemporaryDirectory(dir=directory.parent) as scratch:
        cached = pathlib.Path(scratch) / "font.deb"
        if cache is not None:
            hit = cached_package(cache, cached, evidence)
        if hit:
            print("font-artifact: exact cached package independently authenticated", flush=True)
            package = cached
        else:
            print("font-artifact: download one authenticated fonts-noto-cjk package (180s wall bound)", flush=True)
            # Resolved root-managed mirror URLs are transport data, never log material.
            run("apt-download", ["timeout", "--kill-after=10s", "180s", "apt-get", *APT, "download", f"{PACKAGE}={evidence['version']}"], capture=True, cwd=scratch)
            files = list(pathlib.Path(scratch).iterdir())
            if len(files) != 1 or files[0].suffix != ".deb":
                fail("apt-download", "expected one exact public package")
            package = files[0]
            check_deb(package, evidence)
        directory.mkdir(mode=0o700)
        package.rename(directory / "font.deb")
        (directory / "receipt.json").write_text(json.dumps(evidence, sort_keys=True) + "\n")
    install(directory, evidence["sha256"])
    if cache is not None and not hit:
        # Publish no prior evidence: only the just-installed, verified package
        # bytes are saved for future runs; never a receipt or an artifact ID.
        try:
            cache.mkdir(mode=0o700)
            with os.fdopen(os.open(directory / "font.deb", os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW | os.O_CLOEXEC), "rb") as source, (cache / "font.deb").open("xb") as out:
                before = os.fstat(source.fileno())
                if not stat.S_ISREG(before.st_mode) or before.st_nlink != 1 or before.st_size != evidence["size"]:
                    fail("cache-save", "expected current verified package size")
                count = 0
                for chunk in iter(lambda: source.read(1024 * 1024), b""):
                    count += len(chunk)
                    if count > evidence["size"]:
                        fail("cache-save", "current verified package changed")
                    out.write(chunk)
                after = os.fstat(source.fileno())
                if count != evidence["size"] or not os.path.samestat(before, after) or before.st_mtime_ns != after.st_mtime_ns or before.st_ctime_ns != after.st_ctime_ns:
                    fail("cache-save", "current verified package changed")
        except OSError:
            fail("cache-save", "expected unused package cache")
        check_deb(cache / "font.deb", evidence)
    write_output("package-sha", evidence["sha256"])

def main():
    try:
        args = sys.argv[1:]
        if len(args) == 2 and args[0] == "prepare":
            prepare(pathlib.Path(args[1]).absolute())
        elif len(args) == 4 and args[0] == "prepare":
            prepare(pathlib.Path(args[1]).absolute(), pathlib.Path(args[2]).absolute(), args[3])
        elif args == ["cache-key"]:
            write_output("cache-key", cache_key(metadata()))
        elif len(args) == 3 and args[0] == "install":
            install(pathlib.Path(args[1]).absolute(), args[2])
        else:
            fail("arguments", "expected cache-key, prepare DIR [CACHE KEY], or install DIR SHA")
        return 0
    except FontError as err:
        print(err, file=sys.stderr)
        return 1
    except (OSError, ValueError, TypeError):
        print("font-artifact: I/O or metadata failed; expected complete authenticated package", file=sys.stderr)
        return 1

if __name__ == "__main__":
    sys.exit(main())
