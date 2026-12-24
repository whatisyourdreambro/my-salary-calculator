// Static configuration contract only: no network, no Wrangler, no deployment (2026-12-25, SEC-08).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const config = name => {
  const parsed = ts.parseConfigFileTextToJson(name, readFileSync(new URL(`../../workers/${name}`, import.meta.url), 'utf8'));
  assert.equal(parsed.error, undefined);
  return parsed.config;
};

test('a redeploy of the production cleanup Worker keeps the scheduled deletion on', () => {
  const production = config('wrangler.participation.production.jsonc');
  assert.equal(production.name, 'moneysalary-participation-maintenance');
  assert.equal(production.vars.PARTICIPATION_MAINTENANCE_ENABLED, '1');
  assert.deepEqual(production.triggers.crons, ['15 0,12 * * *']);
  assert.deepEqual(production.d1_databases.map(db => db.binding), ['FEEDBACK_DB']);
  assert.equal(production.workers_dev, false);
  assert.equal(production.preview_urls, false);
  assert.equal(production.routes ?? production.route, undefined);
});

test('the local cleanup configuration has no production identity and stays off', () => {
  const local = config('wrangler.participation.jsonc');
  assert.equal(local.name, 'moneysalary-participation-local');
  assert.equal(local.vars.PARTICIPATION_MAINTENANCE_ENABLED, '0');
  for (const key of ['account_id', 'd1_databases', 'routes', 'route']) assert.equal(local[key], undefined);
});
