// The build gate and the approved dispatch read main as a Git ref. commits/main carries the patches of up to 300
// changed files, so a large commit at the tip of main could pass the response bound and stop an approved publication
// (the compare request of run #29 stopped for that reason). Offline stubs only.
import assert from 'node:assert/strict';
import test from 'node:test';
import { nativeBuildDiagnostic, publicGithubBuildClient, verifyCloudBuildApproval } from '../pages-cloud-build.mjs';
import { dispatchApprovedCloudRelease } from '../pages-cloud-dispatch.mjs';
import * as release from '../pages-release.mjs';
import * as indexnow from '../pages-indexnow.mjs';

const COMMIT = 'a'.repeat(40), OTHER = 'b'.repeat(40);
const MAIN = '/repos/whatisyourdreambro/my-salary-calculator/git/ref/heads/main';
const good = { ref: 'refs/heads/main', object: { type: 'commit', sha: COMMIT } };
const refused = [{ ...good, ref: 'refs/heads/main-old' }, { ...good, object: { type: 'tag', sha: COMMIT } },
  { ...good, object: { type: 'commit', sha: OTHER } }, { ref: good.ref }, { sha: COMMIT }, {}];

test('the native build gate asks only for the main ref first and refuses every other answer', async () => {
  for (const [answer, category] of [[good, 'production-ref'], ...refused.map(value => [value, 'main-ref'])]) {
    const seen = [];
    const get = publicGithubBuildClient(async url => {
      seen.push(new URL(url).pathname);
      return seen.length === 1 ? Response.json(answer) : new Response(null, { status: 500 });
    });
    await assert.rejects(verifyCloudBuildApproval(COMMIT, get), error => {
      assert.equal(nativeBuildDiagnostic(error).approval.requestCategory, category); return true;
    });
    assert.equal(seen[0], MAIN); assert.equal(seen.length, answer === good ? 2 : 1);
  }
});

test('the approved dispatch refuses every other main answer before reserving or sending anything', async () => {
  for (const answer of refused) {
    const seen = [];
    await assert.rejects(dispatchApprovedCloudRelease({ commit: COMMIT }, {
      api: async (resource, method = 'GET') => {
        assert.equal(method, 'GET'); seen.push(resource);
        return resource.endsWith('PAGES_CLOUD_PUBLISH_ENABLED') ? { name: 'PAGES_CLOUD_PUBLISH_ENABLED', value: 'true' } : answer;
      },
      reserve: () => assert.fail('must not reserve'), persist: () => assert.fail('must not persist'),
    }));
    assert.equal(seen.at(-1), MAIN);
  }
});

test('no publisher that runs without the owner approval is exported', () => {
  assert.equal(release.runPagesRelease, undefined); assert.equal(indexnow.main, undefined);
  assert.equal(typeof release.runApprovedLocalPagesRelease, 'function');
});
