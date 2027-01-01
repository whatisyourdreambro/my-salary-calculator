// 새 주소 묶음의 문 — 주소를 새로 여는 일은 운영자 허락 뒤에만 한다.
// false 이면 그 쪽들은 주소·사이트맵·검색·링크 어디에도 나오지 않는다. 브라우저 코드(머리 검색)도 읽으므로 자료를 import 하지 않는다.

/** /job/[slug] 정부 조사로 만든 직업 111쪽(교장은 /teacher-pay/principal 이 답한다). 닫혀 있어도 /job 의 직업별 연봉 순위 461줄은 보인다 */
export const OCCUPATION_PAGES_LIVE: boolean = true;

/**
 * /salary-db/listed/[stockCode] 에 더할 상장사 522곳(src/data/dart/listedStockCodes.ts LISTED_MORE_CODES). 운영자 허락 전이라 닫혀 있다.
 * 닫혀 있는 동안에는 처음부터 있던 219곳만 쪽·사이트맵·목록·검색·링크에 나온다. 자료(공시·실적·남녀 급여)는 다 들어 있어 true 로 바꾸기만 하면
 * 열린다 → tsx scripts/gen-search-index.ts 와 npm run ledger:update 를 함께 돌릴 것. 닫힌 상태는 y27ListedMoreClosed.test.ts 가, 열었을 때의 글과 숫자는
 * y27ListedCareer·y27StaffPay 시험이 늘 본다.
 */
export const LISTED_MORE_PAGES_LIVE: boolean = false;
