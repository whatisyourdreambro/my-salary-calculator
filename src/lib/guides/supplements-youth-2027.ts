// 청년미래적금 글(youth-jump-account-2026)의 광고 아래 보강 (2026-12-27) — 마지막 광고 아래에서만 그려진다(src/app/guides/@below/[slug]).
// supplements.ts 가 모아서 합친다. 본문(광고 위, finance-deepdive.ts)은 조건·수령액·신청기간의 답만 두고 긴 표와 질문, 출처는 여기에 둔다.
//
// 규칙
//  - 금액은 youthSavingsFigures2027.ts 가 셈한다. y27YouthSavings.test.ts 가 손 계산과 금융위원회 발표 금액에 견준다.
//  - 3차 모집에서 정해지지 않은 것(날짜, 금리, 도약계좌 갈아타기, 우대형의 소득 연도, 지방 18개월 요건의 확정)은 정해지지 않았다고 적는다.
//  - 이 글의 물음: 누가 드나, 얼마 받나, 언제 신청하나, 옮길까. 도약계좌를 계속 둘 때의 해지·부분 인출·만기는 youth-leap-account-2026,
//    청약통장·ISA 와 나누기는 youth-3account-combination-2026 이 맡는다.
//  - 갈아타기는 사실만 적고 권하지 않는다. "3년 안에 쓸 돈이면 옮기지 말라"는 틀린 말이다 — 도약계좌를 1년 넣고 1년 뒤에 돈이 필요하면
//    도약계좌도 3년이 안 되어 기여금과 비과세를 잃으니, 옮기며 혜택까지 받아 두는 쪽이 낫다(2026-12-27 셈).
//  - '엽니다'·'뗍니다' 는 쓰지 않는다. 두 글자가 드물어 하나마다 90KB 글꼴 파일을 더 받게 한다(src/app/fonts/korean-subsets.json — y27YouthSavings.test.ts 가 본다).
//
// 2026-12-27 직접 연 자료
//  - 금융위원회 보도자료 88309(2차 결과·2027년 계획, 12-03)·88308(2027년 예산, 12-03 — 종전 '소득있는 청년 중…' 요건을 '가입요건 폐지')·87820(2차 절차와 문답, 09-30)·87726(두 통장 비교표, 09-16)·
//    87496(1차 결과, 08-11)·87201(납입 없는 달, 06-29)·87106(1차 절차와 문답, 06-15)·87005(금리, 05-29)·86767(우대형 요건, 04-23)·83729(도약계좌 기여금, 2024-12-26)·80198(도약계좌 개설, 2023-06-14).
//  - 재정경제부 「2027년 경제정책방향」 23쪽(12-22)과 함께 낸 청년미래적금 비교표(SBS Biz 12-22 보도 사진) — 우대형의 소득 기준은 2027년에도 '좌동'.
//  - 서민금융진흥원 보도자료(12-23 — 전문은 내외통신 idxno=139657, 링크는 같은 내용을 실은 국제뉴스)와 안내 그림(핀포인트뉴스) — 지방 중소기업 25% 소급 신청, 수도권 밖 = 서울·인천·경기 제외, 실제 근무지 기준,
//    29개월 가운데 18개월 지방 근무(잠정), 최고금리 8%일 때 2,138만·2,313만·2,507만원.
//  - 국무조정실 보도자료(12-11): 청년 적금의 특별중도해지 사유와 순차가입을 넓히는 방안을 2027년 3월에 발표.
//  - 서민금융진흥원 서비스 제한 안내(noti.kinfa.or.kr): 12-07~2027-01-14 평일 19시~다음 날 9시, 주말 종일 중단. 청년미래적금 누리집도 이 안내로 넘어간다(12월 27일 일요일 확인).
//  - 은행연합회 청년미래적금 비교공시(기준일 12-27), 카카오뱅크 상품 안내(기여금 이자는 기본금리), 한국은행 2026년 10월 가중평균금리(11-25), 보건복지부 기준 중위소득.
//  - 국가법령정보센터: 조세특례제한법(제22152호, 2027-01-01 시행) 제91조의22·제91조의25·제129조의2·부칙 제16조, 같은 법 시행령 제93조의8·제93조의11, 농어촌특별세법 제4조.
//    청년미래적금은 제91조의25 다(제91조의29 는 생산적금융 ISA).
//
// 다시 볼 날: 3차 모집 공고(2027년 1분기 — 날짜, 금리, 갈아타기, 우대형 소득 연도), 2027-01-08(지방 25% 신청 끝), 2월(근무지 이의신청), 3월(인상분 지급, 청년 적금 개선방안),
//  조세특례제한법 시행령 개정(1~2월 — 제93조의11 의 해지 사유와 나이).

import {
  earlyInterest, equalTaxedRate, futureSavings, inMan, OUTSIDE_RATE, SAVINGS_KINDS, SAVINGS_MONTHLY, switchGain, TERM_MONTHS,
} from "@/lib/guides/youthSavingsFigures2027";

const percentText = (rate: number) => (rate * 100).toFixed(1);
const [plain, preferred, regional] = SAVINGS_KINDS;
const bankSavings = 500_000 * TERM_MONTHS + ((500_000 * OUTSIDE_RATE) / 12) * 666 * (1 - 0.154);

/** 월 50만원씩 12개월을 넣고 해지했을 때 — 이자는 만원에서 올림('3만원이 안 됩니다'), 기여금은 쌓였다가 사라지는 돈 */
const early = Math.ceil(earlyInterest(500_000, 12) / 10_000);
const lost = (percent: number) => (500_000 * 12 * percent) / 100;

const breakdown = SAVINGS_MONTHLY.map((monthly) => {
  const rows = SAVINGS_KINDS.map(({ name, percent }) => {
    const f = futureSavings(monthly, percent);
    return `<tr><td>${name}</td><td>${inMan(f.contribution)}</td><td>${inMan(f.interest)}</td><td>${inMan(f.total)}</td></tr>`;
  });
  return `<tr><th colspan="4">월 ${monthly / 10_000}만원, 3년 원금 ${inMan(monthly * TERM_MONTHS)}원</th></tr>\n${rows.join("\n")}`;
}).join("\n");

const switchRows = [12, 24, 36]
  .map((paid) => `<tr><td>${paid / 12}년</td>${SAVINGS_KINDS.map(({ percent }) => `<td>${inMan(switchGain(500_000, paid, percent))}</td>`).join("")}</tr>`)
  .join("\n");

const youthSavingsSupplement = `
<h2>만기 수령액 계산: 원금, 기여금, 이자</h2>
<table class="w-full text-sm">
<thead><tr><th scope="col">유형</th><th scope="col">기여금</th><th scope="col">이자</th><th scope="col">받는 돈</th></tr></thead>
<tbody>
${breakdown}
</tbody>
</table>
<p>넣은 돈과 기여금에 연 5% 단리가 붙는다고 셈했습니다. 이자에서 15.4%를 떼는 보통 적금으로 같은 돈을 받으려면 금리가 일반형은 연 ${percentText(equalTaxedRate(500_000, plain.percent))}%, 우대형은 ${percentText(equalTaxedRate(500_000, preferred.percent))}%, 지방 중소기업은 ${percentText(equalTaxedRate(500_000, regional.percent))}%여야 합니다.</p>
<p>월 50만원을 3년 동안 연 ${(OUTSIDE_RATE * 100).toFixed(2)}%(2026년 10월 은행 예금 평균)로 모으면 세금을 떼고 ${inMan(bankSavings)}원입니다. 다른 금리는 <a href="/savings-interest-2026">적금 이자 계산기</a>로 셈하세요.</p>

<h2>은행별 금리</h2>
<p>2026년에 이 적금을 판 14곳은 기본금리가 모두 연 5%이고 우대금리만 달랐습니다.</p>
<ul>
<li><strong>최고 8%</strong>: 농협, 신한, 우리, 하나, 기업, 국민은행, 우체국</li>
<li><strong>최고 7%</strong>: 수협, iM, 부산, 광주, 전북, 경남은행, 카카오뱅크</li>
</ul>
<p>총급여 3,600만원 이하이면 0.5%p, 서민금융진흥원의 재무상담을 받으면 0.2%p를 어느 은행이나 더해 줍니다. 나머지는 급여이체나 카드 사용 같은 조건입니다. 금리가 1%p 높으면 월 50만원일 때 3년에 27만 7,500원을 더 받습니다. 토스뱅크는 3차부터 참여할 예정입니다.</p>

<h2>신청 순서(2차 모집 기준)</h2>
<ol>
<li>은행 앱에서 평일 오전 9시~오후 6시 30분에 신청합니다. 카카오뱅크만 10만 명까지 받았습니다. 일반소득자, 중소기업 재직자, 소상공인 가운데 하나를 고릅니다</li>
<li>서민금융진흥원이 4주쯤 심사합니다. 서류는 요청받았을 때만 냅니다</li>
<li>가입할 수 있다는 안내를 받고 2주 안에 계좌를 만듭니다. 넘기면 가입할 수 없습니다</li>
</ol>
<p>소상공인은 신청하기 전에 소상공인확인서를 받아 두어야 하고, 7일쯤 걸립니다. 가입한 뒤 폐업해도 우대형은 그대로입니다.</p>

<h2>이미 가입한 사람의 지방 25% 신청</h2>
<p>1차나 2차에 중소기업 재직자 또는 신규 취업자 우대형으로 가입했고, 서울·인천·경기 밖에서 일하는 사람이 신청합니다. 우대형인지는 가입할 때 받은 심사 결과 안내에 있습니다. 누리집의 '소급 적용 신청' 메뉴에서 사업장 확인에 동의하면 됩니다.</p>
<p>일하는 곳은 산재보험 기록으로 봅니다. 다르게 확인되면 2027년 2월에 심사 결과와 함께 안내하는 방법으로 이의신청합니다.</p>

<h2>도약계좌에서 옮기면 더 받는 돈</h2>
<table class="w-full text-sm">
<thead><tr><th scope="col">도약계좌에 낸 기간</th>${SAVINGS_KINDS.map(({ name }) => `<th scope="col">${name}</th>`).join("")}</tr></thead>
<tbody>
${switchRows}
</tbody>
</table>
<p>1·2차의 옮기는 규정과 2027년 기여금 비율로 셈했고, 3차에서 옮길 수 있는지는 정해지지 않았습니다. 총급여 3,200만원인 사람이 월 50만원을 넣고, 두 통장이 모두 만기가 된 날에 견준 차이입니다. 금리는 기본금리만 썼습니다(도약계좌 3년까지 4.5%, 그 뒤 3%, 미래적금 5%). 돌려받은 돈은 연 ${(OUTSIDE_RATE * 100).toFixed(2)}% 예금에 둔다고 보았습니다.</p>
<p>우대형이면 언제 옮겨도 더 받고, 일반형은 차이가 작습니다. 월 70만원을 넣던 사람은 미래적금에 50만원까지만 들어갑니다. 1년을 낸 뒤 일반형으로 옮기면 ${inMan(-switchGain(700_000, 12, plain.percent))}원 적습니다.</p>
<ul>
<li>옮기면 그때까지 모은 돈은 기여금과 함께 돌려받고, 새로 넣는 돈은 3년을 다시 채워야 합니다</li>
<li>도약계좌는 결혼, 출산, 첫 집(기준시가 5억원 이하) 구입 때 해지해도 혜택을 지킵니다. 미래적금은 아직 그렇지 않습니다</li>
</ul>
<p>1·2차에는 미래적금 신청, 가입 안내, 계좌 열기, 도약계좌 특별중도해지 순서였습니다. 돌려받은 돈을 미래적금에 한꺼번에 넣지는 못합니다. 도약계좌를 계속 둘 사람은 <a href="/guides/youth-leap-account-2026">도약계좌 만기와 해지 글</a>을 보세요.</p>

<h2>지방 중소기업 25%를 받으려면</h2>
<p>창원의 중소기업에 다니는 27세이고 총급여가 3,200만원이라고 가정합니다. 가구 소득도 기준 안이면 3차에서 지방 중소기업 우대형으로 신청합니다. 월 50만원이면 정부가 12만 5천원씩, 3년에 450만원을 보탭니다.</p>
<ul>
<li>가구 소득에는 등본에 함께 있는 부모와 배우자의 소득이 들어갑니다. 4인 가구의 중위소득 150%는 2026년 값으로 월 974만원(세전)입니다. 어느 해 값을 쓰는지는 공고를 보세요</li>
<li>2026년에는 가족이 소득 확인에 동의해야 했습니다. 1차에서 떨어진 79만 6천명 가운데 40만 9천명은 이 동의나 서류가 빠져 있었습니다</li>
<li>29개월 가운데 18개월 이상을 지방에서 일해야 25%입니다. 아직 잠정 기준입니다</li>
<li>계약직도 됩니다. 중견기업, 공공기관, 사립학교는 중소기업이 아닙니다</li>
<li>아르바이트 경력이 있어도 그 회사 전의 고용보험 기간이 1년이 안 되면 신규 취업자로 봅니다</li>
<li>2026년에 처음 취업했다면 우대형이 되는지 먼저 확인하세요. 2026년 소득은 2027년 7월에야 확정됩니다. 일반형을 나중에 우대형으로 바꾸는 방법은 안내된 것이 없습니다</li>
</ul>
<p><a href="/calc/smb-income-tax-break">중소기업 취업자 소득세 감면</a>도 확인하세요.</p>

<h2>1년 만에 해지하면 남는 돈</h2>
<p>월 50만원씩 12개월을 넣고 해지하면 원금 600만원에, 이자는 세금을 떼고 ${early}만원이 안 됩니다(카카오뱅크 기준). 쌓인 기여금은 사라집니다(일반형 ${inMan(lost(plain.percent))}원, 우대형 ${inMan(lost(preferred.percent))}원, 지방 중소기업 ${inMan(lost(regional.percent))}원). 돈이 모자란 달에는 해지하지 말고 납입을 쉬세요.</p>
<p>퇴직, 폐업, 입원으로 혜택을 지키려면 6개월 안에 생긴 일이어야 하고, 은행에 특별해지사유신고서를 냅니다.</p>

<h2>청년미래적금에 관해 자주 묻는 질문</h2>
<ul>
<li><strong>도약계좌를 이미 해지했는데 가입할 수 있나요?</strong> — 막는 규정은 찾지 못했습니다. 금융위원회는 도약계좌를 가진 사람과 5년 만기를 채운 사람이 안 된다고 답합니다. 신청 전에 1397(3번)에 물어보세요.</li>
<li><strong>도약계좌가 만기가 된 뒤에 가입할 수 있나요?</strong> — 2026년 규정으로는 안 됩니다. 첫 만기는 2028년 7월입니다. 정부는 만기 뒤에 다른 청년 적금으로 이어 가는 방안을 2027년 3월에 발표할 계획입니다.</li>
<li><strong>가입한 뒤 연봉이 오르거나 35세가 되면 어떻게 되나요?</strong> — 그대로 유지합니다. 소득과 나이는 가입할 때만 봅니다.</li>
<li><strong>해지하면 다시 가입할 수 있나요?</strong> — 2개월 뒤부터 모집 기간에 신청할 수 있습니다. 기여금 비율은 이미 가입했던 달만큼 줄어듭니다. 12개월 만에 해지했다면 6%가 4%가 됩니다.</li>
<li><strong>부부가 각각 가입할 수 있나요?</strong> — 됩니다. 맞벌이 부부 둘만 살면 우대형의 가구 소득 기준이 중위소득 150%에서 200%로 올라갑니다.</li>
<li><strong>다른 청년 적금과 함께 넣을 수 있나요?</strong> — 청년내일저축계좌, 장병내일준비적금, 지자체 통장과는 됩니다(그쪽 규정이 막으면 안 됩니다). 청년도약계좌와는 함께 가질 수 없습니다.</li>
</ul>
<p>청약통장, ISA와 나눠 넣기는 <a href="/guides/youth-3account-combination-2026">청년 3종 조합 글</a>에 있습니다.</p>
<p><em>출처: 금융위원회 <a href="https://www.fsc.go.kr/no010101/88309" target="_blank" rel="noopener noreferrer">2차 결과와 2027년 계획(12월 3일)</a>·<a href="https://www.fsc.go.kr/no010101/88308" target="_blank" rel="noopener noreferrer">2027년 예산</a>·<a href="https://www.fsc.go.kr/no010101/87820" target="_blank" rel="noopener noreferrer">2차 절차와 문답</a>·<a href="https://www.fsc.go.kr/no010101/87106" target="_blank" rel="noopener noreferrer">1차 절차와 문답</a>·<a href="https://www.fsc.go.kr/no010101/87726" target="_blank" rel="noopener noreferrer">도약계좌와 비교</a>·<a href="https://www.fsc.go.kr/no010101/87005" target="_blank" rel="noopener noreferrer">금리</a>·<a href="https://www.fsc.go.kr/no010101/87201" target="_blank" rel="noopener noreferrer">납입을 쉬는 달</a>·<a href="https://www.fsc.go.kr/no010101/87496" target="_blank" rel="noopener noreferrer">1차 결과</a>·<a href="https://www.fsc.go.kr/no010101/83729" target="_blank" rel="noopener noreferrer">도약계좌 기여금</a>·<a href="https://www.fsc.go.kr/no010101/80198" target="_blank" rel="noopener noreferrer">도약계좌 시작</a>, 재정경제부 <a href="https://biz.sbs.co.kr/article/20000354290" target="_blank" rel="noopener noreferrer">2027년 요건표(SBS Biz)</a>, 서민금융진흥원 <a href="https://www.gukjenews.com/news/articleView.html?idxno=3791699" target="_blank" rel="noopener noreferrer">지방 25% 신청(국제뉴스)</a>·<a href="https://www.pinpointnews.co.kr/news/articleView.html?idxno=517196" target="_blank" rel="noopener noreferrer">안내 그림</a>·<a href="https://noti.kinfa.or.kr/" target="_blank" rel="noopener noreferrer">누리집 이용 시간</a>, <a href="https://www.opm.go.kr/opm/news/press-release.do?mode=view&amp;articleNo=164505" target="_blank" rel="noopener noreferrer">국무조정실 청년 적금 개선</a>, <a href="https://portal.kfb.or.kr/compare/receiving_youth_future_2.php" target="_blank" rel="noopener noreferrer">은행연합회 금리 공시</a>, <a href="https://www.kakaobank.com/products/youthFutureSavings" target="_blank" rel="noopener noreferrer">카카오뱅크 상품 안내</a>, <a href="https://www.bok.or.kr/portal/bbs/B0000501/view.do?nttId=11066953&amp;menuNo=201264" target="_blank" rel="noopener noreferrer">한국은행 평균금리</a>, <a href="https://www.mohw.go.kr/menu.es?mid=a10708010900" target="_blank" rel="noopener noreferrer">보건복지부 중위소득</a>, <a href="https://www.law.go.kr/법령/조세특례제한법/(22152,20261222)" target="_blank" rel="noopener noreferrer">2027년 시행 조세특례제한법 제91조의25·제129조의2</a>, <a href="https://www.law.go.kr/법령/조세특례제한법시행령/제93조의11" target="_blank" rel="noopener noreferrer">같은 법 시행령 제93조의8·제93조의11</a> — 2026년 12월 27일 확인</em></p>
`;

export const guideSupplementsYouth2027: Record<string, string> = {
  "youth-jump-account-2026": youthSavingsSupplement,
};
