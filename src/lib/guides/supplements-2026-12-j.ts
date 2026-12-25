// 짧은 가이드 보강 2026-12 — 묶음 j(방문 많은 쪽 문장별 사실 확인). 광고 아래에만 나오고, 숫자는 원문을 직접 열어 확인한 것만 적는다.
// 회계사 경력 분포: 안진 제41기 사업보고서 91쪽, 한영 2026 투명성보고서 25쪽, 삼정 2026-06-29 투명성보고서 21쪽, 삼일 제56기 사업보고서.
//   네 법인 합계 4,041명 ÷ 7,589명 = 53.2% 로 금융감독원 발표(뉴스1 2026-12-08)와 같다.
const cpaSalaryTableSupplement = `
<h2>빅4 회계사 경력 분포와 5억원 이상 보수</h2>
<p>각 법인이 2026년에 낸 보고서에서 소속 공인회계사의 경력을 모았습니다. 절반 이상이 경력 5년을 채우지 않은 회계사라, 1인당 평균을 특정 연차의 연봉으로 읽으면 어긋납니다.</p>
<table class="w-full text-sm break-keep">
<thead>
<tr><th>법인(소속 회계사)</th><th>경력 5년 미만</th><th>5억원 이상 받은 이사</th></tr>
</thead>
<tbody>
<tr><td>삼일(2,784명)</td><td>1,369명(49%)</td><td>85명</td></tr>
<tr><td>삼정(2,320명)</td><td>1,353명(58%)</td><td>30명</td></tr>
<tr><td>한영(1,287명)</td><td>684명(53%)</td><td>18명</td></tr>
<tr><td>안진(1,198명)</td><td>635명(53%)</td><td>7명</td></tr>
</tbody>
</table>
<p>네 법인을 합치면 5년 미만 비중은 53.2%로, 2023년 58.2%에서 해마다 낮아졌습니다(금융감독원). 5억원 이상 받은 이사 140명의 평균은 8억3,000만원이며 퇴직소득이 함께 잡힌 사람도 있습니다.</p>

<h2>빅4 평균 보수가 크게 오른 해</h2>
<ul>
<li><strong>2020사업연도 1억2,574만원, 2021사업연도 1억3,756만원</strong> — 회계사 확보 경쟁이 붙어 네 법인의 보수 총액이 한 해에 약 20% 늘었습니다. 삼정은 연봉을 10% 이상, 안진은 기본급을 평균 10~15% 올렸습니다.</li>
<li><strong>2025사업연도 1억4,915만원</strong> — 4년 동안 8%가량 더 올랐습니다. 파트너와 직원을 모두 합쳐 택스워치가 계산한 1인당 추정치입니다.</li>
</ul>

<h2>지원하기 전에 볼 근무 조건</h2>
<ul>
<li><strong>감사 시즌</strong> — 외부감사를 받는 회사의 97.2%가 12월 결산이라 1~3월에 일이 몰립니다.</li>
<li><strong>재량근로제</strong> — 노사가 서면으로 정한 시간을 일한 것으로 보는 제도입니다. 삼일과 삼정이 채용 안내에 운영한다고 적었습니다. 삼일은 기준 근로시간을 넘긴 만큼 휴가(Refresh Off)를 줍니다.</li>
<li><strong>준법 가이드라인</strong> — 한국공인회계사회는 2026년 12월 11일 근로시간을 줄여 적지 않기, 정당한 보상, 건강권 보호를 담은 지침을 회계법인에 배포했습니다.</li>
</ul>
<p>안진의 부문별 보수와 채용 흐름은 <a href="/guides/deloitte-anjin-salary-2026">딜로이트 안진 연봉</a>에 따로 정리했습니다.</p>
<p><em>출처: <a href="https://www.deloitte.com/content/dam/assets-zone1/kr/ko/docs/about/2026/kr-about-deloitte-business-report-2026.pdf" target="_blank" rel="noopener noreferrer">안진회계법인 제41기 사업보고서</a> · <a href="https://www.ey.com/content/dam/ey-unified-site/ey-com/ko-kr/legal-and-privacy/transparency-report/ey-transparency-report-for-fy2026.pdf" target="_blank" rel="noopener noreferrer">한영회계법인 투명성보고서</a> · 삼정회계법인 투명성보고서(2026-06-29) · 삼일회계법인 제56기 사업보고서 · <a href="https://www.news1.kr/finance/general-stock/6378993" target="_blank" rel="noopener noreferrer">금융감독원 회계법인 사업보고서 분석(뉴스1 2026-12-08)</a> · <a href="https://www.taxwatch.co.kr/article/tax/2026/10/28/0003" target="_blank" rel="noopener noreferrer">택스워치 2026-10-28</a> · <a href="https://m.sedaily.com/article/20129828" target="_blank" rel="noopener noreferrer">서울경제 2026-12-22</a> · 아시아경제 2026-04-02·12-15 · 한국고용정보원 워크피디아 회계사 임금(2025년 조사).</em></p>
`;

export const guideSupplements202612J: Record<string, string> = {
  "cpa-salary-table-2026": cpaSalaryTableSupplement,
};
