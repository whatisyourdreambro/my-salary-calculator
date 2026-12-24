// Cloudflare Git build only. No upload command, OAuth, Cloudflare API or browser.
// GitHub's public API independently checks the exact source and active owner approval. An optional
// read-only GitHub token (MSY_GITHUB_READ_TOKEN, owner decision 2026-11-13) only raises the API quota;
// without it, with a malformed value or after GitHub rejects it, every request is anonymous as before.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanBuildEnvironment, readPublicBuildConfiguration, verifyArtifact } from './lib/pages-export.mjs';
import { main as pagesBuild } from './pages-build.mjs';

export const CLOUD_BUILD_REPOSITORY = 'whatisyourdreambro/my-salary-calculator';
export const CLOUD_BUILD_BRANCH = 'codex/pages-production';
const OWNER = 'whatisyourdreambro';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SHA = /^[a-f0-9]{40}$/;
const PREFIX = `/repos/${CLOUD_BUILD_REPOSITORY}/`;
const MAX_BUILD_MS = 18 * 60 * 1000;
const PHASES = new Set(['arguments', 'node-version', 'git-head', 'git-status', 'git-origin',
  'provider-environment', 'provider-branch', 'provider-commit', 'checkout-head', 'checkout-status',
  'checkout-origin', 'publication-environment', 'qa-environment', 'public-configuration',
  'installation-environment', 'installation-directory', 'installation-npmrc', 'npm-location',
  'approval-before', 'dependency-install', 'application-build', 'artifact-verification',
  'attestation-verification', 'approval-after', 'approval-unchanged', 'time-budget', 'unclassified']);
// Keep original errors, assertion actual/expected values and environment content
// out of diagnostics. Only errors created here can carry an allowed phase.
const failurePhases = new WeakMap();
const approvalDiagnostics = new WeakMap();
// Booleans only: whether a token was provided, sent, and rejected. Never the token or its length.
const githubAuthDiagnostics = new WeakMap();
function recordGithubAuth(error, state) {
  if (error === null || (typeof error !== 'object' && typeof error !== 'function') || !state) return;
  githubAuthDiagnostics.set(error, { tokenProvided: state.tokenProvided === true,
    tokenUsed: state.tokenUsed === true, tokenRejected: state.tokenRejected === true });
}
const APPROVAL_CATEGORIES = new Set(['main-ref', 'production-ref', 'ci-workflow', 'ci-runs',
  'ci-jobs', 'publisher-workflow', 'active-approvals']);
const APPROVAL_REASONS = new Set(['transport', 'http-status', 'missing-body', 'body-read',
  'body-limit', 'invalid-json', 'contract-mismatch']);
function readApprovalResponseMetadata(response) {
  let headers;
  try { headers = response.headers; } catch { return undefined; }
  const metadata = {};
  // Numeric observations only: never retain raw headers. The client alone derives a bounded rate-limit wait.
  for (const [header, field] of [
    ['x-ratelimit-limit', 'rateLimitLimit'],
    ['x-ratelimit-remaining', 'rateLimitRemaining'],
    ['x-ratelimit-reset', 'rateLimitResetEpochSeconds'],
    ['retry-after', 'retryAfterSeconds'],
  ]) {
    try {
      const raw = headers.get(header);
      if (typeof raw !== 'string' || raw.length > 16 || !/^(?:0|[1-9][0-9]*)$/.test(raw)) continue;
      const value = Number(raw);
      // The exact round trip also rejects a trailing line break accepted by `$`.
      if (Number.isSafeInteger(value) && value >= 0 && String(value) === raw) metadata[field] = value;
    } catch { /* Unavailable metadata must not replace the original HTTP failure. */ }
  }
  return Object.keys(metadata).length ? metadata : undefined;
}
function approvalFailure(requestCategory, reason, httpStatus, responseMetadata) {
  const error = new Error('Native Pages approval checkpoint failed; details withheld');
  approvalDiagnostics.set(error, {
    requestCategory: APPROVAL_CATEGORIES.has(requestCategory) ? requestCategory : 'unclassified',
    reason: APPROVAL_REASONS.has(reason) ? reason : 'unclassified',
    ...(Number.isInteger(httpStatus) && httpStatus >= 100 && httpStatus <= 599 ? { httpStatus } : {}),
    ...(responseMetadata ? { responseMetadata: { ...responseMetadata } } : {}),
  });
  return error;
}
function phaseFailure(phase, previous) {
  const error = new Error('Native Pages build checkpoint failed; details withheld');
  // Copy only internally registered diagnostics, never properties from a thrown value.
  if (approvalDiagnostics.has(previous)) approvalDiagnostics.set(error, approvalDiagnostics.get(previous));
  if (githubAuthDiagnostics.has(previous)) githubAuthDiagnostics.set(error, githubAuthDiagnostics.get(previous));
  failurePhases.set(error, PHASES.has(phase) ? phase : 'unclassified'); return error;
}
function checkpoint(phase, operation) {
  try { return operation(); }
  catch (error) { throw failurePhases.has(error) ? error : phaseFailure(phase, error); }
}
async function asyncCheckpoint(phase, operation) {
  try { return await operation(); }
  catch (error) { throw failurePhases.has(error) ? error : phaseFailure(phase, error); }
}
export function nativeBuildDiagnostic(error) {
  const approval = approvalDiagnostics.get(error), githubAuth = githubAuthDiagnostics.get(error);
  return { schemaVersion: 1, event: 'native-build-failed', phase: failurePhases.get(error) || 'unclassified',
    outputApproved: false, detailsWithheld: true,
    ...(approval ? { approval: { ...approval,
      ...(approval.responseMetadata ? { responseMetadata: { ...approval.responseMetadata } } : {}),
    } } : {}),
    ...(githubAuth ? { githubAuth: { ...githubAuth } } : {}) };
}

export function matchesCloudRepositoryOrigin(origin) {
  if (origin === `git@github.com:${CLOUD_BUILD_REPOSITORY}.git`) return true;
  if (typeof origin !== 'string' || origin.length > 16384 || /[\u0000-\u0020\u007f?#\\]/.test(origin)) return false;
  try {
    const url = new URL(origin);
    const authority = /^https:\/\/([^/]+)\//i.exec(origin)?.[1];
    // Pages' Git clone includes provider-owned credentials in URL userinfo.
    // Do not log, retain separately, or reuse them. Match only the exact remote
    // destination, including rejecting explicit default ports and URL suffixes.
    const host = authority?.slice(authority.lastIndexOf('@') + 1);
    return url.protocol === 'https:' && url.hostname === 'github.com' && url.port === ''
      && host?.toLowerCase() === 'github.com' && url.search === '' && url.hash === ''
      && [`/${CLOUD_BUILD_REPOSITORY}`, `/${CLOUD_BUILD_REPOSITORY}.git`].includes(url.pathname);
  } catch { return false; }
}

export function assertCloudBuildContext(env, local) {
  checkpoint('provider-environment', () => assert.equal(env.CF_PAGES, '1'));
  checkpoint('provider-branch', () => assert.equal(env.CF_PAGES_BRANCH, CLOUD_BUILD_BRANCH));
  checkpoint('provider-commit', () => assert.match(env.CF_PAGES_COMMIT_SHA || '', SHA));
  checkpoint('checkout-head', () => assert.equal(local.head, env.CF_PAGES_COMMIT_SHA));
  checkpoint('checkout-status', () => assert.equal(local.status, '', 'Cloud build requires a clean exact source checkout'));
  checkpoint('checkout-origin', () => assert.ok(matchesCloudRepositoryOrigin(local.origin)));
  checkpoint('publication-environment', () => {
    assert.notEqual(env.GITHUB_ACTIONS, 'true');
    if (env.PAGES_ENVIRONMENT !== undefined) assert.equal(env.PAGES_ENVIRONMENT, 'production');
  });
  checkpoint('qa-environment', () => {
    for (const key of ['MSY_QA_MODE', 'NEXT_PUBLIC_ADS_DISABLED', 'MSY_QA_PAGES_STAGE', 'MSY_QA_WORKER_STAGE', 'MSY_PAGES_LOCAL_CHILD', 'MSY_QA_SERVER'])
      assert.notEqual(env[key], '1', 'Cloud publication refuses QA settings');
  });
  return env.CF_PAGES_COMMIT_SHA;
}

// Optional read-only token for the GitHub gate. Cloudflare Pages passes project environment variables to the
// build; the owner stores this one encrypted (docs/operator-console-pack.md). Bounded length and a fixed
// character set (GitHub tokens use letters, digits and underscores); anything else is ignored, never echoed.
export const GITHUB_READ_TOKEN_VARIABLE = 'MSY_GITHUB_READ_TOKEN';
const GITHUB_READ_TOKEN = /^[A-Za-z0-9_]{20,255}$/;
export function readGithubReadToken(env) {
  let value;
  try { value = env?.[GITHUB_READ_TOKEN_VARIABLE]; } catch { return undefined; }
  return typeof value === 'string' && GITHUB_READ_TOKEN.test(value) ? value : undefined;
}

// Anonymous GitHub REST quota is 60 requests/hour per IP (shared by every build on Cloudflare's build
// addresses); an authenticated token has its own 5,000 requests/hour. An exhausted quota or a secondary limit
// answers 403/429 with x-ratelimit-remaining 0 (wait until x-ratelimit-reset, epoch seconds) or retry-after (seconds).
// https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api
// Only those documented waits are retried: twice per request, at most 120 s each and 240 s per client,
// while the build deadline keeps 60 s spare and the request bound still has a call left.
// With a token: a 401, or a 403 that is not such a rate-limit answer, means the token is bad, expired or lacks
// access. That one request is repeated once anonymously and the client stays anonymous for the rest of the
// build, so a bad or expired token costs one extra request (it counts toward the bound) and otherwise leaves the
// anonymous design unchanged. A rate-limit answer to a valid token is waited out like an anonymous one and is
// not repeated anonymously. The token is only ever placed in the Authorization header; diagnostics carry the
// booleans of authState() and nothing else.
export function publicGithubBuildClient(fetchFn = globalThis.fetch,
  { sleep = ms => new Promise(resolve => setTimeout(resolve, ms)), now = Date.now, deadline = Infinity, token } = {}) {
  let calls = 0, waited = 0;
  let activeToken = typeof token === 'string' && GITHUB_READ_TOKEN.test(token) ? token : undefined;
  const auth = { tokenProvided: token !== undefined && token !== null && token !== '',
    tokenUsed: false, tokenRejected: false };
  const fail = error => { if (auth.tokenProvided) recordGithubAuth(error, auth); return error; };
  const get = async (resource, requestCategory) => {
    assert.ok(resource.startsWith(PREFIX) && !/[\r\n#\\]|\.\./.test(resource));
    for (let attempt = 0; ; attempt++) {
      // Retries count toward the same request bound.
      assert.ok(++calls <= 24, 'Public GitHub build gate request bound exceeded');
      const authenticated = activeToken !== undefined;
      const headers = { accept: 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28', 'user-agent': 'MoneySalary-native-build-gate/1.0' };
      if (authenticated) { headers.authorization = `Bearer ${activeToken}`; auth.tokenUsed = true; }
      let response;
      try { response = await fetchFn(`https://api.github.com${resource}`, { method: 'GET', redirect: 'manual',
        signal: AbortSignal.timeout(15000), headers }); }
      catch { throw fail(approvalFailure(requestCategory, 'transport')); }
      if (response.status !== 200) {
        // The failure body stays unread. A 403 without rate-limit headers never retries.
        const metadata = readApprovalResponseMetadata(response);
        const rateLimited = Number.isSafeInteger(metadata?.retryAfterSeconds) || metadata?.rateLimitRemaining === 0;
        if (authenticated && (response.status === 401 || (response.status === 403 && !rateLimited))) {
          // Rejected token: forget it and repeat this request once anonymously (same request bound).
          activeToken = undefined; auth.tokenRejected = true; attempt = -1; continue;
        }
        const delay = attempt < 2 && [403, 429].includes(response.status) && metadata
          ? (Number.isSafeInteger(metadata.retryAfterSeconds) ? metadata.retryAfterSeconds * 1000
            : metadata.rateLimitRemaining === 0 && Number.isSafeInteger(metadata.rateLimitResetEpochSeconds)
              ? Math.max(0, metadata.rateLimitResetEpochSeconds * 1000 - now()) + 1000 : null)
          : null;
        if (delay !== null && delay <= 120_000 && waited + delay <= 240_000 && now() + delay + 60_000 <= deadline
          && calls < 24) { waited += delay; await sleep(delay); continue; }
        throw fail(approvalFailure(requestCategory, 'http-status', response.status, metadata));
      }
      let reader;
      try { reader = response.body?.getReader(); }
      catch { throw fail(approvalFailure(requestCategory, 'body-read', response.status)); }
      if (!reader) throw fail(approvalFailure(requestCategory, 'missing-body', response.status));
      const chunks = []; let length = 0;
      try {
        for (;;) { const { done, value } = await reader.read(); if (done) break;
          length += value.byteLength;
          if (length > 2 * 1024 * 1024) throw approvalFailure(requestCategory, 'body-limit', response.status);
          chunks.push(value); }
        try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
        catch { throw approvalFailure(requestCategory, 'invalid-json', response.status); }
      } catch (error) {
        throw fail(approvalDiagnostics.has(error) ? error : approvalFailure(requestCategory, 'body-read', response.status));
      } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
    }
  };
  get.authState = () => ({ ...auth });
  return get;
}

// Workflow ids (path and active state checked) behind each verified identity, so the
// after-build check can reuse them: 12 instead of 14 GitHub requests per build.
const verifiedWorkflowIds = new WeakMap();

export async function verifyCloudBuildApproval(commit, get, known) {
  assert.match(commit || '', SHA);
  if (known !== undefined) for (const id of [known?.ciWorkflowId, known?.publisherWorkflowId])
    assert.ok(Number.isSafeInteger(id) && id > 0, 'Known workflow ids must be positive safe integers');
  let requestCategory = 'main-ref';
  try {
    // Read the ref, not commits/main: that answer carries the patches of up to 300 changed files, so one large commit
    // or merge at the tip of main could pass the 2 MiB response bound and stop an approved build (run #29 stopped on such a bound).
    const main = await get(`${PREFIX}git/ref/heads/main`, requestCategory);
    assert.equal(main.ref, 'refs/heads/main'); assert.equal(main.object?.type, 'commit');
    assert.equal(main.object.sha, commit, 'Main moved; stop native publication');
    requestCategory = 'production-ref';
    assert.equal((await get(`${PREFIX}git/ref/heads/${CLOUD_BUILD_BRANCH}`, requestCategory)).object?.sha, commit, 'Production ref does not match this build');
    const workflow = async (name, category) => {
      requestCategory = category;
      const result = await get(`${PREFIX}actions/workflows/${name}`, requestCategory);
      assert.equal(result.path, `.github/workflows/${name}`); assert.equal(result.state, 'active');
      assert.ok(Number.isSafeInteger(result.id) && result.id > 0); return result;
    };
    const ci = known ? { id: known.ciWorkflowId } : await workflow('ci.yml', 'ci-workflow');
    requestCategory = 'ci-runs';
    const runs = await get(`${PREFIX}actions/workflows/${ci.id}/runs?event=push&branch=main&head_sha=${commit}&per_page=100`, requestCategory);
    assert.ok(Array.isArray(runs.workflow_runs) && runs.total_count <= 100);
    const matching = runs.workflow_runs.filter(run => run.workflow_id === ci.id && run.head_sha === commit
      && run.head_branch === 'main' && run.event === 'push' && run.head_repository?.full_name === CLOUD_BUILD_REPOSITORY)
      .sort((a, b) => b.id - a.id);
    const verified = matching[0]; assert.ok(verified); assert.equal(verified.status, 'completed'); assert.equal(verified.conclusion, 'success');
    assert.ok(Number.isSafeInteger(verified.id) && verified.id > 0);
    requestCategory = 'ci-jobs';
    const jobs = await get(`${PREFIX}actions/runs/${verified.id}/jobs?filter=latest&per_page=100`, requestCategory);
    assert.ok(Array.isArray(jobs.jobs) && jobs.total_count <= 100);
    const selected = jobs.jobs.filter(job => job.name === 'verify'); assert.equal(selected.length, 1);
    const job = selected[0]; assert.equal(job.run_id, verified.id); assert.equal(job.head_sha, commit);
    assert.equal(job.status, 'completed'); assert.equal(job.conclusion, 'success'); assert.ok(Number.isSafeInteger(job.id) && job.id > 0);
    const publisher = known ? { id: known.publisherWorkflowId } : await workflow('pages-publish.yml', 'publisher-workflow');
    requestCategory = 'active-approvals';
    const approvals = await get(`${PREFIX}actions/workflows/${publisher.id}/runs?event=workflow_dispatch&branch=main&head_sha=${commit}&status=in_progress&per_page=100`, requestCategory);
    assert.ok(Array.isArray(approvals.workflow_runs) && approvals.total_count <= 100);
    const active = approvals.workflow_runs.filter(run => run.workflow_id === publisher.id && run.head_sha === commit
      && run.head_branch === 'main' && run.event === 'workflow_dispatch' && run.status === 'in_progress'
      && run.head_repository?.full_name === CLOUD_BUILD_REPOSITORY);
    assert.equal(active.length, 1, 'Exactly one active approval is required');
    const approval = active[0]; assert.equal(approval.actor?.login, OWNER); assert.equal(approval.triggering_actor?.login, OWNER);
    assert.equal(approval.run_attempt, 1); assert.equal(approval.conclusion, null);
    assert.ok(Number.isSafeInteger(approval.id) && approval.id > 0);
    const identity = { commit, branch: CLOUD_BUILD_BRANCH, ci: { runId: verified.id, jobId: job.id }, approval: { runId: approval.id, actor: OWNER } };
    verifiedWorkflowIds.set(identity, { ciWorkflowId: ci.id, publisherWorkflowId: publisher.id });
    return identity;
  } catch (error) {
    throw approvalDiagnostics.has(error) ? error : approvalFailure(requestCategory, 'contract-mismatch');
  }
}

export function trustedNpmCli(execPath = process.execPath) {
  return checkpoint('npm-location', () => {
    const base = path.dirname(execPath);
    const candidates = [path.join(base, 'node_modules/npm/bin/npm-cli.js'), path.join(base, '../lib/node_modules/npm/bin/npm-cli.js')];
    const found = candidates.find(file => existsSync(file) && lstatSync(file).isFile());
    assert.ok(found, 'Installed Node distribution npm CLI was not found'); return realpathSync(found);
  });
}

export function installationEnvironment(root, input) {
  const publicInput = checkpoint('public-configuration', () => readPublicBuildConfiguration(root, 'production', input).input);
  const env = checkpoint('installation-environment', () => cleanBuildEnvironment(publicInput, 'production', path.join(root, '.pages-build')));
  const owned = checkpoint('installation-directory', () => {
    let directory = realpathSync(root);
    for (const part of ['.artifacts', 'pages-cloud-build', 'install-home']) {
      directory = path.join(directory, part); if (!existsSync(directory)) mkdirSync(directory);
      assert.equal(lstatSync(directory).isSymbolicLink(), false); assert.equal(realpathSync(directory), directory);
    }
    return directory;
  });
  env.HOME = owned; env.USERPROFILE = owned;
  env.npm_config_userconfig = path.join(owned, 'user.npmrc'); env.npm_config_globalconfig = path.join(owned, 'global.npmrc');
  checkpoint('installation-npmrc', () => {
    for (const file of [env.npm_config_userconfig, env.npm_config_globalconfig]) {
      if (existsSync(file)) assert.equal(lstatSync(file).isSymbolicLink(), false);
      writeFileSync(file, '');
    }
  });
  env.npm_execpath = trustedNpmCli(); return env;
}

export async function orchestrateCloudBuild(deps) {
  const commit = assertCloudBuildContext(deps.env, await deps.readLocal());
  const before = await asyncCheckpoint('approval-before', () => verifyCloudBuildApproval(commit, deps.get));
  await asyncCheckpoint('dependency-install', () => deps.install());
  assertCloudBuildContext(deps.env, await deps.readLocal());
  await asyncCheckpoint('application-build', () => deps.build(before));
  const verified = await asyncCheckpoint('artifact-verification', () => deps.verify());
  checkpoint('attestation-verification', () => {
    assert.deepEqual(verified.manifest.nativeRelease.ci, before.ci);
    assert.deepEqual(verified.manifest.nativeRelease.approval, before.approval);
    assert.equal(verified.manifest.nativeRelease.commit, commit);
  });
  assertCloudBuildContext(deps.env, await deps.readLocal());
  const after = await asyncCheckpoint('approval-after', () => verifyCloudBuildApproval(commit, deps.get, verifiedWorkflowIds.get(before)));
  checkpoint('approval-unchanged', () => assert.deepEqual(after, before, 'Approval or verification changed during the build'));
  return { completed: true, commit, buildId: verified.marker.buildId, approvalRunId: before.approval.runId };
}

export async function main(args = process.argv.slice(2), input = process.env) {
  checkpoint('arguments', () => assert.equal(args.length, 0, 'Native Pages build takes no arguments'));
  checkpoint('node-version', () => assert.equal(process.versions.node.split('.')[0], '22', 'Native Pages builds require Node 22'));
  // Save the provider identity before removing private environment bindings from
  // all installation/build children. The provider has a separate 20-minute cap.
  const env = { ...input };
  // The optional GitHub read token stays in this process only: it is removed from the copied environment
  // (cleanBuildEnvironment is an allowlist as well) and from process.env, so git, npm and the application
  // build never inherit it. The raw value goes to the gate client, which validates it itself: a malformed value
  // is never sent and reports tokenProvided true with tokenUsed false (the owner runbook reads that as a copy mistake).
  const token = env[GITHUB_READ_TOKEN_VARIABLE];
  delete env[GITHUB_READ_TOKEN_VARIABLE];
  if (input === process.env) delete process.env[GITHUB_READ_TOKEN_VARIABLE];
  const git = args => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', timeout: 15000,
    windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
  const readLocal = async () => ({ head: checkpoint('git-head', () => git(['rev-parse', 'HEAD']).trim()),
    status: checkpoint('git-status', () => git(['status', '--porcelain=v1', '-z', '--untracked-files=all'])),
    origin: checkpoint('git-origin', () => git(['remote', 'get-url', 'origin']).trim()) });
  assertCloudBuildContext(env, await readLocal());
  const childEnv = installationEnvironment(ROOT, env);
  // A rate-limit wait starts only while the 18-minute budget keeps 60 s spare after it.
  const get = publicGithubBuildClient(globalThis.fetch, { deadline: Date.now() + MAX_BUILD_MS, token });
  const timer = setTimeout(() => { console.error(JSON.stringify(nativeBuildDiagnostic(phaseFailure('time-budget')))); process.exit(1); }, MAX_BUILD_MS);
  try {
    const result = await orchestrateCloudBuild({ env, readLocal, get,
      install: () => new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [childEnv.npm_execpath, 'ci', '--include=dev', '--no-audit', '--no-fund'],
          { cwd: ROOT, env: childEnv, shell: false, windowsHide: true, stdio: ['ignore', 'inherit', 'inherit'] });
        child.once('error', () => reject(new Error('Native dependency installation could not start')));
        child.once('close', code => code === 0 ? resolve() : reject(new Error('Native dependency installation failed')));
      }),
      build: async context => {
        const previous = process.env;
        try { process.env = childEnv; await pagesBuild(['build', '--mode', 'production'], context); }
        finally { process.env = previous; }
      },
      verify: async () => verifyArtifact(ROOT, 'production', childEnv),
    });
    console.log(JSON.stringify({ ...result, githubAuth: get.authState() })); return result;
  } catch (error) { recordGithubAuth(error, get.authState()); throw error; }
  finally { clearTimeout(timer); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  main().catch(error => { console.error(JSON.stringify(nativeBuildDiagnostic(error))); process.exitCode = 1; });
