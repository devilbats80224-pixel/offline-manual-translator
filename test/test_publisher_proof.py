import hashlib
import contextlib
import io
import importlib.util
import json
import os
import pathlib
import tempfile
import unittest
import urllib.error
from unittest.mock import patch
import zipfile

P=pathlib.Path(__file__).resolve().parents[1]/"scripts/publisher-proof.py"
spec=importlib.util.spec_from_file_location("publisher_proof",P)
proof=importlib.util.module_from_spec(spec)
spec.loader.exec_module(proof)

CTX={"repo":"devilbats80224-pixel/offline-manual-translator","repo_id":42,"run":90,
     "head":"a"*40,"checkout":"b"*40,"workflow":"c"*64,"sources":"d"*64,
     "bundle":{"id":123,"digest":"e"*64,"manifest":"f"*64}}
def step(name,result="success"):
    return {"name":name,"status":"completed","conclusion":result,
            "started_at":"2026-01-01T00:00:00Z","completed_at":"2026-01-01T00:00:05Z"}
def job(name,attempt=1,runner="macos-26",steps=(),result="success"):
    return {"id":100+attempt if runner=="macos-26" else 200+attempt,
            "name":name,"run_id":90,"run_attempt":attempt,"head_sha":"a"*40,
            "runner_id":42,"labels":[runner],"status":"completed","conclusion":result,
            "started_at":"2026-01-01T00:00:00Z","completed_at":"2026-01-01T00:00:10Z",
            "steps":list(steps)}
def artifact(name,number):
    return {"id":number,"name":name,"digest":"sha256:"+"1"*64,"size_in_bytes":200,
            "expired":False,"created_at":"2026-01-01T00:00:01Z","updated_at":"2026-01-01T00:00:01Z",
            "workflow_run":{"id":90,"head_sha":"a"*40,"repository_id":42,"head_repository_id":42}}
def fixtures(shard="core"):
    j=job(proof.NATIVE,steps=[step(proof.SETUP),step(proof.test_step(shard)),step(proof.upload_step(shard))],result="failure")
    v=job(proof.verifier_job(shard),runner="ubuntu-24.04",steps=[step(proof.VERIFY),step(proof.PIN)])
    artifacts=[artifact(proof.native_name(90,1,shard),301),artifact(proof.pin_name(90,1,shard),302)]
    return {1:[j,v]},artifacts

class PublisherProofTests(unittest.TestCase):
    def test_exact_prior_success_despite_other_shard_failure(self):
        jobs,arts=fixtures()
        found=proof.choose(CTX,2,"core",jobs,arts,reuse=True)
        self.assertEqual(found["producer"]["id"],301)
        self.assertEqual(found["pin"]["id"],302)
        self.assertEqual(found["attempt"],1)

    def test_fail_closed_mutations(self):
        changes=[
            lambda j,a:j[1][0].update(head_sha="z"*40),
            lambda j,a:j[1][0].update(run_attempt=2),
            lambda j,a:j[1][0].update(run_id=91),
            lambda j,a:j[1][0].update(runner_id=0),
            lambda j,a:j[1][0].update(labels=["macos-26-intel"]),
            lambda j,a:j[1][0].update(conclusion="cancelled"),
            lambda j,a:j[1][0]["steps"][1].update(conclusion="failure"),
            lambda j,a:j[1][0]["steps"][1].update(conclusion="cancelled"),
            lambda j,a:j[1][0]["steps"][2].update(conclusion="skipped"),
            lambda j,a:j[1][0]["steps"][0].update(conclusion="failure"),
            lambda j,a:j[1][1].update(conclusion="failure"),
            lambda j,a:j[1][1]["steps"][1].update(conclusion="skipped"),
            lambda j,a:a[0].update(expired=True),
            lambda j,a:a[0].update(name="publisher-proof-core"),
            lambda j,a:a[0]["workflow_run"].update(head_sha="z"*40),
            lambda j,a:a[0]["workflow_run"].update(head_repository_id=99),
            lambda j,a:a[0]["workflow_run"].update(id=91),
            lambda j,a:a[0].update(created_at="2026-01-01T00:00:06Z"),
            lambda j,a:a[0].update(digest="sha256:bad"),
            lambda j,a:a.append(dict(a[0],id=999)),
            lambda j,a:a.pop(),
            lambda j,a:j[1].append(j[1][0]),
        ]
        for change in changes:
            with self.subTest(change=change):
                jobs,arts=fixtures();change(jobs,arts)
                self.assertIsNone(proof.choose(CTX,2,"core",jobs,arts,reuse=True))

    def test_fresh_actual_shard_does_not_need_prior_pin_but_skipped_does(self):
        jobs,arts=fixtures()
        selected=proof.choose(CTX,1,"core",jobs,arts[:1],reuse=False)
        self.assertIsNotNone(selected)
        self.assertIsNone(selected["pin"])
        self.assertTrue(proof.check_payloads(CTX,"core",selected,proof.native_receipt(CTX,1,"core")))
        self.assertIsNone(proof.choose(CTX,2,"core",jobs,arts[:1],reuse=True))
        jobs[1][0]["steps"][1]["conclusion"]="skipped"
        self.assertIsNone(proof.choose(CTX,1,"core",jobs,arts,reuse=False))

    def test_bundle_exact_metadata_and_unavailable_prior_plan(self):
        bundle=artifact("offline-html",CTX["bundle"]["id"])
        bundle["digest"]="sha256:"+CTX["bundle"]["digest"]
        self.assertTrue(proof.check_bundle(CTX,[bundle]))
        self.assertFalse(proof.check_bundle(CTX,[dict(bundle,id=999)]))
        self.assertFalse(proof.check_bundle(CTX,[dict(bundle,digest="sha256:"+"9"*64)]))
        self.assertFalse(proof.check_bundle(CTX,[bundle,dict(bundle,id=999)]))
        with tempfile.TemporaryDirectory() as d:
            root=pathlib.Path(d)
            out=root/"output"
            plan=root/"plan.json"
            with patch.dict(os.environ,{"GITHUB_OUTPUT":str(out)}),patch("time.sleep"),patch.object(proof,"get_json",side_effect=OSError("unavailable")):
                proof.plan(CTX,2,"core",True,plan)
                self.assertIsNone(json.loads(plan.read_bytes())["selected"])
                self.assertEqual(out.read_text(),"ids=\n")
                self.assertFalse(proof.validate(CTX,2,"core",plan,root/"missing",True))

    def test_current_plan_recovers_single_transient_metadata_failure(self):
        jobs,arts=fixtures("vat")
        bundle=artifact("offline-html",CTX["bundle"]["id"])
        bundle["digest"]="sha256:"+CTX["bundle"]["digest"]
        with tempfile.TemporaryDirectory() as d:
            root=pathlib.Path(d);out=root/"output";plan=root/"plan.json"
            with patch.dict(os.environ,{"GITHUB_OUTPUT":str(out)}),patch("time.sleep"),patch.object(proof,"get_json",side_effect=[OSError("temporary transport"),[bundle,*arts],jobs[1]]) as fetch:
                proof.plan(CTX,1,"vat",False,plan)
                selected=json.loads(plan.read_bytes())["selected"]
                self.assertIsNotNone(selected)
                self.assertEqual(selected["producer"]["id"],301)
                self.assertEqual(out.read_text(),"ids=301\n")
                self.assertEqual(fetch.call_count,3)

    def test_metadata_plan_retries_only_valid_short_pages_and_transient_http(self):
        jobs,arts=fixtures("vat")
        bundle=artifact("offline-html",CTX["bundle"]["id"])
        bundle["digest"]="sha256:"+CTX["bundle"]["digest"]
        full={"total_count":3,"artifacts":[bundle,*arts]}
        job_page={"total_count":2,"jobs":jobs[1]}
        short={"total_count":3,"artifacts":[bundle]}
        duplicate={"total_count":3,"artifacts":[bundle,dict(bundle)]}
        bad_count={"total_count":1,"artifacts":[bundle,*arts]}
        bad_bundle={"total_count":3,"artifacts":[dict(bundle,digest="sha256:"+"0"*64),*arts]}
        duplicate_complete={"total_count":4,"artifacts":[bundle,*arts,dict(arts[0],id=999)]}
        stale={"total_count":1,"artifacts":[bundle]}
        class Response:
            def __init__(self,url,row):
                self.url=url;self.raw=json.dumps(row).encode()
            def __enter__(self):return self
            def __exit__(self,*args):return False
            def read(self,n):return self.raw[:n]
        artifact_url="/actions/runs/90/artifacts?per_page=100"
        job_url="/actions/runs/90/attempts/1/jobs?per_page=100"
        cases=[
            ([short,full,job_page],True,[artifact_url,artifact_url,job_url]),
            ([503,full,job_page],True,[artifact_url,artifact_url,job_url]),
            ([short,full,503,job_page],True,[artifact_url,artifact_url,job_url,job_url]),
            ([short,short,full,503,job_page],False,[artifact_url,artifact_url,artifact_url,job_url]),
            ([{"total_count":3,"artifacts":[dict(bundle,digest="sha256:"+"0"*64)]},full,job_page],False,[artifact_url]),
            ([{"total_count":3,"artifacts":[dict(bundle,id=999)]},full,job_page],False,[artifact_url]),
            ([full,{"total_count":2,"jobs":[dict(jobs[1][0],head_sha="z"*40)]},job_page],False,[artifact_url,job_url]),
            ([full,{"total_count":2,"jobs":[dict(jobs[1][0],run_attempt=2)]},job_page],False,[artifact_url,job_url]),
            ([full,{"total_count":2,"jobs":[dict(jobs[1][0],steps=[step(proof.SETUP),step(proof.test_step("vat"),"failure"),step(proof.upload_step("vat"))])]},job_page],False,[artifact_url,job_url]),
            ([full,{"total_count":2,"jobs":[jobs[1][0]]},job_page],True,[artifact_url,job_url,job_url]),
            ([{"total_count":3,"artifacts":[bundle,dict(arts[0],digest="sha256:"+"2"*64)]},full,job_page],False,[artifact_url,artifact_url]),
            ([{"total_count":3,"artifacts":[bundle,arts[0]]},{"total_count":2,"artifacts":[bundle,arts[1]]},job_page],False,[artifact_url,artifact_url]),
            ([full,{"total_count":2,"jobs":[dict(jobs[1][0],run_id=91)]},job_page],False,[artifact_url,job_url]),
            ([full,{"total_count":2,"jobs":[dict(jobs[1][0],id=999)]},job_page],False,[artifact_url,job_url,job_url]),
            ([duplicate,full,job_page],False,[artifact_url]),
            ([bad_count,full,job_page],False,[artifact_url]),
            ([403,full,job_page],False,[artifact_url]),
            ([bad_bundle,full,job_page],False,[artifact_url]),
            ([duplicate_complete,job_page,full,job_page],False,[artifact_url,job_url]),
            ([stale,job_page,full,job_page],False,[artifact_url,job_url]),
        ]
        for responses,admitted,expected_paths in cases:
            with self.subTest(responses=responses),tempfile.TemporaryDirectory() as d:
                root=pathlib.Path(d);plan=root/"plan.json";out=root/"output";calls=[];remaining=iter(responses)
                def fetch(request,timeout):
                    self.assertEqual(timeout,10)
                    self.assertTrue(request.full_url.startswith("https://api.github.com/repos/"+proof.REPO))
                    calls.append(request.full_url.split(proof.REPO,1)[1])
                    row=next(remaining)
                    if type(row) is int:raise urllib.error.HTTPError(request.full_url,row,"temporary",{},None)
                    return Response(request.full_url,row)
                with patch.dict(os.environ,{"GITHUB_OUTPUT":str(out)}),patch("time.sleep"),patch.object(proof.urllib.request,"urlopen",side_effect=fetch):
                    proof.plan(CTX,1,"vat",False,plan)
                selected=json.loads(plan.read_bytes())["selected"]
                self.assertEqual(bool(selected),admitted)
                self.assertEqual(out.read_text(),"ids=301\n" if admitted else "ids=\n")
                self.assertEqual(calls,expected_paths)

    def test_http_diagnostics_preserve_exact_terminal_and_retry_budget(self):
        jobs,arts=fixtures("vat")
        bundle=artifact("offline-html",CTX["bundle"]["id"])
        bundle["digest"]="sha256:"+CTX["bundle"]["digest"]
        sensitive="SYNTHETIC_PRIVATE_HTTP_DETAIL"
        for endpoint in ("artifacts","jobs"):
            for status in (401,403,404,429,503,999):
                with self.subTest(endpoint=endpoint,status=status),tempfile.TemporaryDirectory() as d:
                    root=pathlib.Path(d)
                    plan=root/"plan.json"
                    out=root/"output"
                    trace=io.StringIO()
                    transient=status in (429,503)
                    calls=[]
                    def fetch(path,field):
                        calls.append(field)
                        if field=="artifacts" and endpoint=="jobs":
                            return [bundle,*arts]
                        raise urllib.error.HTTPError("https://example.invalid/"+sensitive,status,
                            sensitive,{"Synthetic":sensitive},io.BytesIO(sensitive.encode()))
                    with patch.dict(os.environ,{"GITHUB_OUTPUT":str(out)}),patch("time.sleep") as sleep,patch.object(proof,"get_json",side_effect=fetch),contextlib.redirect_stdout(trace):
                        proof.plan(CTX,1,"vat",False,plan)
                    self.assertIsNone(json.loads(plan.read_bytes())["selected"])
                    self.assertEqual(out.read_text(),"ids=\n")
                    expected=(["artifacts"] if endpoint=="jobs" else [])+[endpoint]*(3 if transient else 1)
                    self.assertEqual(calls,expected)
                    self.assertEqual(sleep.call_count,2 if transient else 0)
                    reason="metadata-transient-http-exhausted" if transient else "metadata-http-terminal"
                    diagnostic=f"{reason} [endpoint={endpoint}"+(" attempt=1" if endpoint=="jobs" else "")+f" status={status if status!=999 else 'unknown'}]"
                    self.assertIn(diagnostic,trace.getvalue())
                    self.assertNotIn(sensitive,trace.getvalue())
                    self.assertNotIn("https://",trace.getvalue())

    def test_artifact_server_finalization_inside_exact_job_without_padding(self):
        jobs,arts=fixtures()
        arts[0]["created_at"]=arts[0]["updated_at"]="2026-01-01T00:00:06Z"
        self.assertIsNotNone(proof.choose(CTX,2,"core",jobs,arts,reuse=True))
        arts[0]["created_at"]=arts[0]["updated_at"]="2026-01-01T00:00:11Z"
        self.assertIsNone(proof.choose(CTX,2,"core",jobs,arts,reuse=True))
        arts[0]["created_at"]="2026-01-01T00:00:01Z"
        arts[0]["updated_at"]="2026-01-01T00:00:02Z"
        self.assertIsNone(proof.choose(CTX,2,"core",jobs,arts,reuse=True))

    def test_later_actual_failure_denies_earlier_pass(self):
        jobs,arts=fixtures()
        jobs[2]=[job(proof.NATIVE,attempt=2,steps=[step(proof.SETUP),step(proof.test_step("core"),"failure")],result="failure")]
        self.assertIsNone(proof.choose(CTX,3,"core",jobs,arts,reuse=True))
        jobs[2][0]["steps"][1]["conclusion"]="skipped"
        self.assertEqual(proof.choose(CTX,3,"core",jobs,arts,reuse=True)["attempt"],1)

    def test_real_zip_pair_validates_current_plan_and_rejects_replaced_pin(self):
        with tempfile.TemporaryDirectory() as d:
            root=pathlib.Path(d)
            downloads=root/"downloads";downloads.mkdir()
            jobs,arts=fixtures()
            def zip_payload(path,payload,row):
                with zipfile.ZipFile(path,"w") as z:z.writestr("receipt.json",json.dumps(payload))
                row["digest"]="sha256:"+hashlib.sha256(path.read_bytes()).hexdigest()
                row["size_in_bytes"]=path.stat().st_size
            native=downloads/"native.zip";verify=downloads/"pin.zip"
            cp=proof.native_receipt(CTX,1,"core")
            zip_payload(native,cp,arts[0])
            selected=proof.choose(CTX,2,"core",jobs,arts,reuse=True)
            correct_pin=proof.pin_receipt(CTX,1,"core",selected)
            zip_payload(verify,correct_pin,arts[1])
            selected=proof.choose(CTX,2,"core",jobs,arts,reuse=True)
            plan=root/"plan.json"
            def save_plan():
                plan.write_text(json.dumps({"context":CTX,"attempt":2,"shard":"core","selected":selected}))
            save_plan()
            self.assertTrue(proof.validate(CTX,2,"core",plan,downloads,True))
            (downloads/"extra").write_bytes(b"unexpected")
            self.assertFalse(proof.validate(CTX,2,"core",plan,downloads,True))
            (downloads/"extra").unlink()
            zip_payload(verify,dict(correct_pin,producer={"id":999}),arts[1])
            selected=proof.choose(CTX,2,"core",jobs,arts,reuse=True)
            save_plan()
            self.assertFalse(proof.validate(CTX,2,"core",plan,downloads,True))
            with self.assertRaises(ValueError):proof.validate(CTX,3,"core",plan,downloads,True)

    def test_receipt_exact_payload_and_raw_digest(self):
        jobs,arts=fixtures();selected=proof.choose(CTX,2,"core",jobs,arts,reuse=True)
        payload=proof.native_receipt(CTX,1,"core")
        pin=proof.pin_receipt(CTX,1,"core",selected)
        self.assertTrue(proof.check_payloads(CTX,"core",selected,payload,pin))
        for key in ["head","checkout","workflow","sources","run","bundle","repo_id"]:
            altered=json.loads(json.dumps(payload));altered["context"][key]="wrong"
            self.assertFalse(proof.check_payloads(CTX,"core",selected,altered,pin))
        self.assertFalse(proof.check_payloads(CTX,"core",selected,dict(payload,attempt=2),pin))
        self.assertFalse(proof.check_payloads(CTX,"core",selected,dict(payload,shard="vat"),pin))
        self.assertFalse(proof.check_payloads(CTX,"core",selected,payload,dict(pin,producer={"id":999})))
        self.assertFalse(proof.check_payloads(CTX,"core",selected,{"sha":"a"*40},pin))
        with tempfile.TemporaryDirectory() as d:
            p=pathlib.Path(d)/"proof.zip"
            with zipfile.ZipFile(p,"w") as z:z.writestr("receipt.json",json.dumps(payload))
            info={"digest":hashlib.sha256(p.read_bytes()).hexdigest(),"size":p.stat().st_size}
            self.assertEqual(proof.read_zip(p,info),payload)
            with self.assertRaises(ValueError):proof.read_zip(p,dict(info,digest="0"*64))
            with zipfile.ZipFile(p,"a") as z:z.writestr("extra.txt","x")
            with self.assertRaises(ValueError):proof.read_zip(p,{"digest":hashlib.sha256(p.read_bytes()).hexdigest(),"size":p.stat().st_size})

if __name__=="__main__":unittest.main()
