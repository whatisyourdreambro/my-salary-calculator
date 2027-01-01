"""Offline SQLite checks against the real participation schema and SQL.

Uses synthetic local data only. Does not read remote bindings or visitor data.
"""
import concurrent.futures
import pathlib
import re
import sqlite3
import tempfile

if not __debug__:  # python -O / PYTHONOPTIMIZE strips every assert, so nothing would be checked.
    raise SystemExit("Run without -O and PYTHONOPTIMIZE: these checks are assert statements.")

ROOT = pathlib.Path(__file__).resolve().parents[1]
SCHEMA = "\n".join((ROOT / name).read_text(encoding="utf-8") for name in (
    "migrations/0001_private_contact.sql", "migrations/0002_fixed_feedback.sql",
    "migrations/0003_private_opinions.sql", "migrations/0004_public_reactions.sql"))


def statements(name):
    source = (ROOT / f"src/lib/server/{name}.ts").read_text(encoding="utf-8")
    sql = dict(re.findall(r"(\w+):\s*`([^`]+)`", source, re.S))
    constants = dict(re.findall(r'export const (\w+)\s*=\s*"([^"\r\n]+)";', source))
    for key, alias in re.findall(r"(\w+):\s*([A-Z][A-Z0-9_]+)\s*,", source):
        sql[key] = constants[alias]  # Explicit exports only; no JS evaluation.
    return sql


SQL = statements("opinionSql")
assert set(SQL) == {"reserveRate", "insertOpinion", "countAccepted", "receipt"}
NOW = 1800000000
DAY = NOW // 86400 * 86400
OPINION_RECEIPT = ("hash", "private-opinion-v1", NOW + 90 * 86400)
REACTION_RECEIPT = ("hash", "public-reaction-v1", NOW + 90 * 86400)


def submit(db, receipt, bucket="opaque-hmac", daily=100, payload="hash"):
    try:
        db.execute("BEGIN IMMEDIATE")
        reserved = db.execute(SQL["reserveRate"], (
            bucket, NOW + 600, receipt, NOW - 26 * 3600, NOW, DAY, daily, 3)).rowcount
        inserted = db.execute(SQL["insertOpinion"], (
            receipt, payload, "samsung_bonus", "Synthetic private opinion", "private-opinion-v1",
            "ko-input-v1", NOW, NOW + 90 * 86400)).rowcount
        counted = db.execute(SQL["countAccepted"], (DAY,)).rowcount
        row = db.execute(SQL["receipt"], (receipt,)).fetchone()
        db.commit()
        return reserved, inserted, counted, row
    except Exception:
        db.rollback()
        raise


db = sqlite3.connect(":memory:")
db.executescript(SCHEMA)
# No synthetic "healthy" seed means uninitialized/stale/future cleanup blocks writes.
for cleanup in (None, NOW - 26 * 3600 - 1, NOW - 26 * 3600, NOW + 1):
    if cleanup is not None:
        db.execute("INSERT OR REPLACE INTO participation_health VALUES (1, ?)", (cleanup,))
        db.commit()
    assert submit(db, "closed") == (0, 0, 0, None)
assert db.execute("SELECT COUNT(*) FROM feedback_rate_limits").fetchone() == (0,)
db.execute("UPDATE participation_health SET last_cleanup_at=? WHERE id=1", (NOW - 26 * 3600 + 1,))
db.commit()
assert submit(db, "one") == (1, 1, 1, OPINION_RECEIPT)
assert submit(db, "one") == (0, 0, 0, OPINION_RECEIPT)
assert submit(db, "one", payload="conflict") == (0, 0, 0, OPINION_RECEIPT)
before_lookup = db.total_changes
assert db.execute(SQL["receipt"], ("one",)).fetchone() == OPINION_RECEIPT
assert db.total_changes == before_lookup
assert submit(db, "two")[1] == 1
assert submit(db, "three")[1] == 1
assert submit(db, "four") == (0, 0, 0, None)
assert db.execute("SELECT attempts FROM feedback_rate_limits").fetchone() == (3,)
assert db.execute("SELECT accepted FROM participation_daily_usage").fetchone() == (3,)
# The global daily cap also rejects new IP buckets without a rejection row.
assert submit(db, "daily-reject", bucket="new-hmac", daily=3) == (0, 0, 0, None)
assert db.execute("SELECT COUNT(*) FROM feedback_rate_limits").fetchone() == (1,)
# Failure in any later write rolls back rate reservation, private write and counter.
db.execute("CREATE TRIGGER fail_count BEFORE UPDATE ON participation_daily_usage BEGIN SELECT RAISE(ABORT, 'synthetic'); END")
try:
    submit(db, "failed", bucket="failed-hmac")
    raise AssertionError("Expected rollback")
except sqlite3.IntegrityError:
    pass
assert db.execute("SELECT COUNT(*) FROM private_opinions WHERE submission_id='failed'").fetchone() == (0,)
assert db.execute("SELECT COUNT(*) FROM feedback_rate_limits WHERE bucket_key='failed-hmac'").fetchone() == (0,)
db.execute("DROP TRIGGER fail_count")
# Expiry alone does nothing; successful cleanup must delete rows explicitly.
db.execute("DELETE FROM private_opinions WHERE expires_at <= ?", (NOW + 90 * 86400,))
assert db.execute("SELECT COUNT(*) FROM private_opinions").fetchone() == (0,)
db.close()

with tempfile.TemporaryDirectory(prefix="moneysalary-participation-test-") as directory:
    path = pathlib.Path(directory) / "participation.sqlite"
    connection = sqlite3.connect(path)
    connection.executescript(SCHEMA)
    connection.execute("INSERT INTO participation_health VALUES (1, ?)", (NOW,))
    connection.commit()
    connection.close()

    def submit_concurrent(number):
        connection = sqlite3.connect(path, timeout=10)
        try:
            return submit(connection, f"concurrent-{number}", bucket=f"bucket-{number}", daily=7)
        finally:
            connection.close()

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        outcomes = list(pool.map(submit_concurrent, range(24)))
    assert sum(outcome[1] for outcome in outcomes) == 7
    connection = sqlite3.connect(path)
    assert connection.execute("SELECT COUNT(*) FROM private_opinions").fetchone() == (7,)
    assert connection.execute("SELECT COUNT(*) FROM feedback_rate_limits").fetchone() == (7,)
    assert connection.execute("SELECT accepted FROM participation_daily_usage").fetchone() == (7,)
    connection.close()

print("PASS: private opinions, replay, conflict, IP/global limits, health gate, atomic rollback, expiry, 24 concurrent writes capped at 7.")

REACTIONS = statements("reactionSql")
MAINTENANCE = statements("participationMaintenanceSql")
# A renamed or added statement must be exercised below, not silently ignored.
assert set(REACTIONS) == {"reserveRate", "insertReaction", "countAccepted", "receipt"}
assert set(MAINTENANCE) == {"deleteContact", "deletePrivateFeedback", "deleteOpinions", "deleteReactions",
                            "deleteRate", "deleteDailyUsage", "snapshot", "health"}


def react(db, receipt, bucket="reaction-hmac", limit=1000):
    try:
        db.execute("BEGIN IMMEDIATE")
        reserve = db.execute(REACTIONS["reserveRate"], (bucket, NOW + 600, receipt, NOW - 26 * 3600, NOW, DAY, limit, 5)).rowcount
        insert = db.execute(REACTIONS["insertReaction"], (receipt, "hash", "samsung_bonus", "helpful", None, "public-reaction-v1", NOW, NOW + 90 * 86400)).rowcount
        count = db.execute(REACTIONS["countAccepted"], (DAY,)).rowcount
        row = db.execute(REACTIONS["receipt"], (receipt,)).fetchone()
        db.commit()
        return reserve, insert, count, row
    except Exception:
        db.rollback()
        raise


def maintain(db):
    try:
        db.execute("BEGIN IMMEDIATE")
        for name in ("deleteContact", "deletePrivateFeedback", "deleteOpinions", "deleteReactions", "deleteRate"):
            db.execute(MAINTENANCE[name], (NOW,))
        db.execute(MAINTENANCE["deleteDailyUsage"], (DAY - 90 * 86400,))
        for target in ("samsung_bonus", "civil_pay_2027", "samsung_company"):
            db.execute(MAINTENANCE["snapshot"], (target, NOW, target, NOW - 28 * 86400, NOW, NOW))
        db.execute(MAINTENANCE["health"], (NOW,))
        db.commit()
    except Exception:
        db.rollback()
        raise


db = sqlite3.connect(":memory:")
db.executescript(SCHEMA)
for cleanup in (NOW - 26 * 3600, NOW - 26 * 3600 - 1, NOW + 1):
    db.execute("INSERT OR REPLACE INTO participation_health VALUES (1, ?)", (cleanup,))
    db.commit()
    assert react(db, "closed-reaction") == (0, 0, 0, None)
assert db.execute("SELECT COUNT(*) FROM feedback_rate_limits").fetchone() == (0,)
db.execute("DELETE FROM participation_health")
db.execute("INSERT INTO participation_health VALUES (1, ?)", (NOW - 100,))
db.commit()
for number in range(5):
    assert react(db, f"ip-{number}")[1] == 1
assert react(db, "ip-rejected") == (0, 0, 0, None)
assert react(db, "ip-0") == (0, 0, 0, REACTION_RECEIPT)
before_lookup = db.total_changes
assert db.execute(REACTIONS["receipt"], ("ip-0",)).fetchone() == REACTION_RECEIPT
assert db.total_changes == before_lookup
for number in range(5):
    assert react(db, f"other-{number}", bucket=f"other-{number}", limit=10)[1] == 1
assert react(db, "daily-reject", bucket="daily-rejected-hmac", limit=10) == (0, 0, 0, None)
assert db.execute("SELECT accepted FROM participation_daily_usage WHERE module='reaction'").fetchone() == (10,)
assert db.execute("SELECT COUNT(*) FROM feedback_rate_limits WHERE bucket_key='daily-rejected-hmac'").fetchone() == (0,)
# Raw old private feedback remains unrelated to public snapshots.
db.execute("INSERT INTO helpfulness_feedback (submission_id,payload_hash,target,page_path,vote,reason_code,consent_version,created_at,expires_at) VALUES ('old-private','hash','samsung_bonus','/calc/samsung-bonus','helpful',NULL,'fixed-feedback-v1',?,?)", (NOW, NOW + 90 * 86400))
db.execute("INSERT INTO contact_inquiries (submission_id,payload_hash,inquiry_type,page_path,body,consent_version,created_at,expires_at) VALUES ('expired-contact','hash','privacy','/contact','Synthetic private request','contact-v1',?,?)", (NOW - 90 * 86400, NOW))
db.execute("INSERT INTO private_opinions VALUES ('expired-opinion','hash','samsung_bonus','Synthetic private opinion','private-opinion-v1','ko-input-v1',?,?)", (NOW - 90 * 86400, NOW))
db.execute("INSERT INTO participation_reactions VALUES ('expired-reaction','hash','samsung_bonus','helpful',NULL,'public-reaction-v1',?,?)", (NOW - 90 * 86400, NOW))
# Current rows beyond the snapshot window and future rows must not count.
for receipt, timestamp in (("window-boundary", NOW - 28 * 86400), ("future-row", NOW + 1)):
    db.execute("INSERT INTO participation_reactions VALUES (?, 'hash', 'samsung_bonus', 'helpful', NULL, 'public-reaction-v1', ?, ?)", (receipt, timestamp, NOW + 90 * 86400))
db.commit()
# A failed snapshot restores deleted rows and does not refresh health.
db.execute("CREATE TRIGGER fail_snapshot BEFORE INSERT ON participation_snapshots BEGIN SELECT RAISE(ABORT, 'synthetic'); END")
try:
    maintain(db)
    raise AssertionError("Expected atomic maintenance rollback")
except sqlite3.IntegrityError:
    pass
assert db.execute("SELECT COUNT(*) FROM contact_inquiries WHERE submission_id='expired-contact'").fetchone() == (1,)
assert db.execute("SELECT last_cleanup_at FROM participation_health").fetchone() == (NOW - 100,)
db.execute("DROP TRIGGER fail_snapshot")
maintain(db)
assert db.execute("SELECT total,helpful,confusing FROM participation_snapshots WHERE target='samsung_bonus'").fetchone() == (10, 10, 0)
assert db.execute("SELECT total FROM participation_snapshots WHERE target='civil_pay_2027'").fetchone() == (0,)
assert db.execute("SELECT COUNT(*) FROM helpfulness_feedback").fetchone() == (1,)
assert db.execute("SELECT COUNT(*) FROM contact_inquiries").fetchone() == (0,)
assert db.execute("SELECT COUNT(*) FROM private_opinions").fetchone() == (0,)
assert db.execute("SELECT COUNT(*) FROM participation_reactions WHERE submission_id='expired-reaction'").fetchone() == (0,)
assert db.execute("SELECT last_cleanup_at FROM participation_health").fetchone() == (NOW,)
db.close()
print("PASS: public reaction limits/replay, separate consent schema, 28-day boundaries, old-private exclusion, cleanup rollback, snapshots and health commit.")

with tempfile.TemporaryDirectory(prefix="moneysalary-reaction-test-") as directory:
    path = pathlib.Path(directory) / "reactions.sqlite"
    connection = sqlite3.connect(path)
    connection.executescript(SCHEMA)
    connection.execute("INSERT INTO participation_health VALUES (1, ?)", (NOW,))
    connection.commit()
    connection.close()

    def react_concurrent(number):
        connection = sqlite3.connect(path, timeout=10)
        try:
            return react(connection, f"concurrent-{number}", bucket=f"reaction-{number}", limit=7)
        finally:
            connection.close()

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        outcomes = list(pool.map(react_concurrent, range(24)))
    assert sum(outcome[1] for outcome in outcomes) == 7
    connection = sqlite3.connect(path)
    assert connection.execute("SELECT accepted FROM participation_daily_usage WHERE module='reaction'").fetchone() == (7,)
    assert connection.execute("SELECT COUNT(*) FROM participation_reactions").fetchone() == (7,)
    connection.close()
print("PASS: 24 concurrent public reactions accept exactly 7 at the shared daily cap.")

# One-tap votes (2027-01-01) live in the existing feedback_rate_limits table: no new table, no new migration.
# One row is one browser's vote: bucket_key "vote:<poll>:<opaque browser>", attempts = the number of the answer (1 to 5).
VOTES = statements("voteSql")
assert set(VOTES) == {"previous", "reserveRate", "castVote", "dropSiblings", "count"}
YEAR = 365 * 86400
OPI = ("opi26.ds", "opi26.mx", "opi26.vd-da-nw-med", "opi26.biz-support")


def vote(db, poll, browser, answer, bucket="a" * 64, now=NOW):
    """The same statements in the same order as voteHandler.ts, in one transaction."""
    key = f"vote:{poll}:{browser}"
    try:
        db.execute("BEGIN IMMEDIATE")
        before = db.execute(VOTES["previous"], (key, now)).fetchone()
        db.execute(VOTES["reserveRate"], (bucket, now + 3600, key, answer, now, 5))
        cast = db.execute(VOTES["castVote"], (key, now + YEAR, answer)).rowcount
        if poll in OPI:
            db.execute(VOTES["dropSiblings"], [f"vote:{other}:{browser}" for other in OPI if other != poll])
        db.commit()
        return before and before[0], cast
    except Exception:
        db.rollback()
        raise


def tally(db, poll, now=NOW):
    return dict(db.execute(VOTES["count"], (f"vote:{poll}:", f"vote:{poll};", now)).fetchall())


def rows(db, where="1"):
    return db.execute(f"SELECT COUNT(*) FROM feedback_rate_limits WHERE {where}").fetchone()[0]


db = sqlite3.connect(":memory:")
db.executescript(SCHEMA)
assert tally(db, "opi26.ds") == {}, "No invented votes"
assert vote(db, "opi26.ds", "ann", 5) == (None, 1)
assert tally(db, "opi26.ds") == {5: 1}
# Sending the same answer again changes nothing and costs nothing; another answer moves the one vote.
assert vote(db, "opi26.ds", "ann", 5) == (5, 0)
assert db.execute("SELECT attempts FROM feedback_rate_limits WHERE bucket_key=?", ("a" * 64,)).fetchone() == (1,)
assert vote(db, "opi26.ds", "ann", 4) == (5, 1)
assert tally(db, "opi26.ds") == {4: 1}
# One person has one division: a vote for another one takes the earlier vote away.
assert vote(db, "opi26.mx", "ann", 1) == (None, 1)
assert (tally(db, "opi26.ds"), tally(db, "opi26.mx")) == ({}, {1: 1})
# The sixth vote of a full bucket is refused: no row, no earlier vote lost, no answer changed.
for number in range(2):
    assert vote(db, "opi26.ds", f"filler-{number}", 2)[1] == 1
assert vote(db, "opi26.ds", "late", 3) == (None, 0)
assert vote(db, "opi26.ds", "ann", 3) == (None, 0)
assert (tally(db, "opi26.ds"), tally(db, "opi26.mx")) == ({2: 2}, {1: 1})
# Companies whose ids begin alike stay apart, and ordinary rate buckets are never counted as votes.
for number, company in enumerate(("sk", "sk-hynix", "skt", "sk2")):
    assert vote(db, f"pay.{company}", "bob", 1 + number % 3, bucket=f"{number}" * 64)[1] == 1
assert [tally(db, f"pay.{company}") for company in ("sk", "sk-hynix", "skt", "sk2")] == [{1: 1}, {2: 1}, {3: 1}, {1: 1}]
assert rows(db, "bucket_key NOT LIKE 'vote:%'") == 5
# Counting walks the primary key of that poll only, not the whole table.
plan = " ".join(row[3] for row in db.execute("EXPLAIN QUERY PLAN " + VOTES["count"], ("vote:pay.sk:", "vote:pay.sk;", NOW)))
assert "sqlite_autoindex_feedback_rate_limits_1 (bucket_key>? AND bucket_key<?)" in plan, plan
# The column takes 1 to 5; a sixth kind of answer is refused by the table itself and nothing of the attempt stays.
try:
    vote(db, "opi26.ds", "six", 6, bucket="c" * 64)
    raise AssertionError("Expected the CHECK constraint")
except sqlite3.IntegrityError:
    pass
assert rows(db, "bucket_key='" + "c" * 64 + "'") == 0
# A vote counts for a year. From then on it is not counted, and the cleanup that already runs twice a day removes it.
assert tally(db, "pay.sk", NOW + YEAR - 1) == {1: 1}
assert tally(db, "pay.sk", NOW + YEAR) == {}
db.execute(MAINTENANCE["deleteRate"], (NOW + 3600,))
assert (rows(db, "bucket_key NOT LIKE 'vote:%'"), rows(db, "bucket_key LIKE 'vote:%'")) == (0, 7), "Cleanup removes finished windows and keeps live votes"
db.execute(MAINTENANCE["deleteRate"], (NOW + YEAR,))
assert rows(db) == 0
db.close()

with tempfile.TemporaryDirectory(prefix="moneysalary-vote-test-") as directory:
    path = pathlib.Path(directory) / "votes.sqlite"
    connection = sqlite3.connect(path)
    connection.executescript(SCHEMA)
    connection.close()

    def vote_concurrent(number):
        connection = sqlite3.connect(path, timeout=10)
        try:
            return vote(connection, "pay.samsung-electronics", f"browser-{number}", 1 + number % 3)
        finally:
            connection.close()

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        outcomes = list(pool.map(vote_concurrent, range(24)))
    connection = sqlite3.connect(path)
    assert sum(cast for _, cast in outcomes) == sum(tally(connection, "pay.samsung-electronics").values()) == 5
    connection.close()
print("PASS: one vote per browser, change, one division per person, refused votes leave everything as it was, per-poll index count, one-year expiry, 24 concurrent votes from one bucket accept exactly 5.")
