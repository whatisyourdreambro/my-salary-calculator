# 운영자 세션표 — 코드 0줄로 수익 올리는 콘솔 작업 (2026-09-05 개정)

> **2026-10-17 현재 결정:** Workers 업로드와 잠시 연결한 도메인 경로는 [결과 기록](workers-release-2026-10-17/deployment-outcome.json)처럼 롤백됐다. 기존 무료 Pages를 유지하고 GitHub `ci.yml`은 검증만 수행한다. 저장소 변수는 `PAGES_AUTO_DEPLOY_ENABLED=false`, `PAGES_LOCAL_PUBLISH_ENABLED=true`로 두며 Cloudflare Git production·preview 빌드는 계속 중지한다. 글별 승인 뒤 정확한 SHA의 검증 성공을 확인한 로컬 발행기가 운영 빌드·단일 업로드·실제 Purge·비렌더링 HTTP 16건·IndexNow를 순서대로 진행한다. 기존 Wrangler OAuth는 로컬 프로세스 메모리에서만 전달하며 새 Cloudflare 토큰을 GitHub에 저장하지 않는다. 완료까지 컴퓨터가 켜져 있어야 하며 정기 게시 작업을 새로 등록하지 않는다. [현재 README 절차](../README.md)와 아래 현재 Pages 절차가 과거 Workers 전환 설명보다 우선한다. 운영/preview 게시자 브라우저 점검은 [AGENTS.md](../AGENTS.md)에 따라 금지하며, 문서 수정은 실제 배포 완료를 뜻하지 않는다.

> ★정정 2026-11-01 (감사 SEO-02·PD-04): 10/17 Pages 전환 뒤 운영 규칙은 README의 "HTML/OG 사용자 캐시 규칙은 꺼 둔다"입니다. 승인된 게시 파이프라인에는 퍼지 단계가 없어 캐시 규칙을 켜면 게시 뒤 옛 HTML이 지워진 /_next/static 파일을 가리켜 계산기·광고가 깨질 수 있습니다. 이 문서의 HTML 엣지 TTL·캐시 규칙 B/C·승인 6·7·8·R6-02 콘솔 TTL 대응은 모두 폐기됐고, 다시 켜려면 PD-04 결정(퍼지 방법 포함)을 먼저 받습니다.

정본 계획: `docs/revenue-10x-plan-2026-09.md` §4·§5 + `docs/revenue-100x-plan-2026-09.md` §6(승인 A~J)·§7(세션 추가분, 2026-09-05). 이 문서는 그 세션표의 실행판이다.
원칙: **한 세션 = 최대 3항목·25분**, 격주 고정 요일. 각 항목은 클릭 경로 ≤5줄 + 완료 증빙 1장.
메뉴 이름이 다르면 첫 화면 캡처만 보내면 경로를 보정한다. 무응답 = 보류(자동 승인 없음).

## 완료·수령 기록
- ✅ 2026-08-16 카카오 JS 키 반영 · 2026-08-24 GUIDE_MID 디스플레이 유닛(1848295488) 발급·env 교체
- ✅ 2026-09-05 **AdSense 일별 보고서**(2025-09-19~2026-09-05, 수익·PV·RPM·노출·Active View·클릭) + **GA4 개요**(2026-01-01~09-05, 활성 사용자·페이지 제목별 조회) + **광고 단위 목록** 캡처 수령
  → 보관 `C:\Users\ruby1\.moneysalary-secrets\adsense\` (리포 밖). 집계는 계획서 §2.
- ✅ 2026-09-05 코드 배포: 27a692c(IN_ARTICLE 폭 0px) 병합 · 광고 채움 계측 · 하단 고정 UI 앵커 감지 · 회사 RSS 소스 교체·자동발견 링크 · 헬스체크 주간 cron
- ✅ 2026-09-05/06 **배치 1(B1~B14) 코드 완료** — 브랜치 `claude/100x-batch-20260905`(metrics-ingest·rss 리포트 3편·신선도 단일 상수·PWA manifest·공유 utm·내부링크 귀속·위젯 utm_content·리포트 CSV/JSON·회사→직업 링크·12/1·1/2 세트+OPI 게이트·계산기 7종 data.ts+SK 키트·ad-audit INFO 게이트·companyData 정합). main 푸시는 이 세션. 정본 `docs/revenue-100x-plan-2026-09.md` §4, 실행 현황 `docs/revenue-10x-plan-2026-09.md` §2-3. 콘솔 작업 0건(아래 세션표에 하위 항목으로만 병합).
- ✅ 2026-09-06 **광고 단위별 CSV**(13행 — 합계 비공개) + **GSC 361일 내보내기**(countries·devices·dates·pages·queries·appearance) 수령 → 보관 `C:\Users\ruby1\.moneysalary-secrets\adsense\` · `...\gsc\2026-09-06\`(리포 밖). 집계·판정은 `docs/revenue-100x-plan-2026-09.md` §1 F13~F17 · `docs/gsc-sniping-log.md` Round 2. ★두 자료가 9/7·9/13 세션 항목을 앞당겨 해소했으므로 **아래 세션표의 해당 항목을 축소·교체**했다(신규 세션 없음).
- (참고 — 콘솔 조작 아님) 브리프의 "GSC 16개월"은 실제로 **361일(2025-09-08~2026-09-03)**이고 "2026-09 6일분 104클릭"은 **3일분(9/1~9/3)**이었다. 다음 내보내기 때 기간 라벨을 실데이터 범위로 적어 주시면 창 판정이 빨라집니다.
- ✅ 2026-09-24 운영자 보고서(`docs/revenue-audit-2026-09-24/naver-cloudflare-adsense-report.md`) — 네이버 30일·진단, CF Functions 7일, AdSense 30일, 공개 HTTP 확인 수령. 같은 날 AdSense·GA4·GSC 콘솔 읽기 전용 추출(세션 scratchpad, 저장소 밖). 집계는 `docs/metrics-log.md` 2026-09-25 행.

## ★2026-09-25 할 일 — 영향 큰 순 (운영자 "권장하는거 전부 진행" 뒤 · 감사 콘솔 C01~C21)

읽기 전용 확인에서는 '저장'·'Deploy'·'Purge'를 누르지 않는다(0번 제외). 승인 원장: 광고 `docs/ad-experiments.md` 2026-09-25 절 4 · 비광고 `docs/next-upgrade-plan-2026-09-11.md` §9.

0. ☐ **지금 1분 — Purge Everything**: dash.cloudflare.com → moneysalary.com → Caching → Configuration → **Purge Everything**. 9/25 실측에서 캐시된 `/salary/*` HTML 이 9/23 판본(자동광고 복구 `4d80ce3e` 이전)이었다 — 그대로면 /salary 에서 복구가 안 보인다. 이후 **배포마다** 반복(감사 통합 배포·9/26 시즌 푸시 포함), 5번을 마칠 때까지.
1. ☐ **캐시 규칙 B·C + Smart Tiered Cache (C01 — 1102 를 줄이는 가장 큰 작업, 15분)**: 아래 세션 3 의 '★정정 2026-09-23' 블록 1~7 그대로(규칙 A 는 만들지 않음). 확인: 브라우저 UA 로 `/calc/samsung-bonus` 2회 → 두 번째 `HIT`·`Age>0`, `/api/og?type=company&name=삼성전자` 2회 → 두 번째 HIT, `rsc: 1` 요청·`/guides?q=test` 는 DYNAMIC. 7일 뒤 /glossary·/qna·/monthly·/api/og 의 HIT·1102 비율을 다시 본다(1시간 TTL 은 하루 한 번 오는 크롤러에겐 대부분 MISS — 부족하면 프리렌더 계열 4시간~1일 규칙을 따로 검토).
2. ☐ **www 없는 주소 → www 1홉 (C02, 5분)**: Rules → Redirect Rules → Single Redirect → 조건 `http.host eq "moneysalary.com"` → 동적 301 `concat("https://www.moneysalary.com", http.request.uri.path)` → **Preserve query string** 체크 → Deploy. 확인: `/guides/bonus-tax/` 처럼 /salary/* 밖 경로를 브라우저 UA `curl -L` 로 받아 www 까지 1홉인지(Always Use HTTPS 와의 순서는 결과로 확인). 지금은 3홉이고 홉마다 Worker 를 부른다(GSC 아펙스 호스트 577요청 '문제 있음').
3. ☐ **GA4 이벤트 데이터 보관 14개월 (C09, 1분)**: analytics.google.com → 관리 → 데이터 수집 및 수정 → 데이터 보관 → 이벤트 데이터 보관 **14개월** → 저장. 9/24 확인 시 '2개월'. 소급되지 않는다(세션 1 ① 미실행분).
4. ☐ **AdSense 판매자 정보 '투명' (C14, 2분)**: adsense.google.com → 계정 → 설정 → 계정 정보 → 판매자 정보 공개 설정 = **투명**, 비즈니스 도메인 `moneysalary.com` → 저장. ads.txt 는 두 호스트 모두 정상 — 코드 변경 없음.
5. ☐ **자동 Purge 시크릿 3개 (A35, 5분)**: 아래 '배포 후 캐시 자동 Purge 설정' 1~5. 마치면 0번 수동 Purge 가 필요 없다.
6. ☐ **10/5 네이버 RSS 2종 상태 확인**(★9/26 정정 — 제출 아님): 두 피드는 **8/15 부터 등록돼 있다**(서치어드바이저 제출 화면 등록 시각 8/15 23:17, `docs/revenue-audit-2026-09-08/live-naver-audit.md`). 세션 4 ① 에서 마지막 수집 시각·오류만 본다 — 같은 주소를 다시 제출하지 않는다. 확인 전 `rss-companies.xml` 에 삼성전자·SK하이닉스·현대차가 있는지 본다(감사 통합 배포 뒤 430곳 전부, B7).
7. ☐ **GSC 확인 (C16, 1번 적용 7일 뒤)**: 설정 → 크롤링 통계 → 호스트 상태('서버 연결' 양호 복귀)·5xx 비율(9/22 까지 90일 4%)·요청 목적 중 '검색(발견)'(3%). 통합 배포 뒤 Sitemaps 에서 가져오기 성공 확인. **깨끗해지기 전에는 대량 색인 요청·사이트맵 재제출을 하지 않는다.** 사이트맵의 얇은 URL 31개(주로 /fun)는 28일 노출 0 인 순수 게임만 사이트맵 제외 후보로(noindex 아님).

그다음(순서 무관):
- ☐ **9/26 시즌 푸시 뒤 재확인(C07)**: Purge → 운영 페이지 소스에 `data-season-key="OCT"`, 헤더 칩 '추석' 0건. 11/25·12/16 보유세 날짜 분기와 12/1 DEC 세트는 그날 0시 이후 P 로만 바뀐다(P = 이 문서 끝 '게시 절차와 실패 시 재시도 (2026-11)' 1~4번 — Deployments → Retry 불가, HTML 캐시 규칙이 꺼져 있으면 Purge 불필요).
- ☐ **CF HSTS (C05, 3분)**: SSL/TLS → Edge Certificates → HSTS → max-age **6개월**, includeSubDomains 는 모든 서브도메인이 HTTPS 일 때만, **preload 안 함**. 확인: HTML 한 쪽의 `strict-transport-security` 헤더가 **하나만**. X-Frame-Options 규칙은 하지 않는다(`/widget/*` 임베드 예외 필요). 운영 HTML 보안 헤더는 2/6(`docs/inspection-2026-09-full.md` §10 주석).
- ☐ **AdSense 오버레이 형식 캡처 (C13, 1분 — 저장 금지)**: 광고 → 사이트 기준 → moneysalary.com 연필 → '오버레이 형식' 패널 캡처(변경 기록이 보이면 함께) → **저장하지 않고 닫기**. 앵커·사이드레일·전면이 원래 켜져 있었다는 근거. 설정은 현행 유지(운영자 9/25 승인 12번).
- ☐ **승인 J 적용 여부 한 줄 (C21)**: Cloudflare → Security → Bots(또는 AI Crawl Control)의 AI bot policy(Search·Agent·Training)와 적용일 → 세션 3 ① 아래 기록란. robots 규칙·Bingbot crawl-delay 는 바꾸지 않는다.
- ☐ **정책 센터 주 1회 (C19, 10/10 까지)**: 무효 트래픽·정책 통지가 오면 날짜와 무관하게 결과창 오클릭 대응(승인 M, 광고 원장 5번)을 긴급 예외로.
- ☐ **Cloudflare 대시보드 읽기 전용 (C06)** — 운영자 본인 브라우저(임베디드 창은 CF 봇 검증을 못 넘고, 비밀번호 입력·우회는 금지): ① Workers & Pages → Metrics: 9/17~9/24 일별 요청·오류·Exceeded CPU(9/23 기준 425/21,700 대비)·CPU p50/p99 — 7일 합계(2,622/140,410)는 9/24 보고서로 확인됨 ② Deployments: Production 커밋(9/24 23:25 `4d80ce3e`, 통합 배포 뒤 그 해시) ③ Settings: 호환성 날짜·플래그·플랜, env 는 이름만 ④ Cache Rules 전체 목록·순서, Tiered Cache ⑤ Speed: Rocket Loader·Early Hints·Google tag gateway ⑥ Security: Bot Fight Mode·AI 봇, Events 의 Yeti·Googlebot·bingbot 차단 건수(7일) ⑦ HTTP 5xx 일별 비율 ⑧ Redirect·Transform Rules 목록, SSL 모드. (Chrome 에 Claude-in-Chrome 확장을 연결하면 대행 열람 가능)
- ☐ **네이버 서치어드바이저 읽기 전용 (C15)** — 운영자 본인 브라우저: ① 검색 성과 30일(9/24 보고서로 확인됨) ② 수집 오류 9/20~9/24 일별 — 보고서의 '서버 실패 410' 상세를 콘텐츠 HTML / OG·API 로 나눠 발생 시각 기록 ③ 사이트맵·RSS 상태 ④ robots.txt 검증 ⑤ 사이트 진단 '제목 중복' 559 가 여전히 `?q` 변형 위주인지 ⑥ /home-loan 노출·CTR(참고) ⑦ 10/5 캡처 쿼리 확장(세션 4 ②) ⑧ lite 게이트용 색인·색인제외 추이(10/19). CSV 는 저장소 밖에.

**규칙(NV-8, 상시)**: 색인 페이지의 og:title 은 항상 `<title>` 과 같게 둔다(현행 `seo.ts` = og:title·twitter:title·title 일치). 공유용 훅 문구는 카카오 공유 payload(`content.title`)와 noindex 공유 URL(`/share/*`, `?v=`)에만. 네이버는 og 태그도 검색 제목 후보로 뽑으므로 og:title 을 바꾸면 사실상 제목 변경이다(회사 title 영구 동결 · /calc title·description 10/10 까지 동결).

## ★2026-09-26 네이버·GSC 통합 체크리스트 — 날짜순 (운영자 9/26 CONSOLE-NAVER · 승인 원장 `docs/next-upgrade-plan-2026-09-11.md` §10)

한 번에 25분을 넘기지 않는다. 원본 CSV·캡처는 저장소 밖, 문서에는 집계 한 줄만.

**상시 규칙**
- **바뀌지 않은 URL 은 다시 요청하지 않는다**(네이버 수집 요청·GSC 색인 요청 모두). 요청은 그 배포에서 실제로 바뀐 URL 만 — 목록은 게시 실행(Actions) 요약의 IndexNow 줄이 보낸 URL 과 같아야 한다.
- **예외 — 날짜 손잡이 없는 변경(lens-crawl-F01, 2026-11-13)**: 화면 글이나 검색 설명이 바뀌었는데 날짜 손잡이가 없어 lastmod 가 그대로인 URL 은 IndexNow 목록에 없다(season-announce 의 'diff 밖 수동 요청'). 그런 URL 은 그 게시의 변경 기록(`docs/gsc-sniping-log.md`)에 목록을 적고 네이버 웹 페이지 수집 요청을 하루 10개 이하로 한다. 가이드의 마지막 광고 아래 보강만 바뀐 글은 이제 사이트맵 전용 날짜(`src/lib/guideSitemapDates.ts`, 운영자 승인 2026-11-13)로 lastmod 가 올라가 IndexNow 가 알리므로 이 예외에 들지 않는다 — 그 표에 행을 넣는 것이 손잡이다.
- **재빌드 규칙(9월 Pages 운영 기록·현재 실행 금지)**: 당시 빈 커밋 main 푸시가 Pages 재빌드와 `cf-purge`를 시작했다. 현재는 Cloudflare Git 빌드를 동결하고 승인된 정확한 SHA로 로컬 Pages 발행 절차를 실행한다. 빈 커밋이나 Pages Retry로 이전 빌드 명령을 되살리지 않는다. 과거 24시간 캐시 변경안은 현재 설정으로 재적용하지 않는다. 10/17에 origin의 비공개 캐시 금지를 존중하도록 수정한 규칙과 검증 근거는 README에 기록돼 있다.

| 날짜 | 할 일 | 계획 ID | 조건·주의 |
|---|---|---|---|
| **9/28(월)부터 매주 월요일 5분** | 서치어드바이저 → 리포트 → 검색 유입 → 최근 7일 **상위 30 페이지·상위 30 검색어** 캡처 또는 내보내기 → `docs/metrics-log.md` 에 한 줄(날짜·상위 5 페이지 클릭·특이 변화). 변경마다 시계열을 남기는 용도 | NAVER-02 | 공변량 메모: 9/25 /job 억 표기(B14)·9/26 파비콘·10/1 L10'·10/14 봉급표. 네이버 자료는 약 1주 늦게 갱신된다 |
| 9/26 배포 뒤(파비콘) | 서치어드바이저 → 요청 → 웹 페이지 수집 → `/` 1건과 상위 몇 쪽 **수집 요청** | NAVER-01 | 파비콘 파일 URL 은 그대로다(바꾸지 않음). 7~14일 뒤 네이버 모바일·통합검색 결과의 파비콘이 파란 사각형이 아닌지 확인 |
| 10/2 부터(호스트가 7일 연속 깨끗할 때) | GSC → 색인 생성 → 페이지 → **서버 오류(5xx) → 수정 결과 확인** 시작(51행, 전부 7/9~8/6 크롤 — 8월 /salary 500 사건) | CRAWL-10 | 조건: 크롤링 통계 호스트 상태 '서버 연결' 7일 연속 양호(C16). 아니면 미룬다 |
| A28 T0+7 뒤 | GSC **찾을 수 없음(404) → 수정 결과 확인**(사이트맵 범위 102행 = 용어집·QnA, 오늘은 200) | CRAWL-10 | '-N' 꼬리 143개 404 는 그대로 둔다(리다이렉트 불필요). `-manwon` 31개는 이미 308 |
| 10/2 (C15 ② 분류 뒤) | 네이버 수집 오류 목록을 HTML / OG·API 로 나눈 뒤, **실패한 수익 HTML 쪽만** 수집 요청(예: `/salary-db/kakao-ent`·`/salary-db/mckinsey-korea`) | CRAWL-10 | OG·API 는 요청하지 않는다 |
| **10/5 세션 4 칸** | ① RSS 2종 **상태 확인**(8/15 등록 — 제출 아님) ② **C15 ⑤ 중복 제목 그룹 분류**: 사이트 진단 '제목 중복'(559) 상세에서 그룹 제목·개수를 적는다 — `/guides?q` 변형 비중, `/?tab=` 홈 변형(rank·freelancer·severance·future·exchange), utm 공유 링크(`?utm_source=copy\|kakao&utm_medium=share`), 아펙스 호스트. 결과표는 아래 ③ **/home-loan 네이버 웹 탭 순위** — '주담대 금리 계산기'·'주택담보대출 계산기'·'대출한도 계산' 각각 우리 순위(10위 안이면 10/6~10/7 제목·설명 1회 교정 배포, 모두 밖이면 건너뜀) ④ 저CTR 검색어 10개 SERP 캡처(AI 브리핑 유무·인용 도메인·웹 탭 순위·파비콘): 2027년 공무원 봉급표 · 2027 공무원 봉급표 · 2027년 공무원 인상률 · 주담대 금리 계산기 · 현대차 성과급 · 코트라 연봉 · lig넥스원 연봉 · 삼성전자 연봉 · 직업군인 연봉 · 교사 호봉표 | NAVER-08(b)·NAVER-06·NAVER-02(d) | ②가 여전히 `?q` 변형 위주면 가이드 태그 링크 `#q=` 전환(W3-E, `claude/r3-w3e-20260926`)을 10/12 에 배포, 아니면 보류하고 다른 계열부터 본다. `nosourceinfo` 로봇 태그는 절대 넣지 않는다(AI 브리핑 인용 자격 유지) |
| **10/12~10/13 (10분)** | 시즌 URL 약 18개(연말정산 허브·공제 4종·연말정산 계산기·시즌 가이드 등 — 목록은 세션 직전 Claude 가 사이트맵·시즌 링크 세트에서 뽑아 둔다)의 네이버 색인 상태 확인(`site:` 검색 또는 서치어드바이저) → **색인 안 된 URL 만** 수집 요청 | SEASON-13 | 시즌 배포(10/14~10/31)와 동결기 상수 교체 때마다 바뀐 URL 만 수집 요청 + 게시 실행(Actions) 요약의 IndexNow 줄 확인 + 시즌 HTML 의 `CF-Cache-Status: HIT` 표본 확인, 단계 재빌드 뒤 Purge |
| 가이드 배포일마다 (10분) | 재작성된 대표 글(배치당 약 12~14개) **네이버 웹 페이지 수집 요청** + 상위 10개 GSC URL 검사 → 게시 실행(Actions) 요약의 IndexNow 줄이 lastmod 바뀐 URL 만 보냈는지 확인 → 배포 시각을 `docs/ad-experiments.md` 3절 (c) 공변량 표에(URL 채널 `/guides`) | GUIDES-12 | 308 통합된 옛 주소는 요청하지 않는다. D+28 판독은 `docs/gsc-sniping-log.md` 새 Round |

**10/5 C15 ⑤ 중복 제목 그룹 기록표**

| 그룹 제목(앞 20자) | URL 수 | 계열(`?q` · `?tab=` · utm · 아펙스 · 기타) | 대표 URL | 메모 |
|---|---|---|---|---|
| | | | | |

## 세션 1 — 9/7 (20분 + 하위 항목 ≤5분 — 25분 초과분은 9/21 세션 3 ④ 여유 슬롯으로 이월)
1. ☐ **GA4 데이터 보관 14개월** (1분): analytics.google.com → 왼쪽 아래 관리(톱니) → 데이터 수집 및 수정 → **데이터 보관** → 이벤트 데이터 보관 **14개월** → 저장. 증빙: 저장 화면 캡처. ★9/24 확인: 아직 '2개월' — 2026-09-25 할 일 3번.
2. ☐ **GA4 맞춤 측정기준 5개** (8분): 관리 → 데이터 표시 → **맞춤 정의** → 맞춤 측정기준 만들기 → 범위 **이벤트** → 측정기준 이름·이벤트 매개변수에 같은 값 입력 → 저장. 5개: `slot_kind`, `position`, `calc_type`, `offer_id`, `vertical`. 증빙: 맞춤 정의 목록 캡처 1장. (나머지 8개 `page`·`company_id`·`method`·`content_type`·`size_key`·`target_path`·`metric_name`·`metric_rating`는 9/21)
   - 2-b **맞춤 채널 그룹(3분)**: 관리 → 데이터 표시 → **채널 그룹** → 새 채널 그룹 만들기(기본 복사) → Organic Search 규칙에 '세션 소스 정확히 일치' `m.search.naver.com` / `search.naver.com` / `m.search.daum.net` OR 추가 → 저장 → **보고서 기본 채널 그룹으로 지정**. 이유: 기본 채널 그룹은 네이버 모바일 검색(세션 53%)을 Referral 로 분류. 맞춤 채널 그룹은 조회 시점 적용(소급 반영)이라 25분 초과 시 9/21 세션 3 ④로 이월해도 손실 없음. 페이지 집계는 `page_title` 대신 **`page_path`** 측정기준 사용(삼성전자 2제목 분리 함정).
   - `position`(이벤트 범위, 매개변수 position)이 위 5개에 포함돼 있으면 추가 작업 없음 — 기존 related-calc·next-action·related-guide 외에 내부 링크 모듈 id 11종(industry-rank·related-companies·company-connections·bonus-cluster·year-end-cluster·sibling-hubs·listed-band·job-related-calc·job-companies·job-pay-table·job-siblings)도 값으로 들어옴(별도 등록 불필요, 등록 전 데이터는 이벤트 수만 보이고 모듈 분해 불가 — M04와 동일 주의). `href`/`slug`는 측정기준으로 등록하지 말 것(일 500 고유값 한도 초과 시 절삭).
3. ☐ **AdSense 광고 단위 CSV 1장** (4분 — ★2026-09-06 축소: 종전 3장 중 **앞의 2장(8/3~8/16 · 8/17~8/30)은 취소**): adsense.google.com → 보고서 → 날짜 **최근 28일** → 분류 기준 **광고 단위** → 표 우측 상단 다운로드 CSV. 파일명 `2026-09-07-units-28d.csv`. **원본은 리포에 넣지 않는다**(채팅 첨부만). **취소 사유**: 실험 #1은 전 창(8/3~8/16)에 유닛이 **1.03일**만 존재했고(f5c1375 2026-08-15 23:21 KST) 클릭 표본도 부족해 그 2장을 받아도 판정이 불가능하다 — 실험 #1은 "판정 불가·현상 유지"로 **종결 권고**(승인 L, docs/ad-experiments.md). **이 1장의 목적은 실험 판정이 아니라** 결과창_본문(5584143639) 우발 클릭 서명이 **현재도 발화 중인지** 재판정하는 것이다(누적 CTR 은 7~8월 유산이고 9/1~9/4 수동 CTR 은 임계 아래). 절약된 8분은 아래 정책 센터 캡처와 9/13 항목으로.
   - **점검 후보쌍 7종(유닛×페이지군)과 판정 서명** — `node scripts/adsense-report.mjs units <28d.csv> --md` 표를 이 기준으로 읽는다. 서명은 내부 휴리스틱(8월 평균 대비, AdSense 정책 기준 아님): 우발 클릭 = scripts/adsense-report.mjs 플래그 기준(Active View 낮음은 수동 판독) · 미채움 = 커버리지가 8월 평균(비공개 기준선)보다 크게 낮음 · 저뷰어빌리티 = Active View 가 정상 대역 아래.
     (1) 결과창_본문 5584143639 × /salary·/monthly(NextActions 직하)·/calc/[slug] SimpleCalculatorView(ShareSection 직하)·홈 SalaryCalculator(NextActions 직후)·listed/[stockCode](9/2 신설) — 우발 1순위 ·
     (2) 인아티클 3302558597 × 홈·/salary SalaryResultCard(결과 카드↔공제 상세 사이)·samsung-bonus(시뮬레이터 직하)·/calc/[slug] — 우발 2순위(27a692c 9/5 이후 첫 요청분은 구간 분리) ·
     (3) 상단 9958502911 × /job·/industry(fixed 헤더 가림 — 승인 A)·홈 히어로 직하·계산기형 15곳 H1 직하(⑦) — 저뷰어빌리티 ·
     (4) 멀티플렉스 1910866475 × 본문 끝 목록형(job·industry·region·hub·qna·glossary·compare·insights) — 미채움 1순위 ·
     (5) 가이드중간 1848295488 × listed 219p·/tools 24·인덱스 12(9/2 신설) — 미채움 2순위 ·
     (6) PC_날개 1397486615 × salary-db/[id]·calc/[slug]·/salary 하단 그리드·guides — 저뷰어빌리티 ·
     (7) 디스플레이2 8284703133 × /monthly·/table·홈 — ★실험 #1은 2026-09-06 **판정 불가·현상 유지 확정**(측정 설계 불성립)이므로 이제 판정 축이 아니다. 그래도 **관찰만·변경 금지**(승인 L 확정 전까지 배치 불변).
     주의: CSV 는 유닛 단위(2026-09-06 실측 **13행** — 현재 배선 7 + 사장 유닛 6종)라 페이지군 귀속은 9/13 세션 2 ②의 GA4 탐색(ad_unit_click·ad_unfilled × slot_kind × page_path — 9/7 측정기준 등록 이후 적재분만, prefix 단위) 보조 귀속표이며 **판정 축은 광고단위 1축**. ★그리고 **날짜 열이 없는 CSV(계정 누적표)는 어떤 창 판정에도 쓸 수 없다** — 2026-09-06분이 그랬다(F13). 반드시 **날짜 맞춤 지정**으로 받아야 창 비교가 성립한다. 커버리지 비교는 배치 변경 0건 유닛(상단·디스플레이2)도 같은 창으로 봐 "코드 vs 트래픽 믹스"를 먼저 가르고, 9/2~9/4 vs 9/5~ 구간을 나눠 읽는다. 결과는 docs/ad-experiments.md 9/17 판정 절에 "유닛×페이지군 후보표(보조)"로 기록, 철회·수리는 승인 항목으로만.
   - [코드 산출] `node scripts/ad-audit.mjs --verbose` 의 [인접] 41건·[헤더가림] 4건 목록을 보고 실제 화면에서 간격(광고↔공유 버튼)·헤더 겹침을 눈으로 확인, 수리할 항목만 승인 큐에 체크(자동 수정 없음). 운영자 눈 확인 3건(각 1분, 여유 시): ① 모바일에서 /job/개발자(임의 1곳)·/industry/it(임의 1곳)·/job·/industry 4종을 열어 상단 광고가 fixed 헤더(72px)에 가려지는지 → 가려지면 '헤더 가림 4곳 래퍼 pt-header 수리'(100배 계획 승인 A) 예/아니오 ② AdSense '광고 단위별' CTR 이 우발 클릭 임계(scripts/adsense-report.mjs 플래그 기준)를 넘는 유닛이 있으면 [인접] 목록 중 해당 페이지와 대조 — 겹치는 곳만 '간격 수리' 승인 큐에 체크 ③ 공유 섹션 바로 위에 광고가 있는 시즌 페이지(year-end-tax-2026·tax-rates-2026·social-insurance-rates-2027 등 HomeTop+Multiplex 가 ShareSection 을 사이에 둔 9곳) 모바일에서 광고↔공유 버튼 여백이 손가락 한 마디(약 24px) 이상인지.
   - ☐ **AdSense > 계정 > 정책 센터 캡처 1장 (2분, 신규 2026-09-06)**: adsense.google.com → 계정 → **정책 센터** 화면 1장 + "무효 클릭 / 무효 트래픽" 관련 **알림 이력**이 있으면 그 문구 그대로 채팅에. 목적: 결과창_본문(수동 수익의 **대부분** · 사이트 누적 수익의 **일부**)의 **정책 리스크 상한 확정**. 알림 0건이면 리스크 상한이 닫히고 **승인 M(⑦ 위치 이동 앞당김)을 계속 보류**할 수 있다 — 지금 이 유닛을 근거 없이 건드리면 상방은 불명확한데 하방이 사이트 수익의 적지 않은 몫이다.

## 9/8 (10분)
- ☐ 건강보험 요율 결정 결과 한 줄: "인상 총요율 X.XX% (근로자 Y.YYY%) 시행 2027-01-01, 부과체계 변경 없음" 또는 "동결". 키트: `docs/drafts/health-rate-2027-kit.md`.
- ☐ LinkPrice 대시보드 → 리포트 → 기간 8/25~9/7 → **u_id** 열 기준 클릭·승인·커미션 캡처 1장.
- ☐ (배치 1 배포 다음날 1회, 2분) 위젯 크로스 오리진 확인 — `file://` 가 아닌 임의 도메인(CodePen 등)에 `<iframe src="https://www.moneysalary.com/widget/salary">` 를 넣고 위젯 CTA 우클릭 → 링크 주소 복사 → `utm_content=<그 도메인>` 이 붙는지 확인(위젯 엣지 캐시 s-maxage 86400 이라 배포 다음날). /widget/salary 를 새 탭으로 직접 열면 referrer 가 없어 utm_content 가 안 붙는 것이 정상.

## 세션 2 — 9/13 (실소요 31~35분 — 25분에서 끊을 경우 우선순위: ①기간 지정 units CSV(9/6~9/12) → ②GSC URL-prefix 속성 4개 → ③나머지는 9/21 세션 3 ④로 이월)
1. ☐ **서치콘솔 내보내기** (14분): search.google.com/search-console → ① 색인 생성 → **페이지** → 우측 상단 내보내기(전체) + 하단 "색인이 생성되지 않는 이유" 각 행(발견됨-현재 색인 안 됨 / 크롤링됨-현재 색인 안 됨 / 중복) 클릭 후 각각 내보내기 — ★**같은 화면에서 "색인 생성됨" URL 목록도 함께 내보내기**(신규 2026-09-06: 실적 CSV의 노출 0은 색인 실패가 아니라 **순위 부재**일 수도 있어 둘을 구분하려면 이 목록이 필요하다. /salary-db/listed/ 219곳은 실적 CSV에 3페이지·19노출뿐인데 pages.csv가 내보내기 상한 1,000행에 걸려 노출 1~2짜리가 잘렸을 수 있어 3/219는 **하한**이다) ② 실적 → 검색결과 → 날짜 **최근 28일** → 내보내기(zip: 검색어·페이지·국가·기기) ③ 같은 화면에 필터 **국가: 미국** 추가 → 페이지·검색어 탭 내보내기, **이어서 국가: 한국으로 바꿔 페이지·검색어 탭 한 번 더 내보내기**(이후 모든 CTR·순위 판정은 한국 필터 CSV 만 사용) ④ 링크 → **외부 링크 내보내기** + 총 외부 링크 수 캡처 ⑤ ★**"수동 조치" · "보안 문제" 탭 캡처 1장**(신규 2026-09-06 — 2026-01-08 노출 계단 사건의 사후 원인 확인: 01-07 232노출/14.8위 → 01-08 7노출 → 이후 113일 4.5노출/일. 붕괴 기간 중 커밋은 0건이나 직전 2025-12-22~30에 21건이 배포돼 "구글 측 사건"으로 단정할 수 없다).
   - 파일은 zip 그대로 + 사유별 내보내기 CSV 3장을 채팅 첨부 → 보관 `C:\Users\ruby1\.moneysalary-secrets\gsc\2026-09-13\` (리포 밖). Claude 가 `scripts/metrics-ingest.mjs` 로 집계해 `docs/metrics-log.md` 1행 기록. (Claude 보고) 미국 필터 페이지 탭에서 /salary/{숫자} 가 지배적인지 1회 확인 → docs/gsc-sniping-log.md 의 '숫자 쿼리 URL 매칭' 가설 확정(10/5 보고).
   - ★**기기 = 데스크톱 + 국가 = 한국 이중 필터로 페이지 탭 1장 더(2분, 신규 2026-09-06)**: 같은 실적 화면에서 필터를 두 개 겹쳐 내보내기. 이유 — 361일 실측에서 데스크톱 노출 10,773 중 **최소 7,041이 국내**이고 국내 데스크톱 CTR은 약 6.3%(모바일 약 21%)다. 데스크톱을 통째로 "해외 노이즈"로 처리하면 **전체 노출의 절반을 놓친다**(Round 1의 "데스크톱 6.7%는 오염 분모"는 미국 필터에만 해당).
   - ★**검색어 "성과급" 필터 + 커스텀 기간 2창(3분, 신규 2026-09-06)**: 실적 → 검색어 필터 `성과급` → 날짜를 **맞춤 8/9~8/22**로 1장, **맞춤 8/23~9/5**로 1장(합 2장). 이유 — 9/20 R1.5 판정(8/23 성과급 클러스터 개편의 단독 효과)은 기본 "최근 28일"(약 8/16~9/12) 내보내기로는 **전 창이 잘려 판정 불가**다. ★그래도 8/25 SK 총투표 부결 뉴스와 9/3 전면최적화 10커밋이 같은 창에 섞여 완전 귀인은 불가하므로, 판정 시 **/calc/samsung-bonus 단독 지표와 "나머지 사이트" 지표를 분리 집계**한다(8/15~9/3 순증 449클릭 중 264 = 58.8%가 이 한 페이지).
   - ★**GSC URL-prefix 속성 4개 추가(2분) — 반드시 실행(2026-09-06 승격)**: 속성 추가 → URL 접두어 → `https://www.moneysalary.com/salary-db/listed/`, `/monthly/`, `/guides/`, `/calc/` 각각 → 도메인 속성 하위라 자동 검증 → 각 속성의 "페이지" 화면에서 섹션별 색인 수 즉시 확인. **이것이 10/19 lite 색인 게이트의 원자료를 9/13으로 앞당긴다** — 그 수치가 나오기 전까지 lite 2차 투자와 "정본 회사 → lite 이웃 카드"(100배 계획 §5의 9/21 이후 항목)는 보류. ★게이트 축은 GSC **실적** CSV가 아니라 **색인(페이지) 보고서 + 네이버 서치어드바이저 수집현황**이다(실적의 노출 0 ≠ 색인 실패).
   - **서치어드바이저 내보내기(5분, 10/5 에서 앞당김)**: searchadvisor.naver.com → 리포트 → **검색 유입** → 검색어·페이지(최근 28일) 각 내보내기 + **콘텐츠 수집 현황** 캡처 1장 → 10/5 는 RSS 제출·재캡처만. 네이버 회사 축(페이지×검색어) 기준선.
2. ☐ **GA4 유입 경로** (5분): 보고서 → 획득 → **트래픽 획득** → 기본 측정기준 **세션 소스/매체** → 날짜 최근 28일 → 우측 상단 공유 → **파일 다운로드(CSV)**. 세션 1 에서 맞춤 채널 그룹을 만들었으면 '세션 기본 채널 그룹' 열도 함께(항목 수 불변).
   - 같은 표에 보조 측정기준 **방문 페이지** 추가 → 세션 소스 × 방문 페이지 교차 CSV 1장 더(사내망 `sec.media.samsung.net`·AI `chatgpt.com` 이 어느 페이지에 착지하는지 — AI 채널 D0 기준선, 결정②/승인 J 해제 여부와 무관하게 유효). /share/* 와 /calc/*?v= 랜딩은 noindex 라 utm 없이도 공유 유입으로 분리됨. 같은 표에서 `kakao / share`·`copy / share`·`webshare / share` 행 출현 여부만 확인(배포 후 7일치 — 비중 판정은 10/5 로 이월). `pwa / homescreen` 세션 수는 기준선 0 확인만(설치된 클라이언트가 SW v2·새 manifest 를 수신하기 전이라 0이 정상) → 값은 docs/metrics-log.md.
   - 주의: `utm_medium=share` 는 GA4 기본 채널 그룹에서 Unassigned 로 떨어진다 — 채널 그룹 보고서가 아니라 **소스/매체 행**으로 읽을 것. 커뮤니티(dcinside·fmkorea) referral 행은 `copy / share` 로 일부 이동하므로 전월 비교 시 합산.
   - **탐색 분석 2개(5분)**: ① 자유 형식: 행=`position`, 열=이벤트 이름(`guide_cta_click` 필터), 값=이벤트 수·총 사용자, 세그먼트 없음, 기간=배포일~9/12 → CSV(`ga4-guide-cta-position-0913.csv`); 2차 표 행=페이지 경로+position(`/salary-db/*` 필터)로 모듈별 클릭/PV — 7일치라 상대 순위용, 실질 판정은 10/5 D+28 재조회. ② 이벤트 in {`ad_unit_click`, `ad_unfilled`} × `slot_kind` × `page_path`(9/7 등록 이후 적재분 ≈5일치, prefix 단위) → 9/7 후보쌍 7종의 페이지군 귀속(보조 귀속표 — 판정 축 아님, 셀 클릭<50 은 판정 보류).
3. ☐ **★AdSense 광고단위 기간 지정 CSV + 기기별 + 서치콘솔 사이트맵** (12분): **① 1순위(신규 2026-09-06) — 보고서 → 날짜 맞춤 `2026-09-06~09-12` → 분류 기준 광고 단위 → CSV 다운로드**(파일명 `2026-09-13-units-0906_0912.csv`). 이 한 장이 27a692c(IN_ARTICLE 3302558597) 회수 판정의 **유일한 자료**다 — 판정선: 주 요청을 비공개 기준값(GuideMid 환산 기대치, 운영자 기록)과 비교 — **대부분** 완전 회수 / **일부** 부분 회수 / **극소** 미회수·재조사. **② 2순위 — 같은 화면에서 가능하면 "날짜 및 광고 단위" 교차 보고서 1장(2026-09-01~09-08)**, 불가하면 창 지정 units 2장(9/1~9/2 · 9/3~9/6): 9/3~9/4 수동 유닛 커버리지 하락(수치 비공개)의 **멀티플렉스 단독 귀속 확정**용 — 멀티플렉스(1910866475) 일 요청이 9/3부터 크게 뛰었는지만 보면 닫힌다(승인 K 판정 자료). ★교차 보고서 1장이 ①까지 함께 해결한다면 **그것 하나만 받아도 된다**. **③ 분류 기준 기기**(모바일/데스크톱 노출·RPM) 캡처 1장. 원본은 리포에 넣지 말고 채팅 첨부만. 서치콘솔 → 색인 생성 → **Sitemaps** → sitemap.xml 행 "다시 제출". 상단 URL 검사창에 아래 5개를 하나씩 넣고 **색인 생성 요청**: `/civil-servant-pay-2027`, `/chuseok-bonus-2026`, `/calc/bonus-calculators`, `/salary-db/ranking`, `/year-end-tax-2027`.
   - (≤1분) Cloudflare → Workers & Pages → **사용량**(일 요청·CPU 시간) 화면 1장 캡처 — 9/21 규칙 B 생성 전 기준선(CR-01·02 우선순위 판정값).
   - (한 줄 답변) 리포트 CSV/JSON 의 데이터 라이선스는 현재 사이트 인용 정책 URL(`/insights#citation-policy`, 출처 표기 시 자유 인용) 사용 중 — CC BY 4.0 등 외부 라이선스 채택 여부(100배 계획 **승인 I**). 무응답 = 현행 유지.

## 세션 3 — 9/21 (25분)
> ★정정 2026-11-01 (감사 SEO-02·PD-04): 10/17 Pages 전환 뒤 운영 규칙은 README의 "HTML/OG 사용자 캐시 규칙은 꺼 둔다"입니다. 승인된 게시 파이프라인에는 퍼지 단계가 없어 캐시 규칙을 켜면 게시 뒤 옛 HTML이 지워진 /_next/static 파일을 가리켜 계산기·광고가 깨질 수 있습니다. 이 문서의 HTML 엣지 TTL·캐시 규칙 B/C·승인 6·7·8·R6-02 콘솔 TTL 대응은 모두 폐기됐고, 다시 켜려면 PD-04 결정(퍼지 방법 포함)을 먼저 받습니다.

> **★정정 2026-09-23 (Workers CPU 한도 1102 사건)** — 9/23 실측: 규칙 A·B 미생성(전 HTML DYNAMIC, HIT 게이트 실패), 하루 요청 21,700건 중 CPU 초과 425건, CPU 중앙값 11.2ms(무료 한도 10ms). 아래 원안에서 다음을 **바꿔서** 생성할 것:
> 1. **규칙 A 는 만들지 않는다.** Cloudflare Cache Rules 는 여러 규칙이 맞으면 **마지막에 맞는 규칙이 이긴다**(last match wins) — 원안처럼 A(Bypass)를 B 위에 두면 B 가 A 를 덮어 RSC 페이로드가 캐시된다. 대신 RSC 제외 조건을 규칙 B 표현식 안에 넣는다(아래 2).
> 2. **규칙 B(HTML 캐시)** — 표현식(Edit expression 에 그대로 붙여넣기):
>    `(http.request.method eq "GET") and (http.host eq "www.moneysalary.com") and not starts_with(http.request.uri.path, "/private") and not starts_with(http.request.uri.path, "/api/") and not starts_with(http.request.uri.path, "/widget/") and not (http.request.headers["rsc"][0] eq "1") and not (http.request.headers["next-router-prefetch"][0] eq "1") and not any(http.request.headers.names[*] == "next-router-state-tree")`
>    설정: Cache eligibility = **Eligible for cache** · Edge TTL = **"Ignore cache-control header and use this TTL" 1시간**(용어집/QnA/공유 페이지는 Cache-Control 헤더 자체가 없어 respect-origin 이면 안 잡힘) · **Status code TTL** 에 `200 → 1시간` 을 넣고 `301-599 → No cache`(404·1102 응답이 캐시되면 안 됨) · Browser TTL = **Bypass cache**(구 HTML 이 브라우저에 남지 않게) · Cache key Query String = **"Sort" 만**(무료 플랜은 utm 무시 커스텀 키 불가, Enterprise 전용 — 원안의 utm 제외 단계는 삭제). `/share` 는 페이로드별 고유 URL 이라 효과가 작지만 포함해도 무해(결과 HTML 은 요청 데이터 무관).
> 3. **규칙 C(이미지·위젯, 규칙 B 아래에 생성)** — 표현식: `(http.request.method eq "GET") and (http.host eq "www.moneysalary.com") and (starts_with(http.request.uri.path, "/api/og") or starts_with(http.request.uri.path, "/widget/"))`. 설정: Eligible for cache · Edge TTL = **"Use cache-control header if present, bypass cache if not present"**(핸들러가 정상 이미지 1일·폴백 이미지 5분·위젯 1일을 직접 보내므로 그 값을 존중 — 1시간 override 로 묶으면 폰트 장애 시 폴백 카드가 1시간 고정됨) · Browser TTL respect origin · Query String **"Sort"**(OG 는 쿼리별 이미지가 다르므로 절대 "Ignore" 금지).
> 4. 같은 화면에서 **Caching → Tiered Cache → Smart Tiered Cache 켜기**(무료) — 켜지 않으면 콜로마다 첫 렌더를 따로 한다.
> 5. 생성 직후 **Purge Everything**, 이후 **배포마다 Purge** 가 런북 필수 항목(1시간 TTL 동안 구 HTML 이 남음). 9/26 시즌 키 자동 푸시도 배포이므로 그날 Purge 필요.
> 6. 기존 `/salary/*`(14400)·`/robots.txt`·"Guide search private responses"(9/8 Cache Response Rule) 규칙은 **그대로 두고 규칙 B·C 보다 아래**에 위치(마지막이 이기므로 기존 규칙의 개별 설정이 유지된다).
> 7. 검증(브라우저 UA 로): `/calc/samsung-bonus` 2회 → 두 번째 `cf-cache-status: HIT`·`Age>0`; `/api/og?type=company&name=...` 2회 → 두 번째 HIT; `/guides?q=test` → DYNAMIC + no-store 유지; `curl -H "rsc: 1" /calc/samsung-bonus` → DYNAMIC(RSC 는 캐시 안 됨); `/company/compare/foo-vs-bar` 2회 → 둘 다 404 이고 두 번째도 HIT 아님. 코드 쪽 대응(이미지 라우트 정적화·edge 페이지 메뉴 다이어트·compare/en 정적화·위젯 메모·연봉 OG 카드 복구)은 9/23 배포됨 — 규칙 생성은 그 위에 얹는 2단계.
1. ☐ **Cloudflare 캐시 규칙** (12분): dash.cloudflare.com → moneysalary.com → Caching → **Cache Rules** → 기존 규칙 목록 캡처(특히 /salary/* 규칙이 있으면) → 규칙 2개 생성(표현식은 세션 당일 채팅으로 제공: A = `rsc`·`next-router-prefetch` 헤더 Bypass 상단, B = GET·/api /widget /share /private 제외 Edge TTL 1시간 Override·Browser bypass·200만) → Deploy → Caching → Configuration → **Purge Everything** → 사이트에서 헤더 메뉴 3번 클릭해 정상 이동 확인 → Workers & Pages 사용량 캡처 1장.
   - **규칙 B 대상 확인**: `sitemap.xml`(354KB)·`rss.xml`(237KB)·`rss-companies.xml`(98KB) 3종 모두 DYNAMIC 실측이라 규칙 B 에 포함. `robots.txt` 는 기존 규칙으로 이미 14400 캐시(REVALIDATED)라 추가 불필요 — 대신 **기존 `/salary/*`(14400)·`/robots.txt` 규칙이 어떻게 매칭되는지 캡처를 규칙 B 생성 전에 먼저**(9/13 Workers 사용량 기준선 캡처도 선행). `_not-found`(443KB)는 status 200 조건과 충돌하므로 규칙 B 에 넣지 말고, 넣으려면 status 404·짧은 TTL 별도 규칙 + 배포 직후 Purge 런북 조건부.
   - **Cache Key**: 규칙 B 의 Cache Key 설정에서 Query String → 쿼리 `utm_source`·`utm_medium`·`utm_campaign`·`utm_term`·`utm_content`(및 `?tab=`) 무시(Custom cache key 에서 utm_* 제외) — PWA start_url 이 `/?utm_source=pwa&utm_medium=homescreen` 이고 공유 링크가 채널별 utm 을 달아 홈·계산기 HTML 캐시 키가 쿼리별로 분산(미스율·Worker 호출 증가)되지 않도록, 규칙 생성과 같은 세션에서 처리.
   - **검증(HIT 게이트)**: Purge Everything 후 `curl.exe -s -D - -o NUL -A "Mozilla/5.0 Chrome" https://www.moneysalary.com/calc/samsung-bonus` 를 2회 실행 → 두 번째 응답 `cf-cache-status: HIT`·`Age > 0` 확인. **미달 시 AI 봇 해제(아래)·Bingbot Crawl-delay 완화·lite 2차 발행 전부 보류.** (실측 2026-09-05: /calc·/salary-db·홈 HTML 은 DYNAMIC, max-age=0, must-revalidate — next.config headers() 의 s-maxage 는 프리렌더 HTML 에 미적용. /salary/* 14400 은 대시보드 규칙 기인.)
   - **HIT 확인 후 → AI bot policy(승인 J, 운영자 예/아니오, 2분)**: Security → Settings → **Configure AI bot policies**: Search = **Allow**, Agent = **Allow**, Training = **Block 유지** → 저장 → 검증 `curl.exe -s -o NUL -w "%{http_code}" -A "Mozilla/5.0 (compatible; OAI-SearchBot/1.0)" https://www.moneysalary.com/calc/samsung-bonus` → **200**. 배경: 2026-09-05 실측에서 CF 엣지가 OAI-SearchBot·ChatGPT-User·PerplexityBot·Claude-SearchBot·Claude-User·GPTBot·DuckAssistBot 전부 403(robots.txt 의 CF 관리 블록 9종 + Content-Signal ai-train=no 는 별개). 해제해도 자동광고·검색 무접촉, 효과는 AI 답변엔진 인용·Gemini 앱 그라운딩 노출뿐(AI Overview·AI Mode 는 Googlebot 이라 무관). 하방: Worker 요청 소폭 증가(캐시 HIT 전제).
     - ★**2026-09-24·25 실측 — J 는 이미 적용된 모양**: robots.txt 1,265B 에 CF 관리 블록·Content-Signal 없음. GPTBot·ClaudeBot 403 / OAI-SearchBot·ChatGPT-User·PerplexityBot 200 / Googlebot·bingbot·Yeti·Daum 200. 규칙 B HIT 전에 적용된 것일 수 있다(100x §10-4 순서). **C21 기록란 — 적용 여부: ____ · 적용일: ____ · AI bot policy 값(Search/Agent/Training): ____**
2. ☐ **앵커 광고 ON + 인피드 단위 발급** (8분): AdSense → 광고 → **사이트 기준** → moneysalary.com 연필 → 저장 전 패널 전체 캡처 1장(현재값) → **앵커 광고: 사용**, **사이드 레일: 사용 안 함**, **동적 앵커(접이식): 사용 안 함**, 전면(비네트)·인페이지 설정은 **건드리지 않음** → 사이트에 적용 → 저장 후 캡처 1장 + 채팅에 "앵커 켬 9/21". 이어서 광고 → **광고 단위 기준** → **인피드 광고** → 이름 `머니샐러리_인피드` → 스타일 자동 제안 → 만들기 → 코드의 `data-ad-slot` 숫자와 `data-ad-layout-key` 값을 채팅으로 전달.
   - ★**2026-09-25 정정(감사 CON-01) — 앵커·사이드레일 토글은 취소**: AdSense 광고 형식 보고서상 앵커·사이드레일·모바일 전면은 **9/1 이전부터 이미 게재 중**이었다(9/1~9/9 앵커 노출, 9/21~9/23 사이드레일 노출 계속 — 수치 비공개, 9/8 라이브 감사 '오버레이 3/3 활성'). 이 항목은 처치가 없어 10/5 앵커 판정도 취소됐다. **'저장'은 누르지 않고 오버레이 형식 화면 캡처만**(위 할 일 목록 C13). 사이드레일 OFF 도 하지 않는다(28일 수익의 아주 작은 비중 순감, 측정된 이득 없음 — 운영자 9/25 승인 12번 '현행 유지'). 9/25 기준 광고 단위 15개 중 인피드는 0개 — **인피드 발급은 승인 7번(A07 /salary-db 목록, 10/25 주)과 함께 남는다**.
3. ☐ **LinkPrice 머천트 실사** (5분+): LinkPrice 대시보드 → 머천트 검색에 `카드`·`증권`·`ISA`·`IRP`·`대출비교`·`보험` 각각 → 결과 화면 캡처(모집 중 여부·커미션·소재 규정). 있으면 제휴 신청(머천트당 3분). **없으면 '없음' 한 줄** — 그러면 제휴 확장 항목은 계획에서 제거된다.
4. (여유 시) GA4 맞춤 측정기준 나머지 8개 + 세션 1·2 에서 이월된 하위 항목(맞춤 채널 그룹 등).

## 9/27 (3분)
- ☐ LinkPrice 리포트 u_id 승인 확정분 재캡처(인정기간 20일).

## 세션 4 — 10/5 (25분)
1. ☐ **네이버 서치어드바이저** (10분): searchadvisor.naver.com → 웹마스터 도구 → moneysalary.com → 요청 → **RSS 제출 화면에서 상태만 확인**(★9/26 정정: `rss.xml`·`rss-companies.xml` 은 8/15 부터 등록됨 — 다시 제출하지 않고 마지막 수집 시각·오류만 캡처) → 리포트 → 검색 유입(검색어·페이지 최근 28일)·콘텐츠 수집 현황·사이트 진단 각 캡처(검색어·페이지 **내보내기**는 9/13 세션 2 ①로 앞당김 — 여기서는 RSS 상태 확인 + 재캡처만).
   - **상태 확인 전 점검**: 브라우저에서 `https://www.moneysalary.com/rss.xml` 을 열어 /insights 리포트 3편(성과급 실지급률·상장사 평균연봉 TOP100·업종별 초봉)이 `<category>데이터 리포트</category>` item 3건으로 실려 있는지 본다 — 2026-09-05 코드 합류분(배포 후 최대 1시간 캐시 s-maxage=3600 반영 대기). 피드가 이미 등록돼 있어 제출 버튼은 누르지 않는다.
2. ☐ **네이버 검색 5개 캡처** (10분): 시크릿 창에서 `삼성전자 연봉`, `한화시스템 연봉`, `중부발전 연봉`, `삼성전자 성과급 계산기`, `머니샐러리` — PC·모바일 첫 화면 각 1장(우리 위치·AI 브리핑 유무).
   - ★2026-09-25 추가(감사 NV-13·G10, +5분 — 넘치면 10/19 이월): 중견사 3개 `LIG넥스원 연봉`·`에이비엘바이오 연봉`·`한미반도체 연봉`(9/24 모바일 통합 웹 영역 자사 1·2·4위) 캡처 + 같은 화면의 신규 연봉 사이트 순위 D0 한 줄: kbizin.com · opensalary.com · jobcho.wiki · salary.getcash.kr · dmand.co.kr · jobda.im · salarycrew.com. 상위 5개 회사 SERP 의 날짜 표기와 AI 브리핑 인용 도메인도 한 줄.
3. ☐ **앵커 판정 자료** (5분): AdSense 보고서 → 최근 28일 → 분류 기준 **광고 형식**(자동 광고: 앵커/인페이지/비네트) 캡처 1장 + 정책 센터 경고 0 확인 캡처.
   - ★2026-09-25 정정: **판정이 아니라 28일 형식 스냅샷**이다(앵커는 9/1 이전부터 ON — 처치 없음). 앵커·인페이지·모바일 전면·사이드레일 행을 그대로 기록만. 같은 화면을 **날짜 × 광고 형식**으로 한 장 더 받으면 9/24 자동 인페이지 복구의 P0 7완료일(9/25~10/1) 확인 자료가 된다(`docs/ad-experiments.md` 2026-09-25 절 2).
   - **GA4 트래픽 획득 3건(같은 화면에서 보조 측정기준만 교체, 합 5분 — 초과 시 10/19 이월)**: ① 세션 소스/매체 `pwa / homescreen` 세션 수 1차 판정(9/13 기준선 0 대비) — 재방문 20~25% 중 PWA 기여분 귀속. 0이면 신규 설치 부재(InstallPwaBanner 노출/수락률 A3 ⑪과 함께 점검), 웹푸시 등 알림 제안으로 확장 금지(기각 레버) ② `kakao / share`·`copy / share`·`webshare / share` 행 비중 판정(9/13 은 존재 확인만) — 공유 코호트가 direct 절반 이상이면 공유 카피·OG 후속(세션 +2~5% 이하) 검토 ③ **위젯 임베드 호스트**: 보조 측정기준 **'세션 수동 광고 콘텐츠'**(utm_content) 추가 → 필터 '세션 소스' 정확히 일치 `widget` → 행(hostname)별 세션·참여 세션 수를 docs/metrics-log.md 에 기록(맞춤 측정기준 등록 불필요, 기본 제공 — R2 B2·B3 KPI '임베드 도메인 수' 데이터 소스). 값이 `(not set)` 만이면 배포 후 24h 미경과(엣지 캐시) 또는 임베드 호스트가 no-referrer 정책. 네이버 블로그는 임의 iframe 미허용이라 사실상 티스토리·워드프레스·기업 블로그만 집계.
   - (Claude) 9/13 탐색 분석(guide_cta_click × position)을 기간 배포일~10/4(D+28)로 재조회해 내부 링크 모듈 순위 확정 — 9/13 수치는 7일치라 상대 순위 참고용.

## 세션 5 — 10/19 (20분)
1. ☐ 서치콘솔 색인 생성 → 페이지 내보내기 재수출(상장사 219곳 색인률 게이트). 내보내기 시 **"색인 생성됨" 행도 내보내기(URL 목록)** — 상장사 /salary-db/listed/ 색인률을 색인+미색인 목록으로 계산하기 위함(없으면 `--section-total 219` 로 근사; 9/13 에 만든 URL-prefix 속성 `/salary-db/listed/` 의 페이지 화면이면 직접 읽힘).
   - ★2026-09-25 판정식 개정(10x L16'): '발견됨-미색인'·'크롤링됨-미색인' 사유별 URL 목록도 함께 내보낸다 — 크롤 커버리지(1 − 발견됨 ÷ 전체)가 70% 미만이거나 호스트 상태 '서버 연결'이 14일 연속 양호가 아니면 **'판정 불가(크롤 제한)'**로 기록하고 Phase 2 를 열지 않는다. 같은 세션에 네이버 서치어드바이저 사이트 진단의 색인·색인제외 추이와 네이버 웹문서에서 lite 표본 10개 제목 검색 결과를 한 줄씩.
2. ☐ AdSense 보고서 → 페이지 필터 `/salary-db/ranking`·`/salary-db/listed/`·`/guides` 전/후 14일 + 인피드 유닛 행 CSV(인피드 판정).
3. ☐ LinkPrice 캡처 + "상장사 확장 2월 진행 / 보류" 한 줄. + (같은 GA4 화면) 사내망·AI 리퍼럴 랜딩 재확인(9/13 교차표 대비) + Cloudflare Workers & Pages 사용량 재캡처(규칙 B 이후·피크 대비).

## 월 1회 루틴 (11/2 · 12/7 · 1/4, 15분)
AdSense 페이지·광고단위 28일 CSV 2장 → GA4 트래픽 획득 CSV → 서치콘솔 28일 zip → 서치어드바이저 캡처 3장 → 쿠팡 파트너스 리포트 → 실적 → **서브ID별** 28일 엑셀 → LinkPrice u_id → GA4 `utm_source=widget` × utm_content(hostname) 세션 수(metrics-log `widget_embed_hosts` 열, 월 1회). 원본은 리포 밖 보관, 문서에는 집계만 — `scripts/metrics-ingest.mjs log` 로 `docs/metrics-log.md` 1행.

## 남은 확인 항목 (5분 이내, 아무 세션에나)
- ☐ EEA 동의 메시지(CMP) 게시 — AdSense → 개인 정보 보호 및 메시지 → 유럽 규정 메시지 → 만들기 → 기본 스타일 → 게시. **앵커 판정(10/5) 후**에 한다(겹침 회피). 코드측 CSP는 2026-08-23 배포 완료. ★2026-09-25: 앵커 판정은 취소됐지만 광고 설정 변경을 겹치지 않도록 **P0 14완료일 조회(10/9)·10/10 판정 조회 뒤**에 한다.
- ☐ Cloudflare Pages → Settings → Environment variables에 `NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_MID`가 **등록돼 있으면** 1848295488인지 확인(없으면 할 일 없음).
- ☐ **Pages 로컬 발행 준비 기록**: 알려진 정상 Pages 배포·커밋과 롤백 ID, Cloudflare Git 빌드 중지, 저장소 변수 `PAGES_AUTO_DEPLOY_ENABLED=false`·`PAGES_LOCAL_PUBLISH_ENABLED=true`를 확인한다. 계정의 현재 값은 로컬 소스로 추정하지 않는다. GitHub CI는 Node 22의 광고 없는 Pages QA를 검증하며, 운영 패키지는 로컬 `pages:build`·`pages:verify`로 별도 생성한다. 기존 D1·환경 바인딩과 일반 방문자 광고를 보존하고, 로컬 Wrangler 로그인·기존 Purge 워크플로의 실행 권한을 확인한다. 새 Cloudflare 토큰을 GitHub에 등록하거나 토큰·시크릿 값을 기록하지 않는다.
- ☐ developers.kakao.com → 내 애플리케이션 → 플랫폼 → Web에 `https://www.moneysalary.com` 등록 확인.
- ☐ GA4와 AdSense가 **같은 구글 계정**인지 한 줄 답변 → 같으면 GA4 관리 → 제품 링크 → AdSense 링크 연결(페이지별 광고 수익을 GA4에서 보게 됨).
- ✅ **트리거형 — SK하이닉스 재협상 타결(완료, 지금 할 일 없음)**: 2026-09-16 수정안 총투표 가결 → 사이트 동기화 완료(커밋 a5328adb, 2026-09-20, sync kit 5점). 예전 당일 절차에 있던 'Sitemaps 다시 제출'과 D+1 '실제 URL 테스트'는 쓰지 않는다 — 다음에 비슷한 타결·확정 보도가 와도 아래 '게시 뒤 구글 확인' 규칙대로 사이트맵은 다시 내지 않고, D+1 확인은 비렌더링 GET 으로 한다. 동기화 세부는 `docs/drafts/sk-ps-sync-kit-2027.md` §3 런북 표(코드 동기화는 Claude).

## 현재 Pages 발행과 Purge 확인 (2026-10-17)

> ★2026-11-01: 아래 1~5 의 로컬 발행기·`cf-purge` 절차는 README 기준 역사 기록이다(README 설정값 `PAGES_CLOUD_PUBLISH_ENABLED=true`·`PAGES_LOCAL_PUBLISH_ENABLED=false`). 지금 게시는 이 문서 끝 '게시 절차와 실패 시 재시도 (2026-11)'를 따른다.

1. 운영자가 글별 발행을 승인하면 기존 초안 해시·달력·한도 검사를 거쳐 main에 반영한다. 저장소 변수 `PAGES_AUTO_DEPLOY_ENABLED=false`, `PAGES_LOCAL_PUBLISH_ENABLED=true`를 사용한다. GitHub의 정확한 SHA `verify` 성공은 필수이며 push 자체는 게시하지 않는다.
2. 깨끗한 최신 main 워크트리에서 `node scripts/pages-release-local.mjs --approved-commit <전체 SHA>`를 실행한다. 로컬 운영 빌드·검증과 사이트맵 보관 뒤 기존 Wrangler OAuth로 한 번 업로드한다. 컴퓨터와 프로세스가 완료까지 실행 중이어야 한다. 정기 게시 작업은 새로 등록하지 않는다.
3. 발행기는 canonical 배포 ID·커밋·빌드 및 기존 설정을 확인하고 `cf-purge`의 `pages-verified-purge`를 `workflow_dispatch`로 호출한다. 기존 GitHub `CF_API_TOKEN`은 Pages Read·Zone Cache Purge에만 사용한다. 로컬로 복사하거나 Wrangler에 전달하지 않으며, `CF_PAGES_API_TOKEN` 등 새 Cloudflare 토큰을 GitHub에 추가하지 않는다.
4. 실제 Purge의 요청 ID·배포 ID·커밋 영수증을 확인한 뒤 비렌더링 HTTP 16건과 전후 canonical 검사를 통과해야 한다. 비공개 응답의 캐시 금지 검사도 포함한다. 문서 JavaScript·광고·분석 요청·리디렉션 따라가기는 실행하지 않는다. 이후 사이트맵 변경분만 IndexNow에 제출한다.
5. `.artifacts/pages-release-local/<전체 SHA>/`에 단계별 결과와 이전 배포 ID를 보관한다. 중간 실패·모호한 업로드·기존 시도 기록이 있으면 검토를 위해 중단하며 자동 재업로드나 자동 롤백을 하지 않는다. 영수증을 지워 재시도하지 않는다. 로컬 발행을 중지하려면 `PAGES_LOCAL_PUBLISH_ENABLED=false`로 두고 GitHub 자동배포와 Cloudflare Git 빌드는 계속 끈다.

이전 GitHub 직접 업로드 실패와 토큰 권한 진단은 README와 기존 결과 기록에 보존한다. 아래 Workers 절차와 새 GitHub Pages Edit 토큰 등록안은 현재 발행 절차가 아니다.

## 배포 후 캐시 자동 Purge 설정 (Workers 전환)

**아래는 폐기된 Workers 전환 계획의 역사 기록이다. 현재 설정 절차로 실행하지 말고 위 Pages 절차를 따른다.** 특히 새 토큰 등록·Workers 대상 전환을 하지 않는다. 아래의 과거 성공 건너뛰기 설명도 현재 승인 발행기의 필수 Purge 영수증 검증에는 적용되지 않는다.

`cf-purge`는 게시가 끝난 대상의 활성 상태를 확인하고 캐시를 비우는 후속 작업이다. Worker 업로드·활성화·도메인 전환은 별도 게시 경로가 수행한다. 기본 대상은 여전히 Pages이므로 저장소 변수 설정 없이 초록 체크만 보고 Workers 전환 완료로 판단하지 않는다.

1. ☐ 먼저 기존 Pages 자동배포와 소스 발행 자동화를 중지한 상태를 확인한다. Pages 정상 배포·도메인·DNS·기존 D1은 롤백용으로 보존한다. 이 이행의 main merge/push는 그 확인 뒤에만 한다.
2. ☐ 저장소 Actions 변수 `CF_DEPLOY_TARGET=workers`, `CF_WORKER_NAME=moneysalary`를 설정한다. 시크릿 `CF_API_TOKEN`, `CF_ACCOUNT_ID`, `CF_ZONE_ID`를 정확한 이름으로 등록한다. 토큰은 해당 Worker deployment/version 읽기와 해당 zone 캐시 제거에 필요한 범위로 제한한다. 값은 채팅·문서·로그에 복사하지 않는다.
3. ☐ 게시 경로가 승인된 소스를 빌드하고 정확한 `workers/tag`를 붙여 활성화하는지 확인한다. push 실행은 GitHub SHA를 tag로 기대한다. dirty-tree 수동 릴리스는 Actions `workflow_dispatch`에 `target=workers`, 정확한 `release_tag`, 전체 `expected_version_id`를 지정한다. 수동 Workers 실행에서 버전 ID가 없으면 실패한다.
4. ☐ 작업은 한 버전이 100% 활성화됐는지와 tag를 확인하고, 대기 뒤 및 각 Purge 재시도 직전에 같은 deployment/version인지 재확인한다. 별도로 도메인이 그 Worker에 연결되는지와 앱 동작을 확인한다. 이 작업은 도메인 전환·앱 건강·D1 수신을 증명하지 않는다. Workers 모드의 설정 누락은 성공 건너뜀이 아니라 실패다.
5. ☐ 성공 로그에서 release tag와 version ID 및 `zone cache purged`를 확인한다. 실패하면 정확한 활성 릴리스·설정·권한을 먼저 확인한다. 알 수 없는 상태에서 Purge나 게시를 반복하지 않는다.

Pages 롤백 시에는 먼저 보존된 Pages 배포로 도메인 경로를 복구한 뒤 `target=pages`, 해당 `release_sha`로 Purge를 실행한다. Pages 모드는 성공한 커밋을 찾을 뿐 도메인을 되돌리지 않는다. Pages 자격정보 누락은 이전처럼 notice/성공 건너뜀이 가능하다. 자세한 [롤백 및 IndexNow 순서](contact-operations.md#pages-to-workers-deployment-transition-2026-10-17)를 따른다. 이 설정 절차는 아직 수행 완료로 기록되지 않았다.

## 분석 스크립트 (Claude 용 — CSV 도착 시 실행, 원본은 리포 밖)
```
node scripts/adsense-report.mjs window <일별.csv> <from> <to> [--compare <from2> <to2>] [--md]   # 기간 집계(+두 창 비교·변화율)
node scripts/adsense-report.mjs join <사이트일별.csv> <subset일별.csv> <from> <to> [--md]        # 날짜 조인 → subset 점유율·나머지 RPM/CTR/CPC
node scripts/adsense-report.mjs units <광고단위.csv> [--from <d> --to <d>] [--md]                 # 광고 단위별 표 + 우발 클릭/죽은 유닛 플래그
node scripts/adsense-report.mjs exp1 <광고단위_전.csv> <광고단위_후.csv> [--days <n1> <n2>] [--md] # 실험 #1 판정(유지/재검토/판정 불가)
node scripts/adsense-report.mjs --selftest                                                        # 예시 파일 2개 join 자가 점검
node scripts/metrics-ingest.mjs gsc-coverage <표.csv> <차트.csv> --not-indexed <사유별상세.csv>... [--indexed <색인목록.csv>] [--section /salary-db/listed/ | --section-total 219] [--out <gsc.json>]  # 색인/미색인·사유별 행수·상장사 lite 섹션 색인률(10/19 게이트)
node scripts/metrics-ingest.mjs ga4-sources <세션소스매체.csv> [--out <ga4.json>]                                        # GA4 트래픽 획득 CSV → 네이버 합산·direct·사내망·google·bing·AI·커뮤니티 점유
node scripts/metrics-ingest.mjs log --date <YYYY-MM-DD> --window "…" --ga4 <ga4.json> --gsc <gsc.json> --adsense "<방향만 — 애드센스 수치 금지(약관 비밀유지)>" --note "…"  # docs/metrics-log.md 집계 1행 append(원본 목록 금지)
#   v2 추가 플래그(2026-09-06): --gsc-block-clicks/-impr/-ctr/-pos/-window/-prev · --coverage-exmux --coverage-total (저장소 기록 금지 — 운영자 로컬 로그 전용. 총 커버리지는 멀티플렉스 때문에 건강 게이트로 못 씀 — ex-mux 로 판정)
node scripts/metrics-ingest.mjs --selftest                                                                              # 합성 예시로 자가 점검(exit 0 필수)
```
CSV 는 `C:\Users\ruby1\.moneysalary-secrets\adsense\` 에 두고 절대 경로로 지정. 2026-09-05 실측(6/1~9/4 조인 96일): 수동(추정) 수익 점유는 일부·클릭 점유는 그보다 큼·수동 CPC 는 나머지(자동광고 추정)보다 크게 낮음(수치 비공개).

## 참고: 광고 단위 목록 (2026-09-05 캡처 기준)
**현재 배선 7개**: 가이드중간 1848295488 · 디스플레이2 8284703133 · 멀티플렉스 1910866475 · 인아티클 3302558597 · 상단 9958502911 · 결과창_본문 5584143639 · PC_날개 1397486615. 이 7개가 누적 수익의 **대부분**(전부 아님)이고 나머지는 아래 사장 유닛 6종 — 종전 "살아 있는 7개 = 수동 수익 전부"는 **오류**.

★**2026-09-06 정정(광고단위 CSV × git 이력 실측) — 종전 "미사용" 서술은 오류였다**:
- **6458241606 (구 "머니샐러리_모바일_앵커")**: 미사용 유닛이 **아니다**. 2026-03-02~04-17 layout.tsx 하드코딩 모바일 앵커(50a41e7→3a9684f) → **2026-05-05~08-24 GUIDE_MID 정본 슬롯**(dbec822 `.env.production` 등록 → 13b7c62 2026-08-24 00:05 에 1848295488 로 교체). 누적 노출·클릭·수익 비공개 · **커버리지 13유닛 중 1위**. 타입은 디스플레이가 맞고 **현재 미배선 · 삭제 금지** · 재사용은 슬롯 env 접촉이므로 **승인 항목 N**(권고: 보존만).
- **2025-11 생성분 7개 중 5개는 실사용 이력이 있다** — 중앙01 3348584614 · 왼쪽01 2717302873 · 왼쪽02 1464657303 · 오른쪽01 2773143192 · 오른쪽02 1404221203. 1720efc(2025-11-24) 좌우 스티키 사이드바 배선 → 574a31a(2025-12-30) 재렌더 추가 → c667d2e(2026-02-12) 제거. 4종 합 노출·요청·수익 비공개 · **커버리지 낮음** — 이 커버리지는 유닛 결함이 아니라 **2025-12~2026-02 계정 채움률(당시 낮았음)의 잔상**이다(같은 창 수동 누적 요청과 근사 일치 = 그 시기 수동 활동의 사실상 전부). 중앙01은 요청 극소 · 노출 없음 — `flex justify-center` 안 `display:block` ins 로 폭 0px 이 된 구조로, 27a692c 가 고친 IN_ARTICLE 과 **같은 계열의 반복 패턴**. **중앙02 · 001 두 개만 CSV 에 행이 없어 진짜 무실적.**
- 시대 판별자: 평균 가시시간이 레거시 4종은 현행 유닛보다 크게 길다(수치 비공개).

인피드 유닛은 아직 없음(세션 3). `.env.production:12` 주석의 "6458241606 앵커 타입"은 8/24 시점 기록 — **타입은 디스플레이가 맞고 "미사용"만 오류**였다. env 파일은 규칙 1(슬롯 env)로 무접촉. 9/21 앵커 ON 은 자동광고 사이트 설정 토글이지 유닛이 아니므로 이 유닛 번호와 무관.

## 네이버 블로그 원고
운영자 블로그가 없어 발행 루틴은 없음. 원고 7편은 `docs/naver-blog/`에 보존(개설 시 재사용).

## 게시 절차와 실패 시 재시도 (2026-11)

README 기준 지금 게시 경로는 GitHub Actions 'Pages · 승인 후 게시'(`.github/workflows/pages-publish.yml`) 하나다. main 푸시나 CI 초록만으로는 게시되지 않고, 같은 커밋은 두 번 게시되지 않는다. 이 문서와 `docs/next-upgrade-plan-2026-09-11.md` 의 **P** 는 아래 1~4번을 뜻한다.

**게시 횟수 — 한 주에 1~2번으로 모은다(2026-11-01 운영자 '구글 개선' 승인 6번).** 게시할 때마다 자바스크립트 파일 이름이 새로 바뀌어 구글이 그 파일들을 다시 받아 간다. 11/1 Search Console 크롤링 통계에서 최근 90일 구글 크롤의 21%(약 1만 7천 회)가 자바스크립트 파일이었고, 표본 919개 중 708개가 서로 다른 주소였다. 그래서 평소 변경은 main 에 모아 두었다가 한 주에 한두 번만 게시하고, 그 주에 아래 '시즌 게시 달력'의 날짜 게시가 있으면 평소 변경도 그 게시에 함께 싣는다. 바로 게시하는 예외는 네 가지다: 급한 사실 정정(틀린 금액·세율·날짜), 달력에 정해진 날짜 전환·발표일 반영, 보안 수정, 깨진 페이지나 게시 뒤 생긴 오류(운영 회귀) 수정. 예외 게시에도 그때까지 main 에 모인 변경이 함께 나간다.

1. 에이전트가 변경을 main 에 합친다. 날짜로만 바뀌는 문구(보유세 기간·시즌 세트)를 켜는 날은 문서 한 줄 커밋이어도 된다.
2. GitHub 커밋 옆 ci 검사(verify)가 초록이 될 때까지 기다린다(약 40~46분). 초록 전에는 누르지 않는다.
3. 운영자: Actions → Pages · 승인 후 게시 → Run workflow → Branch main → approved_commit 에 main 최신 커밋 40자리 → Run.
4. 7~20분 뒤 초록이면 끝(publish 작업 완료). 끝날 때까지 main 에 아무것도 합치지 않는다. 확인은 `/.well-known/moneysalary-release.json` 의 commit 이 그 40자리인지 — 비렌더링 GET(`scripts/lib/qa-production-http.cjs` fetchProductionQaDocument, 또는 `curl -sS -A "Mozilla/5.0 MoneySalary-QA/1.0" --max-redirs 0`, 캐시 무력화 쿼리(?cb) 없이). 브라우저로 운영 페이지를 열어 확인하지 않는다(AGENTS.md).
5. 빨강이면 운영자는 run 번호만 알려 주고, 에이전트가 갈래를 정한다(먼저 6번·6b번에 해당하는지 본다).
   - **5a — 게시 전 실패**: 빨강이 'Verify exact approved CI and promote the existing deployment branch' 단계이거나 그 앞 단계(npm ci·'Capture the publication delta…')이고 아직 승격 전이다(대개 CI 가 아직 안 끝났거나 빨강). 에이전트 확인: `codex/pages-production` 끝 커밋이 그 40자리가 아니고, 실행 아티팩트 `pages-cloud-release-<run id>`(실행 주소 `/actions/runs/` 뒤 숫자 — 화면의 #번호가 아니다)에 promotion-state.json 이 없거나 그 phase 가 claimed 또는 checking-ci. 이때는 ci 초록을 확인한 뒤 같은 40자리로 Run workflow 를 다시 누르면 된다. 단, 게시 관문 코드 자체가 원인이면(#29 — 비교 응답 크기 상한 초과, `docs/release-retry.md`) 같은 40자리로는 같은 이유로 다시 멈춘다. 그때는 수정 커밋이 main 에 합쳐지고 그 커밋의 ci 가 초록이 된 뒤 새 main 40자리로 누른다.
   - **5b — 승격 뒤 실패**: 그 밖의 빨강 — 이미 승격됐거나(`codex/pages-production` 끝이 그 40자리) 승격 여부가 불명확한 경우(phase promotion-requested), 또는 'Verify the native Pages deployment…' 같은 뒤 단계 — 는 같은 커밋을 다시 게시할 수 없다(Re-run·Cloudflare Retry deployment 도 실패). 6번·6b번에 해당하지 않으면 에이전트가 `docs/release-retry.md` 에 "<실패 run 번호> 재시도 <날짜>" 한 줄을 더한 커밋을 main 에 합치고 2번부터 다시 한다.
6. 'Verify the native Pages deployment…' 단계만 빨강인데 `/.well-known/moneysalary-release.json`(비렌더링 GET, UA 에 MoneySalary-QA/1.0)의 commit 이 새 커밋이면 사이트는 반영된 것이다. 재시도하지 말고 바뀐 URL 만 네이버 수집 요청(10개 이하 — 이 경우 IndexNow 단계는 돌지 않았다).
   - **6b — IndexNow 단계만 빨강(lens-crawl-F04, 2026-11-13)**: 'Submit the verified publication delta once' 단계만 빨강이고 그 앞 Verify 단계가 초록이면 게시와 검증은 끝난 것이다. 다시 게시하지 않고 재시도 커밋도 만들지 않는다(다음 게시의 사이트맵 차이는 비어 있어 알림이 다시 나가지 않는다). 실행 요약(Summary)의 'IndexNow 알림' 줄을 본다. 공유(api.indexnow.org)가 HTTP 200 또는 202 이면 네이버와 빙에는 공유 경로로 전달됐고 네이버 직접 전송만 실패한 것이라 더 할 일이 없다. 공유도 실패했으면 요약(또는 아티팩트 `indexnow.json` 의 plan.urls)의 URL 을 네이버 웹 페이지 수집 요청으로 하루 10개 이하 올린다.

CI 대기 시간 연장(게시 작업이 CI 끝까지 기다리게 하는 코드 변경)은 이번 범위가 아니다 — 'CI 초록 뒤에 누른다'가 규칙이다. HTML 캐시 규칙이 꺼져 있으면 게시 뒤 Purge 는 필요 없다.

**게시 뒤 구글 확인** — 운영자, 또는 운영자 '구글 개선' 승인 7번(2026-11-01)에 따라 Claude 가 크롬에서 한다. Search Console 관리 화면만 연다.
- 색인 요청은 URL 검사 → '색인 생성 요청'으로 하루 10개 안팎만 한다. 대상은 그 게시에서 실제로 바뀐 핵심 URL 과, 아직 색인되지 않은 핵심 URL 의 첫 요청뿐이다(11/2~11/6 순서표는 저장소 밖 로컬 메모 — 경로는 `docs/gsc-sniping-log.md` 끝 '12/1 결정 체크포인트' 절). '할당량 초과'가 뜨면 그날은 멈춘다. 같은 주소를 다시 요청하거나 사이트맵을 다시 제출하지 않는다(구글이 1~2일마다 읽는다). IndexNow 는 네이버·빙용이라 구글 효과는 기대하지 않는다.
- robots.txt 가 바뀐 게시라면 다음 날: 설정 → robots.txt 보고서에서 구글이 새 파일을 가져간 시각이 게시 뒤인지 보고, 페이지 → '발견됨 - 현재 색인이 생성되지 않음' → '수정 결과 확인'을 누른다(첫 사례: 11/1 `/adgk/` 차단 게시). robots.txt 를 대조할 때는 `# END Cloudflare Managed Content` 아래만 빌드 산출물과 비교한다. 앞부분은 Cloudflare 가 붙인다(lens-crawl-F08).
- '실제 URL 테스트'는 누르지 않고, 보고서 안의 사이트 주소·예시 URL 도 열지 않는다(AGENTS.md — 운영 페이지를 화면으로 그리지 않는다). 위 'SK하이닉스 재협상 타결' 트리거 항목도 이 규칙을 따른다 — 'Sitemaps 다시 제출'은 하지 않고, D+1 확인은 '실제 URL 테스트' 대신 위 게시 절차 4번과 같은 비렌더링 GET 으로 HTML 에 바뀐 문구가 있는지 본다.
- 12/1 까지(보류되면 결정할 때까지) 매주 월요일 5분: 크롤링 통계 숫자를 `docs/gsc-sniping-log.md` 끝 '12/1 결정 체크포인트' 표에 한 줄 적는다.

## 시즌 게시 달력 (2026-11-02 ~ 2027-03-31)

버튼은 운영자 계정만 누른다: GitHub → Actions → 'Pages · 승인 후 게시' → Run workflow → Branch main → approved_commit = main 최신 커밋 40자리 → Run. 공통: 에이전트가 main 에 합침 → ci(verify) 초록 확인(약 37~46분) → 운영자 버튼 → 7~20분 뒤 초록. 끝날 때까지 main 에 합치지 않는다. 빨강이면 위 절차 5번(5a·5b)과 6번. HTML 캐시 규칙은 11/1 확인 기준 꺼져 있으므로 Purge 불필요(다시 켰다면 PD-04 결정부터). 데이터 파일을 바꾸는 날은 합치기 전에 `npm run verify:sitemap` — 바꾼 파일이 `scripts/sitemap-content-reviews.json` 어느 항목의 해시 대상이면 같은 커밋에서 그 항목을 다시 검토해야 CI 가 초록이 된다(삼성 파일은 `docs/growth-playbook-2026.md` §3 발표 런북).

1. 11/2(월)~11/3(화) 최우선: 보안 검사 수정(SEC-03, main `5ccd079e6`) 단독 게시 — 이것 없이는 CI 가 초록이 안 돼 아무것도 못 올린다. 화면 변화 없음.
2. 11/4(수)~11/6(금): 감사 A 묶음(직접 PR 몇 개 + 통합 PR 1개) — 문구·숫자 정정.
3. 11/25(수) 0시 이후, 권장 오전: 보유세 페이지·홈 칩 '종합부동산세 납부기간 12/1~12/15'(`src/lib/propertyTaxPeriod.ts` 11/25 경계). 새 커밋 필요. 생략하면 12/1 게시에서 같이 바뀐다(엿새 손해).
4. 12/1(화) 0시 이후, 권장 오전: 시즌 메뉴 OCT→DEC(`src/lib/seasonKey.ts` DEC 세트). 홈 추천 글은 3~5월 밖에서는 이미 성과급 우선이라 이 날 바뀌지 않는다(2026-11-21 정정). 빌드 날짜로 자동 결정되므로 아무 새 커밋이나 되지만, 저장소 일치를 위해 `tsx scripts/gen-season-key.ts` 재생성 포함 권장. 놓치면 12월 내내 10월 메뉴가 남고 12/7(월) 주간 점검 실패 메일이 온다.
5. 국회 예산·세법 통과 다음 날(보통 12/2~12/10, 선택): 공무원 2027 인상률·세법 문구(6번과 합쳐도 된다).
6. 12/16(수) 0시 이후: 보유세 비시즌 복귀(`propertyTaxPeriod.ts` 12/16 경계). 놓치면 지난 '12/1~12/15 납부' 문구가 남는다.
7. 삼성 TAI 하반기 공개 보도 당일(보통 12월 하순): `taiData.ts`(+`docs/next-upgrade-plan-2026-09-11.md` §5-1 P-3, 승인 시). samsung-bonus 폴더 파일이라 같은 커밋에 sitemap 원장 `/calc/samsung-bonus` 항목 갱신.
8. 공무원 2027 확정 봉급표 공표 당일(12월 말~1월 초): `docs/pay-2027-dday-runbook.md`.
9. 1/1(금·공휴일) 0시 이후 main 합침, 권장 1/1 오전 버튼: 4대보험 요율 2027 전환(`CURRENT_RATES_YEAR` — `docs/next-upgrade-plan-2026-09-11.md` §5-1, 선행 P-1~P-4 와 운영자 '고시 확인 시 예' 승인 전제). 0시 전에 합치면 verify:tax 가 CI 실패.
10. 1/2(토) 이후, 확인 2건(공무원 확정표·간소화 개통일)이 끝난 날(보통 1월 첫 주): JAN 수동 전환(`seasonKey.ts` `SEASON_KEY_OVERRIDE`). 미리 끝나면 9번과 합친다.
11. 삼성 4분기 잠정실적(보통 1/8 전후): `annualOp.ts` 4필드(전사 잠정치 — 히어로 문장만 바뀌고 계산기 'DS부문 영업이익' 기본값은 그대로, 7번과 같은 원장 갱신). 1월 말 확정실적 날 DS부문 연간 영업이익을 `dsProfitTrillion` 에 넣어 계산기 기본값을 바꾼다(같은 원장 갱신, `docs/growth-playbook-2026.md` §3).
12. SK하이닉스 PI 하반기·삼성 OPI(보통 1월 하순)·SK 4분기 실적: `opiData.ts`·`psData.ts` 등(원장 항목 `/calc/samsung-bonus`·`/calc/sk-hynix-bonus` 갱신). 최대 수익일이라 오전에 게시해 재시도 여유를 둔다.
13. 2월 SK하이닉스 PS 확정: `psData.ts`(원장 `/calc/sk-hynix-bonus` 갱신).
14. 3/11(목) 0시 이후: 연말정산 귀속연도 2027(`src/lib/yearEndSeason.ts`) + JAN 세트 만료(`seasonKey.ts` `SEASON_EXPIRES_KST`) → 다음 세트.
15. 2027-01-31(일): Next.js 15 의 보안판 제공이 끝난다(https://nextjs.org/support-policy). 그 뒤에 나온 next 경고는 고친 15.x 판이 없을 수 있어 자동 점검이 게시를 막는다. 1월 중 별도 가지에서 Next 16 시험 빌드를 끝내 둔다. (종전 15번 minimatch 예외 재검토는 필요 없다. 영향받는 판이 설치돼 있지 않아 2026-12-25 에 예외를 삭제했다.)

> **보안 검사 예외 — 운영자 승인 2026-11-18, 2026-11-22 해제(원래 기한 2026-12-18 UTC).** 자동 점검의 첫 단계(`npm run verify:framework-security`)가 picomatch 보안 경고 GHSA-fc5q-39xc-vjpf(높음, 2026-11-18 00:56 KST 검토 등록) 때문에 빨강이 되어 게시가 막혔다. 고친 버전은 어느 계열에도 없다(영향 범위 4.0.7 이하 전부, 제작자는 2026-10-21 수정 요청을 받아들이지 않음. 같은 문제를 고치겠다는 외부 수정안 #235·#240 은 합쳐지지 않고 닫혔고 #237·#238·#246 은 검토 없이 열려 있다. #254 는 2026-11-18 03:31 KST 에 저장소 구성원이 아닌 사람이 열었고 열린 채 합쳐지지 않았다). 다른 사용자가 2026-11-18 03:00 KST 에 경고 철회를 다시 요청했다고 적었지만 결론 시기는 알 수 없다. 2026-11-01 결정(승인 11번)의 기한부 예외 목록은 '보통 이하이면서 개발 전용'만 받으므로 이 경고는 넣을 수 없고, 바꾸려면 새 운영자 결정이 필요하다.
> - 제안(가지 `claude/sec-picomatch-1118`, 운영자 승인 뒤 다음 게시 가지에 합침): 같은 파일에 운영자 승인 예외 목록 `OWNER_APPROVED_ADVISORIES` 를 따로 둔다. **이것은 2026-11-01 규칙(승인 11번)을 고치는 일이다.** '운영자가 날짜를 적어 승인한 경고는 높음 등급이어도 잠시 통과시킨다'는 길이 새로 생기고, 다음에도 쓸 수 있다(목록은 최대 3개, 쓸 때마다 새 운영자 승인 필요). 경고 번호와 부품 이름이 정확히 같을 때만, '높음'까지만(치명은 항상 차단), 검토일부터 최대 31일이면서 점검하는 날부터도 최대 31일, `ownerDecision` 에 운영자가 승인한 날짜가 적혀 있을 때만 통한다. 검토일이나 승인일이 점검하는 날보다 뒤(미래)면 거절한다(점검 시계가 UTC 라 한국 날짜와 벌어지는 하루만 허용). 날짜를 미리 적어 기간을 늘리거나 승인 전에 통과시킬 수 없다. 다른 미검토 경고가 함께 걸린 부품은 그대로 막힌다. 기존 개발 전용 목록과 그 규칙은 바꾸지 않았다.
> - 기존 규칙과 다른 점: 운영자 승인 예외는 설치 목록(`package-lock.json`)이 '개발 전용'으로 표시하지 않은 부품에도 통한다. 이번 경고에서는 8개(anymatch, chokidar, fast-glob, micromatch, picomatch, readdirp, tailwindcss, tailwindcss-animate)가 그렇다. `tailwindcss-animate` 가 `dependencies` 에 적혀 있어 그렇게 표시될 뿐이고 실제로는 `tailwind.config.ts` 만 쓰는 빌드 도구다. 나중에 설치 목록을 건드리는 묶음에서 `devDependencies` 로 옮기면 표시가 사실과 맞게 된다(그것만으로 점검이 초록이 되지는 않는다. 높음 등급이라서다).
> - 운영자 결정: 2026-11-18(KST) 채팅으로 승인했다(제안 그대로 — 경고 1개·부품 1개, 더 넓히지 않음). 그래서 값은 `ownerDecision: '2026-11-18'` 이다. 이 값이 날짜가 아니면(`PENDING` 등) 검사는 다시 빨강이 된다(실수로 통과하지 않는다).
> - 승인 뒤 순서: ① `ownerDecision` 을 승인한 날짜(한국 날짜 2026-11-18)로 바꾸는 커밋 ② 가지 전체(새 예외 목록, 점검 출력, Worker 묶음 검사, 테스트, 문서)를 다음 게시 가지에 합침 ③ main 푸시 ④ 자동 점검(약 40분) 초록 ⑤ 운영자 게시 버튼. 예외는 2026-12-18 UTC 까지이고 2026-12-19 09:00 KST(00:00 UTC)부터 새로 올리는 수정이 다시 막힌다(12/16 날짜 게시는 기간 안이다). **2026-12-15 무렵 이 경고를 다시 확인한다**(고친 버전이 나왔는지, 경고가 철회됐는지 — 2026-11-22 해제로 더 필요 없음). 그때까지 고친 버전도 경고 철회도 없으면 새 검토와 새 승인이 있어야 한다. 예외가 켜져 있는 동안 점검 기록마다 `OWNER-APPROVED EXCEPTION IN FORCE` 줄이 찍힌다.
> - 확인한 것: 시험용 Pages 빌드(`.pages-qa`, 같은 설치 목록으로 만든 것)에서 방문자 요청을 처리하는 Worker 묶음에는 npm 부품이 하나도 없다(빌드 기록 `generated/worker-metafile.json` 입력 40개가 전부 자체 소스). 게시되는 자바스크립트 450개에서 picomatch 코드 흔적은 0건이고, 독립 검토에서 html·txt·rsc 2,626개도 0건이었다. 이 부품은 빌드·검사·테스트 때 저장소 설정의 파일 패턴에만 쓰이고, 저장소 설정에는 문제가 되는 패턴 모양이 없다.
> - 방문자 요청을 처리하는 Worker 는 실제 게시용 빌드에서도 구조상 이 부품이 없다: 입구가 고정되어 있고(`scripts/pages-build.mjs` 의 `pagesWorkerEntrySource` 가 `cloudflare/pages-entry.ts` 만 다시 내보냄) 그 묶음에 들어가는 저장소 파일 어디에도 npm 부품 import 가 없다(독립 검토 2라운드).
> - 가정한 것: 방문자에게 보내는 파일(자바스크립트 등)은 시험용 빌드에서만 확인했고 실제 게시용 빌드는 직접 열어 보지 않았다. 같은 코드와 같은 묶음 도구로 만들므로 내용이 같다고 본다. 그리고 같은 가지에서 Worker 묶음 검사(`assertPagesWorkerBundle`)에 '`node_modules` 의 파일 패턴 부품 금지' 규칙을 더했다. **이 검사는 게시용 빌드에서도 돌므로 게시용 빌드가 지금보다 엄격해진다**(그런 부품이 Worker 에 들어가면 빌드가 멈춘다). 지금 Worker 는 통과한다. 외부 빌드 도구가 설정값과 저장소 파일 경로만 이 부품에 넘긴다는 점도 호출 하나하나 따라가 확인하지는 않았다.
> - Next.js 안에 따로 들어 있는 picomatch 복사본(`next/dist/compiled/picomatch`)에도 같은 약점이 있지만 `npm audit` 에는 보이지 않는다. 빌드 때만 돌고 게시물에는 없다(이미지 최적화 꺼짐, 기존 Next 금지 규칙이 Worker 반입을 막음). 나중에 Next 를 올려도 이 경고가 해결된 것은 아니다.
> - 에이전트 주의: 이 점검을 확인할 때 실제 `npm audit` 을 돌리지 않는다. `npm audit` 은 설치된 모든 부품의 버전 문자열을 npm 서버로 보내는데, 직접 고쳐 쓰는 braces 의 버전 이름에 사이트 이름이 들어 있다. 저장해 둔 audit 결과를 출력하는 대역 npm(`npm_execpath`)으로 오프라인 확인한다. GitHub 의 자동 점검은 처음부터 이 문자열을 보내 왔다. 설치 목록을 건드리는 다음 묶음에서 버전 이름을 사이트 이름이 없는 것(예: `3.0.3-local.1`)으로 바꿀지 운영자에게 묻는다.
> - 고친 버전이 나오면: `npm view picomatch version time --json` 으로 확인 → 버전 올림 → `OWNER_APPROVED_ADVISORIES` 항목 삭제(점검 기록에 `no longer needed` 로 표시된다). 경고가 철회돼도 같은 방법으로 항목을 지운다.
> - **2026-11-22 해제:** GitHub 가 2026-11-18 에 이 경고를 철회했고(보안 문제 아님) 점검이 항목을 `no longer needed` 로 표시해, `OWNER_APPROVED_ADVISORIES` 를 빈 목록으로 바꿨다. 2026-11-19 에 등록된 next 경고 3건(GHSA-7qx7-33qx-rqx2·GHSA-f3mh-rxg3-f5g2·GHSA-pc58-hwjq-p385, 모두 보통)은 예외가 아니라 운영자 결정(2026-11-22)에 따라 next 15.5.29 로 올려 해결했다.

## 게시 빌드용 GitHub 읽기 전용 토큰 (운영자 작업, 2026-11-13 승인)

왜: Cloudflare 가 게시 빌드를 할 때 GitHub 에 '승인 버튼·CI 초록이 맞는지' 12~14번 묻는다. 지금은 이름 없이(익명) 묻는데, 익명 질문은 Cloudflare 빌드 서버 전체가 함께 쓰는 시간당 60번 한도라 바닥나면 게시가 실패한다(#23 은 기록으로 확인 — `docs/release-retry.md`, #16·#19·#26 은 같은 원인으로 추정). 읽기 전용 토큰을 넣으면 운영자 GitHub 계정 몫의 한도(시간당 5,000번)로 묻는다. 토큰은 읽기만 하며 사이트·코드·광고를 바꿀 수 없다.

1. 토큰 만들기(GitHub, 5분): GitHub 오른쪽 위 프로필 사진 → Settings → 왼쪽 맨 아래 Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.
   - Token name: `moneysalary-pages-build-read` · Expiration: Custom → 오늘부터 1년 뒤 날짜(GitHub 문서 기준 기한은 366일까지 — 더 먼 날짜는 고르지 않는다).
   - Resource owner: whatisyourdreambro · Repository access: **Only select repositories** → `whatisyourdreambro/my-salary-calculator` 하나만.
   - Permissions → Repository permissions: **Actions = Read-only**, **Contents = Read-only**, **Metadata = Read-only**(자동). 다른 권한은 모두 No access 그대로.
   - Generate token → 화면에 한 번만 보이는 `github_pat_…` 값을 복사한다. 이 값을 채팅·메모·저장소 어디에도 붙여 넣지 않는다(Claude 에게도 보내지 않는다).
2. Cloudflare 에 넣기(3분): Cloudflare 대시보드 → Workers & Pages → 사이트 Pages 프로젝트 → Settings → Environment variables(또는 Variables and Secrets) → **Production** → Add → 이름 `MSY_GITHUB_READ_TOKEN`, 값 = 복사한 토큰, 종류 **Encrypt(Secret)** → Save. Preview 쪽에는 넣지 않는다.
3. 잘 되는지 보는 법: 토큰을 넣은 뒤의 첫 게시(Actions 'Pages · 승인 후 게시')가 끝나면 Cloudflare → 그 Pages 프로젝트 → Deployments → 맨 위 배포 → 빌드 로그에서 `githubAuth` 를 찾는다(Ctrl+F). 빌드 명령이 끝날 때 찍히는 한 줄이고, 그 뒤로 Cloudflare 의 업로드 줄이 이어진다. 빌드 로그만 보고 배포 주소(`….pages.dev`) 링크는 열지 않는다(AGENTS.md).
   - `"githubAuth":{"tokenProvided":true,"tokenUsed":true,"tokenRejected":false}` — 정상이다.
   - `"tokenProvided":false` — 변수가 빌드에 전달되지 않았다. 이름 철자(`MSY_GITHUB_READ_TOKEN`)와 Production 칸, Save 를 확인하고 2번을 다시 한다.
   - `"tokenProvided":true` 인데 `"tokenUsed":false` — 값이 잘못 복사됐다(공백·줄바꿈·따옴표가 섞임 등). 2번을 다시 한다.
   - `"tokenRejected":true` — GitHub 가 토큰을 거절했다(만료·권한·저장소 선택 오류). 1번부터 새로 만든다.
   - `githubAuth` 줄이 없다 — 이 기능이 아직 게시되지 않은 빌드이거나, 빌드가 토큰과 무관한 다른 이유로 멈춘 것이다. 다음 게시에서 다시 본다.
   - 위의 토큰 문제 세 가지(전달 안 됨·잘못 복사·거절)에서는 게시가 멈추지 않는다 — 그 게시는 예전처럼 익명으로 계속 진행된다.
4. 만료되면: 1년 뒤 토큰이 만료돼도 게시는 멈추지 않는다 — 빌드가 거절을 알아채고 그 자리에서 예전 익명 방식으로 돌아간다(다만 한도 바닥 실패가 다시 생길 수 있다). 만료일을 달력에 적어 두고, 그 전에(GitHub 가 만료 안내 메일을 보내면 그때) 1번으로 새 토큰을 만들고 2번에서 같은 이름의 값을 바꾼 뒤 옛 토큰은 GitHub 에서 Delete 한다.
5. 하지 않는 것: GitHub 저장소 Secrets 나 Actions 에 넣지 않는다(게시 작업은 Cloudflare 자격증명·배포 훅을 쓰지 않는 규칙 그대로). 쓰기 권한·다른 저장소 권한을 주지 않는다.
