// src/lib/publicBodyUse.ts
//
// 공공기관의 육아휴직·유연근무 사용 인원(2025년) — 회사 쪽 본문(CompanyNarrative)과 질문 답(companyFaqItems)이 함께 쓴다. ★ 서버 전용.
// 같은 쪽 맨 아래에 사업보고서 표(CompanyWelfareFacts)가 있는 곳(한국전력·한수원 등 열두 곳)은 그 표의 값, 나머지는 알리오 '일·가정 양립 지원제도' 공시 값이다.
// 두 공시는 세는 범위가 달라 숫자가 다르다(한국전력 선택근무 알리오 10,569명, 사업보고서 12,590명) — 한 쪽에 두 값을 섞지 않는다.
import { flexText, type PublicPay } from "@/data/publicPay";
import { getWelfareByCompany } from "@/lib/salary-data/welfare";

const people = (n: number) => `${n.toLocaleString("ko-KR")}명`;

export function publicBodyUse(id: string, pay: PublicPay): { leavePeople: number; answer: string } {
  const dart = getWelfareByCompany(id);
  const dartLeave = dart?.rows.find((row) => row.label === "육아휴직 사용자")?.values[0] ?? null;
  if (!dart || dartLeave === null) {
    const [men, women] = pay.leave;
    return {
      leavePeople: men + women,
      answer: `알리오에 공시한 2025년 유연근무 사용자는 ${flexText(pay)}. 육아휴직은 ${people(men + women)}(남성 ${people(men)}, 여성 ${people(women)})이 썼습니다.`,
    };
  }
  const used = ([["선택근무", dart.select], ["시차출퇴근", dart.stagger], ["재택 등 원격근무", dart.remote]] as const)
    .filter((x): x is readonly [typeof x[0], number] => x[1] !== null && x[1] > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([name, n]) => `${name} ${people(n)}`)
    .join(", ");
  return {
    leavePeople: dartLeave,
    answer: `사업보고서에 적은 2025년 유연근무 사용자는 ${used}${dart.remote === 0 ? "이고 재택 등 원격근무는 없습니다" : "입니다"}. 육아휴직은 ${people(dartLeave)}이 썼습니다.`,
  };
}
