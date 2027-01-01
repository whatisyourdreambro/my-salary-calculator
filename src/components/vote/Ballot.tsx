"use client";

// 투표의 답과 결과 (2027-01-01). 누르면 그 자리에서 답마다 막대가 자라고 사람 수가 선다.
//  - 쪽을 열 때는 서버에 묻지 않는다. 답을 누르거나 "결과만 보기"를 눌렀을 때만 묻는다.
//  - 결과는 진짜 표만 보인다. 말은 src/lib/voteWords.ts 가 고른다(열 명이 모이기 전에는 몇 %가 아니라 몇 명).
//  - 줄의 높이는 누르기 전과 뒤가 같다 — 누른 손가락 아래에서 답이 움직이지 않는다.
//  - 낭독: 움직이는 것은 낭독 구역 밖에 두고, 마지막 결과를 sr-only 구역에 한 번만 적는다.
import { ArrowDown, ArrowUp, Check, Crown, EqualApproximately } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import { OPI_ANSWERS } from "@/data/opiVote";
import { trackVote } from "@/lib/analytics";
import { parseVoteCounts, PAY_ANSWERS, VOTE_PATH, type VoteError } from "@/lib/voteContract";
import { onVoteMemory, saveAnswer, savedAnswer, voterId } from "@/lib/voteMemory";
import { people, percentOf, topOf, votesAloud, voteSentence } from "@/lib/voteWords";
import "./vote.css";

/** 쌓인 동전 n 닢 — 0% 는 빈 자리. 몇 닢이든 네모의 한가운데에 선다 */
const Coins = ({ n }: { n: number }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" className="ms-ballot-coins">
    {Array.from({ length: n }, (_, i) => <path key={i} d={`M4.5 ${(8.6 + n * 1.7 - i * 3.4).toFixed(1)}v3.4c0 1.6 3.4 2.7 7.5 2.7s7.5-1.1 7.5-2.7v-3.4`} />)}
    <ellipse cx="12" cy={(12 - n * 1.7).toFixed(1)} rx="7.5" ry="2.7" strokeDasharray={n ? undefined : "2.6 2.4"} />
  </svg>
);

/** react 는 고른 줄에 작게 뜨는 한마디 — 줄 높이 안에 든다 */
const BALLOTS: Record<"opi" | "pay", { label: string; icon: ReactNode; react: string }[]> = {
  opi: ["예상이 빗나가면 좋겠어요", "조금 아쉬운 예상이네요", "가운데를 고르셨네요", "상한에 가까운 예상이네요", "상한을 꽉 채우셨네요!"]
    .map((react, n) => ({ label: OPI_ANSWERS[n].label, icon: <Coins n={n} />, react })),
  pay: [EqualApproximately, ArrowUp, ArrowDown]
    .map((Icon, i) => ({ label: PAY_ANSWERS[i], icon: <Icon size={18} aria-hidden="true" />, react: ["다행이에요!", "실제는 더 적군요", "실제는 더 많군요!"][i] })),
};

const TROUBLE: Partial<Record<VoteError, string>> = {
  RATE_LIMITED: "짧은 시간에 표가 많이 몰렸습니다. 잠시 뒤에 다시 눌러 주세요.",
  UNAVAILABLE: "연결이 고르지 않아 답을 받지 못했습니다. 다시 눌러 주세요.",
};

interface Result {
  open: boolean;
  counts: number[];
  /** 방금 "결과만 보기"로 본 것 */
  peeked?: boolean;
}
/** 이번 방문에서 본 결과 — 사업부를 바꿨다 돌아와도 다시 묻지 않는다 */
const seen = new Map<string, Result>();

/** answer 가 있으면 한 표를 주고, 없으면 결과만 묻는다 */
async function ask(poll: string, answers: number, answer?: number): Promise<Result | VoteError> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), 10_000);
  try {
    const response = await fetch(answer ? VOTE_PATH : `${VOTE_PATH}?poll=${poll}`, answer
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ poll, answer, voter: voterId() }), signal: stop.signal }
      : { cache: "no-store", signal: stop.signal });
    const body: unknown = await response.json();
    return parseVoteCounts(body, answers) ?? ((body as { error?: VoteError }).error || "UNAVAILABLE");
  } catch {
    return "UNAVAILABLE";
  } finally {
    clearTimeout(timer);
  }
}

export interface BallotProps {
  poll: string;
  kind: "opi" | "pay";
  labelledBy: string;
  /** 표를 더 받지 않는다 */
  closed?: boolean;
  /** 확정된 값이 드는 답의 번호와 그 말("확정 47%") */
  decided?: { answer: number; mark: string };
}

export default function Ballot({ poll, kind, labelledBy, closed, decided }: BallotProps) {
  const rows = BALLOTS[kind], labels = rows.map(({ label }) => label);
  const mine = useSyncExternalStore(onVoteMemory, () => savedAnswer(poll), () => 0);
  const [result, setResult] = useState(() => seen.get(poll));
  /** 지금 보내는 답. 0 은 결과만 묻는 중 */
  const [going, setGoing] = useState<number | null>(null);
  const [trouble, setTrouble] = useState("");
  const [ended, setEnded] = useState(false);
  const busy = useRef(false);
  const queued = useRef<[number, Element | null] | null>(null);
  const summary = useRef<HTMLParagraphElement>(null);
  const over = closed || ended || result?.open === false;

  // "결과만 보기" 단추는 결과가 나오면 사라진다 — 키보드로 누른 사람의 자리를 결과 문장으로 옮긴다
  useEffect(() => { if (result?.peeked) summary.current?.focus({ preventScroll: true }); }, [result]);

  async function go(answer: number, tile: Element | null = null): Promise<void> {
    // 보내는 사이에 다른 답을 눌렀다(잘못 눌러 바로 고친 것) — 이어서 보낸다
    if (busy.current) {
      if (answer) { queued.current = [answer, tile]; setGoing(answer); }
      return;
    }
    // 이미 고른 답을 또 누르면 결과만 묻는다
    const vote = answer > 0 && answer !== savedAnswer(poll);
    if (!vote && result) return;
    busy.current = true;
    setTrouble("");
    setGoing(answer);
    // 불꽃 넷 + 막대 다섯 + 고른 표시 + 한마디 + 왕관 = 12. 한꺼번에 움직이는 것은 여기까지다
    if (vote) void import("@/lib/motion/burst").then(({ burst }) => burst(tile, 40, 4), () => { /* 불꽃이 없어도 표는 간다 */ });
    // 고른 표시가 톡 튀어나온 다음에 막대가 자란다
    const [reply] = await Promise.all([ask(poll, rows.length, vote ? answer : undefined), new Promise((done) => setTimeout(done, vote ? 360 : 0))]);
    busy.current = false;
    const again = queued.current;
    queued.current = null;
    if (typeof reply !== "string") {
      if (vote) {
        saveAnswer(poll, answer);
        trackVote(kind);
      }
      seen.set(poll, reply);
      setResult({ ...reply, peeked: !answer });
    }
    if (reply === "CLOSED") {
      setEnded(true);
      return go(0);
    }
    if (again) return go(...again);
    setGoing(null);
    if (typeof reply === "string") setTrouble(TROUBLE[reply] ?? TROUBLE.UNAVAILABLE!);
  }

  const counts = result?.counts, total = counts?.reduce((sum, n) => sum + n, 0) ?? 0;
  const pick = going || mine, top = counts && !decided ? topOf(counts) : -1;
  const [before, crowd, after, more] = counts ? voteSentence(counts, { labels, mine, over, decided: decided?.answer }) : ["", 0, "", ""];

  return (
    <div className="ms-ballot">
      <div role="group" aria-labelledby={labelledBy} className="grid gap-2">
        {rows.map(({ label, icon, react }, i) => {
          const on = pick === i + 1, share = counts && percentOf(counts, i);
          const row = (
            <>
              <i style={{ "--v": total ? (counts![i] / total).toFixed(4) : 0, "--i": i } as CSSProperties} />
              <span className="ms-ballot-tile">{on ? <Check size={18} strokeWidth={3} data-ms-enter="pop" aria-hidden="true" /> : icon}</span>
              <span>
                <span className="flex flex-wrap items-center gap-x-1.5 font-bold">
                  {label}
                  {on && <span className="sr-only">내가 고른 답</span>}
                  {i === top && <Crown size={16} className="ms-ballot-crown" data-ms-enter="pop" style={{ "--ms-i": 11 } as CSSProperties} aria-hidden="true" />}
                  {decided?.answer === i + 1 && <b className="ms-ballot-mark">{decided.mark}</b>}
                </span>
                {on && !over && <small data-ms-enter="new" className="block text-xs leading-4">{react}</small>}
              </span>
              <span className="ms-ballot-count">
                {going === i + 1 && !counts && <span className="ms-ballot-wait" aria-hidden="true"><i /><i /><i /></span>}
                {counts && <b>{people(counts[i])}</b>}
                {share && <small>{share}</small>}
              </span>
            </>
          );
          return over
            ? <div key={label} className="ms-ballot-row" data-on={on || undefined}>{row}</div>
            : <button key={label} type="button" className="ms-ballot-row" data-on={on || undefined} aria-pressed={on}
                onClick={({ currentTarget }) => void go(i + 1, currentTarget.querySelector(".ms-ballot-tile"))}>{row}</button>;
        })}
      </div>
      <div className="ms-ballot-foot">
        {counts
          ? <p ref={summary} tabIndex={-1} className="ms-ballot-sum"><span>{before}{crowd > 0 && <AnimatedNumber value={crowd} suffix="명" />}{after}{more && <>{" "}<span className="inline-block">{more}</span></>}</span></p>
          : <button type="button" onClick={() => void go(0)} className="ms-ballot-peek">{mine || over ? "투표 결과 보기" : "결과만 보기"}</button>}
        {trouble && <p role="alert" data-ms-enter="shake" className="text-sm font-bold text-destructive">{trouble}</p>}
        {!over && <p className="text-xs leading-5 text-faint-blue">{!counts ? "이름도 연봉도 묻지 않습니다. 고른 답만 모읍니다." : mine ? "다른 답을 누르면 내 표가 바뀝니다." : "답을 누르면 투표에 들어갑니다."}</p>}
      </div>
      {/* "결과만 보기"를 누른 사람은 자리가 결과 문장으로 옮겨 가며 그 문장을 듣는다 — 여기서는 답마다의 수만 잇는다 */}
      <p role="status" className="sr-only">{counts && [...(result?.peeked ? [] : [`${before}${crowd ? people(crowd) : ""}${after}`, more]), votesAloud(counts, labels)].filter(Boolean).join(" ")}</p>
    </div>
  );
}
