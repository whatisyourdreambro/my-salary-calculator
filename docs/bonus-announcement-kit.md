# 성과급 지급률 확정 공지 키트 — 1~2월 런북

> 운영자 2026-09-27 승인 6: "1~2월 성과급 발표 때 samsung-bonus / sk-hynix-bonus / hyundai-bonus 설명문(description)에
> '지급률 확정(날짜, 회사 공지)' 구절을 회사별로 한 번 덧붙인다. 키트는 지금 잠든 상태로 준비한다."
>
> 2026-10-23 정리: 운영자 2026-10-08 지시(공개 출처만 — 언론 보도·회사 뉴스룸·DART)에 따라 구절을 **'지급률 확정(M/D 보도)'** 로 바꿨다.
> '회사 공지'·'사내 공지'를 출처처럼 적지 않는다.
> 코드: `src/data/bonusAnnouncements.ts` · 테스트: `src/lib/__tests__/bonusAnnouncements.test.ts` · 배포: 2026-09-27 브랜치 `claude/r8-bonus-announce-kit-20260927`(휴면, 출력 바이트 동일).

## 1. 지금 상태 (휴면)

- 세 항목 모두 `{ confirmed: false, rateLabel: null, date: null, source: null }`.
- 세 페이지의 description·og·twitter·JSON-LD description·공유 설명이 4ef59a4b 와 같다(테스트 + 프리렌더 HTML·RSC 대조).
- 꼬리 구절은 **meta description 과 그 복사본(JSON-LD·공유 설명)에만** 붙는다. 화면 문장·H1·광고 위 문구는 건드리지 않으므로 광고 위치가 바뀌지 않는다
  (테스트가 `PAGE_DESC` 를 description 자리 밖에서 쓰지 못하게 막는다).

## 2. 켜는 날 (지급률 확정이 보도된 날, 동결기 11/1~1/31 에도 가능 — 문자열·데이터만, 새 URL 없음)

1. **출처 확인**: 언론 보도(또는 회사 뉴스룸·공시)로 지급률 확정을 확인하고, 그 URL 을 `source` 와 커밋 본문에 남긴다. 추정·전망 보도는 쓰지 않는다.
   사내 공지 원문을 인용하거나 '사내 공지에 따르면' 처럼 내부 자료를 가진 듯한 표현은 쓰지 않는다(운영자 2026-10-08).
2. **한 항목만 채운다** — `src/data/bonusAnnouncements.ts` 에서 해당 회사 줄의 네 칸을 한 번에:
   ```ts
   "samsung-bonus": { confirmed: true, rateLabel: "2026년 OPI", date: "2027-01-27", source: "https://…" },
   ```
   - `rateLabel`: 무엇의 지급률인지 이름만(12자 이하, 숫자·%·괄호·'지급률' 금지). 수치는 계산기 데이터 파일(opiData·psData 등) 갱신 몫이다.
   - `date`: 확정 보도일(KST). 2027-01-01 ~ 2027-02-28 밖이면 테스트가 실패한다.
   - 결과: description 끝에 ` 2026년 OPI 지급률 확정(1/27 보도).` 가 한 번 붙는다.
3. **삼성 OPI 라면** `src/data/opiAnnouncement.ts`(홈 1월 배너 OPI 슬롯)도 같은 보도로 채운다 — 별도 파일·별도 줄.
   그리고 **예상 투표를 닫는다**: `src/data/opiVote.ts` 의 `OPI_VOTE_RESULT` 하나에 날짜·매체·주소·사업부별 확정 지급률을 적는다(보도에 없는 사업부는 뺀다).
   ```ts
   export const OPI_VOTE_RESULT = { date: "2027-01-15", press: "매체 이름", source: "https://…", rates: { ds: 50, mx: 0 } } as OpiVoteResult | null;
   ```
   그 판부터 계산기 쪽의 투표는 표를 받지 않고, 확정 지급률 옆에 모인 예상을 보여 준다. `opiAnnouncement` 만 채우면 `voteOpi.test.ts` 가 실패한다.
   채우지 않아도 2027-02-01 0시부터는 표를 받지 않는다(`OPI_VOTE_ENDS`).
4. **게이트**: `npx vitest run src/lib/__tests__/bonusAnnouncements.test.ts src/lib/__tests__/voteOpi.test.ts` · `npx tsc --noEmit` · `node scripts/ad-audit.mjs --diff --base origin/main`(ERROR 0 / WARN 0) · `npm run build` →
   바뀐 페이지 프리렌더 HTML 에서 `<meta name="description"` 끝의 구절 1회 확인 · `npm run verify:autoads`(소실 0%).
   화면 문장을 바꾸지 않으므로 adpos 는 해당 1쪽 4폭 동일 확인만.
5. **알림**: `npx tsx scripts/season-announce.ts event E10`(삼성) / `E11`(SK하이닉스·현대차) 목록대로. 이 세 URL 은 sitemap lastmod 손잡이가 `bonus-engine`(공유 날짜)이라
   사이트맵 diff·[indexnow] 에 나오지 않는다 — 'diff 밖 수동 요청'으로 네이버 수집 요청 1개.
6. **피드**: R4-RSS(rss-tables, `TABLES_FEED_META`)가 main 에 들어온 뒤라면, 이 세 URL 이 피드 메타에 설명문을 따로 들고 있는지 확인하고 같은 커밋에서 맞춘다.
7. main 에 합침 → CI 초록 → 운영자 'Pages · 승인 후 게시' → 운영 HTML 에서 구절 확인(비렌더링 GET — `scripts/lib/qa-production-http.cjs` fetchProductionQaDocument, 또는 `curl -sS -A "Mozilla/5.0 MoneySalary-QA/1.0" --max-redirs 0`, 캐시 무력화 쿼리(?cb) 없이). 합침·CI·게시 시각을 `docs/ad-experiments.md` 3(c)에 적는다.
   - 게시가 빨강이면 운영자는 run 번호만 알려 주고, 에이전트가 `docs/operator-console-pack.md` '게시 절차와 실패 시 재시도 (2026-11)' 5a·5b·6 으로 갈래를 정한다(승격 전 실패는 CI 초록 뒤 같은 40자리로 다시 Run, 승격 뒤 실패는 `docs/release-retry.md` 한 줄 커밋으로 새 커밋을 만들어 다시). HTML 캐시 규칙이 꺼져 있으면 Purge 는 필요 없다.

## 3. 끄는 법 · 저절로 꺼지는 날

- 되돌리기: 해당 줄을 `{ confirmed: false, rateLabel: null, date: null, source: null }` 로 되돌려 배포.
- 빌드 날짜가 **2027-03-31 을 넘으면** 구절이 붙지 않는다 — 4월 이후 첫 배포에서 저절로 빠진다(그 전에 배포가 없으면 계속 보인다).
- 보도일보다 이른 빌드에서는 붙지 않는다 — 날짜를 미리 채워 둬도 새지 않는다.

## 4. 규칙 (R6-07 성과급 키트와 같은 선)

- 회사 하나에 한 번만(한 시즌 한 번). 같은 설명에 두 번 붙지 않는다(멱등).
- 설명 변경은 주 3개 이하, 사건 하나에 회사 하나. 날짜 기반 일괄 교체 금지. 23개 계산기 Client.tsx 무접촉.
- 참고: 구절은 설명문 **끝**에 붙으므로 검색 결과 스니펫 길이(한글 약 80~90자)를 넘는 부분은 잘려 보일 수 있다
  (종전 길이 samsung 96 · sk-hynix 126 · hyundai 111자 + 구절 약 30자). 앞쪽 배치는 승인 범위 밖이라 하지 않는다.

## 5. 휴면 검증 기록 (2026-09-27, 커밋 `fbbe0f3b`)

- 같은 디렉터리에서 `4ef59a4b` 와 `fbbe0f3b` 를 차례로 `npm run build`(둘 다 exit 0, prebuild ad-audit ERROR 0 / WARN 0, 정적 2,503쪽)해 `.next/server/app` 프리렌더 7,493개 파일을 대조했다.
  - `/calc/samsung-bonus` · `/calc/sk-hynix-bonus` · `/calc/hyundai-bonus` 의 `.html`·`.rsc`·`.meta` 9개: **BUILD_ID 치환만으로 바이트 동일**.
  - 사이트 전체: 청크 파일명 해시·청크 목록 순서·RSS lastBuildDate 를 정규화하면 7,480개 동일. 남은 13개 HTML 은 script 블록을 뺀 DOM 과
    인라인 RSC 텍스트(청크 목록 정규화)가 모두 같다 — 같은 소스를 두 번 빌드해도 생기는 청크 순서 차이와 렌더 때 Math.random 장식(/lotto·/mbti-salary)뿐.
- `npm run verify:autoads` 통과(11쪽 기준 경로 소실 0.0%) · `node scripts/ad-audit.mjs --diff --base 4ef59a4b` ERROR 0 / WARN 0.
- 화면 문장 변경이 없어 adpos 폭 스윕은 해당 없음(설명문은 head 메타와 JSON-LD·공유 설명에만 들어간다).
