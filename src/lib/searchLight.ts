// src/lib/searchLight.ts
//
// 방문자가 받는 검색 (2026-12-27) — 제목·주소·설명만 담은 목록(searchIndex.generated.json, gzip 약 85KB)과 찾기 규칙(searchEngine.ts).
// 종전에는 계산기 수식과 글 자료까지 묶인 searchIndex.ts 를 그대로 받아 gzip 547KB 였다: 느린 휴대폰은 첫 글자를 친 뒤 몇 초를 기다렸다.
// 화면 코드는 이 파일을 import() 로만 부른다(HeaderSearch 머리말의 삼항식 규칙 그대로 — 서버·엣지 묶음에 들어가지 않는다).
import data from "./searchIndex.generated.json";
import { createSearch, type SearchCategory, type SearchEntry } from "@/lib/searchEngine";

export { amountAnswer } from "@/lib/searchEngine";

/** 한 줄 = [제목, 주소, 갈래 번호, 설명, 숨은 말, 이름, 답, 앞세울 차례, 많이 여는 차례] — 뒤쪽 빈칸은 적지 않는다 */
export type SearchRow = readonly (string | number)[];

export const unpackSearchRow = (row: SearchRow, kinds: readonly string[]): SearchEntry => {
  const [title, href, kind, description, keywords, name, pay, priority, popular] = row as [string, string, number, string?, string?, string?, string?, number?, number?];
  return {
    title,
    href,
    category: kinds[kind] as SearchCategory,
    ...(description ? { description } : {}),
    ...(keywords ? { keywords } : {}),
    ...(name ? { name } : {}),
    ...(pay ? { pay } : {}),
    ...(priority ? { priority } : {}),
    ...(popular ? { popular } : {}),
  };
};

export const searchList: SearchEntry[] = (data.rows as SearchRow[]).map((row) => unpackSearchRow(row, data.kinds));
export const { search: searchEntries, nearest: nearestEntries, byPath: entriesByPath } = createSearch(searchList);
