"use client";

// 도구 레이아웃 전용 설명 글 (2026-12-27, 구역 D) — 글은 그 쪽에서만 받는다. 종전에는 여덟 쪽의 글과 요율 표가 도구 40여 쪽의
// 첫 스크립트에 모두 실렸다(4.7KB). 등록되지 않은 경로에서는 아무것도 렌더하지 않는다. 배치 규칙은 ToolExplainerSection 과 같다(마지막 광고 뒤).
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import ToolExplainerView from "@/components/ToolExplainerView";
import type { ToolExplainer } from "@/lib/toolExplainers";

/** 받은 글을 들고 있는 컴포넌트 */
function show(explainer: ToolExplainer) {
  return function Explainer() { return <ToolExplainerView explainer={explainer} />; };
}

export const TOOL_EXPLAINER_SLOTS: Readonly<Record<string, ComponentType>> = {
  "/tools/date/work-days": dynamic(() => import("@/lib/toolExplainers/work-days").then((m) => show(m.default))),
  "/tools/math": dynamic(() => import("@/lib/toolExplainers/math").then((m) => show(m.default))),
  "/tools/real-estate/gift-tax": dynamic(() => import("@/lib/toolExplainers/gift-tax").then((m) => show(m.default))),
  "/tools/finance/severance": dynamic(() => import("@/lib/toolExplainers/severance").then((m) => show(m.default))),
};

export default function ToolExplainerAuto() {
  const pathname = usePathname() ?? "";
  const Explainer = TOOL_EXPLAINER_SLOTS[pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname];
  return Explainer ? <Explainer /> : null;
}
