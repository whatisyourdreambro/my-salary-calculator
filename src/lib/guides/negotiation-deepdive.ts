// src/lib/guides/negotiation-deepdive.ts
// 연봉 협상 카테고리 6편 unique 본문
//
// career-change-mid-level(직급별 연봉)은 2026-12-26 통계로 새로 썼다. 표의 숫자는 src/data/payStats2026.ts, 세후 월급은 현행 요율에서 나온다.
// 광고 두 자리는 글 길이와 제목 위치로 정해진다 — 고치면 y27GuideAdSplits.test.ts 를 보고 모든 폭에서 다시 잰다.
import {
  BANK_GRADE_MIDDLE_2025,
  BIG_COMPANY_GRADE_ESTIMATE_2022,
  EXEC_PAY_1000_PLUS_2025,
  EXEC_PAY_BY_EMPLOYEES_2025,
  GRADE_PAY_2024,
  PAY_BY_CAREER_2025,
  SME_GRADE_SURVEY_2022,
} from "@/data/payStats2026";
import { mail } from "@/lib/guides/mailBlock";
import { GRADE_NAMES, NET_BASIS, annualCell, netMonth, row, strong, won } from "@/lib/payStatsText";

const OFFICE = GRADE_PAY_2024.office;

export const negotiationGuides = [
 {
 slug: "salary-negotiation-script-2026",
 title: "처우 협의·연봉 협상 메일 예시",
 description: "답장, 조정 요청, 수락, 거절까지 괄호만 채워 보내세요.",
 category: "커리어",
 tags: ["연봉협상", "이직", "오퍼", "협상 멘트"],
 level: "중급" as const,
 publishedDate: "2026-04-20",
 views: 0,
 content: `
<p class="lead">처우협의 메일에 답할 때는 <strong>금액의 기준(계약연봉인지 원천징수 총급여인지), 입사할 수 있는 날, 언제까지 답할지</strong>를 적습니다. 제안에 기한이 있으면 수락하는 답이 그날까지 도착해야 합니다(민법 제528조).</p>

<h2>상황별로 보낼 메일</h2>
<table class="w-full text-sm sm:break-keep">
<thead><tr><th scope="col">상황</th><th scope="col">보낼 메일</th><th scope="col">언제까지</th></tr></thead>
<tbody>
<tr><td>희망연봉을 물어봄</td><td><a href="#mail-reply">금액과 입사일 답장</a></td><td>적힌 기한 안</td></tr>
<tr><td>제안이 적음</td><td><a href="#mail-raise-offer">연봉 조정 요청</a></td><td>기한 전</td></tr>
<tr><td>시간이 더 필요함</td><td><a href="#mail-more-time">답변 연기</a></td><td>기한 전</td></tr>
<tr><td>받아들임</td><td><a href="#mail-accept">수락</a></td><td>기한 안</td></tr>
<tr><td>거절함</td><td><a href="#mail-decline">거절</a></td><td>정하면 바로</td></tr>
<tr><td>수락한 뒤 못 감</td><td><a href="#mail-withdraw">입사 포기</a></td><td>정하면 바로</td></tr>
<tr><td>다니는 회사에 요청</td><td><a href="#mail-ask-raise">인상 요청</a>, <a href="#mail-ask-again">재협상</a></td><td>서명하기 전</td></tr>
</tbody>
</table>

<h2 id="mail-reply">처우협의 메일 답장</h2>
${mail("처우협의 관련 회신드립니다 (직무, 이름)", [
  "안녕하세요, (직무)에 지원한 (이름)입니다. 좋은 소식 전해 주셔서 감사합니다. 요청하신 내용 보내드립니다.",
  "현재 연봉: 계약연봉 (0,000)만원, 지난해 원천징수 총급여 (0,000)만원<br>희망 연봉: 계약연봉 (0,000)만원, 성과급 별도<br>입사 가능일: (0월 0일)부터",
  "희망 연봉은 (맡아 온 일, 성과 한 줄)을 고려해 정했습니다. 생각하시는 범위와 다르면 말씀해 주세요. 제안을 주시면 (0)일 안에 답변드리겠습니다.",
  "(이름) 드림 (연락처)",
])}

<h2>계약연봉과 원천징수 총급여</h2>
<p><strong>계약연봉</strong>은 받기로 약속하는 금액, <strong>원천징수 총급여</strong>는 지난해 받은 급여에서 식대 같은 비과세를 뺀 금액입니다(국세청). 성과급이나 야근수당을 받았다면 두 금액이 달라, 어느 쪽인지 적어야 합니다. 신입이거나 회사가 묻지 않았다면 현재 연봉 줄은 빼세요.</p>

<h2 id="mail-raise-offer">연봉협상 메일 예시</h2>
${mail("제안 주신 연봉 관련해 문의드립니다 (이름)", [
  "안녕하세요, (이름)입니다. 좋은 제안 주셔서 감사합니다. 함께 일하고 싶은 마음은 그대로입니다.",
  "다만 제안해 주신 계약연봉 (0,000)만원은 (지금 연봉, 맡게 될 일)을 생각하면 바로 결정하기가 어렵습니다. (0,000)만원으로 조정해 주실 수 있을까요?",
  "금액이 어렵다면 (사이닝 보너스, 직급, 입사일) 중에 조정할 수 있는 것이 있는지도 알려 주시면 감사하겠습니다. 답을 주시면 (0)일 안에 결정해 말씀드리겠습니다.",
  "(이름) 드림",
])}
<p>"(금액)이면 입사하겠습니다"라고 쓰면 받은 제안을 거절하고 새로 제안한 것으로 봅니다(민법 제534조). 그래서 묻는 문장으로 썼습니다.</p>

<h2 id="mail-accept">오퍼레터 수락 메일</h2>
${mail("입사 제안 감사히 수락합니다 (직무, 이름)", [
  "안녕하세요, (이름)입니다. 제안해 주신 조건으로 입사하겠습니다. 제가 이해한 내용이 맞는지 확인 부탁드립니다.",
  "계약연봉: (0,000)만원, 성과급 별도<br>직무: (직무 이름)<br>입사일: (0월 0일)",
  "지금 회사에 퇴사를 알리기 전에 근로계약서를 먼저 확인하고 싶습니다. 언제쯤 받아 볼 수 있을까요?",
  "함께 일할 날을 기다리겠습니다. (이름) 드림",
])}

<h2 id="mail-decline">오퍼레터 거절 메일</h2>
${mail("입사 제안에 답변드립니다 (직무, 이름)", [
  "안녕하세요, (이름)입니다. 좋게 봐 주시고 제안까지 해 주셔서 감사합니다.",
  "고민 끝에 이번에는 함께하지 못하게 됐습니다. (지금 하는 일을 조금 더 이어 가기로 했습니다.) 다음 일정에 지장이 없으시도록 결정하자마자 연락드립니다.",
  "면접에서 나눈 이야기가 많은 도움이 됐습니다. 좋은 분과 함께하시길 바랍니다.",
  "(이름) 드림",
])}

<h2 id="mail-withdraw">입사 포기 메일</h2>
${mail("입사를 포기하게 되어 연락드립니다 (직무, 이름)", [
  "안녕하세요, (0월 0일) 입사하기로 한 (이름)입니다.",
  "(개인 사정)으로 입사하기 어렵게 됐습니다. 기다려 주셨는데 이런 말씀을 드리게 되어 정말 죄송합니다.",
  "채용 일정에 지장이 적도록 결정하자마자 연락드립니다. 제가 낸 서류는 파기해 주시면 감사하겠습니다.",
  "(이름) 드림 (연락처)",
])}
<p>전화로 먼저 알리고 메일을 남기세요. 이유는 '개인 사정'이라고만 적어도 됩니다. <a href="#offer-law">손해배상과 불이익</a>은 아래에 있습니다.</p>
`.trim(),
 },

 {
 slug: "job-change-salary-jump-2026",
 title: "이직 연봉 인상률 평균: 열에 여섯은 올랐다",
 description: "공식 평균은 없습니다. 2024년 이직자의 57.8%는 더, 41.3%는 덜 받았습니다.",
 category: "커리어",
 tags: ["이직", "연봉 점프", "이직 타이밍", "카운터오퍼"],
 level: "중급" as const,
 publishedDate: "2026-04-15",
 views: 0,
 content: `
<p class="lead">이직하면 연봉이 평균 몇 % 오르는지 알려 주는 공식 통계는 없습니다. 대신 회사를 옮긴 사람의 월급을 앞 해와 견준 통계가 있습니다. 2024년에는 <strong>57.8%가 올랐고</strong>, 그 절반쯤은 오른 돈이 한 달 50만원 미만이었습니다.</p>

<h2>📊 나이별 이직 뒤 월급</h2>
<table class="w-full text-sm">
<thead><tr><th scope="col">나이</th><th scope="col">월급이 오른 사람</th><th scope="col">줄어든 사람</th></tr></thead>
<tbody>
<tr><td><strong>전체</strong></td><td><strong>57.8%</strong></td><td>41.3%</td></tr>
<tr><td>15~29세</td><td><strong>63.1%</strong></td><td>36.1%</td></tr>
<tr><td>30대</td><td><strong>61.4%</strong></td><td>37.9%</td></tr>
<tr><td>40대</td><td><strong>57.8%</strong></td><td>41.4%</td></tr>
<tr><td>50대</td><td><strong>53.7%</strong></td><td>45.3%</td></tr>
<tr><td>60세 이상</td><td><strong>52.4%</strong></td><td>46.0%</td></tr>
</tbody>
</table>
<p>국가데이터처가 회사를 옮긴 상시 임금근로자 214만 5천 명의 2023년 12월과 2024년 12월 세전 월급을 견준 값입니다. 일용직, 특수고용직, 자영업으로 바꾼 사람은 빠집니다.</p>
<p>2025년에 <a href="/salary-raise-2026">평균 월급이 3.1% 올랐듯이</a> 같은 회사에 남아도 월급은 오를 수 있습니다. 이 표만으로 이직이 낫다고 할 수는 없습니다.</p>

<h2>💰 한 달에 얼마나 달라졌나</h2>
<table class="w-full text-sm">
<thead><tr><th scope="col">달라진 금액</th><th scope="col">오른 사람</th><th scope="col">줄어든 사람</th></tr></thead>
<tbody>
<tr><td>25만원 미만</td><td><strong>17.1%</strong></td><td>12.5%</td></tr>
<tr><td>25만~50만원</td><td><strong>11.4%</strong></td><td>7.2%</td></tr>
<tr><td>50만~100만원</td><td><strong>12.8%</strong></td><td>8.0%</td></tr>
<tr><td>100만~200만원</td><td><strong>9.8%</strong></td><td>6.6%</td></tr>
<tr><td>200만원 이상</td><td><strong>6.6%</strong></td><td>7.0%</td></tr>
</tbody>
</table>
<p>2024년에 옮긴 사람 전체를 100%로 본 비율입니다. 한 달 100만원 이상 오른 사람은 <strong>16.4%</strong>, 100만원 이상 줄어든 사람은 <strong>13.6%</strong>입니다.</p>

<h2>🔎 옮기기 전 월급별로 보면</h2>
<table class="w-full text-sm">
<thead><tr><th scope="col">옮기기 전 월급</th><th scope="col">오른 사람</th><th scope="col">줄어든 사람</th></tr></thead>
<tbody>
<tr><td>100만원 미만</td><td><strong>83.0%</strong></td><td>14.9%</td></tr>
<tr><td>100만원대</td><td><strong>75.6%</strong></td><td>23.5%</td></tr>
<tr><td>200만원대</td><td><strong>62.3%</strong></td><td>36.5%</td></tr>
<tr><td>300만원대</td><td><strong>50.8%</strong></td><td>48.7%</td></tr>
<tr><td>400만원대</td><td><strong>47.8%</strong></td><td>51.6%</td></tr>
<tr><td>500만원 이상</td><td><strong>37.9%</strong></td><td>61.6%</td></tr>
</tbody>
</table>
<p>월급이 높을수록 오른 사람이 적습니다. 줄어든 이동에는 근로시간이나 출퇴근 거리를 보고 스스로 고른 경우도 있을 수 있습니다.</p>

<h2>🏢 중소기업에서 대기업으로</h2>
<p>2024년에 중소기업을 떠나 회사를 옮긴 275만 3천 명 가운데 대기업으로 간 사람은 <strong>11.8%</strong>(32만 6천 명)입니다. 81.4%는 다시 중소기업으로 갔습니다.</p>
<table class="w-full text-sm">
<thead><tr><th scope="col">나이</th><th scope="col">중소기업을 떠난 사람</th><th scope="col">대기업으로 간 비율</th></tr></thead>
<tbody>
<tr><td>15~29세</td><td>56만 4천 명</td><td><strong>16.3%</strong></td></tr>
<tr><td>30대</td><td>59만 7천 명</td><td><strong>13.2%</strong></td></tr>
<tr><td>40대</td><td>51만 1천 명</td><td><strong>11.5%</strong></td></tr>
<tr><td>50대</td><td>56만 9천 명</td><td><strong>10.5%</strong></td></tr>
<tr><td>60세 이상</td><td>51만 1천 명</td><td><strong>7.2%</strong></td></tr>
</tbody>
</table>
<p>등록취업자(자영업자 포함)의 통계이고, 중견기업은 대기업에 들어 있습니다. 규모를 옮길 때 월급이 얼마나 달라지는지는 이 통계에 없습니다.</p>

<h2>❓ 이직하면 15~30% 오른다?</h2>
<p>공식 근거가 없습니다. 직군이나 연차별로 낸 공식 통계도 없습니다. 청년 3,999명을 분석한 논문 한 편은 이직이 한 번 늘 때 임금이 평균 4.78% 오른다고 추정했습니다(한국고용정보원 학술대회, <a href="https://biz.heraldcorp.com/article/10771085" target="_blank" rel="noopener noreferrer">2026년 6월 보도</a>). 전공과 성별에 따라 차이가 컸습니다.</p>

<h2>✅ 옮기기 전에 확인할 것</h2>
<ul>
<li><strong>서면이 먼저</strong>: 연봉과 입사일이 적힌 문서를 받은 뒤에 다니는 회사에 사직을 말합니다. 입사일과 임금을 정한 기록이 없으면 채용이 취소돼도 보호받기 어렵습니다(고용노동부 2026년 6월 답변)</li>
<li><strong>합격 취소는 해고</strong>: 직원 5명 이상 회사는 합격을 통보한 뒤 정당한 이유 없이 취소할 수 없습니다. 취소하면 3개월 안에 노동위원회에 <a href="/guides/dismissal-procedure-2026">구제를 신청</a>할 수 있습니다(근로기준법 제23조, 제28조)</li>
<li><strong>공고와 다른 연봉</strong>: 직원 30명 이상 회사는 채용한 뒤 공고의 조건을 정당한 이유 없이 불리하게 바꿀 수 없습니다(채용절차법 제4조)</li>
<li><strong>세후로 견주기</strong>: 기본급, 확정 상여, 성과급을 나눠 적고 <a href="/calc/offer-compare">이직 오퍼 비교 계산기</a>에 넣습니다</li>
<li><strong>실업급여는 없음</strong>: 다른 회사로 옮기려고 스스로 그만두면 받을 수 없습니다(고용보험법 제58조제2호)</li>
</ul>
<p>옮길 곳은 <a href="/salary-db/listed/top-raise">상장사 연봉 인상률 순위</a>와 <a href="/career-stages-2026">연차별 평균 연봉</a>에서 견줘 보세요.</p>
`.trim(),
 },

 {
 slug: "stock-options-rsu-valuation",
 title: "스톡옵션·RSU 진짜 가치 평가법: 1억 RSU = 진짜 1억일까?",
 description: "베스팅 스케줄 4년, 클리프 1년, 행사가·기준가 차이 - 스톡옵션 vs RSU 가치 차이와 세금 처리 완벽 정리.",
 category: "커리어",
 tags: ["스톡옵션", "RSU", "사이닝 보너스", "주식 보상"],
 level: "고급" as const,
 publishedDate: "2026-04-10",
 views: 0,
 content: `
<p class="lead">"연봉 8천만 + RSU 1억" 오퍼를 받았다. 정말 1억을 더 받는 걸까? <strong>베스팅·클리프·행사가·세금</strong>을 고려하면 실제 가치는 절반 이하인 경우도 있습니다.</p>

<h2>📚 기본 용어부터</h2>
<ul>
<li><strong>RSU (Restricted Stock Unit)</strong>: 회사가 주식을 무상으로 부여. 베스팅 후 본인 소유</li>
<li><strong>스톡옵션 (Stock Option)</strong>: 정해진 행사가로 주식을 살 수 있는 권리. 행사 시 이익은 (시가 - 행사가)</li>
<li><strong>베스팅(Vesting)</strong>: 주식이 본인 소유로 확정되는 일정. 보통 4년</li>
<li><strong>클리프(Cliff)</strong>: 첫 베스팅 전 의무 근속 기간. 보통 1년</li>
</ul>

<h2>💎 RSU vs 스톡옵션 — 가치 차이</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<table class="w-full text-sm">
<thead><tr><th>항목</th><th>RSU</th><th>스톡옵션</th></tr></thead>
<tbody>
<tr><td>지급 형태</td><td>주식 무상</td><td>매수 권리</td></tr>
<tr><td>회사 주가 하락 시</td><td>가치 줄지만 0 아님</td><td>가치 0 (행사 안 함)</td></tr>
<tr><td>세금</td><td>베스팅 시 근로소득세</td><td>행사 시 근로소득 과세</td></tr>
<tr><td>보통 부여 회사</td><td>외국계·대기업</td><td>스타트업·국내 벤처</td></tr>
</tbody>
</table>
</div>

<h2>📊 RSU 1억 — 실제 가치 시뮬</h2>
<p>오퍼: <strong>RSU 1억, 4년 베스팅, 1년 클리프, 분기별 베스팅</strong></p>
<ul>
<li>1년차 (클리프 만료): 25% = 2,500만 베스팅</li>
<li>2~4년차: 분기별 6.25%씩 베스팅</li>
<li>매년 약 2,500만 = 월 약 208만 추가 (세전)</li>
</ul>
<p><strong>주의:</strong> 위 가격은 부여 시점 주가 기준. 4년 후 주가가 30% 하락하면 7,000만으로 줄어듦. 30% 상승하면 1.3억으로 늘어남.</p>

<h2>💰 RSU 세금 처리</h2>
<h3>베스팅 시점</h3>
<p>주식 시가 × 베스팅 수량 = 근로소득으로 인식. 회사가 원천징수 (세전 6~45% 누진).</p>
<div class="bg-card p-6 rounded-xl border border-border shadow-sm">
<p><strong>예시:</strong> 연봉 5천만 + RSU 베스팅 시가 2,500만 → 합산 7,500만 → 누진세율 24% 구간 → RSU에 세금 약 400만.</p>
</div>

<h3>매도 시점</h3>
<p>(매도가 - 베스팅 시 시가) × 양도세율. 1년 보유 후 매도가 절세 효과 없음(대주주 예외).</p>

<h2>🚀 스톡옵션 가치 평가</h2>
<p>스톡옵션은 옵션 가격 모델(블랙-숄즈)로 평가하는 게 정확하지만, 직장인 기준으로 간단히:</p>
<ul>
<li><strong>현재 주가 = 행사가</strong>: 가치 약 0 (베스팅 후 주가 상승 기대)</li>
<li><strong>현재 주가 > 행사가</strong>: 차이 × 수량 = 즉시 행사 시 차익</li>
<li><strong>스타트업 옵션</strong>: 비상장 → 엑싯(IPO/M&A) 전까지 가치 0</li>
</ul>

<h2>⚠️ 협상 시 체크리스트</h2>
<ul>
<li><strong>베스팅 스케줄 명확히</strong>: 4년 균등? 클리프 후 분기? 회사마다 다름</li>
<li><strong>퇴사 시 미베스팅분 처리</strong>: 보통 소멸. 단, 제휴 회사로 이직 시 일부 유지 케이스도</li>
<li><strong>주가 변동성</strong>: 회사 주가 하락 시 RSU 가치도 같이 하락</li>
<li><strong>유동성</strong>: 비상장 회사 옵션은 매각 어려움</li>
<li><strong>세금 일시 부담</strong>: RSU 베스팅 시 큰 세금 즉시 발생. 자금 마련 계획 필요</li>
</ul>

<h2>💼 협상에서 RSU 활용</h2>
<p>연봉 + RSU 조합은 협상 여지가 큼. <strong>"연봉 -500만 대신 RSU +5,000만"</strong> 같은 구조 협상 가능.</p>
<ul>
<li>회사 입장: RSU는 미래 비용, 즉시 현금 부담 없음</li>
<li>본인 입장: 회사 성장 시 큰 이득. 단, 하락 리스크 감수</li>
</ul>

<h2>📝 결론</h2>
<p>RSU 1억은 4년에 걸쳐 분할되며, 세금 등 30% 차감하면 실수령 약 7,000만. 거기에 주가 변동까지 고려해야 합니다. <strong>RSU·스톡옵션은 보너스가 아니라 장기 인센티브</strong>로 봐야 합니다. 단기 현금 흐름이 중요하면 연봉 인상이 더 가치 있을 수 있습니다.</p>
<p>주식 양도세 처리는 <a href="/tools/finance/stock-tax">주식 양도세 계산기</a>에서 시뮬할 수 있습니다.</p>
`.trim(),
 },

 {
 slug: "signing-bonus-strategy",
 title: "사이닝 보너스 협상법: 1,000만~5,000만 받는 핵심 근거 5가지",
 description: "이전 회사 RSU 손실 보상, 이직 비용, 즉시 채용 프리미엄 등 사이닝 보너스 협상 근거. 환수 조항 주의점.",
 category: "커리어",
 tags: ["사이닝 보너스", "이직", "오퍼 협상", "환수 조항"],
 level: "고급" as const,
 publishedDate: "2026-04-05",
 views: 0,
 content: `
<p class="lead">사이닝 보너스는 <strong>한 번에 받는 환영금</strong>. 보통 연봉의 10~50% 수준이지만, 협상 근거가 명확하면 5,000만원 이상도 가능합니다. 단, <strong>환수 조항</strong>을 반드시 확인해야 합니다.</p>

<h2>💰 사이닝 보너스 통념</h2>
<ul>
<li><strong>외국계 IT (Google, Meta, AWS 등)</strong>: 1,000~5,000만원, 시니어급은 1억 이상도</li>
<li><strong>네카라쿠배 (개발자 시니어)</strong>: 500~3,000만원</li>
<li><strong>금융권 (증권·외국계)</strong>: 2,000~5,000만원</li>
<li><strong>스타트업 시리즈 B+</strong>: 500~2,000만원 (또는 RSU 추가)</li>
</ul>

<h2>🎯 협상 근거 5가지</h2>
<h3>1. 이전 회사 RSU 손실 보상 (가장 큰 카드)</h3>
<p>현재 회사에서 베스팅 미완료 RSU가 있다면, 이직 시 그 가치만큼 사이닝으로 보상 요구.</p>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<p><strong>실전 멘트:</strong></p>
<p class="italic mt-2">"현재 회사에서 ${"{2년 후 베스팅될 RSU 약 X천만원}"}이 있습니다. 이직 시 이 부분이 사라지므로, 사이닝 보너스로 보상해주시면 결정이 수월할 것 같습니다."</p>
</div>

<h3>2. 이전 회사 미수령 성과급</h3>
<p>3월에 받을 작년 성과급이 있는데 2월에 이직하면 못 받음. 이 부분 사이닝으로 커버 요구.</p>

<h3>3. 이주비·이직 비용</h3>
<p>지방→서울, 해외→국내 이주 시 이주비, 가구 구매, 임시 숙소비 등을 사이닝에 포함.</p>

<h3>4. 즉시 채용 프리미엄</h3>
<p>회사가 급한 직군이라면 "즉시 입사 가능" 조건으로 +1,000만 가능. 채용까지 6개월 걸리는 직군일수록 가치 큼.</p>

<h3>5. 시장 희소성</h3>
<p>AI 엔지니어, 클라우드 아키텍트, 보안 전문가 등 인력 부족 직군은 사이닝으로 차별화.</p>

<h2>⚠️ 환수 조항 — 반드시 확인</h2>
<p>대부분의 사이닝 보너스에는 <strong>환수 조항</strong>이 있습니다. 일정 기간 내 퇴사 시 일부 또는 전액 반환.</p>
<div class="bg-card p-6 rounded-xl border border-border shadow-sm">
<p><strong>일반적 환수 조건:</strong></p>
<ul>
<li>1년 이내 퇴사: 100% 환수</li>
<li>2년 이내 퇴사: 50% 환수</li>
<li>3년 이내 퇴사: 25% 환수</li>
</ul>
<p class="mt-3"><strong>협상 포인트:</strong></p>
<ul>
<li>환수 기간을 1년으로 단축 요구</li>
<li>회사 사유 해고 시 환수 면제 명시</li>
<li>월별 분할 지급으로 변경 (퇴사 시 미지급분만 소멸)</li>
</ul>
</div>

<h2>💼 세금 처리</h2>
<p>사이닝 보너스는 <strong>근로소득</strong>으로 분류. 근로소득에 합산되어 누진세율 적용.</p>
<ul>
<li>5,000만원 사이닝 + 연봉 8,000만원 → 합산 1.3억 → 35% 구간 → 약 1,670만 공제</li>
<li>실수령 약 3,330만</li>
</ul>
<p>세금 부담을 분산하기 위해 다음 해 1월 지급으로 협상 가능.</p>

<h2>🚀 협상 5단계 흐름</h2>
<ol>
<li><strong>최종 면접 후</strong>: "오퍼 받으면 검토 후 답변드리겠습니다"</li>
<li><strong>오퍼 받은 즉시</strong>: 1주일 검토 시간 요구</li>
<li><strong>3일 후 카운터오퍼 작성</strong>: 연봉 + 사이닝 + 패키지 분리해서 요청</li>
<li><strong>회사 검토 회신</strong>: 3~5일 소요</li>
<li><strong>최종 합의 후 계약서 사인</strong>: 모든 조항 (환수·지급 시점) 명확히 명시</li>
</ol>

<h2>⚠️ 흔한 실수</h2>
<ul>
<li><strong>"받고 1년 후 이직"</strong>: 환수 100% 조항이면 손해. 환수 기간 종료 후 이직</li>
<li><strong>구두 약속만 받고 사인</strong>: 사이닝 금액·지급일·환수 조건이 계약서에 없으면 분쟁</li>
<li><strong>일시 지급 vs 분할 지급 미확인</strong>: 일시는 세금 일시 부담, 분할은 매월 안전</li>
<li><strong>비밀유지 조항 위반</strong>: 사이닝 금액을 동료·외부에 공개하면 위약금 가능</li>
</ul>

<h2>📝 결론</h2>
<p>사이닝 보너스는 <strong>무료가 아닙니다</strong>. 회사는 이걸로 1~3년 본인을 묶으려는 것. 환수 조항을 충분히 검토하고, 본인이 그 기간 머무를 의지가 있는지 결정 후 협상하세요. 외국계·시니어 직군이면 적극적으로 협상해도 좋은 카드입니다.</p>
<p>본인의 합산 연봉의 세금이 얼마인지 확인하려면 <a href="/">연봉 실수령액 계산기</a>를 활용하세요.</p>
`.trim(),
 },

 {
 slug: "first-job-salary-negotiation",
 title: "신입 첫 직장 연봉 협상: 신입은 진짜 협상 가능할까?",
 description: "신입 협상 가능 vs 불가능 회사 구분, 시작 연봉 ±10% 협상 멘트, 공채 vs 수시채용 차이. 첫 연봉 5년 후 격차의 원천.",
 category: "커리어",
 tags: ["신입 연봉", "첫 직장", "공채", "수시채용", "협상"],
 level: "초급" as const,
 modifiedDate: "2026-10-03",
 publishedDate: "2026-04-01",
 views: 0,
 content: `
<p class="lead">"신입은 협상 못 하지 않나?" — 절반은 맞고 절반은 틀린 말입니다. <strong>공채는 거의 불가, 수시채용·외국계·IT는 ±10% 협상 가능</strong>. 첫 연봉이 5년 후 격차를 만드는 이유와 신입 협상법.</p>

<h2>🏢 회사 유형별 협상 가능성</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<table class="w-full text-sm">
<thead><tr><th>회사 유형</th><th>협상 가능성</th><th>일반 인상 폭</th></tr></thead>
<tbody>
<tr><td>대기업 공채 (삼성·금융권 등)</td><td>거의 불가</td><td>0% (등급 고정)</td></tr>
<tr><td>대기업 수시채용</td><td>일부 가능</td><td>±5%</td></tr>
<tr><td>네카라쿠배 IT 신입</td><td>가능</td><td>5~15%</td></tr>
<tr><td>외국계 IT/금융</td><td>매우 가능</td><td>10~20%</td></tr>
<tr><td>스타트업 (시리즈 B+)</td><td>매우 가능</td><td>10~25%</td></tr>
<tr><td>중견·중소</td><td>회사별 다름</td><td>±5~10%</td></tr>
<tr><td>공기업·공공기관</td><td>불가</td><td>0% (호봉제)</td></tr>
</tbody>
</table>
</div>

<h2>💡 첫 연봉이 5년 후 격차의 원천인 이유</h2>
<p>매년 같은 인상률(5%)로 오를 때를 봅니다. 첫 연봉이 5,000만이라면 5년 후 약 6,400만. 첫 연봉이 5,500만이라면 5년 후 약 7,020만 — <strong>640만 차이</strong>.</p>
<p>이직 시점에는 이 격차가 더 커집니다. 시장 가격은 "현재 연봉 +20%" 기준이므로 출발점이 높을수록 점프 폭도 큽니다.</p>

<h2>🚀 신입 협상 5단계</h2>
<h3>Step 1. 시장 가격 조사 (가장 중요)</h3>
<p>잡플래닛·블라인드·머니샐러리에서 동일 직군·회사·전공 평균 확인. 최소 5개 회사 비교.</p>

<h3>Step 2. 오퍼 받은 직후 1주일 검토 시간 요청</h3>
<div class="bg-card p-6 rounded-xl border border-border shadow-sm">
<p class="italic">"오퍼 주셔서 감사드립니다. 신중히 검토하고 1주일 내 답변드리고 싶습니다."</p>
</div>
<p>이 시간 동안 다른 회사 면접 결과 기다리거나, 시장 가격 추가 조사.</p>

<h3>Step 3. 카운터오퍼 멘트 (전화 권장)</h3>
<div class="bg-card p-6 rounded-xl border border-border shadow-sm">
<p class="italic">"제안해주신 연봉 X,XXX만원에 대해 검토했습니다. 시장 데이터와 제 보유 기술(${"{언급할 자격증·프로젝트}"})을 고려할 때 X,XXX만원(+5~10%)이 더 적정하다고 판단됩니다. 검토 부탁드립니다."</p>
</div>

<h3>Step 4. 회사 회신 후 결정</h3>
<p>회사가 매칭하면 사인. 거절하면:</p>
<ul>
<li>패키지 협상 (사이닝 보너스, 휴가, 직급)</li>
<li>그래도 부족하면 다른 오퍼 검토</li>
<li>거절하고 더 나은 자리 기다리기</li>
</ul>

<h3>Step 5. 사인 전 계약서 검토</h3>
<p>구두 약속과 계약서 일치 여부 확인. 차이 있으면 정정 요구.</p>

<h2>⚠️ 신입이 흔히 하는 실수 5가지</h2>
<ul>
<li><strong>"신입이 협상하면 건방지다"</strong>: 솔직하고 정량 근거 있는 협상은 오히려 긍정 평가</li>
<li><strong>현재 다른 오퍼 없으면서 있다고 거짓</strong>: 들통 시 즉시 오퍼 철회</li>
<li><strong>면접 전 "얼마 원하세요?"에 답</strong>: 오퍼 받기 전에는 절대 숫자 말하지 말 것</li>
<li><strong>이메일로만 협상</strong>: 전화·미팅이 훨씬 효과적</li>
<li><strong>너무 과감한 요구 (+30%+)</strong>: 신입은 ±10% 범위가 현실적. 그 이상은 거절 가능성</li>
</ul>

<h2>💎 신입 협상 추가 카드</h2>
<p>연봉 인상이 어렵다면 다음으로 협상:</p>
<ul>
<li><strong>사이닝 보너스</strong>: 외국계 IT 신입은 500~1,000만 가능</li>
<li><strong>입사 일자 조정</strong>: 한 달 미루면 다른 회사 면접 가능</li>
<li><strong>직급·직책</strong>: 같은 연봉이라도 직급 한 단계 위면 가치 큼</li>
<li><strong>교육·자격증 지원</strong>: 입사 후 자격증 취득비 회사 지원</li>
</ul>

<h2>📝 결론</h2>
<p>신입이라고 협상 못 하는 게 아닙니다. <strong>공채는 어렵지만 수시채용·외국계·IT는 ±10% 협상이 일반적</strong>입니다. 연 5% 인상을 가정하면 첫 연봉 500만원 차이는 5년 후 약 638만원, 10년 후 약 814만원 차이가 됩니다. 자신 있게, 정중하게, 정량 근거로 협상하세요.</p>
<p>회사별 신입 평균 연봉 비교는 <a href="/salary-db">회사별 연봉 데이터베이스</a>에서, 시장 가격 조사 후 본인의 실수령액은 <a href="/">연봉 계산기</a>로 확인하세요.</p>
`.trim(),
 },

 {
 slug: "career-change-mid-level",
 title: "직급별 연봉 2027 — 사원, 대리·과장·차장·부장, 임원",
 description: "사무직 사원급 4,135만·대리 5,404만·과장 7,546만·부장 9,255만원(2024년 추정).",
 category: "커리어",
 tags: ["경력 이직", "시니어", "리더십", "임원"],
 level: "고급" as const,
 publishedDate: "2026-03-25",
 views: 0,
 content: `
<p class="lead">사무직의 평균 연봉은 <strong>사원급 ${won(OFFICE[0][0])}, 대리급 ${won(OFFICE[1][0])}, 과장·차장급 ${won(OFFICE[2][0])}, 부장급 ${won(OFFICE[3][0])}</strong>으로 추정됩니다(고용노동부, 2024년). 대기업 임원은 2025년 평균 보수의 가운데 값이 <strong>${won(EXEC_PAY_1000_PLUS_2025.median)}</strong>입니다.</p>

<h2>사원·대리·과장·부장 평균 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>직급</th><th>평균 연봉</th><th>가운데 값</th><th>세후 월급</th></tr></thead>
<tbody>
${OFFICE.map(([mean, , median], i) => row(GRADE_NAMES[i], strong(won(mean)), won(median), netMonth(mean))).join("\n")}
</tbody>
</table>
<p>직원 100명 이상인 일터의 전일제 사무관리직을 추정한 값입니다. 상여금은 들어 있고 야근·휴일수당은 빠져 있습니다. 표의 세후는 모두 월급이고, ${NET_BASIS}으로 셈했습니다.</p>
<p>직급 이름은 저희가 붙였습니다. 고용노동부 임금직업포털은 실무 지원자, 실무 담당자, 실무 전문가, 팀·부서관리자의 네 단계로만 나눕니다.</p>

<h2>큰 회사 과장·부장은 얼마나 더 받나</h2>
<table class="w-full text-sm">
<thead><tr><th>직급</th><th>100~299명</th><th>300명 이상</th></tr></thead>
<tbody>
${OFFICE.map(([, , , , small, big], i) => row(GRADE_NAMES[i], annualCell(small), annualCell(big))).join("\n")}
</tbody>
</table>
<p>같은 추정치를 일터 한 곳의 직원 수로 나눈 평균입니다. 과장·차장급은 300명 이상인 곳이 1,919만원, 부장급은 2,190만원 많습니다.</p>

<h2>중소기업 대리·과장·부장 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>직급</th><th>평균 연봉</th><th>세후 월급</th></tr></thead>
<tbody>
${SME_GRADE_SURVEY_2022.map(([grade, pay]) => row(grade, strong(won(pay)), netMonth(pay))).join("\n")}
</tbody>
</table>
<p>잡코리아가 2022년 4월 중소기업에 다니는 4년제 대졸 직장인 969명에게 물은 평균입니다. 업종을 가리지 않은 조사로는 저희가 찾은 가장 새것이지만 2022년 금액입니다.</p>

<h2>대기업 대리·과장·부장 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>직급</th><th>평균 연봉</th><th>세후 월급</th></tr></thead>
<tbody>
${BIG_COMPANY_GRADE_ESTIMATE_2022.map(([grade, pay]) => row(grade, strong(won(pay)), netMonth(pay))).join("\n")}
</tbody>
</table>
<p>사람인이 2022년 1월에 낸 매출 100대 기업의 추정치입니다. 94곳의 사업보고서와 국민연금 자료로 셈했고, 회사에 물은 값이 아닙니다. 위의 표들과는 해나 회사가 달라 서로 빼면 안 됩니다. 은행 12곳이 공시한 2025년 책임자(흔히 과장·차장) 평균은 가운데 값이 약 ${won(BANK_GRADE_MIDDLE_2025.manager)}이고 성과급이 들어 있습니다.</p>

<h2>대기업 임원 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>회사 직원 수</th><th>임원 1인 평균</th><th>세후 월급</th></tr></thead>
<tbody>
${EXEC_PAY_BY_EMPLOYEES_2025.map(([size, , pay]) => row(size, strong(won(pay)), netMonth(pay))).join("\n")}
</tbody>
</table>
<p>2025년 사업보고서에 적힌 미등기임원(상무, 전무처럼 이사회에 들지 않은 임원)의 1인 평균 보수를 회사끼리 줄 세운 가운데 값입니다. 대표이사 같은 등기임원은 빠졌습니다. 직원 1,000명 이상인 287곳을 합치면 ${won(EXEC_PAY_1000_PLUS_2025.median)}으로 직원 평균의 3.2배입니다.</p>

<h2>직급 대신 경력으로 본 연봉</h2>
<table class="w-full text-sm">
<thead><tr><th>경력</th><th>전체</th><th>대졸 이상</th></tr></thead>
<tbody>
${PAY_BY_CAREER_2025.map(([years, all, college]) => row(years, annualCell(all), annualCell(college))).join("\n")}
</tbody>
</table>
<p>고용노동부가 2025년 6월에 조사한 상용직의 평균이고, 초과수당과 상여금이 들어 있습니다. 경력은 지금 하는 일을 한 햇수입니다. 중견기업의 대리·과장 연봉만 따로 낸 자료는 찾지 못했지만, 연차별 평균은 <a href="/guides/big-corp-vs-mid-2026">대기업·중견기업·중소기업 평균 연봉</a>에 있습니다.</p>
<p class="text-sm">기준일: 2026-12-26. 은행·회사별 직급 표와 출처는 이 글 맨 아래에 있습니다.</p>
`.trim(),
 },
];
