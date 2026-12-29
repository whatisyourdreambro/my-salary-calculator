// 숫자 자리마다 드럼이 하나씩 돌아 새 값에 서는 큰 숫자 (2026-12-27, 구역 A).
//
//   <Reels text="357만원" className="text-3xl font-black" />
//   <Reels text={`${eok}억 ${rest}만원`} />
//
//  - 자바스크립트가 하는 일이 없다: --d 가 바뀌면 CSS(.ms-reels)가 드럼을 돌린다 → 끌고 있는 동안에도 이어서 돌고, 서버 HTML 에서 바로 보인다.
//  - 자리는 오른쪽(1의 자리)부터 센다. 자리 수가 늘어도 있던 드럼은 제자리에서 돌고, 새 드럼만 0 에서 올라온다.
//  - 글은 화면 읽기 도구·검색·복사가 읽는 sr-only 에 있고, 드럼은 숨긴다. 제목(h1·h2)과 이미지로 저장하는 카드 안에서는 쓰지 않는다.
//  - 구르는 글자(AnimatedNumber)와 고르는 법: 만지는 동안 계속 바뀌는 큰 숫자 하나는 Reels, 표·목록의 숫자는 AnimatedNumber.
import type { CSSProperties } from "react";
import "@/components/motion/figures.css";

export default function Reels({ text, className }: { text: string; className?: string }) {
  let left = text.replace(/\D/g, "").length;
  let order = 0;
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="ms-reels">
        {Array.from(text, (char) => (/\d/.test(char)
          ? <i key={`d${--left}`} style={{ "--d": char, "--p": order++ } as CSSProperties} />
          : <span key={`${left}${char}`}>{char}</span>))}
      </span>
    </span>
  );
}
