"use client";

// 현재 경로를 모르는 자리에서 쓰는 연말정산 묶음 줄 — 모양과 목록은 YearEndTaxClusterView (2026-12-27 나눔)
import { usePathname } from "next/navigation";
import YearEndTaxClusterView from "@/components/YearEndTaxClusterView";

export default function YearEndTaxCluster({ className }: { className?: string }) {
 return <YearEndTaxClusterView current={usePathname() ?? ""} className={className} />;
}
