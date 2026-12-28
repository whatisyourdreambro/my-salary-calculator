// 나중에 받는 스타일 파일이 화면을 붙들지 않게 한다 (2026-12-29). 모든 쪽에 실리는 MotionRuntime 이 한 번 불러온다.
//
// import() 로 받는 묶음에 .css 가 들어 있으면 Next 는 그 파일을 리액트 트리의 <link precedence> 로 그리고(app-router.js 의 RuntimeStyles),
// 리액트는 파일이 다 올 때까지 모든 갱신을 미룬다. 느린 휴대폰에서는 첫 값을 치자마자 떠 있는 답(live-pill.css)을 받느라 1~2초 동안 글자가
// 되돌아갔다: 삼성 성과급 계산기에 "95000000" 을 치면 "90" 이 남았다(늦게 오는 파일을 1.5초 늦춘 실측. 종전 판에는 늦게 받는 스타일이 없었다).
// 그래서 보통의 <link> 로 받고, 다 받은 다음에 묶음을 열어 준다. 그 묶음의 화면은 여전히 제 모양을 갖춘 채로만 나타난다.
//
// _p 는 리액트가 아직 오는 중인 스타일에 스스로 다는 표시다 — 그사이 같은 파일을 쓰는 쪽으로 넘어가면 그 쪽이 파일을 기다릴 줄 안다.
type Loading = HTMLLinkElement & { _p?: Promise<void> };

/** 파일 하나를 받는다. 못 받아도 끝난 것으로 친다(Next 의 종전 동작과 같다 — 모양이 없을 뿐 기능은 열린다) */
export const loadStyle = (href: string): Promise<void> => {
  const link: Loading = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link._p = new Promise((done) => {
    link.onload = link.onerror = () => { delete link._p; done(); };
  });
  document.head.append(link);
  return link._p;
};

const next = globalThis as { _N_E_STYLE_LOAD?: (href: string) => Promise<void> };
if (typeof document !== "undefined" && next._N_E_STYLE_LOAD) next._N_E_STYLE_LOAD = loadStyle;
