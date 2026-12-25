// 본문 글자 안의 '이름(/calc/…)' 을 '이름' 글자에 건 링크로 바꾼다 — 주소는 화면에 내보이지 않는다(2026-12-25 눈으로 본 점검).
// 간이 계산기 설명은 광고 위라 높이가 늘면 안 된다. 여기서 하는 일은 '(주소)' 를 빼는 것뿐이라 줄 수는 같거나 준다.
// 앞에 이름이 없는 '(주소)' 는 뺄 수 없으므로 주소를 그대로 링크로 둔다(현재 0건 — y27TextWithPaths.test.ts 가 확인).
// 모든 경로가 실제로 있는 페이지인지도 그 시험이 본다. 정규식 lookbehind 는 구형 Safari 에서 문법 오류라 쓰지 않는다.
import { Fragment } from "react";
import Link from "@/components/AppLink";

const PATH_IN_PARENS = /\((\/[a-z0-9-]+(?:\/[a-z0-9-]+)*)\)/;
/** 이름 앞에서 끊는 낱말 — 조사·어미로 끝나거나(…은, …려면, …에서) 부호로 끝난다. */
const BREAK_BEFORE_NAME = /(?:[은는을를면]|때|뒤|서|으로|기에|니|또는|부터|각각|거나|보다|다시|직접|습니다|세요)$|[,.:;)]$|^(?:과|와|나|이나|으로|만)$/;
const LINK_CLASS = "tracking-[-0.015em] text-link underline underline-offset-4";

/** 괄호 앞 글자를 [그대로 둘 글, 링크 이름] 으로 나눈다. 이름이 없으면 빈 문자열. */
function splitName(text: string): [string, string] {
  const start = text.lastIndexOf("\n") + 1;
  const words = text.slice(start).split(" ");
  let first = words.length;
  while (first > 0 && words.length - first < 7) {
    const word = words[first - 1];
    if (!word || (first < words.length && BREAK_BEFORE_NAME.test(word))) break;
    first -= 1;
  }
  const name = words.slice(first).join(" ");
  return [text.slice(0, text.length - name.length), name];
}

export default function TextWithPaths({ text }: { text: string }) {
  // 캡처 그룹 하나로 나누면 홀수 번째 조각이 경로, 그 앞 조각의 끝이 이름이다
  const parts = text.split(PATH_IN_PARENS);
  return parts.map((part, index) => {
    if (index % 2 === 1) return null;
    const href = parts[index + 1];
    if (!href) return part;
    const [before, name] = splitName(part);
    return <Fragment key={index}>{before}{name ? <Link href={href} className={LINK_CLASS}>{name}</Link> : <>(<Link href={href} className={LINK_CLASS}>{href}</Link>)</>}</Fragment>;
  });
}

/** 구조화 데이터용 — 화면과 같은 글이 되도록 '(주소)' 를 뺀다. */
export const withoutPaths = (text: string): string => text.split(PATH_IN_PARENS).filter((_, index) => index % 2 === 0).join("");
