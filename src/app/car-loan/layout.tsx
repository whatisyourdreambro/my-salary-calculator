import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import AutoShareSection from "@/components/AutoShareSection";
import Link from "@/components/AppLink";

export const metadata: Metadata = buildPageMetadata({
 title: "자동차 할부 계산기 - 차량별 월 납부액·유지비 (2026)",
 description:
 "연봉·할부 기간·이자율로 목록의 차량별 월 할부금과 유지비를 비교합니다. 차량 가격 전액을 할부로 가정하며 선납금·잔금은 반영하지 않습니다.",
 path: "/car-loan",
 keywords: [
 "자동차 할부 계산기",
 "자동차 할부",
 "차량 할부",
 "신차 할부 계산",
 "월 납부액 계산",
 "캐피탈 이자",
 ],
});

export default function CarLoanLayout({ children }: { children: React.ReactNode }) {
 return (
 <>
 {children}
 <AutoShareSection contentType="tool" maxWidth="4xl" />
 {/* 마지막 광고(페이지 끝 PageFooterAds) 아래 — 광고 위로 옮기지 말 것 */}
 <section aria-labelledby="car-loan-next" className="mx-auto max-w-4xl px-4 pb-12 sm:px-6 lg:px-8">
 <h2 id="car-loan-next" className="text-lg font-bold text-foreground">차를 사기 전후로 확인할 내용</h2>
 <ul className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground">
 <li>
 <Link href="/guides/auto-loan-vs-lease-2026" className="font-bold text-primary underline underline-offset-4">할부·리스·일시불 비용 비교</Link>
 <span className="block">5천만원짜리 차를 세 방식으로 이용할 때의 3년 누적 비용과 고르는 기준입니다.</span>
 </li>
 <li>
 <Link href="/guides/car-tax-annual-payment" className="font-bold text-primary underline underline-offset-4">자동차세 1월 연납 신청</Link>
 <span className="block">1월 16~31일에 한 해 세금을 미리 내면 남은 기간분의 5%가 공제됩니다.</span>
 </li>
 </ul>
 </section>
 </>
 );
}
