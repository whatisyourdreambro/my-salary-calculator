"use client";

// 두 회사 고르기 (2026-12-27). 고른 회사는 가운데 줄의 제자리에 톡 들어오고, 가운데 단추로 두 회사를 맞바꾼다.
// 가운데 줄은 처음부터 자리가 있어, 고르는 동안 아래 광고가 움직이지 않는다(종전에는 고를 때마다 270px 까지 길어졌다).
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, ArrowRight } from "lucide-react";
import Link from "@/components/AppLink";
import { companies } from "@/lib/companyData";
import { flip } from "@/lib/motion/flip";
import "@/components/list.css";
import "../../salary-db/looks.css";

// 자리표시는 select 의 비활성 '기업 선택' 옵션 하나뿐이다. 그 위에 겹쳐 그리던 '선택해주세요' 절대 위치 덧칠은
// 브라우저에 따라 두 글자가 겹치거나 두 번 보여 지웠다 (2026-11-15 app-data-pages-b01-F03 — absolute inset-0 라 상자 높이 변화 0).

/** 한 번에 견주는 짝 */
const PAIRS = [["samsung-electronics", "sk-hynix"], ["naver", "kakao"], ["hyundai-motor", "lg-energy"]] as const;
const nameOf = (id: string | null) => companies.find((c) => c.id === id)?.name ?? "";

function Badge({ id }: { id: string | null }) {
  const name = nameOf(id);
  return name ? (
    <span data-ms-enter="pop" className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-white shadow-lg" aria-hidden="true">{name[0]}</span>
  ) : (
    <span className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-dashed firm-border-input text-2xl font-bold text-muted-foreground" aria-hidden="true">?</span>
  );
}

export default function CompareSelectionPage() {
 const router = useRouter();
 const [selectedA, setSelectedA] = useState<string | null>(null);
 const [selectedB, setSelectedB] = useState<string | null>(null);
 const middle = useRef<HTMLDivElement>(null);
 const both = Boolean(selectedA && selectedB);

 const handleCompare = () => {
 if (selectedA && selectedB) {
 router.push(`/company/compare/${selectedA}-vs-${selectedB}`);
 }
 };
 const swap = () => flip(middle.current, () => flushSync(() => { setSelectedA(selectedB); setSelectedB(selectedA); }), "[data-slot]");

 return (
 <div className="min-h-screen pt-20 pb-12">
 <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="text-center mb-6">
 <h1 className="text-4xl md:text-5xl font-black mb-3 text-foreground">
 회사 연봉 비교
 </h1>
 <p className="text-lg text-muted-foreground sm:text-xl">
 두 기업의 연봉, 성장성을 비교해보세요.
 </p>
 </div>

 <div className="bg-card border border-border rounded-3xl p-5 sm:p-8 shadow-card">
 <div className="flex flex-col md:flex-row items-center justify-between gap-5 md:gap-6">
 {/* Company A Selection */}
 <div className="w-full md:w-[36%]">
 <label htmlFor="ms-company-compare-a" className="block text-sm font-bold text-muted-foreground mb-2 text-center">
 첫 번째 회사
 </label>
 <div className="relative">
 <select id="ms-company-compare-a"
 className="w-full p-4 bg-secondary/50 border border-border rounded-xl appearance-none text-center font-bold text-lg focus:ring-2 focus:ring-primary outline-none cursor-pointer firm-secondary-70 transition-colors"
 onChange={(e) => setSelectedA(e.target.value)}
 value={selectedA || ""}
 >
 <option value="" disabled>기업 선택</option>
 {companies.map((c) => (
 <option key={c.id} value={c.id} disabled={c.id === selectedB}>
 {c.name}
 </option>
 ))}
 </select>
 </div>
 </div>

 {/* 고른 두 회사와 맞바꾸기 */}
 <div ref={middle} className="flex shrink-0 items-center justify-center gap-3">
 <span key={selectedA ?? "a"} data-slot=""><Badge id={selectedA} /></span>
 <button
 type="button"
 onClick={swap}
 disabled={!both}
 aria-label="두 회사 자리 바꾸기"
 className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-link transition-colors hover:bg-accent firm-text-muted-foreground"
 >
 <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
 </button>
 <span key={selectedB ?? "b"} data-slot=""><Badge id={selectedB} /></span>
 </div>

 {/* Company B Selection */}
 <div className="w-full md:w-[36%]">
 <label htmlFor="ms-company-compare-b" className="block text-sm font-bold text-muted-foreground mb-2 text-center">
 두 번째 회사
 </label>
 <div className="relative">
 <select id="ms-company-compare-b"
 className="w-full p-4 bg-secondary/50 border border-border rounded-xl appearance-none text-center font-bold text-lg focus:ring-2 focus:ring-primary outline-none cursor-pointer firm-secondary-70 transition-colors"
 onChange={(e) => setSelectedB(e.target.value)}
 value={selectedB || ""}
 >
 <option value="" disabled>기업 선택</option>
 {companies.map((c) => (
 <option key={c.id} value={c.id} disabled={c.id === selectedA}>
 {c.name}
 </option>
 ))}
 </select>
 </div>
 </div>
 </div>

 <div className="mt-5">
 <button
 onClick={handleCompare}
 disabled={!both}
 className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-lg font-black text-white shadow-lg transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
 >
 <span>{both ? `${nameOf(selectedA)} vs ${nameOf(selectedB)} 비교` : "비교"}</span>
 <ArrowRight className="w-6 h-6" />
 </button>
 <div className="mt-3">
 <div className="ms-chip-row firm-mx-0 md:justify-center" role="group" aria-label="바로 견주기">
 {PAIRS.map(([a, b]) => (
 <Link key={a} href={`/company/compare/${a}-vs-${b}`} className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border border-border px-4 text-sm font-semibold text-link transition-colors firm-border-link">
 {`${nameOf(a)} vs ${nameOf(b)}`}
 </Link>
 ))}
 </div>
 </div>
 </div>
 </div>
 </div>
 </div>
 );
}
