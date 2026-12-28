// 간이 계산기 결과의 그림 한 칸 (2026-12-27, 구역 D). 무엇을 그릴지는 lib/simpleCalculators/pictures.ts 가 정한다.
//
//  - 칸의 높이는 언제나 72px(4.5rem)이다 → 값을 바꾸는 동안 아래의 광고가 움직이지 않는다. 넓은 화면에서는 숫자 오른쪽 빈자리에 놓인다.
//  - 파란 결과 카드 위에 흰색의 진하기로만 그린다. 이름과 값은 글로 적는다(색만으로 구별하지 않는다).
//  - 값이 바뀌면 막대 끝과 점이 미끄러진다. 처음 보일 때의 움직임은 useShow 와 answer.css 가 맡는다.
import type { CSSProperties } from "react";
import { fill, SplitBar } from "@/components/motion/Meter";
import type { Picture } from "@/lib/simpleCalculators/pictures";
import { under, type Plot } from "@/lib/simpleCalculators/pictureMath";
import "@/components/calc/answer.css";

const WHITES = ["#fff", "rgb(255 255 255 / 0.62)", "rgb(255 255 255 / 0.38)", "rgb(255 255 255 / 0.22)", "rgb(255 255 255 / 0.5)"];
const SMALL = "text-xs leading-[1.125rem] text-white/85";

/** 나눈 막대: 몫의 이름과 비율 */
function Split({ parts, values, fine }: { parts: { l: string }[]; values: number[]; fine?: boolean }) {
  const total = values.reduce((sum, v) => sum + v, 0) || 1;
  return <>
    <SplitBar pour className="h-7" parts={parts.map(({ l }, i) => ({ label: l, value: values[i], color: WHITES[i] }))} />
    <p aria-hidden="true" className={`mt-2 flex flex-wrap gap-x-3 ${SMALL}`}>
      {parts.map(({ l }, i) => {
        const share = (values[i] / total) * 100;
        return <span key={l} className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <i className="h-2 w-2 rounded-full" style={{ background: WHITES[i] }} />{l} <b className="tabular-nums text-white">{share > 0 && share < 1 ? "1% 미만" : `${fine ? Math.round(share * 10) / 10 : Math.round(share)}%`}</b>
        </span>;
      })}
    </p>
  </>;
}

/** 두 막대 견주기 — 앞의 것은 흐리게, 뒤의 것은 또렷하게 */
function Race({ parts, values, text }: { parts: { l: string }[]; values: number[]; text: (index: number) => string }) {
  const most = Math.max(...values, 1e-9);
  return <div className="space-y-2">
    {parts.map(({ l }, i) => (
      <div key={l}>
        <p className={`flex justify-between gap-3 whitespace-nowrap ${SMALL}`}>{l}<b className="tabular-nums text-white">{text(i)}</b></p>
        <span aria-hidden="true" className="ms-meter mt-0.5 !h-2.5 !bg-white/20"><span className="ms-fill" data-ms-bar="" style={fill(values[i] / most, { background: WHITES[1 - i] })} /></span>
      </div>
    ))}
  </div>;
}

/** 눈금 위의 자리 — 표시가 둘이면 하나는 위, 하나는 아래에 이름을 적는다 */
function Gauge({ picture, values }: { picture: Extract<Picture, { kind: "gauge" }>; values: number[] }) {
  const { from, zones, marks } = picture, width = zones[zones.length - 1].to - from;
  const at = (v: number) => Math.min(100, Math.max(0, ((v - from) / width) * 100));
  const tag = (i: number, place: string) => (
    <span className={`absolute whitespace-nowrap ${place}`} style={{ left: `${at(values[i])}%`, translate: `-${at(values[i])}% 0` }}><b className="text-white">{marks[i].l}</b>{marks.length > 1 && ` ${zones.find(({ to }) => values[i] < to)?.l ?? zones[0].l}`}</span>
  );
  return <div className={`relative h-full ${SMALL}`} aria-hidden="true">
    {tag(0, "top-0")}
    <div className="absolute inset-x-0 top-7 flex h-4 gap-0.5 overflow-hidden rounded-full">
      {zones.map(({ to, l }, i) => <span key={i} className={/정상|낮/.test(l) ? "bg-white/75" : "bg-white/30"} style={{ width: `${((to - (zones[i - 1]?.to ?? from)) / width) * 100}%` }} />)}
    </div>
    {values.map((v, i) => <span key={i} className="ms-dot inset-x-0 top-9 h-0" style={{ translate: `${at(v)}% 0` }}><i /></span>)}
    {marks.length > 1 ? tag(1, "bottom-0") : (
      <div className="absolute inset-x-0 bottom-0 flex">
        {zones.map(({ to, l }, i) => <span key={i} className="flex justify-center whitespace-nowrap" style={{ width: `${((to - (zones[i - 1]?.to ?? from)) / width) * 100}%` }}>{l}</span>)}
      </div>
    )}
  </div>;
}

/** 한 칸을 바꿀 때 결과가 그리는 선과 지금 자리 */
function Curve({ plot, name, ends }: { plot: Plot; name: string; ends: [string, string] }) {
  return <div className="relative h-full" aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="ms-plot absolute inset-x-1.5 top-1.5 h-[2.875rem] w-[calc(100%-0.75rem)] overflow-visible">
      <path d={under(plot.line)} fill="#fff" fillOpacity="0.16" />
      <path d={plot.line} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
    <span className="ms-dot inset-x-1.5 top-1.5 h-[2.875rem]" style={{ translate: `${plot.x}% ${plot.y}%` } as CSSProperties}><i /></span>
    <p className={`absolute inset-x-0 bottom-0 flex justify-between gap-2 whitespace-nowrap ${SMALL}`}><span>{ends[0]}</span><b className="truncate text-white">{name}</b><span>{ends[1]}</span></p>
  </div>;
}

interface ResultPictureProps {
  picture: Picture;
  /** 몫·막대·표시의 값(picture 의 순서대로) */
  values: number[];
  /** 막대 옆에 적는 글 — 몇 번째 값인지 받는다(값마다 단위가 다를 수 있다) */
  text: (index: number) => string;
  /** 선으로 그릴 때 — 칸 이름과 양 끝의 글 */
  curve: { plot: Plot; name: string; ends: [string, string] } | null;
  /** 몫의 비율을 소수 한 자리까지 — 3.3% 를 3% 로 적지 않게 */
  fine?: boolean;
}

export default function ResultPicture({ picture, values, text, curve, fine }: ResultPictureProps) {
  if (curve) return <Curve {...curve} />;
  if (picture.kind === "split") return <Split parts={picture.parts} values={values} fine={fine} />;
  if (picture.kind === "race") return <Race parts={picture.parts} values={values} text={text} />;
  return picture.kind === "gauge" ? <Gauge picture={picture} values={values} /> : null;
}
