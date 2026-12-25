import { CompanyProfile } from "@/types/company";

export const seedCompanies: CompanyProfile[] = [
 {
 id: "samsung-electronics",
 disclosed: {
 avgSalaryManwon: 15800,
 fiscalYear: "2025",
 avgTenureYears: 13.7,
 source:
 "뉴시스 2026-03-18 '가고싶은 대기업 투톱 SK하이닉스·삼성전자 공식 평균연봉 비교' — 2025년 사업보고서 인용 (등기임원 제외)",
 sourceUrl: "https://www.newsis.com/view/NISX20260317_0003552314",
 note: "전년 1억3,000만원 대비 21.5% 증가. DS·DX 전 사업부문 합산 수치이며, 평균 근속 13.7년도 같은 사업보고서 기준(직원 12만8,881명).",
 },
 name: { ko: "삼성전자", en: "Samsung Electronics" },
 industry: "Semiconductor / Consumer Electronics",
 tier: "conglomerate",
 logo: "🏢",
 description:
 "글로벌 반도체·모바일·가전 리더. DS(반도체) / DX(가전·모바일) 부문 운영, 임직원 약 13만명. 2026년 임금협약 타결(2026-05-27 조합원 투표 가결, 찬성 73.7% — Base-up 4.1% + 성과인상률 평균 2.1%)로 샐러리캡 전면 상향 — CL2 0.76→0.80억, CL3 1.03→1.10억, CL4 (개발 1.22억/비개발 1.20억) → 개발·비개발 통합 1.30억. 2025년 공시 평균 연봉은 약 1억 5,800만원.",
 // 50%는 OPI 상한이다. 2026년분부터 DS부문에는 상한 없는 특별경영성과급이 따로 있다(한국경제 2026-05-21 https://www.hankyung.com/article/2026052102857)
 incentiveCard: { sub: "OPI 기준, DS 특별분 별도" },
 salary: {
 // 2026-12-25: 네 구간을 아래 careerLevels(직급·연차별 표)의 같은 연차 평균으로 맞췄다. 종전 값(신입 5,600만 등)은 같은 쪽의
 // 직급표(CL2 1~2년차 7,200만)와 어긋났고 공시 평균(2025년 1억5,800만, 근속 13.7년)보다 크게 낮았다.
 // 신입 base = 대졸 초임 5,300만(DS, 이데일리 2022-11-18 https://edaily.co.kr/News/Read?mediaCodeNo=257&newsId=02932326632527032).
 // 인센티브 = 2024~2026년에 지급된 OPI·TAI 의 평균(연봉의 약 1/3, 사업부 인원 가중) — 2025년분 OPI 는 MX 50%·DS 47%로 이보다 높다.
 // 신입(1~2년차) = CL2 1~2년차
 entry: {
 base: 53000000,
 incentive: { target: 36, max: 50, avgAmount: 19000000 },
 },
 // 3~5년차 = CL2 3~4년차와 5년차
 junior: {
 base: 63000000,
 incentive: { target: 30, max: 50, avgAmount: 21000000 },
 },
 // 6~10년차 = CL2 6~8년차와 CL3 1~2년차
 senior: {
 base: 80000000,
 incentive: { target: 35, max: 50, avgAmount: 27000000 },
 },
 // 11~15년차 = CL3 3~7년차
 lead: {
 base: 100000000,
 incentive: { target: 40, max: 60, avgAmount: 40000000 },
 },
 // 임원: 합계 7억4,400만원은 2025년 사업보고서 미등기임원 1인평균(989명, 주식으로 받은 보수 포함) — 아래 careerLevels 와 같은 값.
 // 종전 합계 2억원과 RSU 연 5,000만원은 근거가 없고 같은 쪽의 공시 값과 어긋났다(2026-12-25). 기본급 1억5,000만원은 추정, 나머지를 성과급 칸에 둔다.
 executive: {
 base: 150000000,
 incentive: { target: 50, max: 100, avgAmount: 594000000 },
 },
 },
 // ─────────────────────────────────────────────────────────────
 // 삼성전자 CL(Career Level) 세부 직급 — 2026년 임금협약 타결 보도 기준(아주경제 2026-05-21 https://www.ajunews.com/view/20260521081655279, 2026-05-27 조합원 투표 가결로 타결).
 // ⚠️ 샐러리캡 수치는 위 타결 보도의 수치(공개 출처만 — 2026-10-08 운영자 지시):
 //   - CL4: 개발 1.22억 / 비개발 1.20억 → 개발/비개발 통합 1.30억
 //   - CL3: 1.03억 → 1.10억
 //   - CL2: 0.76억 → 0.80억
 // 임금인상률: 기준인상률(Base-up) 4.1% + 성과인상률 평균 2.1% (CL/고과 차등).
 // CL1=고졸/전문대졸, CL2=대졸 사원·대리, CL3=과장·차장·책임, CL4=부장·수석.
 // 진급 연차는 적지 않는다: 직급별 표준체류기간은 2022년에 없어졌고(아이뉴스24 2021-11-29 https://www.inews24.com/view/1427261)
 // 2023년부터는 연차와 관계없이 점수를 채우면 신청한다(머니투데이 2023-01-19 https://v.daum.net/v/20230119151047373). 종전 '9년차·19년차'는 옛 제도다.
 // 영끌(총액)은 base + 평균 OPI(연봉의 25~50%) + TAI(월 기본급의 100% × 2회).
 // ─────────────────────────────────────────────────────────────
 careerLevels: [
 {
 group: "CL1 (고졸·전문대졸 입사)",
 promotionNote: "고졸·전문대졸 신입은 CL1 시작. 점수 충족 시 CL2 진급 가능",
 steps: [
 {
 label: "CL1-1 (1~2년차)",
 description: "고졸·전문대졸 입사 신입~2년차. 생산직·기술직 중심",
 baseManwon: 3800,
 totalManwon: 4800,
 },
 {
 label: "CL1-2 (3~4년차)",
 description: "CL1-1 다음 단계",
 baseManwon: 4200,
 totalManwon: 5400,
 },
 ],
 },
 {
 group: "CL2 (대졸 신입 사원·대리)",
 promotionNote: "대졸 신입 입사 시작점. 2026년 샐러리캡 0.76억 → 0.80억 상향(보도)",
 salaryCapManwon: 8000,
 steps: [
 {
 label: "CL2 (1~2년차)",
 description: "대졸 신입 입사. 보도 초봉 5,300만원 + OPI/TAI",
 baseManwon: 5300,
 totalManwon: 7200,
 },
 {
 label: "CL2 (3~4년차)",
 description: "사원 중반. Base-up 4.1% + 성과인상률 2.1% 누적",
 baseManwon: 6000,
 totalManwon: 8100,
 },
 {
 label: "CL2 (5~6년차)",
 description: "사원 후반~대리 진입. 부서별 직책 책임 증가",
 baseManwon: 6800,
 totalManwon: 9100,
 },
 {
 label: "CL2 (7~8년차)",
 description: "대리. CL3 진급 직전 — 2026 신규 샐러리캡 0.80억 도달",
 baseManwon: 8000,
 totalManwon: 10500,
 isCapReached: true,
 },
 ],
 },
 {
 group: "CL3 (과장·차장·책임)",
 promotionNote: "2026년 샐러리캡 1.03억 → 1.10억 상향(보도)",
 salaryCapManwon: 11000,
 steps: [
 {
 label: "CL3 (1~2년차)",
 description: "과장 진급 직후. base 상승 + OPI 비중 증가",
 baseManwon: 8500,
 totalManwon: 11800,
 },
 {
 label: "CL3 (3~4년차)",
 description: "과장 중반. 책임자 직책 수당 가능",
 baseManwon: 9300,
 totalManwon: 13000,
 },
 {
 label: "CL3 (5~6년차)",
 description: "책임/차장 진입. 사업부 핵심 인력",
 baseManwon: 10200,
 totalManwon: 14200,
 },
 {
 label: "CL3 (7~8년차)",
 description: "차장 후반. CL4 진급 임박 — 2026 신규 샐러리캡 1.10억 도달",
 baseManwon: 11000,
 totalManwon: 15500,
 isCapReached: true,
 },
 ],
 },
 {
 group: "CL4 (부장·수석)",
 promotionNote: "2026년 샐러리캡 (개발 1.22억/비개발 1.20억) → 개발/비개발 통합 1.30억 상향(보도)",
 salaryCapManwon: 13000,
 steps: [
 {
 label: "CL4 (1~2년차)",
 description: "부장 진급 직후",
 baseManwon: 11200,
 totalManwon: 16800,
 },
 {
 label: "CL4 (3~4년차)",
 description: "부장 중반. 직책 책임·팀장 보임 시 추가 수당",
 baseManwon: 12100,
 totalManwon: 18000,
 },
 {
 label: "CL4 (5년차+)",
 description: "수석부장. 2026 신규 샐러리캡 1.30억 도달",
 baseManwon: 13000,
 totalManwon: 19500,
 isCapReached: true,
 },
 ],
 },
 {
 group: "임원 (연구위원·상무 이상)",
 // 2025년 사업보고서(DART 2026-03-10 제출 https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260310002820) '미등기임원 보수 현황':
 // 989명, 1인평균 744백만원(평균 재직 947명 기준). 종전 세 줄(상무·전무·사장)은 근거 없는 추정이었고 전무 직급은
 // 2021-11-29 인사제도 개편에서 부사장으로 합쳐졌다(아이뉴스24 https://www.inews24.com/view/1427261).
 // 임원 비율: 위 사업보고서의 미등기임원 989명 ÷ 직원 12만8,881명 = 0.77% (한국CXO연구소 2026-10-19 집계로도 2026년 6월 말 1,108명 ÷ 12만9,200명 = 0.86%)
 promotionNote: "직원 대비 임원 비율 약 0.8%",
 steps: [
 {
 label: "미등기임원 (평균)",
 description: "2025년 사업보고서 기준 989명 평균",
 totalManwon: 74400,
 },
 ],
 },
 ],
 workLife: {
 weeklyHours: { contract: 40, real: 48 },
 remoteWork: { policy: "office", description: "원칙적 출근, 선택근무 105,038명(2025년)" },
 vacation: { days: 15, usageRate: 85 },
 },
 culture: {
 score: 8.0,
 keywords: ["성과주의", "체계적", "대기업", "OPI/TAI", "DS·DX사업부", "글로벌커리어", "CL샐러리캡"],
 pros: [
 "2026 임금협약 — Base-up 4.1% + 성과인상률 평균 2.1%(CL·고과 차등)",
 "샐러리캡 전면 상향 — CL2 0.80억 / CL3 1.10억 / CL4 1.30억(개발·비개발 통합)",
 "OPI 성과급(연봉의 최대 50%) + TAI(월 기본급 최대 100% 연 2회)",
 "자녀출산경조금 대폭 상향 — 첫째 100만 / 둘째 200만 / 셋째이상 500만(2026 신규)",
 "사내 주택대부 제도 신설(2026) — 무주택 조합원 주거안정 지원",
 "사내 식당 3끼 무료 + 사내 병원/약국 + 가족 의료비 + 자녀 학자금",
 ],
 cons: [
 "직급별 연봉 샐러리캡(상한) 존재 — 동일 CL에서 base 인상폭 제한",
 "상한에 걸리면 기본 연봉이 묶이고 인상분은 일시금(IT조선 2026-12-10)",
 "반도체 다운사이클·DS 사업부 적자 시 OPI 0%(2023년분)",
 "지방 사업장(구미·광주·온양) 근무 가능",
 "DS 사업부 강도(야간/교대 비중), 부서 바이 부서(부바부) 편차",
 ],
 },
 // 2026-12-25: 항목마다 붙어 있던 '연 N만원 가치'(합계 8,760만원)는 근거가 없어 뺐다. 복지 내용은 삼성 채용 홈페이지(DS https://www.samsungcareers.com/subsid/detail/C10CAH ·
 // DX https://www.samsungcareers.com/subsid/detail/C10CAA), 주택대부는 뉴시스 2026-10-22 https://v.daum.net/v/20261022060143135 · 뉴스1 2026-07-05, 자사주 선택은 한국경제 2026-01-12
 // https://www.hankyung.com/article/2026011259097 , 육아휴직·선택근무는 2025년 사업보고서에서 확인했다. DART 주주 현황에 우리사주조합 보유분이 없어 '우리사주조합' 항목은 지웠다.
 benefits: [
 { category: "financial", title: "OPI (성과인센티브)", description: "연 1회(1월). 목표를 넘긴 이익의 20% 안에서 연봉의 최대 50%. DS부문은 2023년분 0%, 2025년분 47%." },
 { category: "financial", title: "TAI (목표달성장려금)", description: "연 2회(상/하반기), 월 기본급의 최대 100%. OPI보다 변동성 낮음." },
 { category: "financial", title: "성과인상률", description: "기준 Base-up 4.1% 외 성과인상률 평균 2.1%를 CL/고과 차등 적용 — 합산 약 6.2%" },
 { category: "financial", title: "사내 주택대부 (2026 신규)", description: "무주택 직원에게 연 1.5%로 최대 5억원(2026년 9월 신청 시작, 뉴시스 2026-10-22). 수도권·광역시는 85㎡ 이하" },
 { category: "financial", title: "OPI 자사주 선택", description: "OPI의 최대 50%를 자사주로 받으면 15%를 주식으로 추가(2026년)" },
 { category: "family", title: "자녀출산경조금 (2026 상향)", description: "첫째 30→100만 / 둘째 50→200만 / 셋째이상 100→500만으로 대폭 상향" },
 { category: "family", title: "자녀 학자금", description: "유치원~대학교 학자금 지원" },
 { category: "family", title: "출산·육아 휴직", description: "2025년 육아휴직 사용률 여성 95.5%, 남성 14.4%" },
 { category: "health", title: "사내 병원/약국 + 가족 의료비", description: "임직원 및 가족 의료비 지원, DX부문은 배우자까지 건강검진" },
 { category: "lifestyle", title: "삼시세끼 무료", description: "아침·점심·저녁 사내식당 무료 제공" },
 { category: "lifestyle", title: "휴양소 지원", description: "전국 휴양소를 법인 회원가로 이용" },
 { category: "lifestyle", title: "변형교대 휴일근무 보상 개선 (2026 신규)", description: "변형교대 지정근무일 휴일근로 시 통상시급 4시간분 추가 지급" },
 { category: "growth", title: "글로벌 MBA·박사 파견", description: "국내외 석·박사 과정 파견, 해외 MBA 지원(선발)" },
 { category: "growth", title: "지역전문가", description: "최대 2년 해외에 파견해 언어와 문화를 배우는 제도(선발)" },
 ],
 lastUpdated: "2026-12-25",
 },
 {
 id: "sk-hynix",
 disclosed: {
 avgSalaryManwon: 18500,
 fiscalYear: "2025",
 avgTenureYears: 13.4,
 source:
 "뉴시스 2026-03-18 — 2025년 사업보고서 인용 (아이뉴스24 2026-03 보도 동일 수치)",
 sourceUrl: "https://www.newsis.com/view/NISX20260317_0003552314",
 note: "전년 대비 50%대 급증한 역대 최고치. HBM 호황 성과급 반영으로 삼성전자를 역전. 직원 수 3만4,549명.",
 },
 name: { ko: "SK하이닉스", en: "SK Hynix" },
 industry: "Semiconductor",
 tier: "conglomerate",
 logo: "💾",
 description: "글로벌 메모리 반도체 2위, AI 반도체(HBM) 선두주자.",
 // 비교 페이지 '인센티브 구조' 문단이 이 회사 타깃·최대 % 앞에 '연봉'을 쓴다(CompanyProfile.incentiveBasis, 운영자 2026-11-22).
 incentiveBasis: "연봉",
 // incentive.target·max 는 연봉 대비 %다 — 여기 base(5,300만 등)는 PS·PI 를 뺀 연 고정급(연봉)이고 회사 카드도
 // '연봉 대비 비율'로 적는다. 종전 max 50 은 PS 옛 상한(월 기본급의 1,000% = 연봉의 최대 50% 가량, 이투데이 2023-02-01
 // https://www.etoday.co.kr/news/view/2217429)이었다. 노사가 2025년 9월 이 상한을 폐지했다(파이낸셜뉴스 2025-09-01
 // https://www.fnnews.com/news/202509011824310367 — 기본급의 최대 1000%·연봉의 최대 50% 상한 폐지, 영업이익 10% 재원;
 // 한국경제 2025-09-04 https://www.hankyung.com/article/202509041955g — 대의원 투표 찬성 95.4% 가결).
 // 2025년분 PS 는 2,964%로 책정돼 연봉 1억원 직원이 1억4,820만원(연봉의 약 148%)을 받았다(뉴시스 2026-02-04
 // https://www.newsis.com/view/NISX20260204_0003502924). 그래서 신입~리드 max 150 (운영자 결정 2026-11-22 '예, 허용',
 // 질문 1 한 줄 규칙). target 50·임원 행은 그대로. 출처 2026-11-22 다시 읽음.
 // 2026-12-25: 상한이 없으니 회사 카드와 비교 3쪽은 '최대 150%' 대신 '상한 없음'으로 적는다(카드 아래 줄 '2025년분 연봉의 148%').
 incentiveCard: { value: "상한 없음", sub: "2025년분 연봉의 148%" },
 // 2026-12-25: 인센티브를 2024~2026년에 지급된 PS·PI 평균(연봉의 약 88%)으로 다시 잡았다. 월 기본급 = 연봉의 1/20.
 //   PS 2023년분 없음(머니투데이 2024-01-25 https://www.mt.co.kr/industry/2024/01/25/2024012315000918628) · 2024년분 1,500%(헤럴드경제
 //   https://biz.heraldcorp.com/article/10405080) · 2025년분 2,964% → 평균 1,488%. PI 여섯 번(50%·150%·150%·150%·150%·150%) → 해마다 267%.
 //   (1,488 + 267) ÷ 20 = 87.7%. 복지 칸의 PS 4,000만원 = 신입 연봉 5,400만 × 1,488 ÷ 2,000. base 는 학사 2025년 입사자 5,406만(스트레이트뉴스 2026-10-23)과, 성과급이 거의 없던 2024년 공시 평균
 //   1억1,700만에서 되짚은 13년차 약 1억에 맞췄다. 종전 base(리드 1억3,500만)는 그보다 높고 신입 인센티브(2,800만)는 낮았다.
 salary: {
 entry: {
 base: 54000000,
 incentive: { target: 50, max: 150, avgAmount: 46000000 },
 },
 junior: {
 base: 65000000,
 incentive: { target: 50, max: 150, avgAmount: 57000000 },
 },
 senior: {
 base: 85000000,
 incentive: { target: 50, max: 150, avgAmount: 74500000 },
 },
 lead: {
 base: 100000000,
 incentive: { target: 50, max: 150, avgAmount: 87000000 },
 },
 // 임원 합계 9억200만원 = 2025년 사업보고서 미등기임원 1인평균(203명, rcpNo=20260317000635). 기본급은 추정, 나머지를 성과급 칸에 둔다(2026-12-25 두 번째 확인 — 삼성전자만 공시값이라 두 회사 순서가 뒤집혀 있었다)
 executive: {
 base: 260000000,
 incentive: { target: 50, max: 50, avgAmount: 642000000 },
 },
 },
 // ─────────────────────────────────────────────────────────────
 // SK하이닉스 CL 직급 체계 — 공개 자료 추정. 2026-12-25 에 총액을 base × 1.877(위 salary 의 3년 평균 성과급)로 다시 계산했다.
 // 직급 호칭은 TL(테크니컬 리더)로 통일. 기술사무직: CL2(사원)/CL3(대리)/CL4(과장·차장)/CL5(부장).
 // 기본 연봉은 보도된 직급별 연봉(성과급 전)이다: 사원급 6,500만 · 대리급 8,500만 · 과장·차장급 1억 · 부장급 1억3,000만원 — 조선비즈 2026-04-29 https://v.daum.net/v/20260429060236052 .
 //   같은 기사는 2025년분 성과급까지 더한 총소득을 대리급 2억·부장급 3억원으로 추산했다. 직급 이름(CL2~CL5): 지디넷코리아 2023-08-30 https://v.daum.net/v/20230830185419461 .
 //   공시와도 맞는다: 2025년 1인 평균 1억8,500만원 ÷ (1 + 그해 지급된 PS·PI 약 90%) = 약 9,700만원(근속 13.4년, 과장·차장급 1억원). 종전 대리 6,700만·부장 1억500만원은 이보다 20%쯤 낮았다.
 // ─────────────────────────────────────────────────────────────
 careerLevels: [
 {
 group: "CL2 (사원·신입)",
 promotionNote: "대졸 기술사무직 신입 시작점(호칭 TL 통일). PS·성과급에 따라 영끌 변동 큼.",
 steps: [
 {
 label: "CL2 (1~2년차)",
 description: "대졸 신입. 2025년 학사 초임 연 5,406만원(보도)",
 baseManwon: 5400,
 totalManwon: 10000,
 },
 {
 label: "CL2 (3~5년차)",
 description: "사원급 (보도)",
 baseManwon: 6500,
 totalManwon: 12200,
 },
 ],
 },
 {
 group: "CL3 (대리)",
 promotionNote: "영끌은 2024~2026년 지급 PS·PI 평균(연봉의 88%)을 더한 추정.",
 steps: [
 {
 label: "CL3 (대리)",
 description: "대리급 (보도)",
 baseManwon: 8500,
 totalManwon: 15950,
 },
 ],
 },
 {
 group: "CL4 (과장·차장)",
 promotionNote: "2026년만 보면 PS 2,964%로 더 많다.",
 steps: [
 {
 label: "CL4 (과장·차장)",
 description: "과장·차장급 (보도)",
 baseManwon: 10000,
 totalManwon: 18750,
 },
 ],
 },
 {
 group: "CL5 (부장·수석)",
 promotionNote: "적자였던 2023년분 PS는 없었다.",
 steps: [
 {
 label: "CL5 (부장)",
 description: "부장급 (보도)",
 baseManwon: 13000,
 totalManwon: 24400,
 },
 ],
 },
 ],
 workLife: {
 weeklyHours: { contract: 40, real: 46 },
 // 2025년 사업보고서 유연근무 현황: 직원 3만4,549명 중 선택근무 20,923명, 원격근무 53명(https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260317000635).
 // 종전 '혼합형·주 1일'은 근거가 없었다(2026-12-25).
 remoteWork: { policy: "office", description: "선택근무 20,923명(2025년)" },
 vacation: { days: 15, usageRate: 90 },
 },
 culture: {
 score: 8.5,
 keywords: ["선택근무", "성과공유", "해피프라이데이"],
 pros: ["해피프라이데이(월 1회 휴무)", "높은 성과급", "평균 근속 13.4년"],
 cons: ["이천/청주 근무", "반도체 사이클에 따른 성과급 변동"],
 },
 benefits: [
 // 해피프라이데이에 붙어 있던 '연 500만원'은 근거가 없어 뺐다. PS 금액은 위 salary 주석의 3년 평균 계산이다. 난임 시술 회당 50만원: 이데일리 2024-04-26
 // https://www.edaily.co.kr/News/Read?newsId=02555126638860056&mediaCodeNo=257
 { category: "lifestyle", title: "해피프라이데이", description: "월 1회 금요일 휴무" },
 { category: "financial", title: "PS (초과이익분배금)", description: "영업이익의 10% 재원, 상한 없음", value: 40000000 },
 { category: "family", title: "난임 시술 지원", description: "회당 50만원, 횟수 제한 없이", value: 0 },
 ],
 lastUpdated: "2026-12-25",
 },
 {
 id: "naver",
 disclosed: {
 avgSalaryManwon: 14600,
 fiscalYear: "2025",
 avgTenureYears: 7.7,
 source:
 "DART NAVER 사업보고서(2025.12) 직원 등 현황, 2026-03-13 제출 (겟뉴스 2026-03 보도 교차 확인)",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260313001021",
 note: "직원 5,047명. 1인 평균 급여 1억4,600만원은 스톡옵션 행사차익 포함 값(제외 시 1억4,300만원). 남 1억6,000만/여 1억2,600만원.",
 },
 name: { ko: "네이버", en: "NAVER" },
 industry: "IT / Internet",
 tier: "unicorn",
 logo: "💚",
 description: "대한민국 대표 검색 포털 및 테크 기업.",
 salary: {
 entry: {
 base: 55000000,
 incentive: { target: 15, max: 30, avgAmount: 8000000 },
 stock: { type: "RSU", amount: 10000000, vesting: "3 years" },
 },
 junior: {
 base: 75000000,
 incentive: { target: 20, max: 40, avgAmount: 15000000 },
 stock: { type: "RSU", amount: 20000000, vesting: "3 years" },
 },
 senior: {
 base: 105000000,
 incentive: { target: 25, max: 50, avgAmount: 25000000 },
 stock: { type: "RSU", amount: 40000000, vesting: "3 years" },
 },
 lead: {
 base: 150000000,
 incentive: { target: 30, max: 60, avgAmount: 45000000 },
 stock: { type: "RSU", amount: 80000000, vesting: "3 years" },
 },
 // 임원: 합계 5억3,900만원은 2025년 사업보고서 미등기임원 1인평균(DART 2026-03) — 아래 careerLevels 와 같은 값(2026-12-25, 종전 4억5,000만원은 근거 없음).
 // 기본급 3억원은 추정이고 나머지를 성과급 칸에 둔다.
 executive: {
 base: 300000000,
 incentive: { target: 50, max: 100, avgAmount: 239000000 },
 },
 },
 // 직급별 연봉 — 사업보고서 공시(2025)·잡코리아 집계 초봉 보도·데이터뉴스(임원) 기반. 추정 창작 금지.
 careerLevels: [
 {
 group: "리더-팀원 2단계 (2014년 직급 폐지)",
 promotionNote:
 "네이버는 2014년 직급을 폐지하고 '리더-팀원' 2단계 체계 운영(비즈워치 2020-11). 2021년부터 기술직군에 5단계 비공개 '레벨' 제도가 있으나 레벨별 연봉은 비공개. 성과 평가에 따라 최대 연봉의 50% 성과급(아시아경제 2025-08).",
 steps: [
 {
 label: "팀원 (신입·공채 초봉)",
 description:
 "1년차. 공채 초봉 5,250만원 — 잡코리아 집계 기준(남도일보 2024-03 보도 인용). 2021년 IT업계 개발직군 초임 5,000만원 공식화 흐름(한경매거진 2021-02)",
 totalManwon: 5250,
 },
 {
 label: "팀원 (전사 평균)",
 description:
 "평균 근속 7년8개월. 2025년 사업보고서(2026-03 공시) 기준 직원 평균 1억4,600만원, 전년 대비 약 1,700만원 증가(게트뉴스 2026-03). 2024년 기준 1억2,900만원(머니투데이 2025-03)",
 totalManwon: 14600,
 },
 {
 label: "미등기임원 (舊 책임리더급)",
 description:
 "임원. 2025년 사업보고서 기준 미등기임원 평균 5억3,900만원 — 직원 평균의 3.7배(DART 2026-03). 책임리더(비등기임원)는 2019-03 도입 후 2024-04 폐지, 현재 C레벨-부문장(임원)-리더 체계(이데일리 2024-04)",
 totalManwon: 53900,
 },
 ],
 },
 ],
 workLife: {
 weeklyHours: { contract: 40, real: 42 },
 remoteWork: { policy: "hybrid", description: "원격(R)·주 3일 출근(O) 중 선택" },
 vacation: { days: 20, usageRate: 95 },
 },
 culture: {
 score: 9.0,
 keywords: ["자율", "수평", "기술중심", "워라밸"],
 pros: ["자율 근무(재택 선택)", "눈치 안 보는 휴가", "뛰어난 동료"],
 cons: ["성과 압박", "개인주의 성향", "정체된 연봉 상승률"],
 },
 benefits: [
 { category: "growth", title: "업무 기기 지원", description: "최고사양 맥북/노트북 및 장비 지원", value: 3000000 },
 // 스톡그랜트(전 직원 연 1천만원 상당 자사주, 2021-04 도입)는 2023-05 임협에서 2026년까지 2년 연장됐다가(아이뉴스24 2023-05-18
 // https://www.inews24.com/view/1595647, 2024-07 지급 전자신문 https://www.etnews.com/20240701000387) 2025년 임단협
 // 잠정합의에서 종료됐다(EBN 2025-04-01 https://www.ebn.co.kr/news/articleView.html?idxno=1657605, 디지털데일리 같은 날).
 // 지금 받는 복지가 아니므로 value 0(연 가치 줄 숨김) — N2-data-07 3번, 운영자 승인 2026-11-18. 패키지 문구 2021~23년은
 // 2024년 지급 보도와 어긋나 쓰지 않고, 종전보다 좁은 문구로 바꿨다.
 { category: "financial", title: "스톡그랜트", description: "자사주 지급, 2025년 종료", value: 0 },
 { category: "lifestyle", title: "커넥티드 워크", description: "원격 근무 지원금", value: 1800000 },
 ],
 lastUpdated: "2026-12-25",
 },
 // 4. Kakao
 {
 id: "kakao",
 disclosed: {
 avgSalaryManwon: 10900,
 fiscalYear: "2025",
 avgTenureYears: 6.25,
 source:
 "DART 카카오 사업보고서(2025.12) 직원 등 현황, 2026-03-18 제출 (뉴시스 2026-03-18 보도 교차 확인)",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001423",
 note: "직원 3,922명, 평균 근속 6년 3개월. 남 1억2,200만/여 9,200만원. 전년 대비 +700만원.",
 },
 name: { ko: "카카오", en: "Kakao" },
 industry: "IT/Platform",
 tier: "conglomerate",
 logo: "🟡",
 description: "국민 메신저 카카오톡을 기반으로 한 대한민국 대표 모바일 생활 플랫폼 기업입니다.",
 salary: {
 entry: { base: 55000000, incentive: { target: 15, max: 30, avgAmount: 8000000 }, stock: { type: "RSU", amount: 10000000, vesting: "4 years" }, signOn: 0 },
 junior: { base: 65000000, incentive: { target: 15, max: 30, avgAmount: 10000000 }, stock: { type: "RSU", amount: 15000000, vesting: "4 years" } },
 senior: { base: 90000000, incentive: { target: 20, max: 40, avgAmount: 18000000 }, stock: { type: "RSU", amount: 30000000, vesting: "4 years" } },
 lead: { base: 130000000, incentive: { target: 25, max: 50, avgAmount: 30000000 }, stock: { type: "RSU", amount: 50000000, vesting: "4 years" } },
 // 임원: 합계 4억3,700만원은 2025년 사업보고서 미등기임원 53명 1인평균(주식으로 받은 보수 포함) — 아래 careerLevels 와 같은 값(2026-12-25, 종전 3억5,000만원과 RSU 1억원은 근거 없음).
 // 기본급 2억5,000만원은 추정이고 나머지를 성과급 칸에 둔다.
 executive: { base: 250000000, incentive: { target: 50, max: 100, avgAmount: 187000000 } },
 },
 // 직급별 연봉 — 2025년 사업보고서 공시(새턴경제 2026-06)·머니투데이 2025-03 기반. 추정 창작 금지.
 // 신입 초봉은 비공시·개별 협상제이고 채용 플랫폼 추정치는 공시 평균과 괴리가 커 수치 미기재
 // (권위 출처 확보 시 갱신).
 careerLevels: [
 {
 group: "크루 단일 체계 (직급·직위 없음)",
 promotionNote:
 "카카오는 직급·직위 없이 전 임직원이 영어이름 호칭의 '크루'로 근무(이데일리 보도). 초봉은 비공시·입사 시 개별 협상제. 임직원 보상 격차는 2026-06 카카오 창사 첫 파업의 배경으로 보도(허프포스트코리아 2026-06).",
 steps: [
 {
 label: "크루 (전사 평균)",
 description:
 "평균 근속 6년3개월. 2025년 사업보고서 기준 직원 3,922명 평균 1억900만원(남 1억2,200만/여 9,200만 — 새턴경제 2026-06). 2024년 기준 1억200만원(머니투데이 2025-03)",
 totalManwon: 10900,
 },
 {
 label: "미등기임원",
 description:
 "임원. 2025년 사업보고서 기준 미등기임원 53명 평균 4억3,700만원(스톡옵션 행사차익 제외 시 4억1,700만원) — 직원 평균의 약 4배(새턴경제 2026-06)",
 totalManwon: 43700,
 },
 {
 label: "등기이사",
 description:
 "경영진. 2025년 사업보고서 기준 등기이사 3명 평균 보수 8억6,700만원. 정신아 대표 보수총액 13억6,100만원(새턴경제 2026-06)",
 totalManwon: 86700,
 },
 ],
 },
 ],
 workLife: {
 weeklyHours: { contract: 40, real: 42 },
 vacation: { days: 25, usageRate: 95 },
 remoteWork: { policy: "hybrid", description: "주 1회 재택(2025년 1월부터), 선택근무" },
 },
 benefits: [
 { category: "health", title: "안식휴가", description: "3년 근속 시 1개월 유급 휴가", value: 5000000 },
 { category: "financial", title: "대출 지원", description: "최대 1.5억 대출 이자 지원", value: 4000000 },
 { category: "lifestyle", title: "복지포인트", description: "연 360만원 지급", value: 3600000 },
 ],
 culture: {
 score: 8.5,
 keywords: ["자율", "수평", "영어이름"],
 pros: ["자유로운 연차 사용", "3년마다 돌아오는 안식휴가", "수평적인 소통 문화"],
 cons: ["잦은 조직 개편", "부서바부서(케바케) 심함"],
 },
 lastUpdated: "2026-12-25",
 },
 // 5. Coupang
 {
 id: "coupang",
 name: { ko: "쿠팡", en: "Coupang" },
 industry: "E-commerce",
 tier: "unicorn",
 logo: "🚀",
 description: "로켓배송으로 쇼핑의 상식을 깬 글로벌 이커머스 기업입니다.",
 salary: {
 entry: { base: 60000000, incentive: { target: 0, max: 0, avgAmount: 0 }, stock: { type: "RSU", amount: 0, vesting: "4 years" }, signOn: 0 },
 junior: { base: 80000000, incentive: { target: 0, max: 0, avgAmount: 0 }, stock: { type: "RSU", amount: 0, vesting: "4 years" } },
 senior: { base: 120000000, incentive: { target: 0, max: 0, avgAmount: 0 }, stock: { type: "RSU", amount: 0, vesting: "4 years" } },
 lead: { base: 180000000, incentive: { target: 0, max: 0, avgAmount: 0 }, stock: { type: "RSU", amount: 0, vesting: "4 years" } },
 executive: { base: 350000000, incentive: { target: 0, max: 0, avgAmount: 0 }, stock: { type: "RSU", amount: 0, vesting: "4 years" } },
 },
 workLife: {
 weeklyHours: { contract: 40, real: 45 },
 vacation: { days: 15, usageRate: 80 },
 remoteWork: { policy: "hybrid", description: "주 1~2회 재택 (직군별 상이)" },
 },
 benefits: [
 { category: "lifestyle", title: "쿠팡캐시", description: "쿠팡캐시 지급", value: 1000000 },
 { category: "financial", title: "단체상해보험", description: "본인 및 가족 의료비 지원", value: 1000000 },
 ],
 culture: {
 score: 7.8,
 keywords: ["치열함", "데이터", "글로벌"],
 pros: ["높은 연봉", "글로벌 인재와 협업 기회", "빠른 성장 속도"],
 cons: ["높은 업무 강도", "성과 압박", "외국계 특유의 냉정함"],
 },
 lastUpdated: "2025-11-23",
 },
 // 6. Viva Republica (Toss)
 // 2026-08-30 중복 정본화: krCompanies_Batch28의 toss-viva(동일 회사)를 이 항목으로
 // 병합·제거 — 급여(성과급 포함)·워라밸은 toss-viva의 최신값, 스톡·사이닝은 기존값 유지.
 // /salary-db/toss-viva → /salary-db/toss 308 (next.config redirects)
 {
 id: "toss",
 name: { ko: "토스(비바리퍼블리카)", en: "Toss (Viva Republica)" },
 industry: "Fintech",
 tier: "unicorn",
 logo: "🔵",
 description: "국내 1위 핀테크 유니콘. 간편송금·토스뱅크·토스증권·토스인슈어런스 금융 슈퍼앱. 기업가치 10조원+.",
 salary: {
 entry: { base: 65000000, incentive: { target: 25, max: 50, avgAmount: 18000000 }, stock: { type: "Option", amount: 100000000, vesting: "4 years" }, signOn: 20000000 },
 junior: { base: 81000000, incentive: { target: 25, max: 50, avgAmount: 24000000 }, stock: { type: "Option", amount: 100000000, vesting: "4 years" } },
 senior: { base: 130000000, incentive: { target: 30, max: 60, avgAmount: 45000000 }, stock: { type: "Option", amount: 200000000, vesting: "4 years" } },
 lead: { base: 163000000, incentive: { target: 35, max: 70, avgAmount: 65000000 }, stock: { type: "Option", amount: 300000000, vesting: "4 years" } },
 executive: { base: 290000000, incentive: { target: 40, max: 80, avgAmount: 135000000 }, stock: { type: "Option", amount: 500000000, vesting: "4 years" } },
 },
 workLife: {
 weeklyHours: { contract: 40, real: 50 },
 vacation: { days: 18, usageRate: 78 },
 remoteWork: { policy: "hybrid", description: "재택 1,438명·선택근무 1,411명(2025년)" },
 },
 benefits: [
 { category: "lifestyle", title: "식대/간식 무제한", description: "법인카드 식대 전액 지원", value: 6000000 },
 { category: "financial", title: "주택자금 대출", description: "1억 무이자 대출", value: 5000000 },
 { category: "lifestyle", title: "통신비 지원", description: "매달 통신비 지원", value: 1200000 },
 ],
 culture: {
 score: 8.2,
 keywords: ["몰입", "자율", "책임"],
 pros: ["사이닝·스톡 보상", "뛰어난 동료들", "식대 무제한 등 실질적 복지"],
 cons: ["높은 업무 강도 (워라밸 부족)", "치열한 생존 경쟁"],
 },
 lastUpdated: "2026-05-15",
 },
 // 7. Hyundai Motor
 {
 id: "hyundai",
 disclosed: {
 avgSalaryManwon: 13100,
 fiscalYear: "2025",
 // 원문 합계 행의 평균 근속연수는 15.8(년)이다. 종전 15.7은 '15.8'을 15년 8개월로 읽은 보도를 다시 나눈 값이라 바로잡았다(2026-12-25).
 // 출처도 보도 인용(뉴시스, '5.6%↑')에서 원문으로 바꿨다 — 같은 카드의 전년 대비 +5.9%(급여총액÷인원)와 숫자가 달라 보였다.
 avgTenureYears: 15.8,
 source: "DART 현대자동차 사업보고서(2025.12) 직원 등 현황, 2026-03-18 제출",
 sourceUrl: "https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260318001394",
 note: "남 1억3,200만/여 1억1,800만원(공시). 평균 근속은 남성 16.2년, 여성 11.3년입니다.",
 },
 name: { ko: "현대자동차", en: "Hyundai Motor" },
 industry: "Automotive",
 tier: "conglomerate",
 logo: "🚙",
 // 세계 3위는 현대차 한 곳이 아니라 현대차그룹의 판매 순위다(2022~2025년 4년 연속, CBC뉴스 2026-12-10 https://cp.news.search.daum.net/p/185412753 · 이투데이 2026-10-09 http://v.daum.net/v/20261009050105599)
 description: "2025년 세계 판매 3위 현대차그룹의 완성차 회사. 공시 평균 연봉 1억 3,100만원.",
 // 2026-12-25: 신입~10년차 인센티브를 2024~2026년 노사 합의에서 지급한 성과금 평균으로 바로잡았다. 종전 신입 2,000만원은 합의의 정액과 주식만 더한 값보다도 작았다.
 //   2024년 500%+1,800만원·주식 25주 https://www.namdonews.com/news/articleView.html?idxno=779705 · 2025년 450%+1,580만원·30주·상품권 20만원 https://biz.sbs.co.kr/amp/article/20000259846
 //   2026년 400%+1,270만원·15주·포인트 50만원 https://biz.heraldcorp.com/article/10850616
 //   성과금 100% = 계약연봉의 약 1/20~1/21(신입 4,865만원에 240만원, 대리 5,665만원에 270만원 — MTN 2022-07-14 https://news.mtn.co.kr/news-detail/2022071409063955897).
 //   정액 평균 1,550만 + 주식 약 500만(2024년 25주×25만2,500원 https://www.bloter.net/news/articleView.html?idxno=621846, 2026년 15주×25만5,000원의 평균) + 상품권·포인트 30만 = 2,080만원에 450%를 더해 신입 3,300만 · 3,500만 · 3,900만원.
 //   신입 총액 8,800만원은 2024년에 보도된 '대졸 신입 최고 9,400여만원'(위 남도일보)보다 낮고, 회사는 1억원에 육박한다는 말은 부풀려졌다고 했다(https://www.fnnews.com/news/202407150901515786).
 // base 와 11~15년차는 그대로 — 회사 지속가능성보고서의 2025년 일반·연구직 평균 기본급은 매니저급 남 6,135만·여 6,409만원, 책임급 남 1억428만·여 9,597만원이고,
 //   책임급 평균 총급여(남 1억6,255만·여 1억4,252만원)가 1억5,500만원을 사이에 둔다. https://www.hyundai.com/content/dam/hyundai/kr/ko/data/company-report/2026/07/15/hmc-sr-kor-2026.pdf
 salary: {
 entry: { base: 55000000, incentive: { target: 60, max: 70, avgAmount: 33000000 }, signOn: 0 },
 junior: { base: 65000000, incentive: { target: 55, max: 70, avgAmount: 35000000 } },
 senior: { base: 85000000, incentive: { target: 45, max: 60, avgAmount: 39000000 } },
 // 리드: 기본급은 같은 보고서의 책임급 평균(남 1억428만·여 9,597만원)에 맞춰 1억1,000만 → 1억400만원으로 고치고, 총액(남녀 평균 사이)은 그대로 두었다(2026-12-25).
 lead: { base: 104000000, incentive: { target: 50, max: 60, avgAmount: 51000000 } },
 // 임원 합계 5억6,300만원 = 2025년 사업보고서 미등기임원 1인평균(386명, 위 disclosed 와 같은 보고서). 기본급은 지속가능성보고서의 경영진 평균 기본급(남 3억5,217만원)에 맞췄다
 executive: { base: 350000000, incentive: { target: 50, max: 100, avgAmount: 213000000 } },
 },
 incentiveCard: { sub: "연봉 대비 추정" }, // 회사가 밝힌 상한이 아니라 보도된 지급에서 셈한 추정이다(2026-12-25)
 // 직급별 연봉 — 사무·연구직은 회사의 2026 지속가능성보고서 146쪽 '성별 임금 현황(2025년)', 생산직은 2023년 채용 보도(스마트에프엔·한국경제).
 // 2026-12-25: 회사가 '정확하지 않은 내용'이라고 부인한 2024년 온라인 연봉표(사원 9,451만원 등)를 빼고 회사가 밝힌 평균으로 바꿨다. 추정 창작 금지.
 careerLevels: [
 {
 group: "사무·연구직 — 매니저·책임매니저",
 promotionNote:
 "2019년부터 사원·대리는 '매니저', 과장~부장은 '책임매니저'입니다. 책임매니저부터 연봉제입니다. 아래는 회사의 2026 지속가능성보고서에 실린 2025년 평균입니다.",
 steps: [
 { label: "매니저 남성", description: "기본급은 급여와 상여를 더한 값. 성과급을 더한 평균은 보고서에 없습니다", baseManwon: 6135 },
 { label: "매니저 여성", description: "", baseManwon: 6409 },
 { label: "책임매니저 남성", description: "영끌은 성과급까지 더한 연간 총급여", baseManwon: 10428, totalManwon: 16255 },
 { label: "책임매니저 여성", description: "", baseManwon: 9597, totalManwon: 14252 },
 ],
 },
 {
 group: "기술직(생산직) — 호봉제",
 promotionNote:
 "생산직은 매니저 직급 체계와 별개의 호봉제. 2023년 '킹산직' 채용 당시 평균 연봉 1억원 수준으로 널리 보도(한국경제 2023-12).",
 steps: [
 {
 label: "기술직 신입",
 description:
 "1년차. 연봉 5,000만~6,000만원(위키트리·스마트에프엔 2023-03 채용 보도, 하단값 표기)",
 totalManwon: 5000,
 },
 {
 label: "기술직 중견",
 description:
 "14년차 안팎. 평균 연봉 9,600만원, 16년차 약 1억3,000만원(스마트에프엔 2023-03 보도)",
 totalManwon: 9600,
 },
 ],
 },
 ],
 workLife: {
 weeklyHours: { contract: 40, real: 40 },
 vacation: { days: 15, usageRate: 95 },
 // 근무 형태: 2025년 사업보고서의 유연근무 현황 — 원격근무 1만8,168명(직원 7만2,598명), 선택근무 3만673명. 종전 '주 1~2회 재택 권장'은 근거를 찾지 못했다
 remoteWork: { policy: "hybrid", description: "원격근무 18,168명 (2025년)" },
 },
 // 차량 할인: 근속 5년 미만 10%·26년 이상 30%(한경비즈니스 2023-03-10), 2026년 교섭에서 20% 통일안이 무산돼 그대로(서울경제 2026-09-06 http://v.daum.net/v/20260906063149263).
 // 자녀 지원은 2026 지속가능성보고서 100·103쪽. 근거 없던 '연 1,000만원·300만원'과 '삼시세끼'는 뺐다(2026-12-25).
 benefits: [
 { category: "lifestyle", title: "차량 할인", description: "최대 30% 자사 차량 할인 (근속별 상이)" },
 { category: "family", title: "자녀 지원", description: "학자금·유아교육비, 사내 어린이집 6곳" },
 ],
 culture: {
 score: 8.8,
 keywords: ["완성차", "선택근무", "임금협상"],
 // 이직률은 2026 지속가능성보고서 143쪽(국내 자발적 0.42%), 선택근무 인원은 2025년 사업보고서, 임금피크는 노컷뉴스 2026-08-26
 pros: ["국내 자발적 이직률 0.42% (2025년)", "2026년 성과금 400%+1,270만원", "선택근무 3만673명 (2025년)"],
 cons: ["임금피크(59세 동결·60세 10% 감액)", "성과금은 해마다 노사 합의로 결정"],
 },
 lastUpdated: "2026-12-25",
 },
 // 8. LG Energy Solution
 {
 id: "lgensol",
 disclosed: {
 avgSalaryManwon: 11200,
 fiscalYear: "2025",
 avgTenureYears: 8.2,
 source:
 "에너지경제 2026-03-12 — 2025년 사업보고서 인용 (등기임원 제외, 직원 1만2,922명·기간제 225명 포함)",
 sourceUrl: "https://m.ekn.kr/view.php?key=20260312027067373",
 note: "평균 근속 8년 2개월을 8.2년으로 표기. 성과급 호황기였던 2023년(1억2,300만원) 대비 낮아졌다.",
 },
 name: { ko: "LG에너지솔루션", en: "LG Energy Solution" },
 industry: "Battery",
 tier: "conglomerate",
 logo: "🔋",
 description:
 "글로벌 배터리 시장을 선도하는 2차전지 분야의 세계적 기업. LG화학에서 분사한 후 코스피 시가총액 상위권. 전기차(EV) 배터리·ESS·소형 배터리 사업 + GM·혼다 등 글로벌 합작 공장 운영.",
 // 2026-12-25: 인센티브를 2024~2026년에 지급된 성과급 평균(연봉의 약 8%)으로 바로잡았다. 종전 28~33%는 호황기 값이었다.
 //   평균 362%(2024) · 50%(2025) · 75%(2026) → 162% ÷ 20 = 8.1%. 월 기본급은 LG전자 보도처럼 연봉의 1/20 로 봤다(이 회사 보도는 % 만 적는다).
 //   https://m.seoul.co.kr/news/2024/02/08/20240208500180 · https://tv.edaily.co.kr/News/NewsRead?NewsId=03922886645347240&Kind=257
 // 신입 기본급은 보도된 대졸 초임(2023년 5,100만원, 핀포인트뉴스 https://www.pinpointnews.co.kr/news/articleView.html?idxno=186059)에 맞춘 종전 값 그대로다.
 // 3~15년차 총액은 종전 추정(8,000만·1억700만·1억4,000만원)을 그대로 두고 성과급 몫만 8%로 나눴다 — 공시 평균 1억1,200만원(근속 8.2년, 성과급이 50%뿐이던 2025년)과 맞는 것이 이 총액이다
 //   (https://dart.fss.or.kr/dsaf001/main.do?rcpNo=20260312000217). 성과급만 줄여 6~10년차를 8,850만원으로 두면 공시보다 21% 낮아진다(2026-12-25 두 번째 확인에서 바로잡음).
 // 최고 지급률: 2022년분(2023년 2월 지급)이 평균 870%, 조직에 따라 최대 900% = 연봉의 45%다. 기본급은 연봉의 20분의 1이라고 같은 기사가 적는다
 //   (매일경제 2023-02-01 https://www.mk.co.kr/news/business/10626745). 종전 max 40 은 실제 지급보다 낮았다(2026-12-25).
 incentiveCard: { sub: "2022년분 지급 기준" },
 salary: {
 entry: { base: 53000000, incentive: { target: 20, max: 45, avgAmount: 4500000 }, signOn: 0 },
 junior: { base: 74000000, incentive: { target: 20, max: 45, avgAmount: 6000000 } },
 senior: { base: 99000000, incentive: { target: 20, max: 45, avgAmount: 8000000 } },
 lead: { base: 129500000, incentive: { target: 20, max: 45, avgAmount: 10500000 } },
 // 임원 합계 4억6,200만원 = 2025년 사업보고서 미등기임원 1인평균(114명, rcpNo=20260312000217). 기본급은 추정, 나머지를 성과급 칸에 둔다(2026-12-25 두 번째 확인 — 삼성전자만 공시값이라 두 회사 순서가 뒤집혀 있었다)
 executive: { base: 190000000, incentive: { target: 40, max: 80, avgAmount: 272000000 } },
 },
 workLife: {
 weeklyHours: { contract: 40, real: 42 },
 vacation: { days: 15, usageRate: 90 }, // 근로기준법 제60조의 15일(근속에 따라 최대 25일)
 // 원격근무 사용자 8,341명(2023) → 7,623명(2024) → 5,448명(2025) → 2,998명(2026년 상반기), 선택근무 9,836명(2025) — 2025 사업보고서·2026 반기보고서(rcpNo=20260813000255)
 remoteWork: { policy: "hybrid", description: "재택 5,448명·선택근무 9,836명(2025년)" },
 },
 // 복지: 회사 복리후생 안내 https://www.lgensol.com/kr/career/system-welfare-benefits . 금액(연 200만원·100만원·1,200만원)은 근거가 없어 뺐다(2026-12-25).
 benefits: [
 { category: "financial", title: "복지 포인트", description: "네 가지 항목 중 골라 사용" },
 { category: "health", title: "의료비 지원", description: "본인·배우자·자녀·부모" },
 { category: "financial", title: "성과급 PS", description: "전년 실적 연동, 호황기 기본급 870% 사례", value: 8000000 },
 { category: "family", title: "사택·기숙사", description: "공장 근무자 사택·기숙사, 오창·대전 신규 입사자 월세" },
 { category: "family", title: "학자금", description: "중·고·대학생 자녀" },
 ],
 culture: {
 score: 8.3,
 keywords: ["글로벌", "전기차배터리", "GM합작", "ESS"],
 pros: [
 "재택·선택근무 병행",
 "리프레시 휴가 5일",
 "미국·폴란드·인도네시아 등 해외 공장",
 ],
 cons: [
 "오창·대전 등 지방 근무 가능성",
 "성과급 변동 (기본급 870%→50%)",
 "평균 급여 2년 연속 감소",
 ],
 },
 lastUpdated: "2026-12-25",
 },
];
