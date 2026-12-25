// src/components/SalaryTierCard.tsx

"use client";

import React, { useRef, useState } from "react";
import { OFFICIAL_WAGE_STATS, officialWageTier } from "@/data/officialWageStats";
import { Download, Zap } from "lucide-react";
import ResultSharePanel from "@/components/ResultSharePanel";
import { isImageDownloadRestricted } from "@/lib/inAppBrowser";
import { formatManwonKorean } from "@/lib/manwonFormat";

interface SalaryTierCardProps {
 annualSalary: number;
}

/** 사이트 계산의 기본값과 같은 비과세 식대(월 20만원) — 국세청 통계는 비과세를 뺀 총급여 기준이다 */
const NON_TAXABLE_MANWON = 240;

export default function SalaryTierCard({ annualSalary }: SalaryTierCardProps) {
 const cardRef = useRef<HTMLDivElement>(null);
 const actionsRef = useRef<HTMLDivElement>(null);
 const [isDownloading, setIsDownloading] = useState(false);
 const [previewRequest, setPreviewRequest] = useState(0);

 // 2026-12-25: 출처를 댈 수 없던 30대 자체 참고표 대신 국세청 근로소득 통계로 위치를 말한다
 const rank = officialWageTier(annualSalary / 10_000 - NON_TAXABLE_MANWON);

 const downloadImage = async () => {
 if (!cardRef.current) return;
 // 네이버 앱·카카오톡 인앱에서는 data: 다운로드가 조용히 실패하는 경우가 많다 — 바로 아래 기존 미리보기(이미지를 길게 눌러
 // 저장)를 대신 연다 (A16, 운영자 승인 2026-09-25). 새 블록 없이 기존 패널만 펼친다. 패널이 아직 없으면 종전 다운로드.
 if (isImageDownloadRestricted(navigator.userAgent) && actionsRef.current?.querySelector("[data-result-share-panel]")) {
 setPreviewRequest((n) => n + 1);
 return;
 }
 setIsDownloading(true);

 try {
 const { default: html2canvas } = await import("@/lib/captureElement");
 const canvas = await html2canvas(cardRef.current, {
 scale: 2, // High quality
 backgroundColor: null,
 logging: false,
 useCORS: true,
 });

 const link = document.createElement("a");
 link.download = "moneysalary-rank.png";
 link.href = canvas.toDataURL("image/png");
 link.click();
 } catch (err) {
 console.error("Failed to generate image", err);
 } finally {
 setIsDownloading(false);
 }
 };

 const captureCardImage = async (): Promise<Blob | null> => {
 if (!cardRef.current) return null;
 const { default: html2canvas } = await import("@/lib/captureElement");
 const canvas = await html2canvas(cardRef.current, {
 scale: 2,
 backgroundColor: null,
 logging: false,
 useCORS: true,
 });
 return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
 };

 return (
 <div className="space-y-4">
 <div className="flex items-center justify-between">
 <h3 className="text-lg font-bold text-navy flex items-center gap-2">
 <Zap size={18} className="text-primary fill-yellow-500"/> 국세청 통계 연봉 카드
 </h3>
 <p className="text-xs text-faint-blue">이미지로 저장해서 공유해보세요!</p>
 </div>

 {/* The Visual Card to Capture */}
 <div 
 ref={cardRef} data-share-color-scope
 className={`relative w-full min-h-[32rem] rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br ${rank.color} p-8 flex flex-col justify-between gap-4 text-white border-4 border-white/20`}
 >
 {/* Background Patterns */}
 <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
 <div className="absolute bottom-0 left-0 w-48 h-48 bg-electric/10 rounded-full -ml-24 -mb-24 blur-2xl"></div>

 {/* Header */}
 <div className="relative z-10 flex flex-wrap gap-3 justify-between items-start">
 <div>
 <div className="text-white/70 text-xs font-bold mb-1">국세청 {OFFICIAL_WAGE_STATS.year}년 귀속 통계 기준</div>
 <div className="text-2xl font-black italic tracking-tighter text-white">MONEYSALARY</div>
 </div>
 <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold border border-white/30">
 국세청 통계
 </div>
 </div>

 {/* Center Content */}
 <div className="relative z-10 flex flex-col items-center justify-center py-4">
 <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-5xl shadow-inner border border-white/30">
 {rank.icon}
 </div>
 <div className="mt-4 text-center">
 <div className="text-sm font-medium text-white/80 mb-1">전체 근로자 가운데 내 위치</div>
 <div className="whitespace-nowrap text-3xl min-[360px]:text-4xl font-black tracking-tight drop-shadow-lg mb-2">
 {rank.headline}
 </div>
 <div className="inline-block bg-electric/20 backdrop-blur-sm px-4 py-1 rounded-full text-xs font-bold border border-white/20">
 {rank.name}
 </div>
 </div>
 </div>

 {/* Footer */}
 <div className="relative z-10 border-t border-white/20 pt-6 flex justify-between items-end gap-2">
 <div>
 <div className="text-white/60 text-[10px] mb-1">세전 연봉</div>
 {/* 320~359px 에서 "1억 8,300만/원"으로 갈라지면 카드가 28px 길어져 아래 광고가 내려간다 — 한 줄 고정 */}
 <div className="whitespace-nowrap text-lg min-[360px]:text-xl leading-7 font-bold text-white">{formatManwonKorean(Math.round(annualSalary / 10000))}</div>
 </div>
 <div className="text-right">
 <div className="text-[10px] font-bold text-white/80 leading-tight">
 근로자 {OFFICIAL_WAGE_STATS.filersManPeople.toLocaleString("ko-KR")}만 명의<br />총급여와 비교
 </div>
 <div className="text-[9px] text-white/50 mt-1">moneysalary.com</div>
 </div>
 </div>
 <p className="relative z-10 text-[10px] leading-relaxed text-white/80">비과세 식대 연 {NON_TAXABLE_MANWON}만원을 뺀 총급여로 견줍니다. 나이·직업을 나누지 않은 전체 통계입니다.</p>
 </div>

 {/* Actions */}
 <div ref={actionsRef}>
 <button
 onClick={downloadImage}
 disabled={isDownloading}
 className="w-full flex items-center justify-center gap-2 py-3.5 bg-electric text-white rounded-xl font-bold text-sm hover:bg-electric transition-all active:scale-95 disabled:opacity-50 border-0"
 >
 {isDownloading ? (
 <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
 ) : (
 <Download size={16} className="text-white" />
 )}
 <span className="text-white">이미지로 저장</span>
 </button>
 <ResultSharePanel showPageShare={false} register={false} resultKey={JSON.stringify([annualSalary, rank])}
 title={`국세청 통계로 본 내 연봉: ${rank.headline}`}
 description={`국세청 ${OFFICIAL_WAGE_STATS.year}년 귀속 근로소득 통계의 총급여와 견준 위치입니다.`}
 getShareImage={captureCardImage}
 openPreviewRequest={previewRequest}
 className="justify-center mt-4"
 />
 </div>
 </div>
 );
}
