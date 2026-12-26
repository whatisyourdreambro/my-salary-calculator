"use client";

// 같은 연봉을 네 나라에서 받으면 세후가 얼마인지 — /global 의 비교 도구. 첫 값(6,000만원)은 서버에서 그려져 자바스크립트 없이도 읽힌다.
// 환율은 자료 파일에서 서버가 읽어 rates 로 넘긴다(자료 전체를 브라우저로 보내지 않는다). 규정은 src/lib/global/taxEngine.ts.
import { useId, useState } from "react";
import NumberInput from "@/components/NumberInput";
import { formatManwonKorean } from "@/lib/manwonFormat";
import { keepAmounts, localAmount } from "@/lib/global/localAmount";
import { netPay, type NetPayCountry } from "@/lib/global/taxEngine";
import { fill } from "@/components/motion/Meter";

const PLACES: readonly { country: NetPayCountry; name: string; where: string; currency: string }[] = [
  { country: "KR", name: "한국", where: "1인 가구", currency: "KRW" },
  { country: "US", name: "미국", where: "캘리포니아", currency: "USD" },
  { country: "JP", name: "일본", where: "도쿄, 40세 미만", currency: "JPY" },
  { country: "SG", name: "싱가포르", where: "외국인 취업자", currency: "SGD" },
];
const MIN = 1_000;
const MAX = 30_000;
const manwon = (won: number) => formatManwonKorean(Math.round(won / 10_000));

export default function NetPayTool({ rates }: { rates: Readonly<Record<NetPayCountry, number>> }) {
  const [text, setText] = useState("6000");
  const id = useId();
  const salary = Number(text);
  const valid = text !== "" && salary >= MIN && salary <= MAX;
  return (
    <div className="rounded-2xl border border-border bg-card p-4 text-card-foreground sm:p-6">
      <label htmlFor={`${id}-pay`} className="block text-sm font-bold">세전 연봉(만원)</label>
      <div className="mt-2 grid items-center gap-x-6 gap-y-3 sm:grid-cols-[12rem_1fr]">
        <NumberInput
          id={`${id}-pay`}
          inputMode="numeric"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-invalid={!valid}
          aria-describedby={`${id}-help`}
          className="ms-field font-bold"
        />
        <input
          type="range"
          min={3_000}
          max={20_000}
          step={100}
          value={valid ? Math.min(20_000, Math.max(3_000, salary)) : 6_000}
          onChange={(event) => setText(event.target.value)}
          aria-label="세전 연봉"
          aria-valuetext={valid ? formatManwonKorean(salary) : undefined}
          className="h-6 w-full accent-[#0145F2]"
        />
      </div>
      <p id={`${id}-help`} className="mt-2 text-xs leading-5 text-muted-foreground">
        {valid ? `${formatManwonKorean(salary)}을 네 나라에서 각각 받았을 때입니다.` : "1,000만원부터 3억원까지 넣을 수 있습니다."}
      </p>
      {valid && (
        <ul className="mt-4 grid gap-3 md:grid-cols-2" aria-live="polite">
          {PLACES.map(({ country, name, where, currency }) => {
            const rate = rates[country];
            const { gross, tax, social, net } = netPay(country, (salary * 10_000) / rate);
            const keep = (net / gross) * 100;
            return (
              <li key={country} className="rounded-xl border border-border p-4">
                <p className="flex items-baseline justify-between gap-3">
                  <span className="font-bold">{name} <span className="text-xs font-normal text-muted-foreground">{where}</span></span>
                  <span className="whitespace-nowrap text-lg font-black text-electric">한 달 {manwon((net * rate) / 12)}</span>
                </p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
                  <div className="ms-fill h-full rounded-full bg-electric" data-ms-bar="" style={fill(keep / 100)} />
                </div>
                <p className="mt-2 text-sm leading-6">{`1년에 ${manwon(net * rate)}, 연봉의 ${keep.toFixed(1)}%가 남습니다.`}</p>
                <p className="text-xs leading-5 text-muted-foreground">
                  {`세금 ${manwon(tax * rate)}, ${country === "SG" ? "사회보험료 없음" : `사회보험료 ${manwon(social * rate)}`}`}
                  {country !== "KR" && keepAmounts(`. 세전 ${localAmount(gross, currency)}, 세후 ${localAmount(net, currency)}`)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
