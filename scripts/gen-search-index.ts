// scripts/gen-search-index.ts
//
// 머리글 검색이 받는 가벼운 목록 — src/lib/searchIndex.ts(계산기·가이드·회사 자료 전체, 약 2MB)에서 제목·주소·설명·숨은 말만 뽑아
// src/lib/searchIndex.generated.json 으로 적는다(2026-12-27). 화면은 searchLight.ts 로 이 파일만 받는다.
// prebuild 에서 항상 실행되므로 자료를 고치고 잊어도 빌드가 바로잡는다(gen-guides-meta 와 같은 방식).
//
// 실행: tsx scripts/gen-search-index.ts [--check]   --check 는 적지 않고, 어긋나면 1 로 끝난다(verify:site)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { searchIndex } from "../src/lib/searchIndex";
import { packSearchRows } from "../src/lib/searchPack";

const OUT_PATH = join(__dirname, "../src/lib/searchIndex.generated.json");
const next = packSearchRows(searchIndex);
let current = "";
try {
  current = readFileSync(OUT_PATH, "utf8");
} catch {
  /* 최초 생성 */
}
// CRLF 체크아웃에서 내용이 같으면 다시 쓰지 않는다
const same = current.replace(/\r\n/g, "\n") === next;
if (same) console.log(`[gen-search-index] 변경 없음 — ${searchIndex.length}건`);
else if (process.argv.includes("--check")) {
  console.error("[gen-search-index] 검색 목록이 자료와 다릅니다 → tsx scripts/gen-search-index.ts 실행 후 커밋");
  process.exit(1);
} else {
  writeFileSync(OUT_PATH, next, "utf8");
  console.log(`[gen-search-index] OK — ${searchIndex.length}건 (${OUT_PATH})`);
}
