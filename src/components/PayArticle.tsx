// 봉급 쪽 맨 아래 글(2026-12-26) — 마지막 광고 아래에만 쓴다. 상자와 글자 크기는 /civil-servant-pay-2027 의
// '정근수당·명절휴가비 예시' 구역과 같다. 표는 옆으로 미는 상자 안에 두고, 휴대폰에서는 ms-tight-table 로 여백을 줄인다.
import { Children, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";
import Link from "@/components/AppLink";
import TableTools from "@/components/TableTools";
import "@/components/guides/article.css";

const LINK = "font-bold text-electric hover:underline";

const Unbroken = ({ children }: { children: ReactNode }) => <span className="whitespace-nowrap">{children}</span>;

/**
 * '60%라'·'(수)이고'·'12만~14만원'처럼 기호가 낀 말을 한 덩어리로 묶는다. 브라우저는 낱말을 지키는 설정(keep-all)에서도 기호 옆에서
 * 줄을 나눠, 좁은 화면에서 조사나 뒤 숫자만 다음 줄로 떨어진다. 글자는 그대로다.
 */
export function glue(node: ReactNode): ReactNode {
  if (Array.isArray(node)) return Children.map(node, glue);
  if (typeof node !== "string") return node;
  const parts = node.split(/(\S*(?:[%)][가-힣]|~)\S*)/);
  return parts.length === 1 ? node : parts.map((part, i) => (i % 2 ? <Unbroken key={i}>{part}</Unbroken> : part));
}

/**
 * 표의 머리글과 줄 이름 — '|' 는 줄이 나뉘어도 되는 자리(글자에는 남지 않는다). 가운뎃점은 뒤에서만 나누고, 짧은 괄호 안과
 * '8일(금)' 같은 날짜는 나누지 않는다.
 */
export function cellName(text: string): ReactNode {
  return text.split("|").flatMap((piece, i) => {
    const parts = piece
      .split(/(\d+일\([가-힣]\)|[^\s·()]+·|\([^)]{1,5}\))/)
      .map((part, k) => (k % 2 ? <Unbroken key={`${i}-${k}`}>{part}</Unbroken> : part));
    return i === 0 ? parts : [<wbr key={i} />, ...parts];
  });
}

/** 바로 아래의 문단(p)이나 목록 줄(li)에 glue 를 적용한다 */
const glueChildren = (children: ReactNode, tag: "p" | "li") =>
  Children.map(children, (child) => {
    if (!isValidElement(child) || child.type !== tag) return child;
    const element = child as ReactElement<{ children?: ReactNode }>;
    return cloneElement(element, undefined, glue(element.props.children));
  });

export function PaySection({ id, title, className = "", children }: { id: string; title: string; className?: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`scroll-mt-24 mt-10 p-5 sm:p-8 bg-white rounded-3xl border border-canvas-200 ${className}`}
    >
      <h2 id={`${id}-title`} className="mb-3 text-xl font-black text-navy">
        {title}
      </h2>
      <div className="space-y-4 text-sm leading-7 text-muted-blue">{glueChildren(children, "p")}</div>
    </section>
  );
}

export function PayList({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-1 pl-5">{glueChildren(children, "li")}</ul>;
}

export function PayLink({ href, children }: { href: string; children: ReactNode }) {
  return href.startsWith("/") ? (
    <Link href={href} className={LINK}>
      {children}
    </Link>
  ) : (
    <a href={href} className={LINK} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

type PayTableProps = {
  /** 표 이름 — 화면에는 보이지 않고 화면 낭독기가 읽는다 */
  label: string;
  head: ReadonlyArray<string>;
  /** 첫 칸은 줄 이름, 나머지는 금액이나 짧은 글 */
  rows: ReadonlyArray<ReadonlyArray<string>>;
  /** 금액이 아니라 글이 들어가는 표 — 왼쪽에 맞추고 줄을 나눈다 */
  text?: boolean;
  /** 칸이 많아 휴대폰에서 글자와 여백을 더 줄여야 들어가는 표 */
  dense?: boolean;
};

/** dense 표의 휴대폰 글자와 여백 — 계산기 글의 표(calc-articles)도 함께 쓴다. 몇 px 넘쳐 끝자리 숫자만 잘리는 일이 없게 360px 에 맞췄다 */
export const DENSE_CELLS = "max-sm:[&_:is(td,th)]:!px-0.5 max-sm:[&_:is(td,th)]:!text-xs max-sm:[&_:is(td,th)]:tracking-[-0.05em]";

/** 두 값 이상을 적은 칸('11,175 / 3,725 / 89,830', '96,000 (4.5%)')은 휴대폰에서 줄을 나눈다. 금액 하나는 나누지 않는다 */
const cellWrap = (cell: string) => (/ [(/]/.test(cell) ? "sm:whitespace-nowrap" : "whitespace-nowrap");

/**
 * 모든 칸이 같은 단위의 금액인 표는 칸마다 아래 여백에 그 금액만큼의 막대를 깐다 — 표에서 가장 큰 값이 가득이다.
 * 급수가 오르고 호봉이 쌓이면 얼마나 느는지 한눈에 보인다. 칸 안에 떠 있어 줄 높이는 그대로다(guides/article.css .ms-cell-bar).
 */
export function cellShares(rows: readonly (readonly ReactNode[])[]): number[][] | null {
  const values = rows.map(([, ...cells]) => cells.map((cell) => (typeof cell === "string" && /^\d[\d,]*(?:\.\d+)?$/.test(cell) ? Number(cell.replace(/,/g, "")) : NaN)));
  const top = rows.length < 3 ? NaN : Math.max(...values.flat());
  return top > 0 ? values.map((line) => line.map((value) => value / top)) : null;
}

export const CellBar = ({ share }: { share: number }) => <i className="ms-cell-bar" data-ms-bar="" style={{ "--v": +share.toFixed(3) } as CSSProperties} />;

export function PayTable({ label, head, rows, text = false, dense = false }: PayTableProps) {
  const align = text ? "text-left" : "text-right";
  // 이름 끝에 "(만원)"·"(원)"이 붙은 표만 — 다른 표는 칸마다 단위가 다르다
  const shares = !text && /\((?:만원|원)\)$/.test(label) ? cellShares(rows) : null;
  return (
    <div data-ms-copy="" className="relative overflow-x-auto" tabIndex={0} role="region" aria-label={`${label} (가로 스크롤)`}>
      {/* 누른 줄이 밝아지고 줄이나 표를 복사할 수 있다 — 아무것도 그리지 않는 조각 */}
      <TableTools />
      <table
        data-ms-bars={shares ? "" : undefined}
        className={`ms-tight-table w-full break-keep text-sm leading-6 tabular-nums ${
          dense ? DENSE_CELLS : "max-sm:[&_:is(td,th)]:!px-1"
        }`}
      >
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="border-b-2 border-canvas-200 text-navy">
            {head.map((name, i) => (
              <th key={name} scope="col" className={`px-2 py-3 align-bottom font-black ${i === 0 ? "text-left" : align}`}>
                {cellName(name)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells], line) => (
            <tr key={name} className="border-b border-canvas-100">
              <th scope="row" className="px-2 py-2.5 text-left font-bold text-navy">
                {cellName(name)}
              </th>
              {cells.map((cell, i) => (
                <td key={head[i + 1]} className={`px-2 py-2.5 ${align} ${text ? "" : cellWrap(cell)}`}>
                  {shares && <CellBar share={shares[line][i]} />}
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
