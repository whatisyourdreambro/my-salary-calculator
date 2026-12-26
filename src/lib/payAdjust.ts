// /salary/N·/monthly/N 의 결과 카드에서 가족 수를 바꿨을 때 — 누른 뒤에만 받는다(import(), 계산 엔진 포함 gzip 3KB 쯤). 2026-12-27
//
// 카드는 서버가 그린 HTML 이라(SalaryResultCard, 스크립트를 받지 않는다) 여기서 숫자·막대·몫만 그 자리에서 고쳐 쓴다.
// 계산은 그 쪽이 처음에 쓴 것과 같은 함수·같은 비과세(월 20만원)다. 높이가 바뀌는 것은 없다.
import { engine } from "@/lib/motion/engine";
import { payParts, type MonthlyPay } from "@/lib/payParts";
import { calculateSalary2026 } from "@/lib/TaxLogic";

const won = (value: number) => value.toLocaleString("ko-KR");

export function repaint(card: Element, annual: number, dependents: number, children: number): number {
  const tax = calculateSalary2026(annual, 200_000, dependents, children);
  const pay: MonthlyPay = { monthlyNet: tax.netPay, pension: tax.nationalPension, health: tax.healthInsurance, longTermCare: tax.longTermCare,
    employment: tax.employmentInsurance, incomeTax: tax.incomeTax, localTax: tax.localIncomeTax };
  const write = (name: string, value: number) => {
    const node = card.querySelector(`[data-pay=${name}] [data-ms-number]`)?.firstChild;
    const to = won(value);
    if (!(node instanceof Text) || node.nodeValue === to) return;
    const from = node.nodeValue ?? "";
    if (engine.roll) engine.roll(node, to, from, 520, value < Number(from.replace(/\D/g, "")), () => {});
    else node.nodeValue = to;
  };
  write("net", tax.netPay);
  write("total", tax.totalDeductions);
  card.querySelector("[data-pay=net] h2")?.setAttribute("aria-label", `예상 월 실수령액 ${won(tax.netPay)}원`);

  const rows = { pension: pay.pension, health: pay.health, care: pay.longTermCare, work: pay.employment, tax: pay.incomeTax + pay.localTax };
  for (const [name, value] of Object.entries(rows)) {
    const share = tax.totalDeductions > 0 ? value / tax.totalDeductions : 0;
    write(name, value);
    card.querySelector<HTMLElement>(`[data-pay=${name}] .ms-fill`)?.style.setProperty("--v", share.toFixed(4));
    const label = card.querySelector(`[data-pay=${name}] [data-pay-share]`);
    if (label) label.textContent = `${Math.round(share * 100)}%`;
  }

  // 위 상자의 나눈 막대 — 몫의 순서는 그린 순서(payParts)와 같다
  const bar = card.querySelector(".ms-split");
  const parts = payParts(pay);
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  let at = 0;
  parts.forEach((part, i) => {
    const cut = bar?.children[i] as HTMLElement | undefined;
    cut?.style.setProperty("--from", at.toFixed(4));
    at += total > 0 ? part.value / total : 0;
    cut?.style.setProperty("--v", at.toFixed(4));
  });
  bar?.setAttribute("aria-label", parts.map((part) => `${part.label} ${total > 0 ? Math.round((part.value / total) * 100) : 0}%`).join(", "));
  return tax.netPay;
}
