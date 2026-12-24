import assert from "node:assert/strict";
import { test } from "node:test";
import { DUP_MIN_BYTES, duplicateProps } from "../payload-budget.mjs";

// Next 의 layout-router 는 어느 쪽에나 같은 2KB 대 props 를 싣는다. 우리가 줄일 수 없으므로 규칙 ② 에서 세지 않는다 —
// 세면 --enforce dup 은 맵을 다 고쳐도 영원히 실패한다.
test("rule 2 ignores only the Next layout-router and still reports ours", () => {
  const blob = (ref) => ({ ref, keys: "map", bytes: DUP_MIN_BYTES, hash: "same" });
  const rows = ["guides/a", "guides/b"].map((page) => ({ page, blobs: [blob("1#default"), blob("2#"), blob("3#default"), blob("4#")] }));
  const names = new Map([
    ["1", "src/components/GuideSupplement.tsx"],
    ["2", "node_modules/next/dist/esm/client/components/layout-router.js"],
    ["4", "node_modules/next/dist/esm/client/script.js"],
  ]);
  // 소스를 모르는 모듈(3)과 우리가 값을 넣는 외부 컴포넌트(4, next/script 의 인라인 내용)는 빼지 않는다
  assert.deepEqual(duplicateProps(rows, DUP_MIN_BYTES, names).map((d) => d.ref), ["1#default", "3#default", "4#"]);
  assert.equal(duplicateProps(rows).length, 4);
});
