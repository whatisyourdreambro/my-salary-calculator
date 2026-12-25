// 본문 글자 안의 '(/calc/…)' 같은 사이트 경로를 누를 수 있는 링크로 바꾼다.
// 글자는 하나도 바꾸지 않는다(인라인 링크에 색·밑줄만) — 간이 계산기 설명은 광고 위라 높이가 그대로여야 한다.
// 링크로 나누면 괄호와 주소 사이의 글자 맞춤이 끊겨 폭이 조금 넓어진다(실측: 두 쪽에서 한 폭씩 한 줄 늘어남) → 자간을 아주 조금 줄인다.
// 모든 경로가 실제로 있는 페이지인지는 y27TextWithPaths.test.ts 가 확인한다. 정규식 lookbehind 는 구형 Safari 에서 문법 오류라 쓰지 않는다.
import { Fragment } from "react";
import Link from "@/components/AppLink";

const PATH_IN_PARENS = /\((\/[a-z0-9-]+(?:\/[a-z0-9-]+)*)\)/;

export default function TextWithPaths({ text }: { text: string }) {
  // 캡처 그룹 하나로 나누면 홀수 번째 조각이 경로다
  return text.split(PATH_IN_PARENS).map((part, index) => index % 2 === 0
    ? part
    : <Fragment key={index}>(<Link href={part} className="tracking-[-0.015em] text-link underline underline-offset-4">{part}</Link>)</Fragment>);
}
