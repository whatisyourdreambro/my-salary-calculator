// 삼성전자 성과급 계산기의 투표 — "2027년 1월에 받을 OPI, 몇 %로 예상하세요?" (2027-01-01 운영자 결정: 글 없이 누르기만)
//
// ★ 닫는 법: 확정 지급률이 언론에 보도된 날 아래 OPI_VOTE_RESULT 하나만 채운다. 그 판부터 화면은 확정 지급률과 투표 결과를 나란히 보이고
//   서버는 새 표를 받지 않는다(화면과 서버가 이 파일을 함께 읽는다). 12월 말~1월 초에 보도되는 '예상 지급률'은 넣지 않는다.
//   같은 날 함께 고치는 곳: src/data/opiAnnouncement.ts · bonusAnnouncements.ts (순서는 docs/bonus-announcement-kit.md).
//   opiAnnouncement 만 채우고 여기를 잊으면 voteOpi.test.ts 가 실패한다.
// ★ 공개 출처만: 언론 보도·회사 발표·공시. 사내 공지는 쓰지 않는다.
//
// 지급률의 규칙: OPI 는 어느 사업부든 연봉의 0~50% 안에서 1% 단위로 정해진다(2026년 5월 합의에서도 상한 50% 유지). DS부문의 특별경영성과급(OPI2)은
// 상한이 없고 3월 말~4월 초에 따로 나오므로 이 투표에 넣지 않는다. 사업부 묶음은 지급률이 따로 정해지는 단위다 — 메모리·공통·파운드리·시스템LSI 는 한 지급률(DS부문)을 받는다.
// 이 파일은 Cloudflare Worker 에도 실린다 — 다른 자료를 import 하지 말 것.

/** 지급률이 따로 정해지는 사업부 묶음 — ds 밖의 id 와 이름은 계산기의 DX부문 묶음(opiData.ts DX_GROUPS)과 같다 */
export const OPI_GROUPS = [
  { id: "ds", label: "DS부문" },
  { id: "mx", label: "MX" },
  { id: "vd-da-nw-med", label: "VD·DA 등" },
  { id: "biz-support", label: "경영지원 등" },
] as const;
export type OpiGroupId = (typeof OPI_GROUPS)[number]["id"];

/** 고를 수 있는 답 — 연봉의 몇 %. from 은 그 답에 드는 가장 낮은 지급률. ★ 답을 바꾸면 투표의 이름(opi26 — server/votePolls.ts 와 OpiVote.tsx)도 바꿀 것 */
export const OPI_ANSWERS = [
  { label: "0%", from: 0 },
  { label: "1~19%", from: 1 },
  { label: "20~39%", from: 20 },
  { label: "40~49%", from: 40 },
  { label: "50% (상한)", from: 50 },
] as const;

export interface OpiVoteResult {
  /** 확정 지급률이 보도된 날 YYYY-MM-DD */
  date: string;
  /** 보도한 매체 이름과 기사 주소 */
  press: string;
  source: string;
  /** 사업부 묶음의 확정 지급률(연봉의 %). 보도에 없는 묶음은 빼 둔다 */
  rates: Partial<Record<OpiGroupId, number>>;
}

/**
 * 투표를 닫는 상수. 보도 전에는 null.
 * 예: { date: "2027-01-15", press: "서울신문", source: "https://www.seoul.co.kr/…", rates: { ds: 50, mx: 0, "vd-da-nw-med": 0, "biz-support": 20 } }
 */
export const OPI_VOTE_RESULT = null as OpiVoteResult | null;

/** 채우는 것을 잊어도 이때부터는 표를 받지 않는다 — 1월 말 지급이 끝난 뒤에 예상을 묻지 않게 */
export const OPI_VOTE_ENDS = "2027-02-01T00:00:00+09:00";

export const isOpiVoteOpen = (now: number, result: OpiVoteResult | null = OPI_VOTE_RESULT) => !result && now < Date.parse(OPI_VOTE_ENDS);

/** 지급률이 드는 답의 번호(1부터) — 47 → 4 */
export const opiAnswerOf = (rate: number) => OPI_ANSWERS.filter(({ from }) => from <= rate).length;
