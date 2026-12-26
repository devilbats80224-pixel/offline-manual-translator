import hashlib
import contextlib
import io
import importlib.util
import json
import os
import pathlib
import tempfile
import unittest
from unittest import mock

PATH = pathlib.Path(__file__).resolve().parents[1] / "scripts/ubuntu-cjk-font-artifact.py"
SPEC = importlib.util.spec_from_file_location("font_artifact", PATH)
font = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(font)

def sha(data):
    return hashlib.sha256(data).hexdigest()

class FontArtifact(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = pathlib.Path(self.tmp.name)
        self.data = b"synthetic tests only, never an installed package"
        self.version = "1:20230817+repack1-3"
        self.evidence = {"schema": font.SCHEMA, "package": font.PACKAGE, "version": self.version, "architecture":"all",
                         "sha256": sha(self.data), "size": len(self.data), "filename": "pool/main/f/fonts-noto-cjk/fonts-noto-cjk_test_all.deb",
                         "origins": ["http://azure.archive.ubuntu.com/ubuntu noble/main amd64 Packages"]}
        self.calls = []
    def files(self, supplied=None, data=None):
        directory = self.root / "artifact"
        directory.mkdir()
        (directory / "font.deb").write_bytes(self.data if data is None else data)
        (directory / "receipt.json").write_text(json.dumps(self.evidence if supplied is None else supplied))
        return directory
    def fake_run(self, stage, arguments, capture=False, cwd=None):
        self.calls.append((stage, arguments))
        if stage == "package-control":
            return {"Package":font.PACKAGE, "Version":self.version, "Architecture":"all"}[arguments[-1]]+"\n"
        if stage == "installed-package":
            return "install ok installed\n"+self.version
        if stage == "installed-files":
            return ""
        if stage == "zh-tw-font":
            return "Noto Sans CJK TC\n"
        if stage == "apt-download":
            pathlib.Path(cwd, "fonts-noto-cjk_test_all.deb").write_bytes(self.data)
        return ""
    def test_same_run_exact_package_local_install_and_original_font_gate(self):
        directory=self.files()
        with mock.patch.object(font, "metadata", return_value=self.evidence), mock.patch.object(font, "run", side_effect=self.fake_run):
            font.install(directory,self.evidence["sha256"])
        stages=[s for s,_ in self.calls]
        self.assertEqual(stages,["package-control"]*3+["local-install","installed-package","installed-files","zh-tw-font"])
        self.assertEqual(self.calls[3][1],["sudo","timeout","--kill-after=10s","90s","dpkg","--install",str(directory/"font.deb")])
        self.assertEqual(self.calls[-1][1][-3:],["fc-list",":lang=zh-tw","family"])
        self.assertFalse(any("apt-get" in argv for _,argv in self.calls))
    def test_wrong_digest_missing_file_wrong_receipt_and_empty_font_fail_closed(self):
        for mode in ["wrong-pin","wrong-bytes","wrong-receipt","missing","extra","wrong-origin"]:
            with self.subTest(mode=mode):
                with tempfile.TemporaryDirectory(dir=self.root) as r:
                    d=pathlib.Path(r);receipt=dict(self.evidence)
                    if mode=="wrong-receipt":receipt["version"]="1:other"
                    if mode=="wrong-origin":receipt["origins"]=["http://untrusted.invalid/ubuntu noble/main amd64 Packages"]
                    (d/"receipt.json").write_text(json.dumps(receipt))
                    if mode!="missing":(d/"font.deb").write_bytes(b"x"*len(self.data) if mode=="wrong-bytes" else self.data)
                    if mode=="extra":(d/"extra").write_text("no")
                    with mock.patch.object(font,"metadata",return_value=self.evidence),mock.patch.object(font,"run",side_effect=self.fake_run):
                        with self.assertRaises(font.FontError): font.install(d,"0"*64 if mode=="wrong-pin" else self.evidence["sha256"])
                    self.assertFalse(any(s=="local-install" for s,_ in self.calls))
        directory=self.files()
        def empty(stage,argv,capture=False,cwd=None):
            return "" if stage=="zh-tw-font" else self.fake_run(stage,argv,capture,cwd)
        with mock.patch.object(font,"metadata",return_value=self.evidence),mock.patch.object(font,"run",side_effect=empty):
            with self.assertRaisesRegex(font.FontError,"actual=empty"):
                font.install(directory,self.evidence["sha256"])
    def test_producer_downloads_once_authenticated_then_local_install(self):
        output=self.root/"output"
        log=io.StringIO()
        def download_captured(stage,argv,capture=False,cwd=None):
            if stage=="apt-download":
                self.assertTrue(capture,"raw configured mirror transport must not reach workflow logs")
                self.fake_run(stage,argv,capture,cwd)
                return "synthetic resolved transport detail never printed"
            return self.fake_run(stage,argv,capture,cwd)
        with contextlib.redirect_stdout(log),mock.patch.dict(os.environ,{"GITHUB_OUTPUT":str(output)}),mock.patch.object(font,"metadata",return_value=self.evidence),mock.patch.object(font,"run",side_effect=download_captured):
            font.prepare(self.root/"artifact")
        self.assertNotIn("synthetic resolved transport detail",log.getvalue())
        dl=[a for s,a in self.calls if s=="apt-download"]
        self.assertEqual(len(dl),1)
        self.assertEqual(dl[0],["timeout","--kill-after=10s","180s","apt-get",*font.APT,"download",f"{font.PACKAGE}={self.version}"])
        self.assertIn("APT::Get::AllowUnauthenticated=false",dl[0])
        self.assertEqual(output.read_text(),"package-sha="+self.evidence["sha256"]+"\n")
        self.assertEqual(sorted(x.name for x in (self.root/"artifact").iterdir()),["font.deb","receipt.json"])
    def test_verified_package_cache_miss_then_hit_reauthenticates_and_seals_fresh_receipt(self):
        cache=self.root/"cache";first=self.root/"first";second=self.root/"second";out=self.root/"output"
        key=font.cache_key(self.evidence)
        self.assertRegex(key,r"^ubuntu-noble-cjk-v1-[0-9a-f]{64}$")
        with mock.patch.dict(os.environ,{"GITHUB_OUTPUT":str(out)}),mock.patch.object(font,"metadata",return_value=self.evidence) as auth,mock.patch.object(font,"run",side_effect=self.fake_run):
            font.prepare(first,cache,key)
            self.assertEqual(auth.call_count,2)
            self.assertEqual(sorted(x.name for x in cache.iterdir()),["font.deb"])
            self.assertEqual((cache/"font.deb").read_bytes(),self.data)
            fresh=dict(self.evidence,origins=["https://archive.ubuntu.com/ubuntu noble/main amd64 Packages"])
            auth.return_value=fresh
            self.assertEqual(font.cache_key(fresh),key)
            font.prepare(second,cache,key)
            self.assertEqual(auth.call_count,4)
        self.assertEqual(sum(s=="apt-download" for s,_ in self.calls),1)
        self.assertEqual(sum(s=="local-install" for s,_ in self.calls),2)
        self.assertEqual(json.loads((second/"receipt.json").read_text()),fresh)
        self.assertEqual(out.read_text(),("package-sha="+self.evidence["sha256"]+"\n")*2)
        self.assertNotEqual((first/"font.deb").stat().st_ino,(second/"font.deb").stat().st_ino)
        self.assertNotEqual((cache/"font.deb").stat().st_ino,(second/"font.deb").stat().st_ino)

    def test_cache_rejects_wrong_key_bytes_symlink_receipt_hardlink_and_auth_failure(self):
        key=font.cache_key(self.evidence)
        for change in ["version","size","sha256","filename"]:
            bad=dict(self.evidence);bad[change]=str(bad[change])+"1"
            self.assertNotEqual(font.cache_key(bad),key)
        for case in ["wrong-key","wrong-bytes","wrong-size","symlink","receipt","hardlink","directory-symlink","auth"]:
            with self.subTest(case=case),tempfile.TemporaryDirectory(dir=self.root) as tmp:
                d=pathlib.Path(tmp);cache=d/"cache";artifact=d/"artifact";cache.mkdir()
                package=cache/"font.deb";package.write_bytes(self.data)
                if case=="wrong-bytes":package.write_bytes(b"x"*len(self.data))
                if case=="wrong-size":package.write_bytes(self.data+b"x")
                if case=="symlink":package.unlink();(d/"foreign").write_bytes(self.data);package.symlink_to(d/"foreign")
                if case=="receipt":(cache/"receipt.json").write_text("{}")
                if case=="hardlink":os.link(package,d/"foreign")
                if case=="directory-symlink":cache.rename(d/"foreign-dir");cache.symlink_to(d/"foreign-dir",target_is_directory=True)
                self.calls=[]
                with mock.patch.dict(os.environ,{"GITHUB_OUTPUT":str(d/"output")}),mock.patch.object(font,"metadata",side_effect=font.FontError("signature held") if case=="auth" else None,return_value=self.evidence),mock.patch.object(font,"run",side_effect=self.fake_run):
                    with self.assertRaises(font.FontError):
                        font.prepare(artifact,cache,"wrong-key" if case=="wrong-key" else key)
                self.assertFalse(artifact.exists())
                self.assertFalse(any(s in {"apt-download","local-install"} for s,_ in self.calls))
                self.assertFalse((d/"output").exists())

    def test_real_metadata_parser_excludes_status_only_and_foreign_source(self):
        policy=f"""fonts-noto-cjk:
  Installed: {self.version}
  Candidate: {self.version}
  Version table:
 *** {self.version} 500
        500 http://azure.archive.ubuntu.com/ubuntu noble/main amd64 Packages
        100 /var/lib/dpkg/status
"""
        status=f"Package: fonts-noto-cjk\nVersion: {self.version}\nArchitecture: all\nStatus: install ok installed\n"
        repository=f"Package: fonts-noto-cjk\nVersion: {self.version}\nArchitecture: all\nFilename: {self.evidence['filename']}\nSize: {self.evidence['size']}\nSHA256: {self.evidence['sha256']}\n"
        with mock.patch.object(font,"run",side_effect=[policy,status+"\n"+repository]),mock.patch.object(font,"signed_index_metadata") as signed:
            self.assertEqual(font.metadata(),self.evidence)
            signed.assert_called_once_with(self.evidence)
        for bad_policy,bad_show in [(policy.replace("azure.archive.ubuntu.com","untrusted.invalid"),repository),(policy,status),(policy,repository+"\n"+repository.replace(self.evidence["sha256"],"0"*64))]:
            with mock.patch.object(font,"run",side_effect=[bad_policy,bad_show]),mock.patch.object(font,"signed_index_metadata") as signed:
                with self.assertRaises(font.FontError):font.metadata()
                signed.assert_not_called()
    def test_documented_runner_mirror_origin_authenticates_as_configured(self):
        policy=f"""fonts-noto-cjk:
  Installed: (none)
  Candidate: {self.version}
  Version table:
     {self.version} 500
        500 mirror+file:/etc/apt/apt-mirrors.txt noble/main amd64 Packages
"""
        repository=f"Package: fonts-noto-cjk\nVersion: {self.version}\nArchitecture: all\nFilename: {self.evidence['filename']}\nSize: {self.evidence['size']}\nSHA256: {self.evidence['sha256']}\n"
        expected=self.evidence|{"origins":["mirror+file:/etc/apt/apt-mirrors.txt noble/main amd64 Packages"]}
        with mock.patch.object(font,"run",side_effect=[policy,repository]),mock.patch.object(font,"signed_index_metadata") as signed:
            self.assertEqual(font.metadata(),expected)
            signed.assert_called_once_with(expected)

    def test_runner_transport_format_not_package_authority(self):
        # Comments, blank lines, alternate root-managed mirror formatting
        # do not grant package authority. Signature and exact SHA/size do.
        data=b"# Runner-provided transport\n\nhttps://archive.ubuntu.com/ubuntu priority:2\nhttps://security.ubuntu.com/ubuntu/ priority:3\n"
        self.assertEqual(font.verify_runner_mirror_text(data),{"lines":4,"comments":1,"blank":1,"known":2,"other":0,"noncanonical":1})

    def test_runner_mirror_list_reports_only_fixed_counts_without_granting_authority(self):
        azure=b"http://azure.archive.ubuntu.com/ubuntu/\tpriority:1\n"
        fallback=b"https://archive.ubuntu.com/ubuntu/\tpriority:2\nhttps://security.ubuntu.com/ubuntu/\tpriority:3\n"
        self.assertEqual(font.verify_runner_mirror_text(azure+fallback),{"lines":3,"comments":0,"blank":0,"known":3,"other":0,"noncanonical":0})
        self.assertEqual(font.verify_runner_mirror_text(fallback)["known"],2)
        for varied in [b"",azure,azure+fallback+b"https://foreign.invalid/ubuntu/ priority:4\n",fallback.replace(b"priority:2",b"priority:1"),fallback.replace(b"archive.ubuntu.com",b"archive.ubuntu.com.foreign.invalid"),fallback.replace(b"ubuntu/",b"ubuntu/snapshot/"),fallback+b"\xff"]:
            with self.subTest(varied=varied):
                # No transport bytes are returned or considered a package
                # signature, and all counts have a fixed bounded schema.
                counts=font.verify_runner_mirror_text(varied)
                self.assertEqual(set(counts),{"lines","comments","blank","known","other","noncanonical"})
                self.assertTrue(all(type(v) is int and v>=0 for v in counts.values()))
        self.assertEqual(font.verify_runner_mirror_text(azure+fallback+b"https://foreign.invalid/ubuntu/ priority:4\n")["other"],1)

    def test_signature_and_package_index_independent_from_receipt(self):
        path=self.root/"azure.archive.ubuntu.com_ubuntu_dists_noble_main_binary-amd64_Packages.lz4"
        release=self.root/"azure.archive.ubuntu.com_ubuntu_dists_noble_InRelease"
        keyring=self.root/"archive.gpg";path.touch();release.touch();keyring.touch()
        index=("Package: fonts-noto-cjk\nVersion: "+self.version+"\nArchitecture: all\nFilename: "+self.evidence["filename"]+"\nSize: "+str(len(self.data))+"\nSHA256: "+sha(self.data)+"\n\n").encode()
        def signed(content):
            return ("Origin: Ubuntu\nLabel: Ubuntu\nCodename: noble\nSuite: noble\nSHA256:\n "+sha(content)+" "+str(len(content))+" main/binary-amd64/Packages\n").encode()
        listing=f"""MetaKey: main/binary-amd64/Packages
URI: http://azure.archive.ubuntu.com/ubuntu/dists/noble/main/binary-amd64/Packages
Origin: Ubuntu
Label: Ubuntu
Codename: noble
Suite: noble
Architecture: amd64
Component: main
Trusted: yes
Filename: {path}
"""
        with mock.patch.object(font,"run",return_value=listing),mock.patch.object(font,"binary_run",side_effect=[signed(index),index]) as binary:
            font.signed_index_metadata(self.evidence,self.root,keyring)
            self.assertEqual(binary.call_args_list[0][0][1][3],"gpgv")
            self.assertEqual(binary.call_args_list[1][0][1][3],"/usr/lib/apt/apt-helper")
        # APT reports the documented local mirror transport for the same
        # signed Release. It still must verify the independent chain and all
        # exact package fields, never trust a mirror-list assertion alone.
        mirror_evidence=self.evidence|{"origins":["mirror+file:/etc/apt/apt-mirrors.txt noble/main amd64 Packages"]}
        mirror_index=self.root/"_etc_apt_apt-mirrors.txt_dists_noble_main_binary-amd64_Packages.lz4"
        mirror_release=self.root/"_etc_apt_apt-mirrors.txt_dists_noble_InRelease"
        mirror_index.touch();mirror_release.touch()
        mirrored=listing.replace(str(path),str(mirror_index)).replace("http://azure.archive.ubuntu.com/ubuntu","mirror+file:/etc/apt/apt-mirrors.txt")
        with mock.patch.object(font,"verify_runner_mirror_file") as mirror, mock.patch.object(font,"run",return_value=mirrored),mock.patch.object(font,"binary_run",side_effect=[signed(index),index]) as binary:
            font.signed_index_metadata(mirror_evidence,self.root,keyring)
            mirror.assert_called_once()
            self.assertEqual(binary.call_args_list[0][0][1][-1],str(mirror_release))
            self.assertEqual(binary.call_args_list[1][0][1][-1],str(mirror_index))
        with mock.patch.object(font,"verify_runner_mirror_file",side_effect=font.FontError("mirror held")),mock.patch.object(font,"run",return_value=mirrored),mock.patch.object(font,"binary_run") as binary:
            with self.assertRaises(font.FontError):
                font.signed_index_metadata(mirror_evidence,self.root,keyring)
            binary.assert_not_called()
        with mock.patch.object(font,"verify_runner_mirror_file"),mock.patch.object(font,"run",return_value=mirrored),mock.patch.object(font,"binary_run",side_effect=[signed(index),index+b"x"]):
            with self.assertRaises(font.FontError):
                font.signed_index_metadata(mirror_evidence,self.root,keyring)
        for label,release_bytes,index_bytes,listing_text in [
            ("unsigned",b"",index,listing),("index-hash",signed(index),index+b"x",listing),
            ("signed-wrong-package",signed(index.replace(sha(self.data).encode(),b"0"*64)),index.replace(sha(self.data).encode(),b"0"*64),listing),
            ("untrusted-index",signed(index),index,listing.replace("Trusted: yes","Trusted: no")),
            ("wrong-origin",signed(index),index,listing.replace("Origin: Ubuntu","Origin: Other")),
            ("wrong-suite",signed(index).replace(b"Suite: noble",b"Suite: jammy"),index,listing),
        ]:
            with self.subTest(label=label),mock.patch.object(font,"run",return_value=listing_text),mock.patch.object(font,"binary_run",side_effect=[release_bytes,index_bytes]):
                with self.assertRaises(font.FontError):font.signed_index_metadata(self.evidence,self.root,keyring)

if __name__=="__main__":
    unittest.main()
