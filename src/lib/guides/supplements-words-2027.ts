// 처우협의·연봉협상 메일 글과 연차수당 글의 광고 아래 보강 (2026-12-27) — 마지막 광고 아래에서만 그려진다(src/app/guides/@below/[slug]).
// supplements.ts 가 모아서 합친다. 본문(광고 위)은 메일 다섯 통과 짧은 답만 두고, 나머지 메일과 법, 날짜 표, 출처는 여기에 둔다.
//
// 규칙
//  - 메일은 우리가 쓴 예시라 출처가 없다. 숫자와 법은 출처 줄에 적은 자료를 직접 열어 본 것만 쓴다.
//  - 고용노동부 인터넷상담 답변은 법적 효력이 있는 결정이 아니다. '고용노동부 답변'이라고 적는다.
//  - 채용내정에 관한 대법원 2000다51476·2000다25910 은 원문을 열 수 없어, 두 판결을 근거로 든 고용노동부 질의회시(근로기준정책과-1971)를 출처로 쓴다.
//  - 연차수당의 세전·세후는 leavePayFigures2027.ts 가 사이트 엔진으로 셈한다. 월별 비율은 아래 사업장 수로 셈한다(y27MailAndLeavePay.test.ts 가 견준다).
//
// 2026-12-27 국가법령정보센터에서 읽은 조문: 민법 제111조·제528조~제530조·제534조·제660조·제661조, 근로기준법(제21784호) 제4조·제15조·제17조·제20조·제23조·
// 제27조·제28조·제36조·제37조·제40조·제49조·제60조·제61조·제107조·제114조와 시행령 제17조·별표 1, 채용절차법 제3조·제4조·제10조·제11조·제17조,
// 소득세법 제20조·제134조·제137조·제138조와 시행령 제38조·제49조, 국민연금법 시행령 제3조·제7조, 국민건강보험법 시행령(제36968호) 제33조~제39조,
// 보험료징수법 제2조·제13조·제16조와 시행령 제19조.
// 다시 볼 날: 2027-02 말(2025년·2026년 월별 임금결정률이 나오면 표를 바꾼다) · 2027-06-10(시간 단위 연차 시행, 며칠까지인지 시행령).

import { LEAVE_PAY_EXAMPLE, leavePay2027, manCheon, type LeavePayFigure } from "@/lib/guides/leavePayFigures2027";
import { mail, note } from "@/lib/guides/mailBlock";

/** 2024년에 임금을 정한 사업장 수, 1월~12월 — 고용노동부 임금결정현황조사(상용근로자 100명 이상), KOSIS DT_118019_A004 */
export const SETTLED_SITES_2024 = [2904, 462, 901, 573, 232, 198, 233, 189, 200, 186, 183, 411] as const;
/** 같은 조사에 답한 사업장 */
export const SETTLED_RESPONDENTS_2024 = 6782;
const share = (sites: number) => ((sites / SETTLED_RESPONDENTS_2024) * 100).toFixed(1);
/** 달 묶음 한 줄 — 그사이에 정한 비율과 그때까지의 누적 */
const monthRow = (label: string, from: number, to: number) => {
  const sum = (a: number, b: number) => SETTLED_SITES_2024.slice(a, b).reduce((n, x) => n + x, 0);
  return `<tr><td>${label}</td><td>${share(sum(from - 1, to))}%</td><td>${share(sum(0, to))}%</td></tr>`;
};

const mailSupplement = `
<h2 id="mail-more-time">오퍼레터 답변 기한 연장 메일</h2>
${mail("답변 기한 연장을 부탁드립니다 (이름)", [
  "안녕하세요, (이름)입니다. 좋은 제안 주셔서 감사합니다.",
  "오래 다니고 싶은 곳이라 조금 더 신중하게 결정하고 싶습니다. 회신 기한이 (0월 0일)인데, (0월 0일)까지 기다려 주실 수 있을까요?",
  "일정이 어려우시면 말씀해 주세요. 원래 기한 안에 답변드리겠습니다.",
  "(이름) 드림",
])}
<p>기한이 적혀 있지 않은 제안도 '상당한 기간'이 지나면 효력을 잃습니다(민법 제529조). 며칠인지는 법에 없으니 언제까지 답하면 되는지 먼저 물어보세요.</p>

<h2>신입 처우협의 메일은 이렇게 바꿉니다</h2>
<p>현재 연봉 줄을 빼고, 희망 연봉 줄 대신 이렇게 적습니다.</p>
${note([
  "희망 연봉은 회사의 신입 연봉 기준을 먼저 듣고 말씀드리고 싶습니다. 계약연봉이 얼마인지, 그 안에 성과급이 들어 있는지 알려 주시면 확인하고 바로 답변드리겠습니다.",
])}
<p>공고에 금액이 있었다면 "공고에 적힌 (0,000)만원으로 알고 있습니다. 맞는지 확인 부탁드립니다"라고 씁니다. 공고의 조건이 곧바로 내 계약 조건이 되는 것은 아니기 때문입니다(고용노동부 답변). 직원 30명 이상인 회사가 정당한 이유 없이 공고보다 나쁘게 바꾸는 것은 법으로 금지됩니다(채용절차법 제4조).</p>

<h2 id="mail-ask-raise">연봉 인상 요청 메일</h2>
<p>다니는 회사의 상사에게 보냅니다. 원하는 금액보다 해 온 일을 먼저 적습니다.</p>
${mail("연봉 면담을 부탁드립니다 (이름)", [
  "(직함)님, 안녕하세요. (이름)입니다.",
  "연봉을 정하시기 전에 제가 맡아 온 일을 말씀드리고 싶어 메일 드립니다.",
  "지난 1년 동안 한 일은 (한 일과 숫자로 된 결과), (한 일과 숫자로 된 결과)입니다. (0월)부터는 (새로 맡은 일)도 하고 있습니다.",
  "이 일들을 보시고 계약연봉을 (0,000)만원으로 조정할 수 있을지 의논드리고 싶습니다. (0월 0일)이나 (0월 0일)에 시간을 30분만 내주실 수 있을까요?",
  "(이름) 드림",
])}

<h2 id="mail-ask-again">연봉협상 후 재협상 메일</h2>
${mail("연봉을 한 번 더 의논드리고 싶습니다 (이름)", [
  "(직함)님, (0월 0일) 면담에서 자세히 설명해 주셔서 감사합니다.",
  "말씀해 주신 계약연봉 (0,000)만원을 며칠 생각해 봤습니다. (새로 맡게 된 일, 그 뒤에 나온 실적)까지 보시고 (0,000)만원으로 다시 검토해 주실 수 있을까요?",
  "지금 어렵다면 (0월)에 다시 이야기할 날짜와, 그때까지 제가 채워야 할 기준을 정해 주시면 감사하겠습니다.",
  "(이름) 드림",
])}
<p>서명하기 전에 보내세요. 서명한 연봉은 서로 합의해야 바뀝니다. 끝내 뜻이 맞지 않으면 어떻게 되는지는 <a href="/guides/salary-negotiation-real-scripts-2026">연봉협상 결렬</a> 글에 있습니다.</p>

<h2>연봉협상 수락·거절 멘트</h2>
<ul>
<li><strong>받아들일 때</strong>: "말씀해 주신 계약연봉 (0,000)만원으로 진행하겠습니다. 계약서를 받으면 확인하고 서명하겠습니다. 신경 써 주셔서 감사합니다."</li>
<li><strong>금액이 맞지 않을 때</strong>: "말씀해 주신 금액은 바로 받아들이기가 어렵습니다. (맡은 일)을 한 번 더 고려해 주실 수 있을까요? 언제쯤 다시 이야기할 수 있을지도 알려 주시면 감사하겠습니다."</li>
<li><strong>그 자리에서 서명하라고 할 때</strong>: "계약서를 꼼꼼히 읽어 보고 (0월 0일)까지 말씀드리겠습니다. 사본을 받을 수 있을까요?"</li>
<li><strong>다른 회사의 제안이 있을 때</strong>: "다른 회사에서 계약연봉 (0,000)만원을 제안받았습니다. 저는 여기서 계속 일하고 싶어 먼저 말씀드립니다. 연봉을 조정해 주실 수 있을까요?" 실제로 받은 제안일 때만 쓰세요</li>
</ul>

<h2>입사 포기 문자</h2>
${note([
  "안녕하세요, (0월 0일) 입사하기로 한 (이름)입니다. (개인 사정)으로 입사하기 어렵게 되어 연락드립니다. 갑작스럽게 말씀드려 죄송합니다. 자세한 내용은 메일로 보냈습니다.",
])}

<h2>보내기 전에 확인할 숫자</h2>
<ul>
<li><strong>지난해 총급여</strong>: 회사에서 받은 근로소득 원천징수영수증에서 '총급여'를 찾습니다. 회사가 영수증을 요청할 수 있으니 적힌 금액 그대로 씁니다</li>
<li><strong>희망 금액의 세후 월급</strong>: <a href="/">연봉 계산기</a>에 넣어 지금 월급과 견줍니다</li>
<li><strong>옮긴 사람의 월급 변화</strong>: <a href="/guides/job-change-salary-jump-2026">이직 연봉 인상률 평균</a></li>
<li><strong>다니는 회사에 요청할 인상률</strong>: <a href="/salary-raise-2026">업종별 연봉 인상률</a></li>
<li><strong>제안이 둘 이상일 때</strong>: <a href="/calc/offer-compare">이직 오퍼 비교 계산기</a></li>
<li><strong>계약서를 받았을 때</strong>: <a href="/guides/work-contract-check-7-2026">연봉 계약서와 근로계약서에서 볼 것</a></li>
</ul>

<h2 id="offer-law">처우협의 후 탈락하거나 입사를 포기하면</h2>
<table class="sm:break-keep">
<thead><tr><th>어디까지 왔나</th><th>회사가 취소하면</th><th>내가 포기하면</th></tr></thead>
<tbody>
<tr><td>조건을 이야기하는 중</td><td>원칙적으로 해고가 아님</td><td>계약 전이라 거절할 수 있음</td></tr>
<tr><td>합격 통보를 받고 연봉과 입사일을 정함</td><td>정당한 이유가 있어야 함</td><td>정규직은 언제든 그만두겠다고 알릴 수 있음</td></tr>
</tbody>
</table>
<p><strong>회사가 취소할 때</strong>: 합격 통보를 받고 급여 같은 조건까지 정했다면 '채용내정'으로 볼 수 있습니다. 이때 취소하면 해고와 같아서 정당한 이유가 있어야 합니다. 직원 5명 이상인 회사라면 취소된 날부터 3개월 안에 노동위원회에 구제를 신청할 수 있습니다(근로기준법 제28조). 조건을 정하기 전에 취소됐다면 해고로 다투기는 어렵습니다. 그 때문에 손해를 입었다면 민사로 배상을 요구할 수 있습니다(고용노동부 답변).</p>
<p>합격 문자를 보낸 지 4분 만에 취소한 일을 부당해고로 본 1심 판결이 있습니다(서울행정법원 2025구합52952). "거의 최종"이라며 출근일을 말한 것만으로는 계약이 아니라고 본 판결도 있습니다(같은 법원 2023구합75102). 그래서 합격, 연봉, 입사일이 적힌 메일을 받아 두는 것이 중요합니다.</p>
<p><strong>내가 포기할 때</strong>: "입사하지 않으면 얼마를 낸다"고 미리 정하는 약속은 법이 금지합니다(근로기준법 제20조). 회사가 실제로 손해를 입었다면 민사로 청구할 수는 있습니다(고용노동부 답변). 기간을 정한 계약직은 부득이한 사유가 있어야 중간에 끝낼 수 있습니다(민법 제661조).</p>
<p><strong>블랙리스트</strong>: 남의 취업을 막으려고 명부를 만들거나 돌리면 5년 이하 징역이나 5천만원 이하 벌금입니다(근로기준법 제40조, 제107조).</p>

<h2>연봉협상은 언제 하나</h2>
<p>고용노동부 조사에 답한 100명 이상 사업장 ${SETTLED_RESPONDENTS_2024.toLocaleString("ko-KR")}곳 가운데, 2024년 임금을 그달에 정한 곳의 비율입니다.</p>
<table class="sm:break-keep">
<thead><tr><th>달</th><th>정한 곳</th><th>누적</th></tr></thead>
<tbody>
${[monthRow("1월", 1, 1), monthRow("2월", 2, 2), monthRow("3월", 3, 3), monthRow("4~6월", 4, 6), monthRow("7~11월", 7, 11), monthRow("12월", 12, 12)].join("\n")}
</tbody>
</table>
<p>열 곳 가운데 여섯 곳이 3월까지 정했습니다. 중소기업이나 신입, 1년차만 따로 낸 공식 통계는 찾지 못했습니다. 법에 정해진 때는 없고, 입사일마다 하는 회사도 해마다 같은 달에 하는 회사도 있습니다. 취업규칙에 시기가 적혀 있으면 그에 따라 요청할 수 있습니다(고용노동부 답변).</p>

<h2>자주 묻는 질문</h2>
<ul>
<li><strong>처우협의 메일을 받으면 합격인가요?</strong> — 합격이라는 말이 없으면 아직 정해지지 않았을 수 있습니다. 답장에 "최종 합격으로 알고 있으면 될까요?"라고 물어보고, 다니는 회사에는 조건이 적힌 문서를 받은 뒤에 말하세요.</li>
<li><strong>처우협의는 얼마나 걸리나요?</strong> — 법에 정해진 기간은 없고, 공식 통계도 찾지 못했습니다. "언제쯤 답을 받을 수 있을까요?"라고 물어보세요.</li>
<li><strong>답변 기한을 넘기면 어떻게 되나요?</strong> — 제안은 효력을 잃습니다(민법 제528조). 늦게 보낸 수락은 새 제안으로 볼 수 있어서, 회사가 다시 받아들여야 계약이 됩니다(제530조). 아직 유효한지 바로 전화해 물어보세요.</li>
<li><strong>전화로 수락해도 효력이 있나요?</strong> — 말로 한 약속도 유효합니다. 다툼이 생기면 녹취 같은 증거가 필요하니 통화한 내용을 메일로 한 번 더 보내 두세요(고용노동부 답변).</li>
<li><strong>수락한 뒤 더 좋은 제안이 오면 거절해도 되나요?</strong> — 기간을 정하지 않은 정규직 계약은 언제든 그만두겠다고 알릴 수 있습니다(민법 제660조). 다만 회사가 바로 받아들이지 않으면 계약이 끝나기까지 한 달 넘게 걸릴 수 있으니, 결정한 날 바로 알리세요.</li>
</ul>
<p><em>출처: <a href="https://www.law.go.kr/법령/민법/제528조" target="_blank" rel="noopener noreferrer">민법 제528조~제530조·제534조·제660조·제661조</a>, <a href="https://www.law.go.kr/법령/근로기준법/제28조" target="_blank" rel="noopener noreferrer">근로기준법 제20조·제23조·제28조·제40조·제107조</a>, <a href="https://www.law.go.kr/법령/채용절차의공정화에관한법률/제4조" target="_blank" rel="noopener noreferrer">채용절차법 제3조·제4조</a>, <a href="https://www.nts.go.kr/nts/cm/cntnts/cntntsView.do?mi=6594&amp;cntntsId=7871" target="_blank" rel="noopener noreferrer">국세청 총급여의 뜻</a>, 고용노동부 질의회시 <a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=20742" target="_blank" rel="noopener noreferrer">근로기준정책과-1971(채용 취소, 대법원 2000다51476·2000다25910)</a>, 고용노동부 답변 <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202606260247393390681" target="_blank" rel="noopener noreferrer">처우협의 뒤 불합격</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202609141150313580039" target="_blank" rel="noopener noreferrer">그만둘 때의 손해배상</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202609220254373050105" target="_blank" rel="noopener noreferrer">말로 한 약속</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202604030330375770857" target="_blank" rel="noopener noreferrer">공고와 계약 조건</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202605181105501510834" target="_blank" rel="noopener noreferrer">연봉협상 시기</a>, 법률신문 <a href="https://www.lawtimes.co.kr/news/articleViewAmp.html?idxno=216975" target="_blank" rel="noopener noreferrer">2025구합52952 판결</a>·<a href="https://www.lawtimes.co.kr/news/articleViewAmp.html?idxno=204242" target="_blank" rel="noopener noreferrer">2023구합75102 판결</a>, <a href="https://kosis.kr/statHtml/statHtml.do?orgId=118&amp;tblId=DT_118019_A004" target="_blank" rel="noopener noreferrer">국가통계포털 월별 임금결정률(고용노동부)</a>. 2026년 12월 27일 확인. 채용 취소는 사정에 따라 결론이 달라집니다. 노동위원회나 고용노동부 고객상담센터 1350, 대한법률구조공단 132에 물어보세요.</em></p>
`;

/** 빠지는 돈이 세전 금액의 몇 %인지 — 정수로 */
const sharePercent = (f: LeavePayFigure) => Math.round((f.deductions / f.gross) * 100);
/** 표의 금액 — 휴대폰의 좁은 칸에서도 한 줄 */
const amount = (won: number) => `<span class="whitespace-nowrap">${manCheon(won)}원</span>`;
/** 하루치(원) → "11만 4,800" — 백원에서 반올림 */
const dailyText = (won: number) => {
  const rounded = Math.round(won / 100) * 100;
  return `${Math.floor(rounded / 10_000)}만 ${(rounded % 10_000).toLocaleString("ko-KR")}`;
};

const leavePaySupplement = `
<h2>세금과 보험료가 빠지는 때</h2>
<p>월급 300만원인 사람이 10일치 ${manCheon(LEAVE_PAY_EXAMPLE.gross)}원을 받을 때입니다. 한 해를 다 일했고 본인 공제만 넣었습니다.</p>
<table class="sm:break-keep">
<thead><tr><th>빠지는 것</th><th>금액</th><th>언제</th></tr></thead>
<tbody>
<tr><td>소득세, 지방소득세</td><td>${amount(LEAVE_PAY_EXAMPLE.tax)}</td><td>받는 달에 먼저 떼고 연말정산에서 맞춤</td></tr>
<tr><td>고용보험</td><td>${amount(LEAVE_PAY_EXAMPLE.employment)}</td><td>받는 달</td></tr>
<tr><td>건강보험, 장기요양</td><td>${amount(LEAVE_PAY_EXAMPLE.health)}</td><td>다음 해에 보험료를 정산할 때</td></tr>
<tr><td>국민연금</td><td>${amount(LEAVE_PAY_EXAMPLE.pension)}</td><td>다음 해 7월부터 1년 동안 나눠서</td></tr>
</tbody>
</table>
<p>모두 더하면 ${manCheon(LEAVE_PAY_EXAMPLE.deductions)}원으로 세전 금액의 ${sharePercent(LEAVE_PAY_EXAMPLE)}%쯤입니다. 월급 400만원이면 ${sharePercent(leavePay2027(4_000_000, 10))}%쯤입니다. 나중에 빠지는 것이 있어서 받는 날 통장에 들어오는 돈은 세후 금액보다 많을 수 있습니다.</p>
<p>퇴사하면서 받을 때는 소득세와 건강보험료를 그때 정산합니다. 국민연금은 앞 해 소득으로 정해 내므로 퇴사할 때 받은 수당에는 더 붙지 않습니다.</p>

<h2>어느 해 소득으로 잡히나</h2>
<p>수당을 계산하는 기준일이 든 해입니다. 2026년 12월 31일까지 쓰지 못한 연차의 수당은 2027년 1월에 받아도 2026년 소득이고, 2026년 귀속 연말정산에 들어갑니다. 수당을 주는 대상 기간이 두 해에 걸쳐 있으면 해마다 나눠 넣습니다(소득세 집행기준 24-49-3). 퇴사해서 받은 수당은 퇴사한 해의 소득입니다(국세청 해석).</p>
<p>연 100만원까지 세금이 없다는 말은 1995년까지의 규정입니다. 1996년 소득부터는 모두 세금을 냅니다.</p>

<h2>연차수당 지급 시기</h2>
<table class="sm:break-keep">
<thead><tr><th>연차</th><th>쓸 수 있는 날</th><th>수당을 받는 날</th></tr></thead>
<tbody>
<tr><td>입사 1년 안에 생긴 연차</td><td>입사한 첫 1년이 끝나는 날까지</td><td>그 뒤 첫 급여일</td></tr>
<tr><td>1년을 채우고 생긴 연차</td><td>생긴 날부터 1년</td><td>그 뒤 첫 급여일</td></tr>
<tr><td>1월 1일에 한꺼번에 준 연차</td><td>12월 31일까지</td><td>다음 해 1월 급여일</td></tr>
<tr><td>퇴사할 때 남은 연차</td><td>퇴사하는 날까지</td><td>퇴사한 날부터 14일 안</td></tr>
</tbody>
</table>
<p>단체협약이나 회사 규칙에 지급일이 따로 있으면 그날입니다. 예를 들어 2026년 3월 2일에 입사했다면 첫해 연차는 2027년 3월 1일까지 쓰고, 남은 날의 수당은 그 뒤 첫 급여일에 받습니다. 청구할 수 있는 3년은 연차를 쓸 수 있는 기간이 끝난 다음 날부터 세는 것이 안전합니다.</p>

<h2>퇴사할 때 남은 연차 계산</h2>
<ul>
<li>1년이 안 돼 그만둬도 달마다 생긴 연차의 수당을 받습니다</li>
<li>딱 1년(365일)만 일하면 15일은 생기지 않습니다. 1년이 지난 다음 날에도 직원이어야 합니다</li>
<li>1월 1일에 연차를 한꺼번에 주는 회사라면, 1월 1일에 생긴 연차도 그 뒤 퇴사할 때 수당으로 청구할 수 있습니다. 다만 퇴사할 때 입사일 기준으로 다시 계산한다는 회사 규칙이 있으면 달라집니다(고용노동부 임금근로시간정책팀-489)</li>
<li>그런 회사에서 받은 연차가 입사일로 계산한 일수보다 적으면, 모자란 날의 수당을 퇴사할 때 받습니다</li>
</ul>

<h2>근속 연수별로 생기는 연차</h2>
<table>
<thead><tr><th>근속</th><th>연차</th><th>조건</th></tr></thead>
<tbody>
<tr><td>1년 미만</td><td>한 달에 1일, 모두 11일까지</td><td>그달을 모두 출근</td></tr>
<tr><td>1년, 2년</td><td>15일</td><td>1년 동안 80% 이상 출근</td></tr>
<tr><td>3년, 4년</td><td>16일</td><td>2년마다 1일씩 늘어남</td></tr>
<tr><td>5년, 6년</td><td>17일</td><td>위와 같음</td></tr>
<tr><td>21년 이상</td><td>25일</td><td>법이 정한 가장 많은 일수</td></tr>
</tbody>
</table>
<p>1년 동안 80%보다 적게 출근했다면 빠짐없이 나온 달마다 1일이 생깁니다. 한 주에 15시간보다 짧게 일하기로 한 사람에게는 법의 연차 규정이 적용되지 않습니다.</p>

<h2>연차수당 하루치 계산</h2>
<p>회사 규칙이 정한 통상임금이나 평균임금으로 계산하고, 규칙이 없으면 연차를 쓸 수 있는 마지막 달의 통상임금으로 계산합니다. 월 통상임금이 300만원이고 하루 8시간 일한다면 300만원 ÷ 209시간 × 8시간으로 하루 약 ${dailyText(LEAVE_PAY_EXAMPLE.daily)}원입니다. 내 통상임금은 <a href="/calc/ordinary-wage">통상임금 계산기</a>로 확인하세요.</p>

<h2>연차촉진제도 시기</h2>
<p>회사가 아래 날짜에 한 사람씩 서면으로 알렸는데도 쓰지 않은 연차는 수당을 주지 않아도 됩니다(근로기준법 제61조).</p>
<table class="sm:break-keep">
<thead><tr><th>연차</th><th>1차: 남은 날을 알리고 쓸 날을 물음</th><th>2차: 회사가 쓸 날을 정해 알림</th></tr></thead>
<tbody>
<tr><td>12월 31일까지 쓰는 연차</td><td>7월 1일~10일</td><td>10월 31일까지</td></tr>
<tr><td>7월 1일 입사자의 첫해 연차 9일</td><td>4월 1일~10일</td><td>5월 31일까지</td></tr>
<tr><td>그 사람의 나머지 2일</td><td>6월 1일~5일</td><td>6월 20일까지</td></tr>
</tbody>
</table>
<p>직원은 1차 촉구를 받고 10일 안에 쓸 날을 알리고, 답이 없으면 회사가 2차로 날짜를 정합니다. 첫해 연차는 입사일로 따로 셉니다. 아래에 해당하면 수당을 줘야 합니다.</p>
<ul>
<li>말로만 알렸거나 정해진 날짜를 지키지 않았을 때</li>
<li>회사가 정한 휴가일에 출근해 일했는데, 일을 받지 않겠다고 분명히 알리지 않았을 때</li>
<li>정한 휴가일이 오기 전에 퇴사했을 때</li>
</ul>
<p>전자결재로 보낸 촉구는 회사가 모든 업무를 전자문서로 처리하고, 직원이 받은 것이 확인될 때 서면으로 봅니다(고용노동부 근로기준정책과-3801).</p>

<h2>2027년 6월 10일부터 시간 단위로 나눠 쓸 수 있습니다</h2>
<p>근로기준법이 바뀌어 직원이 연차를 시간 단위로 나눠 달라고 하면 회사가 주어야 합니다. 몇 시간 단위로, 며칠까지 나눌 수 있는지는 시행령이 정합니다. 그 전에는 회사와 반차나 반반차를 쓰기로 정한 곳에서만 나눠 쓸 수 있습니다. 같은 날부터 연차를 썼다는 이유로 불이익을 주는 것도 법으로 금지됩니다.</p>

<h2>연차수당에 관해 자주 묻는 질문</h2>
<ul>
<li><strong>회사 규칙에 연차수당을 주지 않는다고 적혀 있으면 못 받나요?</strong> — 회사가 사용 촉진을 법대로 하지 않았다면 받을 수 있습니다. 퇴사했다면 14일 안에 줘야 합니다(고용노동부 답변).</li>
<li><strong>월급에 연차수당이 들어 있다는데 연차를 못 쓰나요?</strong> — 쓸 수 있습니다. 수당을 미리 줬더라도 직원이 연차를 쓰겠다고 하면 회사는 허용해야 합니다(고용노동부 임금근로시간정책팀-3012).</li>
<li><strong>연차수당이 퇴직금 계산에도 들어가나요?</strong> — 퇴사하기 전에 이미 받게 된 연차수당은 12분의 3이 평균임금에 들어갑니다. 퇴사하면서 비로소 받는 연차수당은 들어가지 않습니다(고용노동부 임금근로시간과-2861).</li>
</ul>
<p><em>출처: <a href="https://www.law.go.kr/법령/근로기준법/제36조" target="_blank" rel="noopener noreferrer">근로기준법 제18조·제36조·제37조·제49조·제60조</a>·<a href="https://www.law.go.kr/법령/근로기준법/제61조" target="_blank" rel="noopener noreferrer">제61조</a>, 시행령 제17조(지연이자율), 시간 단위 연차는 법률 제21784호(2026년 6월 9일 공포, 2027년 6월 10일 시행), <a href="https://www.law.go.kr/법령/소득세법/제137조" target="_blank" rel="noopener noreferrer">소득세법 제134조·제137조</a>, <a href="https://www.law.go.kr/법령/국민건강보험법시행령/제39조" target="_blank" rel="noopener noreferrer">국민건강보험법 시행령 제39조</a>, <a href="https://www.law.go.kr/법령/국민연금법시행령/제7조" target="_blank" rel="noopener noreferrer">국민연금법 시행령 제7조</a>, <a href="https://www.law.go.kr/법령/고용보험및산업재해보상보험의보험료징수등에관한법률시행령/제19조" target="_blank" rel="noopener noreferrer">보험료징수법 시행령 제19조</a>, 국세청 해석 <a href="https://taxlaw.nts.go.kr/qt/USEQTA002P.do?ntstDcmId=010000000000085293" target="_blank" rel="noopener noreferrer">1월에 받는 연차수당</a>·<a href="https://taxlaw.nts.go.kr/qt/USEQTA002P.do?ntstDcmId=010000000000435041" target="_blank" rel="noopener noreferrer">퇴사할 때 받는 연차수당과 집행기준 24-49-3</a>·<a href="https://taxlaw.nts.go.kr/qt/USEQTA002P.do?ntstDcmId=010000000000029268" target="_blank" rel="noopener noreferrer">100만원 비과세</a>, 고용노동부 질의회시 <a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=20704" target="_blank" rel="noopener noreferrer">5인 미만 회사</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15052" target="_blank" rel="noopener noreferrer">수당 계산</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15663" target="_blank" rel="noopener noreferrer">지급 시기</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15667" target="_blank" rel="noopener noreferrer">1년 안에 퇴사</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=20934" target="_blank" rel="noopener noreferrer">1년 뒤 퇴사</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=12022" target="_blank" rel="noopener noreferrer">입사일 기준 정산</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=12009" target="_blank" rel="noopener noreferrer">다시 계산하는 규칙</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15665" target="_blank" rel="noopener noreferrer">촉진 뒤 퇴사</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15698" target="_blank" rel="noopener noreferrer">휴가일 출근</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=15691" target="_blank" rel="noopener noreferrer">전자결재 촉구</a>·<a href="https://labor.moel.go.kr/cmmt/iqrs_detail.do?id=12007" target="_blank" rel="noopener noreferrer">월급에 든 연차수당</a>, 고용노동부 답변 <a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202608141011327930156" target="_blank" rel="noopener noreferrer">퇴사 전 연차</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202601050425432030271" target="_blank" rel="noopener noreferrer">1월 1일에 생긴 연차</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202612230508494010706" target="_blank" rel="noopener noreferrer">촉진 날짜</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202604080448198220895" target="_blank" rel="noopener noreferrer">1년 미만 촉진 날짜</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202612150505403590756" target="_blank" rel="noopener noreferrer">주지 않는다는 규칙</a>·<a href="https://www.moel.go.kr/minwon/fastcounsel/fastcounselView.do?inetDcssMngId=202511211038207660297" target="_blank" rel="noopener noreferrer">퇴직금</a>. 2026년 12월 27일 확인. 내 경우가 헷갈리면 고용노동부 고객상담센터 1350에 물어보세요.</em></p>
`;

export const guideSupplementsWords2027: Record<string, string> = {
  "salary-negotiation-script-2026": mailSupplement,
  "annual-leave-refund-2026": leavePaySupplement,
};
