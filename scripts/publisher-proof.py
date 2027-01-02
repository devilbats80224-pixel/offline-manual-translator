"""Same-run immutable evidence for the three exact publisher shards.

Public GitHub job/artifact metadata is independent of receipt contents.
Only the ephemeral same-repository read-only metadata credential; no source text,
model data or cross-run artifact access.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import platform
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import zipfile

REPO = "devilbats80224-pixel/offline-manual-translator"
SHARDS = ("core", "lam9400", "vat")
NATIVE = "Public publisher Save native ARM"
# Match verify.yml exactly; successful setup and receipt still attest macOS 26/ARM64.
NATIVE_RUNNER_LABEL = "macos-26"
SETUP = "Prepare pinned Chromium and independent Poppler renderer on hosted macOS"
VERIFY = "Verify exact shard proof"
PIN = "Upload independent shard pin"
FILES = (
    "test/public-publisher-save-browser.mjs", "test/public-display-native-save-browser.mjs",
    "test/publisher-save-shards.mjs", "test/publisher-source.mjs",
    "test/publisher-poppler-raster.mjs", "test/publisher-stage-witness.mjs",
    "test/publisher-inference-witness.mjs", "scripts/verify-dist.mjs", "scripts/retained-lite-lane.mjs", "config/retained-lite-source.json", "scripts/publisher-proof.py", "package-lock.json",
)
HEX64 = re.compile(r"^[0-9a-f]{64}$")
HEX40 = re.compile(r"^[0-9a-f]{40}$")
MAX_RECEIPT = 64 * 1024


def digest(data):
    return hashlib.sha256(data).hexdigest()


def strict_json(data):
    def unique(pairs):
        row={}
        for k,v in pairs:
            if k in row:raise ValueError("duplicate JSON key")
            row[k]=v
        return row
    return json.loads(data,object_pairs_hook=unique)


def valid_id(value):
    return type(value) is int and 0 < value < 2**53


def test_step(shard):
    return "Actual native publisher Save " + shard


def upload_step(shard):
    return "Upload native publisher proof " + shard


def verifier_job(shard):
    return "Public publisher Save (" + shard + ")"


def native_name(run, attempt, shard):
    return f"publisher-native-proof-{run}-{attempt}-{shard}"


def pin_name(run, attempt, shard):
    return f"publisher-verified-proof-{run}-{attempt}-{shard}"


def exactly_one(rows, field, value):
    found = [row for row in rows if type(row) is dict and row.get(field) == value]
    return found[0] if len(found) == 1 else None


def one_step(job, name):
    if type(job.get("steps")) is not list:
        return None
    return exactly_one(job["steps"], "name", name)


def success_step(job, name):
    step = one_step(job, name)
    return step if step and step.get("status") == "completed" and step.get("conclusion") == "success" else None


def valid_job(ctx, attempt, job, label, results):
    return (type(job) is dict and valid_id(job.get("id")) and valid_id(job.get("runner_id"))
            and job.get("run_id") == ctx["run"] and job.get("run_attempt") == attempt
            and job.get("head_sha") == ctx["head"] and job.get("labels") == [label]
            and job.get("status") == "completed" and job.get("conclusion") in results)


def bound_artifact(ctx, artifacts, name, upload, job):
    row = exactly_one(artifacts, "name", name)
    if not row or not upload or not valid_id(row.get("id")):
        return None
    workflow = row.get("workflow_run")
    sha = row.get("digest")
    size = row.get("size_in_bytes")
    # Exact upload time window, same run/head/repository, immutable ID and
    # archive digest. No artifact overwrite occurs in the reviewed workflow.
    if (type(workflow) is not dict or workflow.get("id") != ctx["run"]
            or workflow.get("head_sha") != ctx["head"]
            or workflow.get("repository_id") != ctx["repo_id"]
            or workflow.get("head_repository_id") != ctx["repo_id"]
            or row.get("expired") is not False or type(sha) is not str
            or not sha.startswith("sha256:") or not HEX64.fullmatch(sha[7:])
            or type(size) is not int or not 0 < size <= MAX_RECEIPT):
        return None
    # GitHub server records some artifact finalizations one second after
    # the Actions step's completion (observed exact successful prior run).
    # Require identity unchanged and creation inside the exact assigned
    # producer job, after the specific successful upload started. No padding.
    job_start,job_end=job.get("started_at"),job.get("completed_at")
    upload_start,upload_end=upload.get("started_at"),upload.get("completed_at")
    creation=row.get("created_at")
    if (creation != row.get("updated_at") or not all(timestamp(t) for t in
            (job_start,job_end,upload_start,upload_end,creation))):
        return None
    if not (job_start<=upload_start<=upload_end<=job_end and upload_start<=creation<=job_end):
        return None
    return {"id": row["id"], "digest": sha[7:], "size": size}


def timestamp(value):
    return type(value) is str and re.fullmatch(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z",value) is not None


def attempt_start(ctx, number, row):
    start=row.get("run_started_at")
    repository=row.get("repository");head_repository=row.get("head_repository")
    if (type(repository) is not dict or type(head_repository) is not dict or row.get("id")!=ctx["run"] or row.get("run_attempt")!=number or row.get("head_sha")!=ctx["head"]
            or not timestamp(start) or repository.get("id")!=ctx["repo_id"]
            or head_repository.get("id")!=ctx["repo_id"]):
        raise MetadataPlanError("metadata-attempt-identity")
    return start


def actual_attempt_jobs(ctx, shard, jobs, starts):
    """Distinguish API carried copies from assigned executions using official
    attempt start and exact earlier execution metadata, never receipt text."""
    if set(starts)!=set(jobs) or list(starts.values())!=sorted(set(starts.values())):
        raise MetadataPlanError("metadata-attempt-window")
    actual={}
    observed_ids=set()
    identity=("run_id","head_sha","name","runner_id","labels","status","conclusion",
              "started_at","completed_at","steps")
    for n,rows in jobs.items():
        result=[]
        for name in (NATIVE,verifier_job(shard)):
            matches=[r for r in rows if r.get("name")==name]
            if len(matches)>1:
                raise MetadataPlanError("metadata-duplicate-job")
            if not matches:
                continue
            row=matches[0]
            if (row.get("run_id")!=ctx["run"] or row.get("run_attempt")!=n
                    or row.get("head_sha")!=ctx["head"] or not valid_id(row.get("id"))):
                raise MetadataPlanError("metadata-job-identity")
            if row["id"] in observed_ids:
                raise MetadataPlanError("metadata-duplicate-job-id")
            observed_ids.add(row["id"])
            start=row.get("started_at")
            end=row.get("completed_at")
            if not timestamp(start):
                # A genuinely unassigned cancelled native job is not a pass.
                if name==NATIVE and row.get("runner_id")==0 and row.get("conclusion")=="cancelled" and row.get("steps")==[]:
                    result.append(row);continue
                raise MetadataPlanError("metadata-job-window")
            if start<starts[n]:
                previous=[o for earlier in actual.values() for o in earlier
                          if all(o.get(k)==row.get(k) for k in identity)]
                if (len(previous)!=1 or row["id"]==previous[0]["id"] or not timestamp(end)
                        or not start<=end<starts[n] or row.get("status")!="completed"):
                    raise MetadataPlanError("metadata-carried-job-ambiguous")
                # API copied old timestamps/steps into a new attempt/job ID.
                # Only its original assigned execution may support a receipt.
                continue
            if row.get("status")=="completed":
                if not timestamp(end) or not start<=end:
                    raise MetadataPlanError("metadata-job-window")
            elif row.get("status")!="in_progress" or n+1 in starts or name!=verifier_job(shard) or end is not None:
                # Only the current executing verifier may be unfinished.
                raise MetadataPlanError("metadata-job-window")
            if n+1 in starts and (not timestamp(end) or not start<=end<starts[n+1]):
                raise MetadataPlanError("metadata-job-window")
            result.append(row)
        actual[n]=result
    return actual


def choose(ctx, current, shard, jobs, artifacts, *, reuse, diagnostics=None):
    """Newest actual attempt wins; permission errors/missing proof decline reuse."""
    def reject(reason):
        if diagnostics is not None:diagnostics.append(reason)
        return None
    if shard not in SHARDS or not valid_id(current) or type(jobs) is not dict or type(artifacts) is not list:
        return reject("invalid-plan-scope")
    unassigned_cancelled = False
    for attempt in range(current - int(reuse), 0, -1):
        rows = jobs.get(attempt)
        if type(rows) is not list:
            return reject("missing-attempt-metadata")
        native = [j for j in rows if j.get("name") == NATIVE]
        if len(native) > 1:
            return reject("ambiguous-native-job")
        if not native:
            continue  # this job was not re-run in this attempt
        job = native[0]
        actual = one_step(job, test_step(shard))
        if not actual:
            if job.get("runner_id") == 0 and job.get("conclusion") == "cancelled" and job.get("steps") == []:
                unassigned_cancelled = True
                continue
            return reject("missing-native-shard-step")
        if actual.get("conclusion") == "skipped" and actual.get("status") == "completed":
            continue  # a carried or not-executed shard is not a fresh success
        if not valid_job(ctx, attempt, job, NATIVE_RUNNER_LABEL, {"success", "failure"}):
            return reject("native-host-attempt-or-head")
        if not success_step(job, SETUP):
            return reject("native-host-setup-not-success")
        if not success_step(job, test_step(shard)):
            return reject("latest-actual-shard-not-success")  # veto older success
        upload=success_step(job, upload_step(shard))
        if not upload:
            return reject("native-upload-step-not-success")
        producer = bound_artifact(ctx, artifacts, native_name(ctx["run"], attempt, shard),upload,job)
        if not producer:
            return reject("native-artifact-identity-or-custody")
        selected = {"attempt": attempt, "job": job["id"], "producer": producer, "pin": None}
        if reuse or attempt < current:
            # A later independent verifier can pin an earlier physical
            # producer after a failed-only rerun. Use its actual attempt,
            # never a cloned verification job or an unverified payload.
            latest=None
            for v_attempt in range(current-1,attempt-1,-1):
                v_rows=jobs.get(v_attempt)
                if type(v_rows) is not list:
                    return reject("missing-attempt-metadata")
                candidates=[r for r in v_rows if r.get("name")==verifier_job(shard)]
                if len(candidates)>1:
                    return reject("ambiguous-verifier-job")
                if candidates:
                    latest=(v_attempt,candidates[0]);break
            if latest is None:
                return reject("prior-verifier-unavailable")
            v_attempt,verifier=latest
            if not valid_job(ctx,v_attempt,verifier,"ubuntu-24.04",{"success","failure"}):
                return reject("prior-verifier-unavailable")
            if verifier["conclusion"]=="success":
                if not success_step(verifier,VERIFY) or not success_step(verifier,PIN):
                    return reject("prior-independent-verifier-step-not-success")
                pin=bound_artifact(ctx,artifacts,pin_name(ctx["run"],v_attempt,shard),success_step(verifier,PIN),verifier)
                if not pin:
                    return reject("prior-independent-pin-identity-or-custody")
                selected["pin"]=pin
                selected["pin_attempt"]=v_attempt
            elif (reuse or not one_step(verifier,VERIFY) or one_step(verifier,VERIFY).get("conclusion")!="failure"
                  or any(row.get("name")==pin_name(ctx["run"],v_attempt,shard) for row in artifacts)):
                return reject("prior-verifier-not-exact-failed-proof")
            # For a failed verifier retry only, full native archive validation
            # below creates the first independent pin; reuse still refuses.
        return selected
    return reject("native-producer-cancelled-before-runner-assignment" if unassigned_cancelled else "no-actual-shard-success")


def native_receipt(ctx, attempt, shard):
    return {"schema": "publisher-native-v1", "context": ctx, "attempt": attempt,
            "shard": shard, "native": {"os": "macOS", "arch": "ARM64", "major": 26},
            "tests": ["public-publisher-save-browser"] + (["public-display-native-save-browser"] if shard == "core" else [])}


def pin_receipt(ctx, attempt, shard, selected):
    return {"schema": "publisher-verifier-v1", "context": ctx, "attempt": attempt, "shard": shard,
            "producer": {"attempt": selected["attempt"], "job": selected["job"],
                         **selected["producer"]}}


def check_payloads(ctx, shard, selected, producer, pin=None):
    if producer != native_receipt(ctx, selected["attempt"], shard):
        return False
    return (pin is None if selected["pin"] is None
            else pin == pin_receipt(ctx, selected.get("pin_attempt",selected["attempt"]), shard, selected))


def read_zip(path, info):
    if path.is_symlink() or not path.is_file() or path.stat().st_size != info["size"] or not 0 < info["size"] <= MAX_RECEIPT:
        raise ValueError("receipt archive size or identity mismatch")
    data = path.read_bytes()
    if digest(data) != info["digest"]:
        raise ValueError("receipt archive digest mismatch")
    with zipfile.ZipFile(path) as zip_file:
        members = zip_file.infolist()
        if (len(members) != 1 or members[0].filename != "receipt.json" or
                members[0].is_dir() or members[0].flag_bits & 1 or
                not 0 < members[0].file_size <= MAX_RECEIPT):
            raise ValueError("receipt archive has unexpected members")
        return strict_json(zip_file.read(members[0]))


def context():
    env = os.environ
    if env.get("GITHUB_REPOSITORY") != REPO or env.get("GITHUB_EVENT_NAME") not in {"push", "pull_request"}:
        raise ValueError("unexpected repository or event")
    ctx = {"repo": REPO, "repo_id": int(env["GITHUB_REPOSITORY_ID"]), "run": int(env["GITHUB_RUN_ID"]),
           "head": env["PUBLISHER_HEAD"], "checkout": env["GITHUB_SHA"],
           "workflow": digest(Path(".github/workflows/verify.yml").read_bytes()),
           "sources": digest(json.dumps([(f, digest(Path(f).read_bytes())) for f in FILES], separators=(",",":")).encode()),
           "bundle": {"id": int(env["PUBLISHER_BUNDLE_ID"]),
                      "digest": env["PUBLISHER_BUNDLE_DIGEST"].removeprefix("sha256:"),
                      "manifest": env["PUBLISHER_MANIFEST_SHA"]}}
    if not all(valid_id(i) for i in (ctx["repo_id"],ctx["run"],ctx["bundle"]["id"])):
        raise ValueError("invalid repository/run/bundle identity")
    if not all(HEX40.fullmatch(ctx[k]) for k in ("head","checkout")):
        raise ValueError("invalid commit identity")
    if not all(HEX64.fullmatch(ctx["bundle"][k]) for k in ("digest","manifest")):
        raise ValueError("invalid bundle identity")
    if subprocess.check_output(["git","rev-parse","HEAD"],text=True).strip() != ctx["checkout"]:
        raise ValueError("checkout does not match exact workflow SHA")
    return ctx


class IncompleteMetadata(ValueError):
    """A bounded API page is shorter than its otherwise valid total count."""
    def __init__(self, rows, total=None):
        super().__init__("short metadata page")
        self.rows=rows
        self.total=total


class JobPageGrowth(IncompleteMetadata):
    """New unrelated attempt jobs appeared during pagination; restart one exact snapshot."""


class MetadataPlanError(ValueError):
    """Typed metadata failure with no raw response or credential details."""


class NoMetadataRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        # Never send the ephemeral repository token to a second URL.
        return None


def metadata_open(req, timeout):
    return urllib.request.build_opener(NoMetadataRedirect()).open(req, timeout=timeout)


def get_json(path, field):
    run=os.environ.get("GITHUB_RUN_ID","")
    token=os.environ.get("PUBLISHER_METADATA_TOKEN","")
    # GitHub installation credentials are opaque. Admit RFC 6750 Bearer
    # syntax, not a particular token prefix, fixed length or legacy shape.
    # Bound the header and reject any whitespace, Unicode or control bytes;
    # GitHub itself remains the sole authority for credential validity.
    if (not re.fullmatch(r"[1-9][0-9]{0,15}",run) or not 0<len(token)<=8192
            or not re.fullmatch(r"[A-Za-z0-9._~+/\-]+=*",token)):
        raise MetadataPlanError("metadata-credential-or-run-unavailable")
    prefix=f"/actions/runs/{run}/"
    patterns={"artifacts":r"artifacts\?per_page=100",
              "jobs":r"attempts/[1-9][0-9]*/jobs\?per_page=100",
              "attempt":r"attempts/[1-9][0-9]*"}
    if field not in patterns or not path.startswith(prefix) or not re.fullmatch(patterns[field],path[len(prefix):]):
        raise MetadataPlanError("metadata-endpoint-scope")
    def read(endpoint):
        req=urllib.request.Request("https://api.github.com/repos/"+REPO+endpoint,
            headers={"Accept":"application/vnd.github+json","User-Agent":"publisher-proof",
                     "Authorization":"Bearer "+token})
        with metadata_open(req,timeout=10) as response:
            # API metadata only; same scoped endpoint, never another host.
            if response.url!=req.full_url:
                raise ValueError("unexpected metadata redirect")
            data=response.read(4*1024*1024+1)
        if len(data)>4*1024*1024:
            raise ValueError("metadata response too large")
        row=strict_json(data)
        if type(row) is not dict:
            raise ValueError("invalid metadata object")
        return row
    if field=="jobs":
        # Exact same-run attempt listing. Smaller pages avoid the large endpoint
        # timing out. The current official total determines the finite scan,
        # not a fixed workflow job count; append-only growth restarts a snapshot.
        n=int(path.split("/attempts/",1)[1].split("/",1)[0])
        base=path.removesuffix("per_page=100")+"per_page=30&page="
        values=[];total=None;ids=set();names=set();head=None;page=1
        while total is None or len(values)<total:
            try:
                row=read(base+str(page))
            except OSError as error:
                # Preserve the observed partial listing across the single
                # shared bounded retry budget, including immutable proof rows.
                if total is not None:error.metadata_partial=(values,total)
                raise
            count=row.get("total_count");items=row.get("jobs")
            if type(count) is not int or count<0 or type(items) is not list:
                raise ValueError("ambiguous metadata count")
            if total is None:total=count
            if count<total:
                raise MetadataPlanError("metadata-job-page-total-drift")
            growth=count>total
            expected=min(30,max(0,count-(page-1)*30))
            if len(items)>expected:
                raise ValueError("ambiguous metadata page length")
            for item in items:
                if (type(item) is not dict or not valid_id(item.get("id")) or type(item.get("name")) is not str
                        or item["id"] in ids or item["name"] in names or not valid_id(item.get("run_id"))
                        or item["run_id"]!=int(run) or not valid_id(item.get("run_attempt")) or item["run_attempt"]!=n or type(item.get("head_sha")) is not str
                        or not HEX40.fullmatch(item["head_sha"])):
                    raise MetadataPlanError("metadata-job-page-identity")
                if head is None:head=item["head_sha"]
                if item["head_sha"]!=head:
                    raise MetadataPlanError("metadata-job-page-head-drift")
                ids.add(item["id"]);names.add(item["name"]);values.append(item)
            if growth:
                # Every observed row was independently checked above. Never
                # select from a mixed-count snapshot, even if the producer was
                # already visible: retry a complete stable listing and verify
                # the exact observed prefix and terminal proof rows.
                raise JobPageGrowth(values,count)
            if len(items)<expected:
                raise IncompleteMetadata(values,total)
            if len(values)==total:
                return values
            page+=1
        raise MetadataPlanError("metadata-job-page-incomplete")
    row=read(path)
    if field=="attempt":
        return row
    values=row.get(field)
    total=row.get("total_count")
    if type(values) is not list or type(total) is not int or not 0<=len(values)<=total<=100:
        raise ValueError("ambiguous metadata count")
    if len(values)<total:
        # Only an otherwise well-formed short page is retryable. Duplicated
        # identities/names or malformed rows are conflicting evidence.
        if (any(type(v) is not dict or not valid_id(v.get("id")) or type(v.get("name")) is not str for v in values)
                or len({v["id"] for v in values})!=len(values)
                or len({v["name"] for v in values})!=len(values)):
            raise ValueError("conflicting incomplete metadata")
        raise IncompleteMetadata(values)
    return values


def check_bundle(ctx, artifacts):
    row=exactly_one(artifacts,"name","offline-html")
    run=row.get("workflow_run",{}) if row else {}
    return bool(row and row.get("id")==ctx["bundle"]["id"] and row.get("digest")=="sha256:"+ctx["bundle"]["digest"]
                and row.get("expired") is False and run.get("id")==ctx["run"]
                and run.get("head_sha")==ctx["head"] and run.get("repository_id")==ctx["repo_id"]
                and run.get("head_repository_id")==ctx["repo_id"])


def partial_known_rows(ctx, current, shard, field, rows, job_attempt=None, reuse=False):
    """Inspect known evidence before a short-page retry can erase a conflict."""
    known={}
    for row in rows:
        name=row["name"]
        if field=="artifacts":
            if name=="offline-html" or row["id"]==ctx["bundle"]["id"]:
                if not check_bundle(ctx,[row]):
                    raise MetadataPlanError("metadata-partial-bundle-conflict")
            elif re.fullmatch(r"publisher-(native|verified)-proof-"+str(ctx["run"])+r"-[1-9][0-9]*-"+shard,name):
                run=row.get("workflow_run")
                sha=row.get("digest")
                size=row.get("size_in_bytes")
                if (type(run) is not dict or run.get("id")!=ctx["run"] or run.get("head_sha")!=ctx["head"]
                        or run.get("repository_id")!=ctx["repo_id"] or run.get("head_repository_id")!=ctx["repo_id"]
                        or row.get("expired") is not False or type(sha) is not str or not sha.startswith("sha256:")
                        or not HEX64.fullmatch(sha[7:]) or type(size) is not int or not 0<size<=MAX_RECEIPT
                        or row.get("created_at")!=row.get("updated_at")):
                    raise MetadataPlanError("metadata-partial-artifact-conflict")
            else:
                continue
        elif field=="jobs":
            if name==NATIVE:
                if (row.get("run_id")!=ctx["run"] or row.get("run_attempt")!=job_attempt
                        or row.get("head_sha")!=ctx["head"]):
                    raise MetadataPlanError("metadata-partial-native-identity")
                actual=one_step(row,test_step(shard))
                # Preserve the existing nonexecuted prior attempt rule, but
                # never let an observed failed actual step disappear.
                nonexecuted=(not actual and row.get("runner_id")==0 and row.get("conclusion")=="cancelled" and row.get("steps")==[]) or (
                    actual and actual.get("conclusion")=="skipped" and actual.get("status")=="completed")
                if not nonexecuted and (not valid_job(ctx,job_attempt,row,NATIVE_RUNNER_LABEL,{"success","failure"})
                        or not success_step(row,SETUP) or not success_step(row,test_step(shard))
                        or not success_step(row,upload_step(shard))):
                    raise MetadataPlanError("metadata-partial-native-result")
            elif name==verifier_job(shard) and (job_attempt<current or reuse):
                # A prior independent verifier must remain successful if its
                # native result is being selected; never replace its observed
                # metadata on retry, regardless of the later selection.
                if not valid_job(ctx,job_attempt,row,"ubuntu-24.04",{"success"}):
                    raise MetadataPlanError("metadata-partial-verifier-identity")
                if not success_step(row,VERIFY) or not success_step(row,PIN):
                    raise MetadataPlanError("metadata-partial-verifier-result")
            else:
                continue
        else:
            raise MetadataPlanError("metadata-partial-field")
        known[name]=row
    return known


def write_json(path, value):
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open("x",encoding="utf8") as out:
        json.dump(value,out,separators=(",",":"),sort_keys=True)
        out.write("\n")


def output(name,value):
    with Path(os.environ["GITHUB_OUTPUT"]).open("a",encoding="utf8") as out:
        out.write(f"{name}={value}\n")


def plan(ctx, attempt, shard, reuse, file):
    selected=None
    diagnostics=[]
    # Attempt budget bounds public metadata reads. Missing/ambiguous evidence
    # declines carry-forward; current verification must still fail closed.
    if (not reuse) or (1<attempt<=20):
        # At most two additional logical metadata reads across the whole
        # plan. Each jobs read is bounded by a stable official total; preserve
        # the same 10s request timeout and all existing workflow deadlines.
        # Do not retry selection, mismatched identities, complete stale
        # listings, or conflicting data.
        retry_budget=2
        def metadata(path,field,job_attempt=None):
            nonlocal retry_budget
            observed={};observed_job_ids={};observed_prefix=[];observed_total=None
            def observe_partial(rows,total=None):
                nonlocal observed_total,observed_prefix
                if field=="jobs" and total is not None:
                    if any(row.get("head_sha")!=ctx["head"] for row in rows):
                        raise MetadataPlanError("metadata-job-page-head-drift")
                    if observed_total is not None and total<observed_total:
                        raise MetadataPlanError("metadata-job-page-total-drift")
                    identities=[(row["name"],row["id"],row["run_id"],row["run_attempt"],row["head_sha"]) for row in rows]
                    overlap=min(len(identities),len(observed_prefix))
                    if identities[:overlap]!=observed_prefix[:overlap]:
                        raise MetadataPlanError("metadata-job-page-known-row-drift")
                    if len(identities)>len(observed_prefix):observed_prefix=identities
                    observed_total=total
                    for row in rows:
                        identity=(row["id"],row["run_id"],row["run_attempt"],row["head_sha"])
                        name=row["name"]
                        if name in observed_job_ids and observed_job_ids[name]!=identity:
                            raise MetadataPlanError("metadata-job-page-known-row-drift")
                        observed_job_ids[name]=identity
                known=partial_known_rows(ctx,attempt,shard,field,rows,job_attempt,reuse)
                if any(name in observed and observed[name]!=row for name,row in known.items()):
                    raise MetadataPlanError("metadata-partial-known-row-drift")
                observed.update(known)
            while True:
                detail=""
                try:
                    rows=get_json(path,field)
                    if field=="jobs" and any(type(row) is not dict or not valid_id(row.get("run_id")) or row["run_id"]!=ctx["run"]
                            or not valid_id(row.get("run_attempt")) or row["run_attempt"]!=job_attempt or row.get("head_sha")!=ctx["head"] for row in rows):
                        raise MetadataPlanError("metadata-job-page-identity")
                    # A complete response after any partial response must
                    # retain every known immutable row exactly; disappearance
                    # or replacement is not evidence of eventual consistency.
                    if observed_total is not None and len(rows)<observed_total:
                        raise MetadataPlanError("metadata-job-page-total-drift")
                    if field=="jobs" and observed_prefix:
                        identities=[(row["name"],row["id"],row["run_id"],row["run_attempt"],row["head_sha"]) for row in rows]
                        if identities[:len(observed_prefix)]!=observed_prefix:
                            raise MetadataPlanError("metadata-job-page-known-row-drift")
                    for name,identity in observed_job_ids.items():
                        row=exactly_one(rows,"name",name)
                        if not row or (row["id"],row["run_id"],row["run_attempt"],row["head_sha"])!=identity:
                            raise MetadataPlanError("metadata-job-page-known-row-drift")
                    if any(exactly_one(rows,"name",name)!=row for name,row in observed.items()):
                        raise MetadataPlanError("metadata-partial-known-row-drift")
                    return rows
                except urllib.error.HTTPError as error:
                    if getattr(error,"metadata_partial",None) is not None:
                        observe_partial(*error.metadata_partial)
                    # Only fixed endpoint categories and bounded numeric fields,
                    # never the response URL, reason, headers or body.
                    status=error.code if type(error.code) is int and 100<=error.code<=599 else "unknown"
                    category=field if field in ("artifacts","jobs","attempt") else "unknown"
                    attempt_label=(f" attempt={job_attempt}" if valid_id(job_attempt) else " attempt=unknown") if category=="jobs" else ""
                    detail=f" [endpoint={category}{attempt_label} status={status}]"
                    if error.code in (403,429):
                        def header_number(name, limit):
                            value=(error.headers or {}).get(name)
                            return int(value) if type(value) is str and re.fullmatch(r"[0-9]{1,12}",value) and int(value)<=limit else None
                        remaining=header_number("x-ratelimit-remaining",10**9)
                        reset=header_number("x-ratelimit-reset",10**11)
                        retry_after=header_number("retry-after",86400)
                        rate=("primary-exhausted" if remaining==0 and reset is not None else
                              "retry-delay-present" if retry_after is not None else "unclassified")
                        detail=detail[:-1]+f" rate={rate}]"
                        # Don't retry if the server's stated wait exceeds the
                        # existing two bounded sleeps. Unknown 403 stays terminal.
                        if (remaining==0 or (retry_after is not None and retry_after>3-retry_budget)
                                or (error.code==429 and retry_after is None)):
                            raise MetadataPlanError("metadata-http-terminal"+detail) from None
                    if error.code not in (408,429,500,502,503,504):
                        raise MetadataPlanError("metadata-http-terminal"+detail) from None
                    reason="metadata-transient-http"
                except JobPageGrowth as error:
                    observe_partial(error.rows,error.total)
                    reason="metadata-job-append-growth"
                except IncompleteMetadata as error:
                    observe_partial(error.rows,error.total)
                    reason="metadata-short-page"
                except OSError as error:
                    if getattr(error,"metadata_partial",None) is not None:
                        observe_partial(*error.metadata_partial)
                    category=field if field in ("artifacts","jobs","attempt") else "unknown"
                    attempt_label=(f" attempt={job_attempt}" if valid_id(job_attempt) else " attempt=unknown") if category=="jobs" else ""
                    detail=f" [endpoint={category}{attempt_label}]"
                    reason="metadata-transport"
                except MetadataPlanError:
                    raise
                except (ValueError,TypeError,KeyError):
                    raise MetadataPlanError("metadata-malformed-or-conflicting") from None
                if not retry_budget:
                    raise MetadataPlanError(reason+"-exhausted"+detail)
                retry_budget-=1
                print(f"Publisher proof {shard}: {reason}{detail}; retrying exact metadata endpoint.")
                time.sleep(2-retry_budget)
        try:
            artifacts=metadata(f"/actions/runs/{ctx['run']}/artifacts?per_page=100","artifacts")
            if check_bundle(ctx,artifacts):
                end=attempt-int(reuse)
                start=1 if attempt<=20 else attempt
                jobs={n:metadata(f"/actions/runs/{ctx['run']}/attempts/{n}/jobs?per_page=100","jobs",n)
                      for n in range(start,end+1)}
                if attempt>1:
                    starts={n:attempt_start(ctx,n,metadata(f"/actions/runs/{ctx['run']}/attempts/{n}","attempt",n)) for n in jobs}
                    jobs=actual_attempt_jobs(ctx,shard,jobs,starts)
                selected=choose(ctx,attempt,shard,jobs,artifacts,reuse=reuse,diagnostics=diagnostics)
            else:diagnostics.append("bundle-artifact-identity-mismatch")
        except MetadataPlanError as error:
            diagnostics.append(str(error))
        except (OSError,ValueError,TypeError,KeyError):
            diagnostics.append("metadata-unavailable-or-ambiguous")
    else:diagnostics.append("no-prior-attempt-or-budget")
    if selected is None:
        print(f"Publisher proof {shard}: {diagnostics[0]}; expected exact successful native execution and immutable evidence.")
    write_json(file,{"context":ctx,"attempt":attempt,"shard":shard,"selected":selected})
    ids=[] if selected is None else [selected["producer"]["id"]]+([selected["pin"]["id"]] if selected["pin"] else [])
    output("ids",",".join(map(str,ids)))


def read_plan(file,ctx,attempt,shard):
    p=strict_json(file.read_bytes())
    if p.get("context")!=ctx or p.get("attempt")!=attempt or p.get("shard")!=shard:
        raise ValueError("proof plan scope mismatch")
    return p["selected"]


def validate(ctx,attempt,shard,file,downloads,reuse):
    def reject(reason):
        print(f"Publisher proof {shard}: {reason}; expected exact same-run archive and payload.")
        return False
    selected=read_plan(file,ctx,attempt,shard)
    if selected is None:
        return reject("no-eligible-producer")
    if reuse and (selected["attempt"]>=attempt or selected["pin"] is None):
        return reject("prior-independent-proof-required")
    try:
        paths=list(downloads.rglob("*"))
        if any(p.is_symlink() for p in paths):
            return reject("unexpected-archive-symlink")
        paths=[p for p in paths if p.is_file()]
        expected=[selected["producer"]]+([selected["pin"]] if selected["pin"] else [])
        if len(paths)!=len(expected) or any(p.stat().st_size>MAX_RECEIPT for p in paths):
            return reject("missing-or-extra-archive")
        by_digest={digest(p.read_bytes()):p for p in paths}
        if len(by_digest)!=len(expected) or set(by_digest)!={i["digest"] for i in expected}:
            return reject("archive-digest-mismatch")
        payloads=[read_zip(by_digest[i["digest"]],i) for i in expected]
        if not check_payloads(ctx,shard,selected,payloads[0],payloads[1] if len(payloads)==2 else None):
            return reject("native-or-independent-payload-mismatch")
        return True
    except (OSError,ValueError,KeyError,TypeError,zipfile.BadZipFile):
        return reject("archive-content-invalid")


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("command",choices=("plan-reuse","plan-verify","validate-reuse","validate-verify","native","pin"))
    parser.add_argument("shard",choices=SHARDS)
    parser.add_argument("plan",type=Path)
    parser.add_argument("downloads",type=Path,nargs="?")
    args=parser.parse_args()
    ctx=context()
    attempt=int(os.environ["GITHUB_RUN_ATTEMPT"])
    if not valid_id(attempt):raise ValueError("invalid attempt")
    if args.command.startswith("plan-"):
        plan(ctx,attempt,args.shard,args.command=="plan-reuse",args.plan)
    elif args.command.startswith("validate-"):
        reuse=args.command=="validate-reuse"
        ok=validate(ctx,attempt,args.shard,args.plan,args.downloads,reuse)
        if reuse:
            output("reuse","true" if ok else "false")
        elif not ok:
            raise ValueError("required native shard proof missing or mismatched")
        else:
            print("Exact native publisher shard proof verified.")
    elif args.command=="native":
        if (os.environ.get("RUNNER_OS")!="macOS" or os.environ.get("RUNNER_ARCH")!="ARM64"
                or platform.machine()!="arm64" or subprocess.check_output(["sw_vers","-productVersion"],text=True).split(".")[0]!="26"
                or digest(Path("dist/SHA256SUMS").read_bytes())!=ctx["bundle"]["manifest"]):
            raise ValueError("native runner or bundle manifest mismatch")
        write_json(args.plan,native_receipt(ctx,attempt,args.shard))
    else:
        selected=read_plan(args.plan,ctx,attempt,args.shard)
        if not validate(ctx,attempt,args.shard,args.plan,args.downloads,False):
            raise ValueError("cannot pin unverified native proof")
        write_json(args.plan.parent/"receipt.json",pin_receipt(ctx,attempt,args.shard,selected))


if __name__=="__main__":
    try:main()
    except (OSError,ValueError,KeyError,TypeError,subprocess.SubprocessError):
        sys.exit("Publisher proof refused: exact required repository/run/attempt/shard/bundle evidence missing or mismatched.")
