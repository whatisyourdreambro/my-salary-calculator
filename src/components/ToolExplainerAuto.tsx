"use client";

// 도구 레이아웃 전용 설명 글 (2026-12-27, 구역 D) — 글은 그 네 쪽에서만 받는다. 종전에는 여덟 쪽의 글과 요율 표가 도구 40여 쪽의
// 첫 스크립트에 모두 실렸다(4.7KB). 등록되지 않은 경로에서는 아무것도 렌더하지 않는다. 배치 규칙은 ToolExplainerSection 과 같다(마지막 광고 뒤).
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import ToolExplainerView from "@/components/ToolExplainerView";
import type { ToolExplainer } from "@/lib/toolExplainers";

/** 받은 글에서 그 쪽의 것을 골라 그린다 */
function pick(texts: Readonly<Record<string, ToolExplainer>>) {
  return function Explainer({ path }: { path: string }) {
    return texts[path] ? <ToolExplainerView explainer={texts[path]} /> : null;
  };
}
const Explainer = dynamic(() => import("@/lib/toolExplainers/tools").then((m) => pick(m.default)));

/** 글이 있는 도구 — toolExplainers/tools.ts 의 이름과 같다(시험이 맞춰 본다) */
export const TOOL_EXPLAINER_PATHS: ReadonlySet<string> = new Set([
  "/tools/date/work-days",
  "/tools/math",
  "/tools/real-estate/gift-tax",
  "/tools/finance/severance",
]);

export default function ToolExplainerAuto() {
  const path = (usePathname() ?? "").replace(/(.)\/+$/, "$1");
  return TOOL_EXPLAINER_PATHS.has(path) ? <Explainer path={path} /> : null;
}
