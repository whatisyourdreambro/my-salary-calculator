// 광고 아래에 펼쳐 두는 질문과 답 — 같은 글을 FAQPage 구조화 데이터로도 싣는다(보이는 질문만).
import type { FaqItem } from "@/lib/structuredData";

export default function WageFaq({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="mt-4 divide-y divide-canvas-200 rounded-2xl border border-canvas-200 bg-white px-4 sm:px-5">
      {items.map(({ question, answer }) => (
        <div key={question} className="py-4">
          <h3 className="text-base font-bold text-navy">{question}</h3>
          <p className="mt-1 text-sm leading-7 text-muted-blue">{answer}</p>
        </div>
      ))}
    </div>
  );
}
