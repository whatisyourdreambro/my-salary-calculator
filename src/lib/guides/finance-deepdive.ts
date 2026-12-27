// src/lib/guides/finance-deepdive.ts
// 재테크/투자 7편 unique 본문

import { futureSavings, inMan, RATE_TOP, SAVINGS_KINDS, SAVINGS_MONTHLY, switchGain } from "@/lib/guides/youthSavingsFigures2027";

/** 청년미래적금 글의 금액 — "2,055만". 셈과 가정은 youthSavingsFigures2027.ts */
const total = (monthly: number, percent: number, ownRate?: number) => inMan(futureSavings(monthly, percent, ownRate).total);
const gain = (paidMonths: number, percent: number) => inMan(switchGain(500_000, paidMonths, percent));

export const financeGuides = [
 {
 slug: "isa-vs-pension-savings",
 title: "ISA vs 연금저축 vs IRP: 직장인 절세 3대장 완벽 비교",
 description: "비과세 ISA, 세액공제 연금저축·IRP — 직장인이 꼭 알아야 할 절세 계좌 3종의 차이점, 한도, 추천 조합법.",
 category: "투자",
 tags: ["ISA", "연금저축", "IRP", "절세 계좌"],
 level: "중급" as const,
 publishedDate: "2026-04-22", modifiedDate: "2026-10-03",
 views: 0,
 content: `
<p class="lead">"ISA 좋다고 해서 가입했는데 연금저축도 해야 한다고? IRP는 또 뭐야?" — 직장인 절세 계좌 3대장은 각자 역할이 다릅니다. <strong>제대로 이해하면 연 최대 148만원 절세</strong>.</p>

<h2>📊 한눈에 보는 차이</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<table class="w-full text-sm">
<thead><tr><th>구분</th><th>ISA</th><th>연금저축</th><th>IRP</th></tr></thead>
<tbody>
<tr><td>혜택</td><td>비과세 (이자·배당)</td><td>세액공제 13.2~16.5%</td><td>세액공제 13.2~16.5%</td></tr>
<tr><td>연 한도</td><td>2,000만</td><td>600만</td><td>900만 (연금저축 합산)</td></tr>
<tr><td>의무 보유</td><td>3년</td><td>55세까지</td><td>55세까지</td></tr>
<tr><td>인출</td><td>3년 후 자유</td><td>55세 후 연금</td><td>55세 후 연금</td></tr>
<tr><td>운용 가능 상품</td><td>주식·ETF·펀드·예금</td><td>펀드·ETF</td><td>펀드·ETF·예금</td></tr>
</tbody>
</table>
</div>

<h2>💰 ISA — 단기·중기 자금 비과세</h2>
<p>3년 만기 후 비과세 한도 200만(서민형 400만) 이내 이자·배당 비과세. 초과분 9.9% 분리과세. 일반 계좌(15.4%)보다 유리.</p>
<ul>
<li><strong>언제 좋은가?</strong> 결혼·내집 마련·자녀 교육 등 중기 목돈 마련</li>
<li><strong>3년 후 인출 가능</strong>: 자유 입출금</li>
<li><strong>중개형 ISA</strong>가 가장 자유. 신탁형은 한정 상품</li>
</ul>

<h2>💎 연금저축 — 매년 세액공제 핵심</h2>
<p>연 600만 납입 시 5,500 이하 16.5% (99만원), 초과 13.2% (79만원) 세금 환급.</p>
<ul>
<li><strong>55세 후 연금 수령 시</strong>: 3.3~5.5% 저세율</li>
<li><strong>중도 해지</strong>: 기타소득세 16.5% (사실상 환급금 회수)</li>
<li>주식형 ETF, 채권형 펀드 등 운용 가능</li>
</ul>

<h2>🏦 IRP — 직장인 추가 절세</h2>
<p>연금저축 600만에 더해 IRP 추가 300만 = 합계 900만 한도. <strong>연금저축은 한도 차면 IRP로 추가</strong>.</p>
<ul>
<li>퇴직금 운용 계좌 역할</li>
<li>일반 위험자산 투자한도는 적립금의 70%. 법정 요건을 충족한 적격 TDF는 이 한도에서 제외</li>
<li>중도 해지 시 손해 큼</li>
</ul>

<h2>🚀 직장인 추천 조합</h2>
<h3>케이스 A: 연봉 3,000~5,000만 (절세 입문)</h3>
<ol>
<li>ISA 월 50만 (연 600만)</li>
<li>연봉 한도 내 ISA 우선, 여유 있을 때 연금저축 100~200만</li>
</ol>

<h3>케이스 B: 연봉 5,000~8,000만 (균형 절세)</h3>
<ol>
<li>연금저축 600만 풀 납입 (세액공제 최대 99만)</li>
<li>IRP 300만 추가 (공제 40~50만)</li>
<li>여유 자금 ISA 한도 활용</li>
</ol>

<h3>케이스 C: 연봉 8,000만+ (적극 절세)</h3>
<ol>
<li>연금저축 + IRP 합계 900만 풀 납입 (절세 약 119만)</li>
<li>ISA 2,000만 풀 활용</li>
<li>퇴직금 IRP 이전 시 운용 통일</li>
</ol>

<h2>⚠️ 주의사항</h2>
<ul>
<li><strong>ISA 만기 후 미인출</strong>: 만기 연장·해지·연금계좌 전환 등 가능한 절차와 처리기한을 금융회사에 확인해야 함. 만기 후의 과세·자산 처리 방식을 자동 전환으로 단정하지 말 것</li>
<li><strong>연금저축 중도 해지</strong>: 그동안 받은 환급금 + 추가 세금까지 회수당함</li>
<li><strong>IRP 투자한도 확인</strong>: 일반 위험자산은 70% 한도이며, 법정 요건을 충족한 적격 TDF는 한도에서 제외</li>
<li><strong>ISA 손실 시</strong>: 만기에도 손실분은 비과세 의미 없음. 환매 시점 주의</li>
</ul>

<h2>📝 결론</h2>
<p>3대장의 역할은 <strong>ISA(중기)·연금저축(장기)·IRP(추가 절세)</strong>로 명확히 다릅니다. 본인 연봉과 라이프 스테이지에 맞춰 조합하면 매년 100만원대 절세가 가능합니다. 시작이 어렵다면 ISA → 연금저축 → IRP 순서로 단계별 가입을 권장합니다.</p>
<p>본인 연봉의 IRP·연금저축 절세 효과는 <a href="/tools/finance/irp">IRP 세액공제 계산기</a>에서 즉시 확인 가능합니다.</p>
`.trim(),
 },

 {
 // 2026-12-27: 가입이 끝난 청년도약계좌 글을 뒤를 이은 청년미래적금 글로 새로 씀. 주소·분류·태그는 그대로.
 // 도약계좌를 가진 사람의 글은 youth-leap-account-2026 이 맡는다. 긴 표·갈아타기 셈·질문·출처는 supplements-youth-2027.ts(마지막 광고 아래).
 slug: "youth-jump-account-2026",
 // 제목과 요약은 /guides 와 투자 분류 목록의 앞 카드다 — 밀려나는 카드(ISA 제목 336px, 리츠 요약 298px)보다 넓으면 휴대폰에서 그 아래 광고가 24~28px 내려간다
 title: "청년미래적금 3차: 조건, 신청기간, 수령액",
 description: "19~34세, 월 50만원 3년이면 2,055만~2,423만원",
 category: "투자",
 tags: ["청년도약계좌", "청년희망적금", "정부 매칭", "청년 재테크"],
 level: "초급" as const,
 publishedDate: "2026-04-18",
 views: 0,
 content: `
<p class="lead">청년미래적금은 3차부터 소득이 없어도 19~34세면 가입할 수 있습니다. <strong>3차 모집은 2027년 1분기</strong> 예정이고, 2026년 12월 27일까지 신청 날짜는 나오지 않았습니다. 금리가 2026년처럼 연 5%면 월 50만원씩 3년에 일반형은 <strong>${total(500_000, 6)}원</strong>, 우대형은 <strong>${total(500_000, 15)}원</strong>, 지방 중소기업 우대형은 <strong>${total(500_000, 25)}원</strong>입니다.</p>

<h2>청년미래적금 2027년 조건</h2>
<ul>
<li><strong>나이</strong>: 계좌를 여는 날 만 19~34세입니다. 군 복무 기간은 6년까지 나이에서 빼 줍니다. 2년 복무했다면 만 36세까지입니다</li>
<li><strong>소득</strong>: 3차부터 일반형은 소득을 보지 않습니다. 총급여 7,500만원, 가구 중위소득 200% 기준이 없어져 대학생과 무직도 됩니다</li>
<li><strong>넣는 돈</strong>: 월 1천원부터 50만원까지입니다. 못 넣는 달이 있어도 계좌는 그대로입니다</li>
<li><strong>안 되는 사람</strong>: 청년도약계좌가 있는 사람(갈아타기는 아래), 직전 3년 안에 금융소득종합과세 대상(이자·배당 연 2,000만원 초과)이었던 사람</li>
</ul>

<h2>3년 만기 수령액</h2>
<table class="w-full text-sm">
<thead><tr><th scope="col">월 납입</th>${SAVINGS_KINDS.map(({ name, percent }) => `<th scope="col">${name} ${percent}%</th>`).join("")}</tr></thead>
<tbody>
${SAVINGS_MONTHLY.map((monthly) => `<tr><td>${inMan(monthly)}원</td>${SAVINGS_KINDS.map(({ percent }) => `<td>${total(monthly, percent)}</td>`).join("")}</tr>`).join("\n")}
</tbody>
</table>
<p>2026년 모집의 기본금리 연 5%로 셈했고, 떼는 세금은 없습니다. 우대금리를 모두 받아 연 8%면 월 50만원에 차례로 ${SAVINGS_KINDS.map(({ percent }) => `${total(500_000, percent, RATE_TOP)}원`).join(", ")}입니다(금융위원회). 3차 금리는 아직 나오지 않았습니다.</p>

<h2>3차 신청기간과 신청 방법</h2>
<table class="w-full text-sm">
<thead><tr><th scope="col">모집</th><th scope="col">신청</th><th scope="col">계좌 열기</th></tr></thead>
<tbody>
<tr><td>1차</td><td>2026년 6월 22일~7월 3일</td><td>7월 27일~8월 7일</td></tr>
<tr><td>2차</td><td>2026년 10월 7~16일</td><td>11월 16~27일</td></tr>
<tr><td>3차</td><td>2027년 1분기 예정</td><td>발표 전</td></tr>
</tbody>
</table>
<p>은행 앱에서 신청합니다. 2026년에는 선착순이 아니었고, 신청부터 계좌를 열기까지 5~6주가 걸렸습니다. 기간을 놓치면 다음 모집을 기다려야 합니다. 법이 정한 가입 기한은 2028년 말입니다.</p>

<h2>우대형 조건과 확인 방법</h2>
<p>우대형은 3차에서도 소득을 봅니다. 기여금은 15%입니다.</p>
<ul>
<li><strong>중소기업 재직자</strong>: 총급여 3,600만원, 가구 중위소득 150% 이하</li>
<li><strong>중소기업 신규 취업자</strong>(직전 해에 처음 취업): 총급여 6,000만원, 가구 중위소득 200% 이하</li>
<li><strong>소상공인</strong>: 연매출 1억원, 가구 중위소득 150% 이하</li>
</ul>
<p>이 조건에 맞고 서울·인천·경기 밖에서 일하는 중소기업 직원은 25%입니다. 본사가 서울이어도 창원에서 일하면 됩니다.</p>
<p>직장은 고용보험 기록으로, 중소기업인지는 전산 자료로 확인합니다. 전산에 없으면 회사가 발급받은 중소기업확인서를 내야 하고, 발급에는 1주일 넘게 걸립니다.</p>
<p>중소기업 우대형은 만기 한 달 전까지 중소기업에서 29개월 이상 일하고, 이직은 두 번까지여야 합니다. 모자라면 처음부터 6%로 다시 셈합니다.</p>

<h2>이미 가입한 사람의 기여금</h2>
<p>일반형은 6% 그대로입니다. 우대형은 12%에서 15%로, 소득이 높아 기여금이 없던 사람은 6%로 저절로 오릅니다. 우대형 가운데 <strong>지방 중소기업 직원은 2027년 1월 8일까지 직접 신청</strong>해야 25%를 받습니다. 놓치면 15%입니다.</p>
<p><a href="https://fill4young.kinfa.or.kr" target="_blank" rel="noopener noreferrer">청년미래적금 누리집</a>에서 신청합니다. 1월 14일까지는 평일 오전 9시~오후 7시에만 열립니다. 오른 비율은 3월부터 적용하고 전에 넣은 돈의 차액도 줍니다. 차액을 받기 전에 해지하면 못 받습니다.</p>

<h2>청년도약계좌에서 갈아타기</h2>
<p>1차와 2차 때는 나이와 소득이 조건에 맞으면 옮길 수 있었습니다. 3차에도 되는지는 발표되지 않았으니, 공고가 나올 때까지 도약계좌를 해지하지 마세요. 미래적금 계좌를 열기 전에 해지하면 옮길 수 없고, 3년이 안 된 도약계좌는 기여금과 비과세도 잃습니다.</p>
<p>2년 동안 월 50만원씩 넣은 사람으로 셈하면, 옮긴 쪽이 3년 뒤에 일반형은 ${gain(24, 6)}원, 우대형은 ${gain(24, 15)}원 더 많습니다.</p>

<h2>소득이 없을 때, 대학생과 군인</h2>
<ul>
<li><strong>대학생과 무직</strong>: 2차까지는 직전 해 소득이 있어야 했지만, 3차부터는 없어도 됩니다</li>
<li><strong>군인</strong>: 복무 중에도 가입하고, 장병내일준비적금과 함께 넣을 수 있습니다</li>
<li><strong>2026년에 처음 취업한 사람</strong>: 2025년 소득이 없어도 됩니다</li>
<li><strong>총급여 6,000만원 초과</strong>: 3차부터 6%를 받습니다</li>
</ul>

<h2>중도해지하면 잃는 것</h2>
<p>3년을 채우지 못하면 기여금을 받지 못합니다. 이자는 약속한 금리보다 적고, 거기서 세금 15.4%가 빠집니다. 퇴직, 폐업, 3개월 이상 입원, 해외이주 때문이면 기여금과 비과세를 지킵니다.</p>
<p>결혼, 출산, 집 구입은 아직 들어 있지 않습니다. 정부는 이런 사유를 넓히는 방안을 2027년 3월에 내놓을 계획입니다. 은행별 금리, 갈아타기 비교표, 자주 묻는 질문은 아래에 있습니다.</p>
`.trim(),
 },

 {
 slug: "credit-score-up-2026",
 title: "신용점수 950점 만들기: 6개월 만에 70점 올리는 8가지 실전법",
 description: "신용평점 KCB·NICE 차이, 연체 1회의 영향, 카드 이용률, 통신비 납부내역 - 신용점수 끌어올리는 8가지 검증된 방법.",
 category: "기초",
 tags: ["신용점수", "신용평가", "대출 금리", "신용 관리"],
 level: "중급" as const,
 publishedDate: "2026-04-15",
 views: 0,
 content: `
<p class="lead">신용점수 850점 vs 950점 — <strong>같은 1억 대출에 연 1.5%p 금리 차</strong> = 30년 누적 약 4,500만원. 신용점수는 평생 본인 자산입니다. 6개월 안에 70점 올리는 8가지 검증된 방법.</p>

<h2>📊 KCB vs NICE — 두 신용평가사 차이</h2>
<ul>
<li><strong>KCB (코리아크레딧뷰로)</strong>: 카드사·은행 대출 심사 비중 큼</li>
<li><strong>NICE</strong>: 통신사·캐피탈 비중 큼</li>
</ul>
<p>두 점수는 보통 비슷하지만 ±10~30점 차이 가능. 신용 관리는 <strong>두 점수 모두 같이 관리</strong>해야 합니다.</p>

<h2>🚀 8가지 신용점수 끌어올리기</h2>

<h3>1. 신용카드 한도 사용률 30% 이하 유지</h3>
<p>한도 100만 카드를 매월 80만 사용하면 사용률 80% → 점수 하락. 한도 늘리거나 결제일 조정으로 30% 이하 유지.</p>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<p><strong>꿀팁:</strong> 결제일 직전에 카드값 일부 선결제 → 결제일 잔액 0 → 사용률 0%로 신고</p>
</div>

<h3>2. 통신비·공과금 납부내역</h3>
<p>통신비 6개월 납부내역 → KCB·NICE 제출 가점. 도시가스·전기·수도도 가능.</p>

<h3>3. 체크카드 꾸준히 사용</h3>
<p>체크카드는 <strong>월 30만원 이상 6개월</strong> 정도 꾸준히 쓰면 가점을 받을 수 있음.</p>

<h3>4. 단기 카드론·현금서비스 절대 금지</h3>
<p>현금서비스 1회만 써도 -10~30점 즉시 하락. 카드론도 비슷. <strong>현금이 정말 필요하면 마이너스 통장 또는 신용대출 활용</strong>.</p>

<h3>5. 연체 절대 금지 (가장 중요)</h3>
<p>10만원 이상·5영업일 이상 카드 연체 1회 = -50점 안팎, 회복 6개월 이상. 단기연체는 이 기준(10만원 이상·5영업일 이상)부터 신용평가사에 기록됩니다.</p>

<h3>6. 신용카드 1~2개 장기 보유</h3>
<p>카드 너무 많이 만들었다 해지하면 신용 이력 짧아짐 → 점수 하락. 1~2개 카드 5년 이상 유지.</p>

<h3>7. 대출 조회는 점수와 무관</h3>
<p>여러 곳에서 한도·금리만 조회하면 점수는 그대로. 실제 대출이 늘면 하락. 비교는 토스·핀다 이용.</p>

<h3>8. 신용 점수 매월 무료 조회</h3>
<p>토스·뱅크샐러드·KCB·NICE 앱에서 무료. 매월 점검하여 변동 모니터링.</p>

<h2>⏰ 6개월 로드맵</h2>
<ol>
<li><strong>Month 1:</strong> 통신비·공과금 납부내역 제출, 체크카드 사용</li>
<li><strong>Month 2~3:</strong> 카드 한도 사용률 30% 이하 유지, 카드론·현금서비스 청산</li>
<li><strong>Month 4:</strong> 신용평점 점검 (10~30점 상승 예상)</li>
<li><strong>Month 5~6:</strong> 연체 0건 유지, 사용 패턴 안정화</li>
<li><strong>Month 7+:</strong> 70점 이상 상승 가능</li>
</ol>

<h2>⚠️ 신용점수 떨어뜨리는 흔한 실수</h2>
<ul>
<li>카드 사용률 50% 이상 (특히 결제일 직전 잔액 큰 경우)</li>
<li>여러 곳에서 동시 대출 (대출 건수 누적)</li>
<li>신용카드 갑자기 다 해지</li>
<li>휴면 카드 그대로 방치 (도용 위험 + 분실 시 연체)</li>
<li>연체 후 즉시 결제하지 않음 (5일 후부터 신용 기록)</li>
</ul>

<h2>💎 신용점수 950점의 실제 혜택</h2>
<ul>
<li>주택담보대출 최저 금리 적용 (보통 -0.5~1.0%p)</li>
<li>신용대출 한도 +50% 가능</li>
<li>전세대출 우대 금리</li>
<li>카드 발급 거절 거의 없음 (프리미엄 카드 가능)</li>
<li>임대 보증금 저금리 대출</li>
</ul>

<h2>📝 결론</h2>
<p>신용점수는 한 번 떨어지면 회복이 매우 느립니다. <strong>예방이 가장 빠른 길</strong>. 통신비 납부내역·카드 사용률 관리·연체 방지의 3가지만 지켜도 평생 안정적인 신용점수 유지 가능합니다.</p>
<p>대출 한도가 본인 신용점수에 따라 어떻게 달라지는지 확인하려면 <a href="/home-loan">주택담보대출 계산기</a>에서 시뮬할 수 있습니다.</p>
`.trim(),
 },

 {
 slug: "fire-movement-realistic-2026",
 title: "FIRE 운동 현실 분석: 한국에서 진짜 조기은퇴 가능한가?",
 description: "4% 룰의 한국형 적용, 25년 후 생활비 시뮬, FIRE 자산 목표 5억·10억·20억 케이스별 가능성 분석.",
 category: "기초",
 tags: ["FIRE", "조기은퇴", "4% 룰", "은퇴 자산"],
 level: "고급" as const,
 publishedDate: "2026-04-12",
 views: 0,
 content: `
<p class="lead">"40세에 은퇴해서 평생 일 안 하는 삶" — FIRE(Financial Independence, Retire Early) 운동의 환상. 한국에서 진짜 가능할까? <strong>4% 룰의 현실 적용과 5억·10억·20억 자산별 시뮬레이션</strong>.</p>

<h2>📚 4% 룰이란?</h2>
<p>은퇴 자산의 4%를 매년 인출하면 30년 이상 자산이 유지된다는 미국 연구(Trinity Study) 기반. <strong>예: 자산 10억 × 4% = 매년 4,000만 인출 가능</strong>.</p>

<h2>🇰🇷 한국형 4% 룰의 한계</h2>
<ul>
<li><strong>건강보험료 부담</strong>: 직장 떠나면 지역가입자 → 자산 기준 보험료 폭증</li>
<li><strong>주택 가격 상승</strong>: 인플레이션 + 부동산 상승률이 높음</li>
<li><strong>의료비 증가</strong>: 한국 노인 의료비 평균 매년 10%+ 증가</li>
<li><strong>저금리 환경</strong>: 안전자산 수익률 낮음, 위험자산 비중 늘려야</li>
</ul>
<p>이런 이유로 <strong>한국형은 3~3.5% 룰</strong>이 더 안전합니다.</p>

<h2>💰 자산별 FIRE 시뮬레이션</h2>

<h3>케이스 A: 자산 5억 — 부분 FIRE (Side FIRE)</h3>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<p>5억 × 3.5% = 매년 1,750만 인출 → 월 약 145만</p>
<p>부족분은 부업·파트타임으로 충당. 완전 은퇴 X, 일 줄이는 수준.</p>
<p><strong>적합한 라이프:</strong> 월 200만 충분, 자녀 없음, 자가 보유, 도시 거주</p>
</div>

<h3>케이스 B: 자산 10억 — 일반 FIRE</h3>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<p>10억 × 3.5% = 매년 3,500만 인출 → 월 약 290만</p>
<p>일반 직장인 수준의 생활 가능. 자녀 1명 있어도 빠듯.</p>
<p><strong>적합한 라이프:</strong> 월 300만으로 만족, 자가 보유, 자녀 1명 이내</p>
</div>

<h3>케이스 C: 자산 20억 — Fat FIRE</h3>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<p>20억 × 3.5% = 매년 7,000만 인출 → 월 약 580만</p>
<p>여유로운 생활. 해외여행, 자녀 교육비, 의료비 충분.</p>
<p><strong>적합한 라이프:</strong> 자녀 2명, 도시 거주, 해외여행, 외식 많음</p>
</div>

<h2>📈 FIRE 자산 만드는 5단계</h2>

<h3>Step 1. 본인 FIRE 자산 계산</h3>
<p>월 생활비 × 12 ÷ 0.035 = 필요 자산. 예: 월 300만 = 10.3억.</p>

<h3>Step 2. 저축률 50%+ 달성</h3>
<p>연봉 6,000만 → 연 3,000만 저축 → 7% 수익률 → 약 18년 후 10억.</p>

<h3>Step 3. ETF 적립식 투자</h3>
<p>S&P500 또는 KOSPI200 ETF + 채권 30%로 안정적 7~9% 연 수익률 목표.</p>

<h3>Step 4. 부동산 자가</h3>
<p>월세는 큰 비용 누수. FIRE 전 자가 확보 필수. 단, 무리한 대출 X.</p>

<h3>Step 5. 부수입 파이프라인</h3>
<p>은퇴 후에도 작은 부수입(블로그·강의·임대) 만들면 안전 마진. Side FIRE도 좋은 옵션.</p>

<h2>⚠️ FIRE 후 흔한 실패 5가지</h2>
<ul>
<li><strong>인플레이션 과소평가</strong>: 30년 후 물가 2배. 자산도 인플레이션 따라 운용해야</li>
<li><strong>의료비 폭탄</strong>: 60대 후 의료비 급증. 실손보험·암보험 필수</li>
<li><strong>건강보험료 누락</strong>: 자산 기준 보험료 매월 50~100만 가능</li>
<li><strong>장수 리스크</strong>: 95세까지 생존 시 자산 부족 → 더 보수적 인출률(3%)</li>
<li><strong>심리적 어려움</strong>: 일 안 하는 삶의 무료함, 사회적 고립</li>
</ul>

<h2>💡 한국형 FIRE 추천 전략</h2>
<ol>
<li><strong>30대: 저축 + 투자 동시</strong> — 연봉의 50% 저축, ETF 적립</li>
<li><strong>40대: 자산 점검</strong> — 5억 도달 시 Side FIRE 검토</li>
<li><strong>45세 전후: Fat FIRE 도달 가능 여부 결정</strong></li>
<li><strong>은퇴 후: 부수입 + 자산 운용 병행</strong></li>
</ol>

<h2>📝 결론</h2>
<p>FIRE는 가능한 꿈이지만 <strong>한국 환경에서는 미국보다 어렵습니다</strong>. 4% 룰 대신 3~3.5% 룰, 부분 FIRE도 좋은 옵션. 무엇보다 본인이 일 없는 삶에 적응할 수 있는지 심리적 준비가 가장 중요합니다.</p>
<p>본인 FIRE 자산 시뮬은 <a href="/fire-calculator">FIRE 계산기</a>에서 즉시 가능합니다.</p>
`.trim(),
 },

 {
 slug: "etf-portfolio-2026",
 title: "ETF 적립식 포트폴리오: 월 70만으로 10년 1억 만들기",
 description: "S&P500·KOSPI·채권·금 ETF 4종 분산. 월 30~100만 적립 시뮬과 리밸런싱 주기, 위험 수준별 포트폴리오 추천.",
 category: "투자",
 tags: ["ETF 투자", "적립식", "S&P500", "분산 투자", "포트폴리오"],
 level: "중급" as const,
 modifiedDate: "2026-10-03",
 publishedDate: "2026-04-08",
 views: 0,
 content: `
<p class="lead">"개별 주식 분석 자신 없는데, 그렇다고 예금만 하기엔 아쉽다." — ETF 적립식 투자는 직장인에게 가장 효율적인 답입니다. <strong>월 50만 × 10년 = 약 8,700만원(연 7% 수익률 기준)</strong>.</p>

<h2>📊 ETF가 직장인에게 좋은 이유</h2>
<ul>
<li><strong>분산 투자 자동</strong>: 1주 사면 수백 종목에 분산</li>
<li><strong>수수료 저렴</strong>: 펀드 대비 1/3~1/5</li>
<li><strong>실시간 매매</strong>: 주식처럼 자유롭게 매수·매도</li>
<li><strong>적립식 가능</strong>: 매월 같은 금액 자동매수 → 평균 단가 효과</li>
</ul>

<h2>🎯 4종 분산 포트폴리오 — 직장인 추천</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<table class="w-full text-sm">
<thead><tr><th>ETF</th><th>비중 (균형형)</th><th>역할</th></tr></thead>
<tbody>
<tr><td>S&P500 (미국 대형주)</td><td>40%</td><td>장기 성장</td></tr>
<tr><td>KOSPI200 (한국 대형주)</td><td>20%</td><td>한국 경제 노출</td></tr>
<tr><td>국채 ETF (미국·한국)</td><td>30%</td><td>변동성 완화</td></tr>
<tr><td>금 ETF</td><td>10%</td><td>인플레이션 헤지</td></tr>
</tbody>
</table>
</div>

<h2>📈 위험 수준별 포트폴리오</h2>

<h3>안정형 (40대 후반+)</h3>
<ul>
<li>주식 ETF 40% (S&P 25 + KOSPI 15)</li>
<li>채권 ETF 50%</li>
<li>금·현금 10%</li>
</ul>

<h3>균형형 (30~40대)</h3>
<ul>
<li>주식 ETF 60% (S&P 40 + KOSPI 20)</li>
<li>채권 ETF 30%</li>
<li>금 10%</li>
</ul>

<h3>공격형 (20~30대)</h3>
<ul>
<li>주식 ETF 80% (S&P 50 + 나스닥 20 + 신흥국 10)</li>
<li>채권 ETF 15%</li>
<li>금 5%</li>
</ul>

<h2>💰 월 적립액별 10년 시뮬 (연 7% 수익률)</h2>
<div class="bg-card p-6 rounded-xl border border-border shadow-sm">
<ul>
<li>월 30만 → 10년 후 약 5,200만</li>
<li>월 50만 → 약 8,700만</li>
<li>월 70만 → 약 1억 2,200만</li>
<li>월 100만 → 약 1억 7,400만</li>
<li>월 150만 → 약 2억 6,000만</li>
</ul>
</div>

<h2>🚀 적립식 투자 5단계 시작법</h2>

<h3>Step 1. 증권 계좌 개설</h3>
<p>키움·삼성·미래에셋 모바일 앱으로 5분 내 가능. ISA 계좌 동시 개설 권장.</p>

<h3>Step 2. ETF 종목 선정</h3>
<p>한국 상장 미국 ETF 추천 (TIGER 미국S&P500, KODEX 미국S&P500). 환율 영향을 줄이려면 상장 시장뿐 아니라 환헤지 여부도 확인하세요.</p>

<h3>Step 3. 자동 매수 설정</h3>
<p>매월 급여일 다음날 자동 매수 설정. 시장 변동에 흔들리지 않게 자동화.</p>

<h3>Step 4. 6개월 단위 리밸런싱</h3>
<p>특정 자산 비중이 ±5%p 이상 벗어나면 리밸런싱. 예: 주식 60% → 70% 되면 일부 매도하여 채권 매수.</p>

<h3>Step 5. 장기 보유, 단기 매매 X</h3>
<p>10년 이상 보유 원칙. 시장 하락 시 추가 매수 기회로 활용.</p>

<h2>⚠️ 흔한 실수</h2>
<ul>
<li><strong>한 종목 몰빵</strong>: 분산이 핵심. 4종 이상 나누기</li>
<li><strong>시장 타이밍 시도</strong>: 직장인은 시간 부족. 매월 자동 매수가 평균 단가 효과로 더 유리</li>
<li><strong>수수료 무시</strong>: 운용보수 0.5% vs 1.5% 차이 = 30년 후 자산 수십% 차이</li>
<li><strong>일희일비</strong>: 매일 가격 보면 안 됨. 분기 1회 점검 충분</li>
<li><strong>리밸런싱 안 함</strong>: 시간 지나면 균형 깨짐. 6개월~1년 점검 필수</li>
</ul>

<h2>💎 절세 전략</h2>
<ul>
<li><strong>ISA 계좌 활용</strong>: 비과세 한도 200만(서민형 400만)</li>
<li><strong>연금저축·IRP</strong>: ETF 매수 시 세액공제 + 만기 저세율</li>
<li><strong>해외 ETF 양도소득세</strong>: 250만 공제, 22% 분리과세</li>
</ul>

<h2>📝 결론</h2>
<p>ETF 적립식 투자는 직장인에게 가장 시간 효율 좋고 검증된 자산 형성법입니다. <strong>월 50만 × 10년 = 약 8,700만원(연 7%)</strong>이 현실적 목표. 시작이 가장 중요합니다. 오늘 첫 1만원 매수부터 시작하세요.</p>
<p>본인의 적립식 투자 시뮬레이션은 <a href="/tools/finance/compound">복리 계산기</a>에서 가능합니다.</p>
`.trim(),
 },

 {
 slug: "real-estate-vs-stock",
 title: "30대 직장인: 부동산 vs 주식 — 어디에 자산을 둘까?",
 description: "30대 자산 5,000만 기준 부동산(전세·월세·자가) vs 주식·ETF 비교. 10년 시뮬과 리스크 분석.",
 category: "투자",
 tags: ["부동산 투자", "주식 투자", "30대 재테크", "자산 배분"],
 level: "중급" as const,
 publishedDate: "2026-04-04",
 views: 0,
 content: `
<p class="lead">"전세 살면서 주식 모을까, 빚내서 집 살까?" — 30대 직장인의 영원한 고민. 정답은 없지만, 본인 라이프 스테이지와 위험 성향에 따라 답이 달라집니다.</p>

<h2>📊 부동산 vs 주식 — 10년 평균 수익률 비교</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<table class="w-full text-sm">
<thead><tr><th>자산</th><th>10년 연평균</th><th>리스크</th><th>유동성</th></tr></thead>
<tbody>
<tr><td>아파트 (서울)</td><td>5~8% (지역 편차 큼)</td><td>중간 (지역·정책 영향)</td><td>낮음 (매도 어려움)</td></tr>
<tr><td>S&P500 ETF</td><td>9~11%</td><td>중간 (변동성)</td><td>높음 (실시간 매매)</td></tr>
<tr><td>KOSPI200 ETF</td><td>5~7%</td><td>중간</td><td>높음</td></tr>
<tr><td>예금</td><td>2~3%</td><td>낮음</td><td>중간</td></tr>
</tbody>
</table>
</div>

<h2>🏠 부동산(자가)의 진짜 가치</h2>
<p>단순 수익률만 보면 주식이 유리해 보이지만, 부동산은 다른 가치가 있습니다.</p>
<ul>
<li><strong>레버리지 효과</strong>: 5억 아파트를 1.5억 자기자본으로 매수 → 5%만 올라도 자기자본 대비 16% 수익</li>
<li><strong>주거 안정</strong>: 월세·전세 변동 스트레스 없음</li>
<li><strong>강제 저축</strong>: 대출 상환이 강제 저축 효과</li>
<li><strong>1세대 1주택 양도세 비과세</strong>: 12억까지 비과세</li>
<li><strong>인플레이션 헤지</strong>: 부동산은 물가 상승에 자동 따라감</li>
</ul>

<h2>📈 주식·ETF의 강점</h2>
<ul>
<li><strong>높은 수익률</strong>: S&P500 장기 평균 10%</li>
<li><strong>유동성</strong>: 필요 시 바로 매도 가능</li>
<li><strong>분산 투자</strong>: 1만원으로도 글로벌 기업 분산</li>
<li><strong>세금 유리</strong>: ISA·연금저축 활용 시 큰 절세</li>
<li><strong>시간 효율</strong>: 매달 자동매수로 끝</li>
</ul>

<h2>💼 라이프 스테이지별 추천</h2>

<h3>30대 초반 미혼</h3>
<p><strong>주식·ETF 우선</strong>. 자산 1억 이하면 부동산 진입 어려움. 7~10년 ETF 적립으로 자산 빌딩.</p>
<ul>
<li>ETF 70% + 예금/현금 30%</li>
<li>월세 또는 전세대출 활용 (전세대출 이자 < 월세)</li>
<li>3억 모이면 자가 검토</li>
</ul>

<h3>30대 후반 결혼</h3>
<p><strong>부동산 자가 우선</strong>. 결혼·자녀 계획 시 주거 안정성 중요. 자가 + ETF 병행.</p>
<ul>
<li>자가 1채 (대출 비율 50% 이내)</li>
<li>여유 자금 ISA·ETF 적립</li>
<li>전세 살면서 갭투자는 위험</li>
</ul>

<h3>40대 자산 안정화</h3>
<p><strong>분산 투자</strong>. 자가 + 주식 + 채권의 균형.</p>
<ul>
<li>자가 60%</li>
<li>주식·ETF 25%</li>
<li>채권·예금 15%</li>
</ul>

<h2>⚠️ 부동산의 함정</h2>
<ul>
<li><strong>대출 부담</strong>: 5억 대출 30년 시 총 이자 약 3억. 대출 비율 50% 초과 위험</li>
<li><strong>지역 편차</strong>: 서울·수도권 외 지역은 가격 정체 또는 하락</li>
<li><strong>세금 부담</strong>: 취득세, 보유세, 양도세 누적</li>
<li><strong>유동성 부족</strong>: 매도까지 수개월~1년 소요</li>
<li><strong>관리 비용</strong>: 보수, 관리비, 재산세 누적</li>
</ul>

<h2>⚠️ 주식의 함정</h2>
<ul>
<li><strong>심리적 어려움</strong>: 변동성에 흔들려 매도하면 손실 확정</li>
<li><strong>국내 주식 변동성</strong>: 코스피는 미국 대비 수익률 낮음</li>
<li><strong>개별 종목 리스크</strong>: 분산 안 하면 큰 손실 가능</li>
<li><strong>강제 저축 효과 X</strong>: 의지 약하면 저축 실패</li>
</ul>

<h2>💎 추천 조합</h2>
<p>"부동산 vs 주식"이 아니라 <strong>"자가 1채 + ETF 적립"</strong>이 정답입니다.</p>
<ol>
<li>20대 후반 ~ 30대 초: ETF 적립으로 자산 1.5억 이상</li>
<li>30대 중후반: 자가 매수 (대출 50% 이내)</li>
<li>40대: 자가 + ETF 병행. 자녀 교육·노후 자금 분산</li>
</ol>

<h2>📝 결론</h2>
<p>부동산 vs 주식 논쟁은 <strong>이분법이 아니라 라이프 스테이지에 맞춘 비중 조절</strong>입니다. 30대 초반은 주식, 결혼 후는 자가, 40대는 분산 — 단계별로 무게중심을 이동시키세요.</p>
<p>주택담보대출 한도와 월 상환액은 <a href="/home-loan">주택담보대출 계산기</a>에서, ETF 적립 시뮬은 <a href="/tools/finance/compound">복리 계산기</a>에서 확인하세요.</p>
`.trim(),
 },

 {
 slug: "side-income-tax-pipeline",
 title: "월 100만 부수입 만들기 + 세금 처리 완벽 가이드",
 description: "유튜브·블로그·강의·이커머스 등 부수입 100만 만드는 6가지 채널과 세금 신고 의무. 직장인 부업 가능 여부도 정리.",
 // 2026-09-06 전수검사: "재테크" 는 guidesData.categories 에 없는 값이라
 // 카테고리 칩·허브·배지 링크 어디에도 걸리지 않는 고아였다 → 실존 카테고리로 정규화.
 category: "투자",
 tags: ["부수입", "N잡", "월 100만", "사이드 프로젝트"],
 level: "중급" as const,
 publishedDate: "2026-03-30",
 views: 0,
 content: `
<p class="lead">월급 외 추가로 월 100만이 들어오면 인생이 달라집니다. 연 1,200만 = 적금 5%로 5년이면 6,800만. <strong>본업 흔들림 없이 월 100만 부수입 만드는 6가지 채널</strong>과 세금 처리법.</p>

<h2>📋 부업 시작 전 체크</h2>
<ul>
<li><strong>회사 취업규칙 확인</strong>: 일부 기업은 부업 금지. 위반 시 징계 가능</li>
<li><strong>건강보험 영향</strong>: 급여 외 소득 연 2,000만 초과 시 건보료 추가</li>
<li><strong>세금 신고 의무</strong>: 사업소득 생기면 5월 종합소득세 신고</li>
<li><strong>본업 시간·에너지</strong>: 부업 때문에 본업 성과 떨어지면 큰 손실</li>
</ul>

<h2>🚀 6가지 부수입 채널</h2>

<h3>1. 블로그·뉴스레터 (애드센스·제휴 마케팅)</h3>
<p><strong>난이도</strong>: 중간. <strong>도달 시간</strong>: 6~12개월. <strong>월 100만 가능 여부</strong>: 높음</p>
<ul>
<li>구글 애드센스: 일 방문자 5,000명+ 시 월 50~150만</li>
<li>쿠팡 파트너스: 클릭 + 구매 전환 3% 수수료</li>
<li>제휴 마케팅: 토스·카카오페이·핀다 등 건당 1~5만</li>
</ul>

<h3>2. 유튜브·쇼츠</h3>
<p><strong>난이도</strong>: 높음. <strong>도달 시간</strong>: 12~24개월. <strong>월 100만 가능</strong>: 중간</p>
<ul>
<li>구독자 1,000명 + 시청시간 4,000시간 = 광고 수익화</li>
<li>월 100만 = 평균 조회수 50만+</li>
<li>쇼츠는 광고 단가 낮음, 본 채널 활용 핵심</li>
</ul>

<h3>3. 온라인 강의 (인프런·Udemy·클래스101)</h3>
<p><strong>난이도</strong>: 높음. <strong>도달 시간</strong>: 6~12개월. <strong>월 100만 가능</strong>: 높음</p>
<ul>
<li>전문 분야 강의 1편 = 월 30~200만 가능</li>
<li>본업 전문성 활용 가능 (회사 비밀 정보는 X)</li>
<li>플랫폼 수수료 약 30~50%</li>
</ul>

<h3>4. 스마트스토어·쿠팡 윙</h3>
<p><strong>난이도</strong>: 중간. <strong>도달 시간</strong>: 3~6개월. <strong>월 100만 가능</strong>: 매우 높음</p>
<ul>
<li>위탁판매·도매 → 마진 10~30%</li>
<li>매출 1,000만 = 순익 약 200~300만</li>
<li>사업자등록, 부가세 신고</li>
</ul>

<h3>5. 프리랜서 외주</h3>
<p><strong>난이도</strong>: 중간. <strong>도달 시간</strong>: 즉시. <strong>월 100만 가능</strong>: 높음</p>
<ul>
<li>크몽·숨고·라우드소싱 등 플랫폼</li>
<li>주말 10시간 × 시간당 5만 = 월 200만</li>
<li>3.3% 원천징수, 5월 종소세 정산</li>
</ul>

<h3>6. 임대 수입 (오피스텔·자취방)</h3>
<p><strong>난이도</strong>: 자본 필요. <strong>도달 시간</strong>: 즉시 (소유 후). <strong>월 100만 가능</strong>: 자본 따라</p>
<ul>
<li>오피스텔 1억 매수 → 월세 50~70만</li>
<li>자가 일부 셰어하우스 → 월 30~50만</li>
<li>주택임대 2,000만 초과 시 종합과세</li>
</ul>

<h2>💰 부수입 세금 처리</h2>
<div class="bg-secondary/30 p-6 rounded-xl mt-6 border border-primary/10">
<table class="w-full text-sm">
<thead><tr><th>유형</th><th>분류</th><th>신고</th></tr></thead>
<tbody>
<tr><td>블로그 애드센스, 유튜브</td><td>사업소득</td><td>5월 종합소득세 + 부가세</td></tr>
<tr><td>쿠팡 파트너스</td><td>사업소득 (3.3%)</td><td>5월 종합소득세</td></tr>
<tr><td>강의료 (일회성)</td><td>기타소득</td><td>8.8% 원천징수, 분리/종합과세</td></tr>
<tr><td>스마트스토어</td><td>사업소득 + 부가세</td><td>1·7월 부가세 + 5월 종합소득세</td></tr>
<tr><td>임대료 (주택)</td><td>임대소득</td><td>2,000만 이하 분리과세 가능</td></tr>
</tbody>
</table>
</div>

<h2>🎯 추천 시작 순서 (직장인 기준)</h2>
<ol>
<li><strong>3개월차</strong>: 본업 전문성 활용 블로그 시작 (주말 시간 투자)</li>
<li><strong>6개월차</strong>: 콘텐츠 누적 → 애드센스·제휴 마케팅 수익화</li>
<li><strong>12개월차</strong>: 인기 콘텐츠 기반 강의 또는 책 출판</li>
<li><strong>18개월차</strong>: 월 100만 안정화, 본업과 균형 유지</li>
<li><strong>24개월+</strong>: 부수입 200~500만 도달 시 세무 상담 검토</li>
</ol>

<h2>⚠️ 흔한 실수</h2>
<ul>
<li><strong>본업 시간 침해</strong>: 부업 때문에 본업 성과 하락하면 큰 손실</li>
<li><strong>세금 무신고</strong>: 신고는 의무. 가산세 20%</li>
<li><strong>회사 정보 활용</strong>: 회사 데이터·고객 정보 부업 활용은 비밀유지의무 위반</li>
<li><strong>경쟁 업종</strong>: 본업 회사와 경쟁되는 부업은 영업비밀 위반 가능</li>
<li><strong>스마트스토어 부가세 깜빡</strong>: 부가세 신고 안 하면 가산세</li>
</ul>

<h2>📝 결론</h2>
<p>월 100만 부수입은 본업의 1/3 수준이지만 자산 축적에 큰 차이를 만듭니다. 6개월~2년의 누적 시간이 필요하지만 시작이 중요합니다. 본업 안정 + 부수입 다각화의 균형을 잡으세요. 그리고 세금 신고는 절대 미루지 마세요.</p>
<p>부수입에 대한 종합소득세를 미리 시뮬해보려면 <a href="/tools/finance/freelance-tax">프리랜서 종합소득세 계산기</a>를 활용하세요.</p>
`.trim(),
 },
];
