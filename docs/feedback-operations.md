# Private fixed feedback operations

The feedback pilot stores a fixed helpful/confusing opinion privately on exactly three pages. It has no public comments, feed, counters, text box, email, login, read endpoint or automatic replies. The receipt confirms database storage; it does not mean an operator has reviewed the opinion. Detailed private inquiries use the separate existing `/contact` form and contract.

## Runtime and migration

`POST /api/feedback` is a Next Node route running through OpenNext on Cloudflare Workers. It reuses `FEEDBACK_DB`, `FEEDBACK_RATE_LIMIT_SECRET` and the optional exact HTTPS `FEEDBACK_ALLOWED_ORIGIN` from [contact operations](contact-operations.md). The binding is read dynamically per request through `getCloudflareContext().env`. Plain `next start` and the isolated QA Worker without a D1/secret deliberately return 503 for a valid request; they are not success simulators. The prepared production Wrangler binding is not proof that the remote Worker secret, schema and binding have been installed. Real database identities and secret bindings still require separate deployment configuration.

Verify the actual database and its applied schema before applying `migrations/0002_fixed_feedback.sql` after `0001_private_contact.sql`, first in the isolated non-production D1 environment and later in the selected production database if still needed. It only creates `helpfulness_feedback` and three indexes. It does not alter existing contact or rate-limit tables/rows. Keep the existing production data when attaching the database to a new Worker; a Pages binding alone does not configure that Worker. Non-production acceptance uses its own D1 and exact allowed origin. Do not expose a secret as `NEXT_PUBLIC_*`, write it to source, or copy it into logs.

Production configuration is prepared, authentication is pending, and no production deployment has been completed as of the 2026-10-17 release-preparation audit. Follow the [Pages-to-Workers transition obligations](contact-operations.md#pages-to-workers-deployment-transition-2026-10-17), including stopping Pages auto-deploy/source publishers before the migration push, establishing a working Workers publisher, verifying runtime bindings/cache behavior, selecting the Workers Purge/IndexNow modes and creating a fresh ordinary-visitor production build. The isolated `.open-next-qa` output is never deployable. See the [current CI/document audit](workers-release-2026-10-17/ci-deployment-docs-audit.json); earlier draft inventories are historical evidence, not deployment receipts.

## Fixed request and receipt

The shared UI/API types and labels live in `src/lib/fixedFeedbackContract.ts`. Only these five JSON fields are accepted, with a maximum actual body of 1 KiB:

```json
{
  "submissionId": "a UUID v4 generated once for the chosen payload",
  "target": "samsung_bonus",
  "vote": "helpful",
  "reason": null,
  "feedbackConsent": true
}
```

Use an actual UUID when sending. Helpful requires `reason: null`. Confusing requires one fixed reason allowed for the target. The server derives the page path; the client cannot submit a URL, query, fragment, calculation amount/result, division selection, email, free text or analytics ID. Unknown fields are rejected. Consent is recorded as `fixed-feedback-v1`.

| Target | Stored path | Allowed confusing reasons |
|---|---|---|
| `samsung_bonus` | `/calc/samsung-bonus` | `input_method`, `calculation_explanation`, `source_date`, `missing_information` |
| `civil_pay_2027` | `/civil-servant-pay-2027` | `forecast_status`, `pay_components`, `source_date`, `missing_information` |
| `samsung_company` | `/salary-db/samsung-electronics` | `salary_basis`, `estimate_vs_disclosure`, `source_date`, `missing_information` |

New confirmed storage returns 201 `{ok:true,receiptId,duplicate:false}`. The same normalized UUID and contents return 200 with `duplicate:true`, preserving the single row. The same UUID with different target/vote/reason returns 409 `RECEIPT_CONFLICT`; it never overwrites the prior opinion. Confirmation requires the UI to check 2xx, `ok === true`, the exact attempted receipt and boolean duplicate. Receipt IDs stay in the private response/UI; do not put them in URLs, GA or logs.

Errors use fixed codes only: 400 `INVALID_REQUEST`/`CONSENT_REQUIRED`, 403 `INVALID_ORIGIN`, 413 `PAYLOAD_TOO_LARGE`, 415 `UNSUPPORTED_MEDIA_TYPE`, 429 `RATE_LIMITED` with `Retry-After`, and 503 `UNAVAILABLE`. All responses are private/no-store, noindex/nofollow and nosniff. No database exception or submitted field is reflected. A network failure or 503 can happen after a committed write: keep the same UUID and exact payload for an explicit retry and do not claim it was definitely not received. There is no automatic resend or client-only queue.

## Private storage and abuse limiting

`helpfulness_feedback` stores UUID, payload hash, fixed target/path/vote/reason, consent version, private workflow status, creation/expiry time and optional resolution time. It has no raw IP, email, free text, salary or analytics identifiers. Target/path and vote/reason pairings are checked in both API and SQL.

New feedback is limited to five per fixed ten-minute Cloudflare-client-IP window across the three targets. The existing rate table is reused with an HMAC-SHA-256 key over the `feedback` scope, window and trusted `CF-Connecting-IP`. The raw IP is only an input to that short-window hash and is never saved or logged. Contact retains its original `contact` scope and five-per-window quota; exhausting either quota does not consume the other. There is no forwarded-IP fallback, fingerprint or per-user identity. Shared networks share a quota; fixed-window boundaries can allow ten submissions across two adjacent windows. Hashing is not a claim that a persistent person is uniquely identified.

Reservation, insertion and receipt lookup run as three ordered prepared statements in one D1 batch transaction. The INSERT checks SQLite `changes()` from the immediately preceding reservation. Do not split the batch or insert another statement between reservation and insertion. Replays/conflicts consume no new reservation; a failed batch rolls the reservation back. Missing DB/secret/trusted IP remains 503. Local tests are evidence for logic, not proof of a remote binding. [D1 batch transactions](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch)

Do not log requests, IDs, headers, SQL parameters or exceptions. No custom GA event is emitted by this feature. A count of stored rows represents self-selected responses; it is not unique users, all-visitor satisfaction, measured revenue impact or a conversion rate with a verified exposure denominator.

## Daily private review and retention

Use only the owner's authenticated Cloudflare D1 console. The operator reviews the private queue and runs cleanup daily, recording completion privately. The operational retention target is 90 days from receipt. `expires_at` filters expired rows out of routine review but does not delete them automatically. This implementation has no scheduler: expired rows remain until operator cleanup. Rate buckets expire at the ten-minute window end and are physically removed during the same daily cleanup. Provider backups/Time Travel have separate retention. Never export private queue results into git or public audit reports.

```sql
-- Daily cleanup for both existing inquiry and fixed-feedback scopes.
DELETE FROM feedback_rate_limits WHERE expires_at <= unixepoch();
DELETE FROM contact_inquiries WHERE expires_at <= unixepoch();
DELETE FROM helpfulness_feedback WHERE expires_at <= unixepoch();

-- Private queue only.
SELECT submission_id, target, page_path, vote, reason_code,
       consent_version, status, created_at, expires_at
FROM helpfulness_feedback
WHERE expires_at > unixepoch() AND status IN ('new', 'reviewed')
ORDER BY created_at ASC LIMIT 100;

-- Replace the placeholder with one exact receipt from the private queue.
UPDATE helpfulness_feedback SET status = 'reviewed', resolved_at = NULL
WHERE submission_id = '<receipt-id>' AND expires_at > unixepoch();
UPDATE helpfulness_feedback SET status = 'resolved', resolved_at = unixepoch()
WHERE submission_id = '<receipt-id>' AND expires_at > unixepoch();
UPDATE helpfulness_feedback SET status = 'spam', resolved_at = unixepoch()
WHERE submission_id = '<receipt-id>' AND expires_at > unixepoch();

-- Internal improvement signal only, excluding expired and spam responses.
SELECT target, vote, reason_code, COUNT(*) AS responses
FROM helpfulness_feedback
WHERE expires_at > unixepoch() AND status <> 'spam'
GROUP BY target, vote, reason_code;
```

For a deletion/correction request, the owner verifies its receipt/context privately and inspects only that row in the console. There is no unauthenticated read/delete API, and possessing a receipt does not grant public access. Fixed opinion changes should be handled by removing the confirmed old row after review; do not rewrite a vote while retaining an outdated payload hash. Delete only exact identified receipts:

```sql
SELECT submission_id, target, created_at, status
FROM helpfulness_feedback WHERE submission_id = '<receipt-id>';
DELETE FROM helpfulness_feedback WHERE submission_id = '<receipt-id>';
SELECT COUNT(*) AS remaining FROM helpfulness_feedback WHERE submission_id = '<receipt-id>';
```

Removal also removes the deduplication evidence. A later retry of a deleted/expired receipt can become a new submission; there is no long-lived tombstone table.

## One-tap votes (2027-01-01)

The owner chose votes only: no comments, no board, no free text. Two votes stand below the last ad of their page and ask the server only after a tap:

| Poll name | Page | Question | Answers (number) |
|---|---|---|---|
| `opi26.ds`, `opi26.mx`, `opi26.vd-da-nw-med`, `opi26.biz-support` | `/calc/samsung-bonus` | 2027년 1월에 받을 OPI, 몇 %로 예상하세요? | 0% (1), 1~19% (2), 20~39% (3), 40~49% (4), 50% (5) |
| `pay.<company id>` | `/salary-db/<company id>` | 이 연봉, 실제와 비슷한가요? | 비슷해요 (1), 실제보다 높아요 (2), 실제보다 낮아요 (3) |

`GET /api/participation/votes?poll=<name>` returns the counts, `POST` with exactly `{"poll","answer","voter"}` (at most 512 bytes) casts or changes one vote and returns the counts including it. Contract: `src/lib/voteContract.ts` (what the pages load) and `src/lib/server/votePolls.ts` (names and checks, server only); handler: `src/lib/server/voteHandler.ts`; SQL: `src/lib/server/voteSql.ts`. The Pages Worker passes the page list of its own build, so a vote about a company without a page is refused. Plain `next start` and the QA Worker have no database and answer 503.

**Storage: no new table and no migration.** A vote is one row of the existing `feedback_rate_limits` table (migration 0001): `bucket_key` = `vote:<poll>:<opaque browser value>`, `attempts` = the number of the answer (that column only takes 1 to 5, so a vote can have at most five answers), `expires_at` = one year after the vote. The browser makes a random number when it votes for the first time and keeps it in `localStorage` (`moneysalary-votes`); the server stores only an HMAC of it under `FEEDBACK_RATE_LIMIT_SECRET`, different for every company, so votes of one person cannot be joined. Changing that secret makes every browser a new voter. One browser has one vote per poll and one of the four Samsung divisions; another tap changes it. No name, address, IP, salary or free text is stored. Ordinary rate buckets in the same table are 64 hexadecimal characters and never start with `vote:`.

- **Never empty `feedback_rate_limits` as a whole.** Clean it by `expires_at` only, as the maintenance Worker does twice a day; that also removes votes after their year.
- Limit per connection and hour: 12 buckets of five votes, HMAC of the address as for the other forms. The OPI question spreads browsers over all buckets (60 an hour: a company network is one address for many people). A company page uses one bucket, so one connection can bring at most five votes an hour about one company, however many browsers it opens; most of those pages have few votes and would be easy to tip. No log, no outbound request. Someone with many addresses can still push a count.
- The count is kept in the edge cache for 3 minutes plus one second per vote (at most 12 hours), because counting reads every row of that poll: up to 40,000 votes one edge location reads at most 200,000 rows a day for one poll, and the free D1 limit is five million a day for the whole account. New votes are added to the kept count, so a visitor always sees their own vote at once; other edge locations see it at their next count.
- Off switch: set the Pages variable `PARTICIPATION_VOTES_ENABLED` to `0` (any other value or none means on) and publish again. The page then says that votes cannot be taken; everything else works and the stored votes stay.
- Changing the meaning or number of answers needs a new poll name (`opi27.…`), otherwise old and new votes are counted together.
- **When the pay figures of the companies are renewed (every April), change `PAY_POLL` in `src/lib/voteContract.ts`** (`pay` → `pay27`) in the same commit, together with `pay.` in the vote tests and in the query below. The older votes were answers about the old figures and would look like answers about the new ones. They go by themselves after their year.
- Closing the OPI vote: `OPI_VOTE_RESULT` in `src/data/opiVote.ts`, see [the announcement kit](bonus-announcement-kit.md). Without it the vote ends by itself on 1 February 2027.

Read-only questions for the owner's D1 console:

```sql
-- All votes of the Samsung question.
SELECT substr(bucket_key, 6, instr(substr(bucket_key, 6), ':') - 1) AS poll, attempts AS answer, COUNT(*) AS votes
FROM feedback_rate_limits
WHERE bucket_key >= 'vote:opi26.' AND bucket_key < 'vote:opi26/' AND expires_at > unixepoch()
GROUP BY poll, answer ORDER BY poll, answer;

-- Companies whose pay figures visitors doubt most: look at these numbers again.
SELECT substr(bucket_key, 10, instr(substr(bucket_key, 10), ':') - 1) AS company,
       SUM(attempts = 1) AS similar, SUM(attempts = 2) AS shown_too_high, SUM(attempts = 3) AS shown_too_low
FROM feedback_rate_limits
WHERE bucket_key >= 'vote:pay.' AND bucket_key < 'vote:pay/' AND expires_at > unixepoch()
GROUP BY company HAVING COUNT(*) >= 10 ORDER BY SUM(attempts > 1) * 1.0 / COUNT(*) DESC LIMIT 30;
```

Votes are answers of self-selected browsers, a mood and not a survey: never quote them as the real pay of a company or as a forecast.

If a count looks pushed, look at the hours in which it came; a vote expires exactly one year (31,536,000 seconds) after it was cast. Then remove only that poll and those hours. The pages show the new count when the kept one runs out (3 minutes plus one second per vote).

```sql
-- Votes per hour (Korean time) of one poll.
SELECT datetime((expires_at - 31536000) / 3600 * 3600, 'unixepoch', '+9 hours') AS hour_kst, attempts AS answer, COUNT(*) AS votes
FROM feedback_rate_limits
WHERE bucket_key >= 'vote:pay.<company id>:' AND bucket_key < 'vote:pay.<company id>;'
GROUP BY hour_kst, answer ORDER BY hour_kst DESC LIMIT 100;

-- Remove the votes of 15 January 2027, 10:00 to 11:00 Korean time. Run it with SELECT COUNT(*) instead of DELETE first.
DELETE FROM feedback_rate_limits
WHERE bucket_key >= 'vote:pay.<company id>:' AND bucket_key < 'vote:pay.<company id>;'
  AND expires_at - 31536000 >= unixepoch('2027-01-15 10:00:00', '-9 hours') AND expires_at - 31536000 < unixepoch('2027-01-15 11:00:00', '-9 hours');
```

Tests: `npx vitest run vote` (contract, handler on real SQLite, client, screen, closing, place), `python scripts/verify-participation-storage.py`, `node --test scripts/__tests__/votes-workerd.test.mjs`, and on a guarded local server `npm run qa:run -- scripts/qa-votes.mjs`.

## Acceptance and recovery

Run the contact and feedback HTTP regressions together:

```text
npx vitest run src/lib/__tests__/contactHandler.test.ts src/lib/__tests__/fixedFeedbackHandler.test.ts
python scripts/verify-contact-storage.py
python scripts/verify-fixed-feedback-storage.py
```

The SQL checks execute the actual migration/statements in isolated SQLite. They cover unchanged contact schema/data, replay/conflict preservation, target/reason constraints, independent scopes, transaction rollback, manual cleanup and twenty concurrent new submissions with exactly five accepted.

For later explicitly authorized acceptance, use non-rendering API requests in the separately configured non-production environment: submit a synthetic fixed opinion, verify its exact receipt privately in D1, replay unchanged, and reuse the same ID with another valid vote/reason to check 409. Use a fresh feedback rate window for six distinct synthetic UUIDs: five should store and the sixth return 429. Confirm contact remains independently usable. Do not open production or Cloudflare preview publisher pages in a browser. Inspect the three pilot pages, controls, stale responses, input edits, malformed success, mobile/keyboard layout and privacy only on loopback through the guarded ad-free QA runner, with synthetic fixtures. Record only synthetic evidence and remove only its identified receipts. Local tests do not establish that a production database has been configured, migrated or exercised.

On outage, keep drafts/choices locally for the page visit and describe unconfirmed receipt accurately. Do not substitute a fake success or public tracker. Rollback can remove the UI/API while retaining already received private rows for review and cleanup; do not DROP the table as a rollback shortcut.
