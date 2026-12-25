import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cloudDispatchApi, dispatchApprovedCloudRelease } from '../pages-cloud-dispatch.mjs';
const commit = 'a'.repeat(40), prefix = '/repos/whatisyourdreambro/my-salary-calculator';
function fixture({ enabled = 'true', main = commit, ambiguous = false, reserved = false, workflow = {}, variable = {}, ref = {} } = {}) {
  const calls = [], receipts = []; let reservation = reserved;
  return { calls, receipts, deps: {
    api: async (resource, method = 'GET', body) => {
      calls.push({ resource, method, body });
      if (method === 'POST') { if (ambiguous) throw Error('timeout'); return null; }
      if (resource.endsWith('/variables/PAGES_CLOUD_PUBLISH_ENABLED')) return { name: 'PAGES_CLOUD_PUBLISH_ENABLED', value: enabled, ...variable };
      if (resource.endsWith('/git/ref/heads/main')) return { ref: 'refs/heads/main', object: { type: 'commit', sha: main }, ...ref };
      return { path: '.github/workflows/pages-publish.yml', state: 'active', ...workflow };
    },
    reserve: value => { assert.equal(reservation, false, 'Already attempted'); reservation = true; receipts.push(structuredClone(value)); },
    persist: value => receipts.push(structuredClone(value)),
  } };
}
test('approval dispatch reserves before one exact-SHA cloud handoff; queued is not publication', async () => {
  const f = fixture(); const r = await dispatchApprovedCloudRelease({ commit, articleSlug: 'a-guide', articleMarker: '승인 글' }, f.deps);
  assert.equal(r.phase, 'queued'); assert.equal(r.cloudflareCredentialUsed, false);
  const posts = f.calls.filter(x => x.method === 'POST'); assert.equal(posts.length, 1);
  assert.equal(posts[0].body.ref, 'main'); assert.equal(posts[0].body.inputs.approved_commit, commit);
  assert.deepEqual(f.receipts.map(x => x.phase), ['dispatching', 'queued']);
  assert.deepEqual(posts[0].body.inputs, { approved_commit: commit, article_slug: 'a-guide', article_marker: '승인 글', retirement_to: '' });
  const withdrawal = fixture(); await dispatchApprovedCloudRelease({ commit, articleSlug: 'old-guide', retirementTo: '/guides' }, withdrawal.deps);
  assert.deepEqual(withdrawal.calls.at(-1).body.inputs, { approved_commit: commit, article_slug: 'old-guide', article_marker: '', retirement_to: '/guides' });
});
test('disabled, stale, duplicate or invalid article never dispatches', async () => {
  for (const options of [{ enabled: 'false' }, { main: 'b'.repeat(40) }, { reserved: true },
    { workflow: { state: 'disabled_manually' } }, { workflow: { path: '.github/workflows/other.yml' } },
    // The approved SHA under another branch or as a tag, or the switch value of another variable, is not an approval of main.
    { ref: { ref: 'refs/heads/other' } }, { ref: { object: { type: 'tag', sha: commit } } }, { variable: { name: 'OTHER' } }]) {
    const f = fixture(options); await assert.rejects(dispatchApprovedCloudRelease({ commit }, f.deps));
    assert.equal(f.calls.some(x => x.method === 'POST'), false);
  }
  for (const input of [{ commit: commit.slice(0, 7) }, { articleSlug: '../bad', articleMarker: 'Title' }, { articleSlug: 'a'.repeat(161), articleMarker: 'Title' },
    { articleSlug: 'ok', articleMarker: 'x'.repeat(501) }, { articleSlug: 'ok', articleMarker: 'line\nbreak' }, { articleSlug: 'ok', articleMarker: 'Title', retirementTo: '/guides' },
    { retirementTo: '/guides' }, { articleSlug: 'ok', retirementTo: '/guides/ok/' }, { articleSlug: 'missing-marker' }, { articleMarker: 'no slug' }, { articleSlug: 'ok', articleMarker: 'trailing space ' }, { articleSlug: 'ok', retirementTo: 'https://outside.invalid/' }]) {
    const f = fixture(); await assert.rejects(dispatchApprovedCloudRelease({ commit, ...input }, f.deps)); assert.equal(f.calls.length, 0);
  }
});
test('ambiguous dispatch remains unconfirmed and is never retried', async () => {
  const f = fixture({ ambiguous: true }); await assert.rejects(dispatchApprovedCloudRelease({ commit }, f.deps), /not confirmed/);
  assert.equal(f.calls.filter(x => x.method === 'POST').length, 1); assert.equal(f.receipts.at(-1).phase, 'dispatch-unconfirmed');
});
test('API credential remains only in request header, redirects rejected and other mutations denied', async () => {
  const seen = []; const api = cloudDispatchApi({ env: { GITHUB_TOKEN: 'fixture-only' }, fetchFn: async (url, options) => {
    seen.push({ url, options }); return new Response('{}', { status: 200 });
  } });
  await api(prefix + '/commits/main'); assert.equal(seen[0].options.redirect, 'error');
  assert.equal(seen[0].options.headers.Authorization, 'Bearer fixture-only');
  await assert.rejects(api(prefix + '/git/refs/heads/main', 'POST', {})); assert.equal(seen.length, 1);
});
test('without a receipt writer nothing is read or sent, so a sent dispatch always leaves a record', async () => {
  for (const missing of ['reserve', 'persist']) {
    const f = fixture(); await assert.rejects(dispatchApprovedCloudRelease({ commit }, { ...f.deps, [missing]: undefined }));
    assert.deepEqual(f.calls, []); assert.deepEqual(f.receipts, []);
  }
});
test('the client sends the one allowed dispatch as a POST and accepts only its empty 204 answer', async () => {
  const dispatches = prefix + '/actions/workflows/pages-publish.yml/dispatches', body = { ref: 'main', inputs: { approved_commit: commit } };
  const seen = []; let status = 204;
  const api = cloudDispatchApi({ env: { GITHUB_TOKEN: 'fixture-only' }, fetchFn: async (url, options) => {
    seen.push({ url, options }); return new Response(status === 204 ? null : '{}', { status });
  } });
  assert.equal(await api(dispatches, 'POST', body), null);
  assert.equal(seen[0].url, 'https://api.github.com' + dispatches); assert.equal(seen[0].options.method, 'POST');
  assert.deepEqual(JSON.parse(seen[0].options.body), body);
  for (status of [200, 403, 500]) await assert.rejects(api(dispatches, 'POST', body), /HTTP (200|403|500)/);
  status = 201; await assert.rejects(api(prefix + '/git/ref/heads/main'), /HTTP 201/);
  assert.equal(seen.length, 5);
  // Another repository, a header break or a fragment never reaches GitHub.
  for (const resource of ['/repos/other/repo/git/ref/heads/main', prefix + '/a\r\nb', prefix + '/a#b']) await assert.rejects(api(resource));
  assert.equal(seen.length, 5);
  const sized = length => cloudDispatchApi({ env: { GITHUB_TOKEN: 'fixture-only' }, fetchFn: async () => new Response('1'.padEnd(length)) });
  assert.equal(await sized(1_999_999)(prefix + '/git/ref/heads/main'), 1);
  await assert.rejects(sized(2_000_000)(prefix + '/git/ref/heads/main'), /too large/);
});
test('without a token variable the stored Git credential is used without a prompt; an unusable one stops before any request', async () => {
  const asked = []; let requests = 0;
  const client = answer => cloudDispatchApi({ env: { PATH: 'fixture' }, credential: (command, args, options) => { asked.push({ command, args, options }); return answer; },
    fetchFn: async (_url, options) => { requests++; assert.equal(options.headers.Authorization, 'Bearer stored-fixture'); return new Response('{}'); } });
  await client({ status: 0, stdout: 'username=x\npassword=stored-fixture\n' })(prefix + '/git/ref/heads/main');
  assert.equal(requests, 1); assert.deepEqual([asked[0].command, asked[0].args], ['git', ['credential', 'fill']]);
  assert.equal(asked[0].options.env.GIT_TERMINAL_PROMPT, '0'); assert.equal(asked[0].options.env.GCM_INTERACTIVE, 'never');
  for (const answer of [{ status: 1, stdout: 'password=stored-fixture\n' }, { status: 0, stdout: '' }, { status: 0, stdout: 'password=two words\n' }])
    await assert.rejects(client(answer)(prefix + '/git/ref/heads/main'), error => !error.message.includes('stored-fixture'));
  assert.equal(requests, 1);
});
