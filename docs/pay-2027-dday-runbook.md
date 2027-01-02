# 2027 봉급표 D-Day 런북 (R6-03)

작성 2026-09-27 · 고침 2026-12-26 · 도구: `scripts/pay-official-parse.mjs`(별표 3·10·11), `scripts/law_pay_tables.py`(별표 13·4) · 데이터 자리: 아래 '자료 네 칸'

4대보험 요율과 최저임금을 바꾸는 1월 1일 게시는 다른 문서입니다: `docs/new-year-2027-runbook.md`.

개정 공무원보수규정이 **공포**되고 봉급표 원문을 볼 수 있게 되면, **24시간 안에** 확정 숫자를 사이트에 올리는 절차입니다.
숫자는 손으로 옮기지 않습니다. 원문 HTML 표를 파서로 읽고, 파서를 쓸 수 없으면(PDF·HWP·그림뿐) 두 번 따로 입력해 차이 0을 확인합니다.

- 누가: Claude 가 1~7단계와 게이트를 합니다. 운영자는 CI 초록 뒤 **'Pages · 승인 후 게시'** 버튼과 수집 요청만 합니다.
- 바꾸는 것: 아래 '자료 네 칸'과 `/civil-servant-pay-2027` 의 수정일 네 줄. 글은 고치지 않습니다. 새 URL·새 컴포넌트·광고 변경은 없습니다.
- 확정의 기준은 **공포**입니다. 국무회의 의결 기사나 보도 수치로는 넣지 않습니다(점검 함수가 근거에 '공포'가 없으면 막습니다).

## 자료 네 칸 — 채우면 글과 표가 저절로 바뀝니다

| 언제 | 어디에 무엇을 | 저절로 바뀌는 것 |
|---|---|---|
| 국무회의 의결일 | `src/lib/payTablesFull2027.ts` `PAY_APPROVAL_2027` ← 인사혁신처 보도자료 숫자(0-b) | 봉급표 네 쪽의 일정 4단계와 첫 질문, 일반직 쪽의 제목과 '월 300만원' 글(문단과 표의 마지막 칸). 다른 표는 계속 예상입니다 |
| 봉급표 공포 | 같은 파일 `PAY_FULL_2027` ← 별표 3·10·11(5-1) | 봉급표 네 쪽의 제목·설명·첫 문장·표·질문·세후 표·초임 내역·1월과 2월 입금액, `/calc/civil-servant-net-pay` 의 첫 화면(2027년 봉급과 보험료율, '미리보기'는 '2026년보다 얼마 늘었나'로)과 맨 아래 글 |
| 같은 날 | `src/lib/militaryPayFull.ts`·`securityPayFull.ts` ← `python scripts/law_pay_tables.py 2027`(5-3) | `/military-pay-2026` 의 제목·설명·배지·첫 문장·병 봉급 네 칸·하사와 소위 첫 월급·간부 세후·정근수당·오른 비율·예산 상태 줄, 계산기의 병사, 공안직 표 |
| 수당규정 공포 | `src/lib/civilServantAllowances2027.ts` `ALLOWANCE_DECREE_2027` ← 원문과 대조한 뒤 근거 한 줄(8-b) | '개정안' 문구가 확정 문구로, 시간외 단가·위험근무수당·화재진화수당·하사 직급보조비와 세후 금액이 새 수당으로, 계산기의 수당과 각주도 함께. 군인 쪽의 수당 글과 `/firefighter-pay-2026` 의 수당 문단도 이 칸만 봅니다 |

네 칸은 서로 다른 날 채워도 됩니다. 수당규정이 늦으면 세후 금액은 2026년 수당으로 셈하고 '개정안대로면'이라고 적습니다. 수당규정 칸은 `PAY_FULL_2027` 보다 먼저 채우지 않습니다(테스트가 막습니다). 상태마다 화면이 어떻게 나오는지는 `src/lib/__tests__/pay2027Rehearsal.test.ts` 가 가짜 표로 매번 확인합니다.

## 지금 상태 (2026-12-25)

- 2027년 예산(총보수 3.9% 인상)은 2026-12-02 국회를 통과했습니다.
- 공무원보수규정 개정안(인사혁신처 공고 제2026-670호)과 수당규정 개정안(제2026-671호)은 2026-12-22 예고됐습니다. 공고 첨부에 봉급표 별표는 없습니다.
- 국가법령정보센터의 현행 규정은 대통령령 제36547호(2026-07-30 일부개정)입니다. 2027 봉급표는 공포되지 않았고, 인사혁신처 2027 봉급표 주소는 첫 화면으로 넘어갑니다.
- 최근 공포일: 2026-01-02, 2025-01-03, 2024-01-05, 2023-01-06. 개정안은 12월 마지막 주 국무회의에서 의결되는 일이 많지만(2026년분은 2025-12-30 의결), 확정표는 공포 뒤에 넣습니다.
- 교사·경찰·소방 2027 쪽은 10월에 나가지 않았습니다. 2026-12-26 게시(P1)에 예상 상태로 처음 나갑니다. 확정 주간 전에 검색 로봇이 읽을 시간을 두려는 것입니다.

---

## 당일 명령 (이 순서대로)

Git Bash, 작업 워크트리 루트에서 실행합니다. 종료 코드는 `echo "exit=$?"` 로 바로 읽습니다(파이프 뒤에서 읽지 않음). 설명은 아래 같은 번호 단계에 있습니다.

```sh
export MSYS_NO_PATHCONV=1
OUT="$(cygpath -m "$HOME")/moneysalary-exports/pay-official"   # 저장소 밖(사용자 폴더)
PREV=scripts/__tests__/fixtures/pay-official/mpm-2026.html
NEW=$OUT/mpm2027-YYYYMMDD.html                          # 2단계에서 저장한 파일

# 3단계 — 파서 확인, 2027 표 읽기, 붙일 조각 만들기. 셋 다 exit=0
node scripts/pay-official-parse.mjs $PREV --against-module; echo "exit=$?"
node scripts/pay-official-parse.mjs $NEW --prev $PREV --json $OUT/pay-2027.json; echo "exit=$?"
node scripts/pay-official-parse.mjs $NEW --prev $PREV --emit-ts > $OUT/pay-2027-fragment.txt; echo "exit=$?"

# 5단계 — src/lib/payTablesFull2027.ts 에 조각을 붙이고, 군인·공안직 표를 읽고, /civil-servant-pay-2027 수정일 네 줄을 고친 뒤
python scripts/law_pay_tables.py 2027; echo "exit=$?"      # 국가법령정보센터의 별표 13·4 (pypdf 필요)
npx vitest run payTablesFull2027 pay2027ConfirmedSlot pay2027Rehearsal y27RankPay payForecast2027 payTableSnippets y27CivilExtraPay y27MilitaryPayFull militaryBudget2027 militaryNetPay civilServantAllowances2027 civilServantNetPay civilNetPayClient calcArticles sitemapContentDates; echo "exit=$?"

# 7단계 — 게이트
npx tsc --noEmit -p .; echo "exit=$?"
npm run verify:sitemap; echo "exit=$?"
npm run verify:tax; echo "exit=$?"
npm run verify:site; echo "exit=$?"
npm run ad-audit; echo "exit=$?"
npm test; echo "exit=$?"
node --test scripts/__tests__/*.test.mjs; echo "exit=$?"
npm run qa:build; echo "exit=$?"                        # 이어서 광고 위치 스윕(7단계)

# 6단계 — 나머지 표면 찾기
git grep -nE "예산안 3\.9%|봉급표 예상|봉급표 전망|봉급 전망" -- src/config src/lib src/app/table
```

---

## 0. 전제 — 시작 전에 확인할 것

| 무엇 | 확인 |
|---|---|
| `src/lib/payTablesFull2027.ts`(`PAY_FULL_2027 = null`), 2027 교사·경찰·소방 3쪽, 테스트 3개 | 2026-12-26 게시(P1)에 들어 있음. 운영 `/teacher-pay-2027` 이 200 인지 |
| 세 쪽의 첫 공개일 `src/config/siteDates.ts` `PAY_2027_PAGES_PUBLISHED = "2026-12-26"` | 실제 첫 게시일이 다르면 이 한 줄만 고침. 그날 0시(KST) 전에는 `verify:sitemap` 이 '미래 날짜'로 실패하는 것이 정상 |
| 게시 경로 = GitHub Actions 'Pages · 승인 후 게시' | main 푸시와 CI 초록만으로는 게시되지 않음 |

이 표의 첫 줄이 main 에 없으면 아래 절차를 시작할 수 없습니다.

## 0-b. 국무회의 의결일에 할 일 (공포 며칠 전, 2026년분은 2025-12-30)

의결일에 인사혁신처가 보도자료를 냅니다. 2025-12-30 보도자료(https://www.mpm.go.kr/mpm/comm/newsPress/newsPressRelease/?boardId=bbs_0000000000000029&mode=view&cntId=4187)를 열어 확인한 결과, **전체 봉급표는 붙어 있지 않고** 공통 인상률, 7~9급 1호봉 추가 인상률(3.5% + 3.1% = 6.6%), 9급 초임 보수(봉급+수당, 연 3,428만원·월 286만원), 수당 개정 내용만 있었습니다. 표는 공포(2026-01-02) 뒤에 나왔습니다.

그래서 의결일에는 `PAY_FULL_2027` 을 채우지 않고, `src/lib/payTablesFull2027.ts` 의 `PAY_APPROVAL_2027` 만 채워 바로 게시합니다(검색이 가장 많은 날입니다). 글은 고치지 않습니다.

```ts
export const PAY_APPROVAL_2027 = {
  date: "2026년 12월 ○일", // 의결일
  commonRate: 0.039, // 공통(총보수) 인상률
  entryRate: 0.0○○, // 7~9급 1호봉 봉급 인상률(공통 + 추가). 2026년분은 0.066
  entryRateCoversPoliceFire: true, // 보도자료가 순경·소방사 1호봉도 같다고 밝혔을 때만. 아니면 줄을 지움
  entryYearly: 3○○○, // 9급 초임 보수(봉급+수당) 연, 만원. 2026년분은 3428
  entryMonthly: 3○○, // 같은 보수의 월평균, 만원. 2026년분은 286
  sourceUrl: "https://www.mpm.go.kr/…", // 그 보도자료
} as PayApproval2027 | null;
```

- 바뀌는 곳: 네 쪽의 일정 4단계('국무회의 의결 완료 — 공포 전')와 첫 질문의 답, 일반직 쪽의 제목('3.9% 인상 의결')과 '월 300만원' 문단·표의 마지막 칸(2026년 9급 1호봉 봉급 × (1 + 저연차 인상률), 백원 단위). 다른 표는 계속 3.9% 예상이고 제목에 '확정'은 쓰지 않습니다.
- 비율은 3.9 가 아니라 0.039 로, 초임 보수는 원이 아니라 만원으로 적습니다. 단위나 날짜 꼴이 어긋나면 `payTablesFull2027.test.ts` 가 막습니다.
- 손 확인: '월 300만원' 표 마지막 칸의 합계가 보도자료의 월평균과 1만원 안에서 같은지 봅니다(2026년 칸은 286만원으로 같습니다). 다르면 수당 가운데 바뀐 것이 있다는 뜻이니 8-b 의 값을 먼저 봅니다.
- 보도자료에 없는 숫자가 있으면 채우지 말고 7단계로 넘어가지 않습니다. 네 숫자가 모두 있어야 문장이 맞습니다.
- 봉급표가 공포되면 이 칸은 지우지 않습니다. 확정 글이 앞서고, 9급 초임 보수만 '인사혁신처가 밝힌'이라고 계속 씁니다.
- 7단계 게이트와 스윕은 그대로 합니다.

## 1. 감시 (매일 09:00·18:00 KST)

1. 국가법령정보센터(law.go.kr) 공무원보수규정: 현행 머리말의 대통령령 번호와 공포일이 바뀌는지. 바뀌면 [별표 3]·[별표 10]·[별표 11] 을 봅니다. Open API 키는 쓰지 않습니다.
2. 인사혁신처 봉급표: `https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2027/` 에 표가 보이는지(파서가 읽는 쪽은 이곳).
3. 인사혁신처 누리집 → 알림 → 보도자료: 2027년 공무원 보수 인상률(`commonRate` 의 근거).
4. 공무원수당 등에 관한 규정의 공포 여부(8-b).

**T0** = 1번이 공포됐고, 1번이나 2번에서 표를 볼 수 있는 때입니다. 2번의 표가 먼저 보여도 공포일을 1번이나 전자관보에서 확인한 뒤에 시작합니다. 뉴스는 감지 신호로만 씁니다.

## 2. 저장 (5분)

1. 브라우저로 인사혁신처 2027 봉급표 페이지를 열고 **다른 이름으로 저장 → 웹 페이지, HTML만** 으로 저장소 **밖**에 둡니다. 예) 사용자 폴더의 `moneysalary-exports/pay-official/mpm2027-YYYYMMDD.html`
2. 저장 시각(KST)과 해시를 커밋 본문에 적습니다:
   `node -e "console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync(process.argv[1])).digest('hex'))" <파일>`
3. 표가 PDF·HWP·그림뿐이면 → **4-B 두 번 입력**.

## 3. 파싱·검증 (15분)

- 세 명령 모두 `exit=0` 이어야 합니다. 1 = 검증 실패, 2 = 사용·입력 오류.
- 파서가 보는 것: 호봉 1부터 빈틈없는 오름차순, 금액 100원 단위, 호봉이 오르면 금액도 오름, 빈 칸은 열 끝에만, 교원 40행, 2026 과 같은 행 수·빈 칸 위치, 모든 칸 ≥ 2026, 연도 2027 > 2026.

**손 확인 (사람 눈으로):**

1. 출력의 `[anchors]` 4칸(9급 1호봉 · 경사 1호봉 · 경감 1호봉 · 교원 9호봉)을 원문 표에서 하나씩 찾아 같은지 봅니다.
2. `[prev]` 줄의 최빈 인상률과 인사혁신처 보도자료를 함께 봅니다. 최빈값이 3.9 가 아니어도 틀린 것은 아닙니다. 3.9% 는 **총보수** 인상률이고 호봉별 인상률은 다를 수 있습니다. `commonRate` 에는 보도자료의 총보수 인상률을 넣습니다.
3. 출력의 연도가 2027 인지 봅니다.

**실패하면:**

- 표를 못 찾음 → 1시간 뒤 다시 저장. 계속 실패하면 4-B.
- 모양이 2026 과 다름(행·계급·빈 칸 위치) → **멈춤.** 아무것도 올리지 않고 운영자에게 알립니다(예상 상태 유지).
- 어느 칸이 2026 보다 작음 → 원문을 다시 확인. 원문도 작으면 멈추고 알립니다.

## 4-B. 두 번 입력 (원문이 PDF·HWP·그림뿐일 때, +60~90분)

```sh
node scripts/pay-official-parse.mjs $PREV --json $OUT/pay-2026.json; echo "exit=$?"
node -e "const d=require(process.argv[1]);for(const k of ['teacher','policeFire','general'])d[k]=d[k].map(r=>r.map((v,i)=>i===0||v===null?v:0));d.year=2027;require('fs').writeFileSync(process.argv[2],JSON.stringify(d,null,1))" $OUT/pay-2026.json $OUT/typed-a.json
cp $OUT/typed-a.json $OUT/typed-b.json
# A·B 를 서로 보지 않고 따로 채운 뒤(한쪽은 별표 PDF 글자 추출로 채워도 됨)
node scripts/pay-official-parse.mjs --compare $OUT/typed-a.json $OUT/typed-b.json --prev $PREV --emit-ts > $OUT/pay-2027-fragment.txt; echo "exit=$?"
```

모양: `teacher` = `[호봉, 금액]`, `policeFire` = `[호봉, 순경 … 치안정감]`, `general` = `[호봉, 9급 … 1급]`, 없는 호봉은 `null`. 한 칸이라도 다르면 `exit=1` 과 칸 목록이 나옵니다. 원문을 보고 틀린 쪽만 고쳐 0이 될 때까지 반복하고, 3단계의 손 확인을 똑같이 합니다.

## 5. 붙여넣기 (15분)

### 5-1. `src/lib/payTablesFull2027.ts` — 이 데이터만으로 4쪽과 실수령액 계산기의 글과 표가 바뀝니다

`export const PAY_FULL_2027 = null as PayFull2027 | null;` 한 줄을 아래로 바꿉니다.

```ts
export const PAY_FULL_2027 = {
  commonRate: 0.039, // 인사혁신처 보도자료의 총보수 인상률
  basis: "대통령령 제○○○○○호, 2027년 1월 ○일 공포", // 40자 이내, '공포' 포함, 원문에서 확인한 사실만
  sourceUrl: "https://www.mpm.go.kr/mpm/info/resultPay/bizSalary/2027/", // 또는 https://www.law.go.kr/법령/공무원보수규정
  checked: "2027-01-○○", // 원문 대조일 = 게시일(KST)
  // ↓ $OUT/pay-2027-fragment.txt 그대로
  teacher: [ … ],
  policeFire: [ … ],
  general: [ … ],
  longServiceAdd: 84200, // 제30조의2 근속가봉 1회 금액 — 원문에서 확인했을 때만(교사 전체표 각주)
} as PayFull2027 | null;
```

자동으로 바뀌는 것: `/civil-servant-pay-2027`·`/teacher-pay-2027`·`/police-pay-2027`·`/firefighter-pay-2027` 의 제목·설명·배지·첫 문장·출처·표·일정·FAQ·공유 문구, 일반직 선택기와 정근수당·명절휴가비 예시, Dataset, 마지막 광고 아래 전 호봉 표와 세후·시간외·초임·1월 입금액 글, 2026 봉급표 4쪽의 '… 예상' 링크 문구, `/teacher-pay-2026`·`/police-pay-2026` 의 마지막 줄, 교사·경찰·소방 세 쪽의 수정일과 사이트맵 날짜, `/calc/civil-servant-net-pay` 의 첫 화면·질문·맨 아래 글. 글 속의 '공포일'은 `basis` 에서 읽습니다.

손 확인: 일반직 쪽 '9급 1호봉 한 달 보수' 글의 합계(제목의 ○○○만원)가 보도자료의 월평균과 1만원 안에서 같은지 봅니다. 다르면 수당규정에서 빠뜨린 수당이 있는 것이니 8-b 를 먼저 봅니다.

- `as PayFull2027 | null` 는 그대로 둡니다. 조각의 숫자는 고쳐 쓰지 않습니다.
- `payTablesFull2026.ts` 와 `civilServantPay.ts` 는 건드리지 않습니다. 광고 위 문구도 손으로 고치지 않습니다.

### 5-2. `/civil-servant-pay-2027` 수정일 — 손으로 고치는 네 곳

이 쪽의 날짜는 사이트맵 검토 원장과 묶여 있어 자동으로 바뀌지 않습니다. `checked` 와 같은 날로 맞춥니다. 빠뜨리면 `payTablesFull2027.test.ts` 나 `verify:sitemap` 이 실패합니다.

1. `src/app/civil-servant-pay-2027/page.tsx` 의 `const MODIFIED = "…";`
2. `src/app/sitemap.ts` `ROUTE_OVERRIDES['/civil-servant-pay-2027']` 의 날짜
3. `src/config/pageContentRevisions.ts` `PAGE_VISIBLE_REVISION_DATES` 에 이 경로 줄이 남아 있으면 삭제(같은 목록을 적은 `sitemapContentDates.test.ts` 기대값도 함께)
4. `scripts/sitemap-content-reviews.json` 의 `/civil-servant-pay-2027` 항목: 날짜·사유·해시. 2026 봉급표 4쪽은 링크 문구만 바뀌므로 날짜를 올리지 않습니다.

금액이 함께 바뀌는 두 쪽도 같은 날로 올립니다(테스트가 묻지 않으므로 잊기 쉽습니다):

- `/military-pay-2026`(5-3 을 한 날): `page.tsx` 의 수정일(메타·Article·화면의 '최종 갱신'), `sitemap.ts` 의 날짜, 검토 원장
- `/calc/civil-servant-net-pay`: `sitemap.ts` 의 날짜, 검토 원장

### 5-3. 군인·공안직 봉급표 (별표 13·4)

`python scripts/law_pay_tables.py 2027` 이 국가법령정보센터의 별표 PDF 를 읽어 `militaryPayFull.ts`·`securityPayFull.ts` 에 2027년 칸을 넣습니다. 새 별표가 아직 올라오지 않았으면 멈추므로 나중에 다시 돌립니다(그동안 군인 쪽은 2026년 금액을 '2026년'이라고 밝히고 보여 줍니다).

손 확인:

1. 병 봉급 네 값(`extra` 의 이등병·일등병·상등병·병장)을 별표 13 비고와 눈으로 대조합니다. 화면의 네 칸과 첫 문장의 '월 ○○○만원 구조'는 이 값에서 셈합니다.
2. 장병내일준비적금 매칭 한도(월 55만원, `civilServantPay.ts` `MILITARY_SAVINGS_2026`)가 2027년에도 같은지 국방부 자료로 봅니다. 바뀌었으면 군인 쪽의 '55만원' 문장을 함께 고칩니다. 확인한 날은 같은 쪽 첫 광고 위 '장병내일준비적금 안내 (기준일 …)'에 적습니다.
3. `militaryBudget2027.ts` 의 네 항목 배지는 '정부안' 그대로입니다. 의결 원문을 확인했을 때만 '확정'으로 바꿉니다.

### 5-4. 계급·급수별 월급 29쪽과 9급·7급·5급 직업 쪽의 호봉표 (2026-12-26 만듦)

`/military-pay/*`·`/police-pay/*`·`/firefighter-pay/*`·`/civil-servant-pay/*`·`/teacher-pay/principal` 은 5-1 과 5-3 의 자료만으로 제목·설명·첫 문단·호봉표·이웃 계급 비교·'2027년' 구역과 사이트맵 날짜가 함께 바뀝니다. 새 주소라 운영자 허락을 받은 뒤에만 main 에 있습니다(허락: 2027-01-01). main 에 없으면 이 절은 건너뜁니다.

공포 전에는 제목과 첫 화면(큰 금액·칸·호봉 막대·기둥)이 **2027년 예상**이고, 호봉표와 글은 공포된 2026년 금액입니다(2027-01-02). 예상은 공통 인상률 3.9%이고, 더 오른다고 발표된 칸만 5.9%입니다: 7~9급과 순경~경위·소방사~소방위의 1호봉(인사혁신처 2026-12-29), 하사·소위의 모든 호봉과 중사·중위의 1호봉(국방부 2026-12-31). 규칙은 `src/lib/rankPay.ts` `announcedRate` 한 곳에 있고, 5-1 과 5-3 을 채우면 저절로 쓰이지 않습니다. 지울 것은 없습니다.

손으로 채우는 칸은 연봉제 세 쪽(경정·총경·4급)에만 있습니다. 같은 날 공포되는 공무원보수규정에서 봅니다.

| 어디 | 원문 | 비워 두면 |
|---|---|---|
| `src/lib/annualGradePay.ts` `ANNUAL_LIMITS` 의 `2027` 칸 | 별표 33 — 5급·4급·경정·총경의 하한액과 상한액 | 세 쪽이 '2027년 봉급표 10호봉으로 정한 연봉'을 앞에 두고, 한계액은 2026년 값이라고 적습니다. 낮은 호봉에는 2026년 하한액을 쓰고 그렇게 썼다고 적습니다. 실제 2027년 하한액보다 적을 수 있으므로 그날 채우는 편이 좋습니다 |
| 같은 파일 `PROMOTION_RAISE_2026` | 제37조 제2항 — 승진할 때 더하는 금액(개정안 9,257,000원·10,153,000원) | '2026년에 승진하면'이라고 해를 밝힌 문장이라 틀리지 않습니다 |

확인: `npx vitest run y27RankPay` (계산과 29쪽, 다섯 상태). 6단계의 `git grep` 에는 걸리지 않습니다.

## 6. 나머지 표면 (같은 커밋이면 좋고, 늦으면 다음 게시)

데이터만으로 바뀌지 않는 곳입니다. '당일 명령'의 `git grep` 으로 찾습니다.

- 시즌 메뉴 `src/config/seasonLinks.ts` 의 '2027 공무원 봉급표 — …' 문구와 `src/app/table/2026/SeasonalLinks.tsx`
- `src/lib/trendBriefs/impacts.ts` 의 공무원 봉급 예상표
- `src/lib/topicNextSteps.ts` 의 '2027 공무원 봉급 전망' 카드(`/hub/career`·`/public-institutions` 등 하단) 제목과 설명
- `src/data/jobPay/part02.ts` 의 직업군인 글 — '호봉별 봉급은 공무원보수규정 별표 13이 개정·공포돼야 확정됩니다' 한 문장(별표 13 을 넣은 날)

검색 색인·메뉴·관련 카드의 2027 봉급표 설명은 공포 전후 모두 맞는 말이라 고치지 않습니다. `/salary-raise-2026` 과 `/social-insurance-rates-2027` 의 '봉급표는 공포로 확정'도 공포 뒤에 틀린 말은 아닙니다. RSS 표 피드(`rssTablesFeed.ts`)는 만들어지지 않았으므로 맞출 것이 없습니다.

## 7. 게이트 (약 40분 + 스윕 30분)

- 병렬 작업이 있으면 무거운 명령은 잠금 도구로 하나씩 돌립니다.
- **광고 위치 스윕:** 운영 커밋 빌드와 후보 빌드를 로컬 QA 서버로 띄우고, 폭 320~1442 에서 모든 광고의 위치와 개수를 비교합니다. localhost 밖 요청은 모두 막습니다(AGENTS.md). 운영 사이트나 미리보기를 브라우저로 열지 않습니다.
  - 대상: `/civil-servant-pay-2027`, `/teacher-pay-2027`, `/police-pay-2027`, `/firefighter-pay-2027`, `/civil-servant-pay-2026`, `/teacher-pay-2026`, `/police-pay-2026`, `/firefighter-pay-2026`, `/calc/civil-servant-net-pay`, `/military-pay-2026`.
  - 기대: **내려간 광고 0.** 2026 4쪽은 차이 0이고, 2027 4쪽과 계산기·군인 쪽은 확정 문구가 더 짧아 광고가 올라갈 수 있습니다. 전 호봉 표와 세후 글은 마지막 광고 아래에 붙습니다.
  - 내려간 곳이 하나라도 있으면 푸시하지 않고 그 문장을 줄입니다.

## 8. 게시 (70분 — CI·게시 대기 포함)

1. 운영자에게 결과 표(게이트·스윕·앵커 4칸·인상률)를 보여 주고 승인을 받습니다.
2. main 에 합칩니다. 합치는 것만으로는 게시되지 않습니다.
3. CI(verify) 초록 뒤 운영자가 Actions → 'Pages · 승인 후 게시' → Run workflow → Branch main → approved_commit 에 그 커밋 40자리 → Run. 끝날 때까지 main 동결. 빨강이면 `docs/operator-console-pack.md` '게시 절차와 실패 시 재시도 (2026-11)' 를 따릅니다.
4. 확인은 화면을 열지 않고 HTTP GET 으로만 합니다(캐시 무력화 쿼리 없이):
   ```sh
   for p in civil-servant teacher police firefighter; do curl -sS -A "Mozilla/5.0 MoneySalary-QA/1.0" --max-redirs 0 "https://www.moneysalary.com/$p-pay-2027" -o "$OUT/live-$p.html"; done
   grep -c 'id="general-full-table"' $OUT/live-civil-servant.html   # 1 이상
   grep -c 'id="teacher-full-table"' $OUT/live-teacher.html
   grep -c 'id="police-full-table"' $OUT/live-police.html
   grep -c 'id="fire-full-table"' $OUT/live-firefighter.html
   grep -o '<title>[^<]*' $OUT/live-*.html                        # '확정' 있음, '예상' 없음
   for p in calc/civil-servant-net-pay military-pay-2026; do curl -sS -A "Mozilla/5.0 MoneySalary-QA/1.0" --max-redirs 0 "https://www.moneysalary.com/$p" -o "$OUT/live-$(basename $p).html"; done
   grep -c '2026년보다 얼마 늘었나' $OUT/live-civil-servant-net-pay.html   # 1 이상
   grep -c '2027년 군인 봉급표 전체' $OUT/live-military-pay-2026.html      # 1 이상 (별표 13 을 넣었을 때)
   curl -sS -A "Mozilla/5.0 MoneySalary-QA/1.0" https://www.moneysalary.com/.well-known/moneysalary-release.json
   ```
5. `node scripts/health-check.mjs`
6. 합침·CI 초록·게시 시각을 `docs/ad-experiments.md` 공변량 표에 적습니다(게시가 끝난 뒤).

### 8-b. 수당규정이 공포되면 (봉급표와 다른 날일 수 있음)

공포 전의 글은 '개정안'이라고 밝히고 있어 공포 뒤에도 틀린 말은 아니지만, 세후 금액이 2026년 수당으로 계산되므로 빨리 바꾸는 편이 좋습니다.

1. **원문 대조** — 국가법령정보센터의 공무원수당 등에 관한 규정 현행본에서 아래를 한 줄씩 봅니다. 왼쪽은 `civilServantAllowances2027.ts` `CIVIL_RULES_2027` 의 값(개정안, 인사혁신처 공고 제2026-671호)입니다.

   | 값 | 조문 | 2026 → 2027(개정안) |
   |---|---|---|
   | `overtimeRateBase` | 제15조 제2항 | 55% → 60% (8급 상당 이하는 60% 그대로) |
   | `policeFireEntryBaseHobong` | 별표 12 | 순경·소방사 9호봉 → 10호봉 |
   | `hazardSurcharge` | 별표 9 비고 | 20,000 → 30,000원 |
   | `rescueFire` | 별표 11 제3호 바목 | 80,000 → 120,000원 |
   | `sergeantPosition` | 별표 15 | 하사 165,000 → 175,000원 |

   글에만 있는 값도 함께 봅니다: 책임수사관 가산금 월 50,000원, 범죄수사수당 대상과 월 60,000원 이하, 업무대행수당 월 200,000 → 300,000원, 비무장지대 수색·매복(월 4회 이상)의 위험근무수당 갑종 편입, 6~9급 직급보조비는 그대로. 정액급식비·교직수당·담임수당·가족수당도 그대로인지 봅니다(바뀌었으면 `civilServantAllowances2026.ts` 와 해당 글을 먼저 고칩니다).
   계급별 월급 쪽(5-4)의 글에만 있는 값: 조종사 장려수당(의무복무 만료 뒤 1~6년차, 월 1,500,000원까지), 특수장비 조작·운용 요원의 장려수당 월 40,000원까지, 중요직무급 대상 정원의 30%, 초과근무보전수당 60%. 공포된 값이 개정안과 다르면 `src/data/rankPay/*.ts` 에서 그 항목의 `done` 문장을 고칩니다.
2. **다른 값이 있으면** `CIVIL_RULES_2027` 과 그 값을 말하는 문장(네 쪽의 '수당은 봉급과 따로 정해진다' 목록, `PaySections.tsx`, 군인 쪽 `OfficerPaySections.tsx` 의 `Allowances`)을 고칩니다.
3. **칸 채우기** — `ALLOWANCE_DECREE_2027 = { basis: "대통령령 제○○○○○호, 2027년 1월 ○일 공포", checked: "2027-01-○○" } as AllowanceDecree2027 | null;`
4. 5단계 vitest 와 7단계 게이트·스윕. 새로 나오는 확정 문장(목록의 위험근무수당·화재진화수당 줄, '개정된 수당규정에 따라 …', 직급보조비가 들어가지 않았다는 문장)을 한 번 읽습니다.

## 9. 알리기·기록 (15분)

1. 바뀐 URL 목록 = `npx tsx scripts/season-announce.ts diff <이전 sitemap.xml> <새 sitemap.xml> --event E7`. 변화 없는 URL 은 요청하지 않습니다.
2. 운영자: 네이버 서치어드바이저 웹 페이지 수집 요청(보통 2027 봉급표 4쪽), Google Search Console 색인 요청(같은 4쪽).
3. 등록부 `docs/season-urls-2026-27.json` 의 E7 행을 완료로 적고 `npx tsx scripts/season-announce.ts check` 가 오류 0인지 봅니다.
4. `docs/metrics-log.md` 에 한 줄(T0, 게시 시각, 24시간 안 여부).

---

## 시간 예산 (T0 부터 24시간 안)

| 단계 | 예상 |
|---|---|
| 1 감지 → 2 저장·해시 | 5분 |
| 3 파싱·검증·손 확인 | 15분 |
| (4-B 두 번 입력 시) | +60~90분 |
| 5 붙여넣기·수정일 네 곳 | 15분 |
| 7 게이트(빌드 포함) | 40분 |
| 7 스윕 | 30분 |
| 8 main 합침 → CI(40~46분) → 승인 후 게시(7~20분) → 확인 | 70분 |
| 9 수집 요청·기록 | 15분 |
| **합계** | **약 3시간 10분** (두 번 입력 시 약 4시간 반) |

- T0 가 밤이면 다음 날 오전에 끝내도 24시간 안입니다.
- T0 가 새해 전환 게시(P2, 1월 1~2일)와 겹치면 한 게시에 섞지 않고 따로 게시합니다. 앞 게시가 끝난 뒤 시작합니다.

## 되돌리기 (Rollback)

- 언제: 확인 표시가 게시 초록 30분 뒤에도 안 보임, health-check 실패, 숫자 오류 제보, 광고 위치가 달라 보임.
- `git revert --no-edit <D-Day 커밋>` → `PAY_FULL_2027 = null` 로 돌아가 네 쪽이 예상 상태로 돌아갑니다. 5단계 vitest 와 7단계 게이트 → main → CI 초록 → 운영자 게시 → `/teacher-pay-2027` 에 `id="teacher-full-table"` 이 없는지 확인.
- 한 칸만 틀렸어도 손으로 고치지 말고 원문을 다시 저장해 3단계부터 다시 합니다(새 커밋).

## 연습 기록

2026-12-25, 저장소 밖 사본에서 가짜 표(2026 × 1.041, 100원 올림)로 3단계 비교 경로와 5단계를 실제로 돌렸습니다.

- 조각 만들기 `exit=0`, 붙인 뒤 네 쪽의 제목·글·표가 모두 확정 상태로 바뀜. 손으로 고친 글은 없음.
- 수정일(5-2)을 고치지 않으면 `payTablesFull2027.test.ts` 가 실패함 — 의도한 동작.
- 확정 상태에서 마지막 광고 위의 글은 모든 구간에서 예상 상태보다 길지 않음(글자 수 테스트, 글꼴 폭 모형). **실측 스윕은 아직 하지 않았으므로** 당일 7단계에서 반드시 합니다.
- 2026-12-25 에 인사혁신처 2026 봉급표 페이지를 새로 받아 파서로 읽은 결과가 `payTablesFull2026.ts` 와 모든 칸 일치.

---

2026-12-26, 네 칸을 가짜 자료(1호봉 4.5%, 그 밖 3.9%, 군 초급간부 5.9%)로 채워 날마다의 상태를 연습했습니다.

- 상태 일곱 가지(예상, 국무회의 의결, 봉급표만 공포, 모두 공포, 병 봉급 인상, 별표 13 지연, 수당규정까지 공포하고 별표 13 만 지연)에서 봉급표 네 쪽·군인·계산기와 그 글에 빈칸, NaN, undefined 가 없고, 공포 뒤에는 '예상'이 남지 않음(`pay2027Rehearsal.test.ts`). 공포 전 숫자 1,200여 개는 확인을 마친 초안과, 공포 뒤 숫자는 초안을 쓴 계산 도구의 결과와 끝자리까지 같음.
- 실제 파일에 가짜 자료를 넣고 관련 테스트 67개 파일을 돌리면 수정일(5-2)을 묻는 하나만 실패함 — 의도한 동작.
- 로컬 QA 서버에서 여섯 쪽의 광고 자리를 320~1442px 사이 125개 폭에서 비교한 결과 예상 상태와 모두 공포된 상태 모두 내려간 광고 0. 당일에는 실제 숫자로 7단계 스윕을 다시 합니다.

## English summary

Goal: publish the official 2027 pay tables within 24 hours of promulgation. Final means the decree (공무원보수규정) is promulgated; cabinet approval or news figures never go in. Status on 2026-12-25: budget passed on 2 December, both draft decrees announced on 22 December, no pay table published, the teacher, police and firefighter 2027 pages go live for the first time with the 26 December publish, as forecasts. Four data slots drive every text and number: `PAY_APPROVAL_2027` (cabinet day, from the press release), `PAY_FULL_2027` (pay tables 3, 10 and 11), the 2027 rows of `militaryPayFull.ts` and `securityPayFull.ts` (written by `python scripts/law_pay_tables.py 2027`) and `ALLOWANCE_DECREE_2027` (filled only after comparing the allowance decree with `CIVIL_RULES_2027`, section 8-b). They may be filled on different days. On the day: save the MPM 2027 page outside the repository, run the three parser commands, hand-check the four anchors, replace the one `PAY_FULL_2027` line with the fragment plus `commonRate`, `basis` (must contain 공포), `sourceUrl` and `checked`, run the military script and check the four enlisted amounts by eye, raise the four `/civil-servant-pay-2027` date entries (5-2), run the gates and the ad-position sweep on localhost builds only, merge, wait for green CI, and the owner runs 'Pages · 승인 후 게시'. Verify with plain HTTP GET only. The four pay pages, the military page, the net-pay calculator and its article switch by themselves; the season menu, topic cards and trend brief are still by hand (section 6). Rollback is a revert of the day's commit.
