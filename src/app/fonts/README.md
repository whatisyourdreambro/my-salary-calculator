# 사이트 글꼴과 재생성

Pretendard Variable v1.3.9에서 만든 기존 `PretendardVariable-subset.woff2`를 분할합니다.
원본 파일은 516,040바이트이며, 원본에 있던 3,029개 문자와 가변 굵기 45–920을 보존합니다.
원저작자 표시와 [SIL Open Font License](./OFL.txt)를 유지하고, 파생 글꼴은 `MoneySalary Text` 이름을 사용합니다.

## 현재 서비스 파일

`siteFonts.generated.ts`의 각 `next/font/local` 선언은 실제 문자 집합과 일치하는 `unicode-range`를 사용합니다.
`layout.tsx`는 생성된 CSS 변수를 적용하고, `globals.css`의 `--font-site-sans`가 여섯 범위를 연결합니다.
본문, 입력창, 버튼, 표, Tailwind `font-sans`와 가이드의 `prose`가 같은 글꼴 목록을 사용합니다.
기존 SVG 로고의 `--font-pretendard` 변수도 이 목록의 별칭입니다.

| 파일 | 바이트 | 문자 수 | 용도 |
| --- | ---: | ---: | --- |
| MoneySalaryText-Latin.woff2 | 111,712 | 603 | 기존 영문·기호·통화, `한국어`·`연말정산` 표기. 이전 배포 파일과 바이트 단위로 동일 |
| MoneySalaryText-Korean.woff2 | 111,880 | 642 | 주요 한국어 페이지 본문과 계산·공통 UI의 문자 |
| MoneySalaryText-KoreanExtra1.woff2 | 93,412 | 446 | 나머지 문자 중 현재 한국어 페이지에 가장 널리 쓰이는 범위 |
| MoneySalaryText-KoreanExtra2.woff2 | 91,268 | 446 | 나머지 범위 2 |
| MoneySalaryText-KoreanExtra3.woff2 | 93,796 | 446 | 나머지 범위 3 |
| MoneySalaryText-KoreanExtra4.woff2 | 105,148 | 446 | 나머지 범위 4 |

여섯 문자 집합의 교집합은 없고 합집합은 원본과 같습니다. 공통 한국어 범위는 홈, 삼성 성과급,
임금체불 가이드, 주택대출 페이지의 전체 HTML 텍스트에 계산기와 공통 UI 소스의 문자를 더해 선택했습니다.
UI 소스는 주석과 접근성 문구도 포함하여 보수적으로 수집합니다. 나머지는 한국어 HTML에서 그 문자가
등장하는 페이지 수로 정렬하고, 가이드 소스의 문자 빈도를 동률 기준으로 사용해 네 묶음으로 나눕니다.
선택 결과와 입력 자료의 해시는 `korean-subsets.json`에 고정합니다.

## 전송량 검토와 한계

2026-09-09 분할 전 운영 빌드의 한국어 HTML 2,353개를 사용한 **예상 요청량**입니다.
이전 배포의 Latin 111,712 + Korean 413,360 = 525,072바이트를 기준으로 비교합니다.

| 범위 | 페이지 수 | 중앙값 | 90백분위 | 최대 | 525,072바이트 초과 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 한국어 전체 | 2,353 | 317,004 | 317,004 | 408,272 | 0 |
| 가이드 | 341 | 317,004 | 317,004 | 408,272 | 0 |
| 회사 연봉 DB 및 관련 경로 | 1,097 | 317,004 | 317,004 | 408,272 | 0 |

홈(`/`), `/calc/samsung-bonus`, `/guides/wage-delayed-claim-2026`, `/home-loan`은 각각
Latin + 공통 한국어 223,592바이트로 추정됩니다. 이전 두 파일 합계보다 301,480바이트(57.4%) 작습니다.
영문 공통 범위만 쓰는 페이지는 기존 111,712바이트를 유지합니다.

이 값은 스크립트·스타일을 제외한 전체 HTML 텍스트와 문자 범위의 교집합으로 계산합니다.
숨겨진 텍스트 때문에 실제 요청보다 클 수 있고, HTML에 없는 상호작용 후 문구 때문에 작을 수도 있습니다.
첫 화면만의 분석이나 브라우저 네트워크·LCP 실측은 아닙니다. 광고 프레임 자체의 글꼴도 이 분석에 포함하지 않습니다.
현재 검토 범위에는 여섯 파일을 모두 요청할 페이지가 없지만, 다른 콘텐츠나 동적 결과가 모든 범위를 쓰면
총 607,216바이트로 이전보다 82,144바이트(15.6%) 커질 수 있습니다. 새 콘텐츠를 추가할 때 분포와 실제 요청을 함께 확인합니다.

원시 요약과 경로별 상위 사례는 `coverage-summary.json`, 계산 방법은 `audit-coverage.py`에 있습니다.

## 재현과 검증

글꼴 재생성은 앱 빌드와 분리된 수동 작업입니다. 저장소의 npm 의존성을 추가하지 않습니다.
검증한 도구 버전은 Python 3.13, fontTools 4.64.0, Brotli 1.2.0입니다.

```sh
python -m pip install fonttools==4.64.0 brotli==1.2.0
python src/app/fonts/build-subsets.py
```

기본 명령은 보존된 원본과 `korean-subsets.json`만 사용하므로 `.next`가 없어도 분할 파일을 재생성합니다.
원본 SHA-256 일치, 문자 집합의 합집합·비중첩, 모든 문자의 advance width, 줄 높이, 가변 굵기 축을 검사합니다.
또한 3,029개 문자 모두의 굵기 400 윤곽과 각 범위의 표본 문자 굵기 45·920 윤곽을 원본과 비교합니다.
Latin 파일은 기존 파일과 바이트가 같은지도 검사합니다. 결과를 `subset-verification.json`에 기록합니다.
생성기는 글꼴과 함께 `siteFonts.generated.ts`의 정확한 범위 선언을 갱신합니다.

콘텐츠 변화에 맞춰 분할 자체를 바꾸려면 검토할 운영 빌드의 `.next/server/app`을 준비하고 다음 명령을 실행합니다.

```sh
python src/app/fonts/build-subsets.py --refresh-manifest
python src/app/fonts/audit-coverage.py
```

`--refresh-manifest`는 명시된 네 페이지, UI 소스, 한국어 페이지 빈도로 문자 배치를 새로 결정합니다.
변경된 manifest·woff2·생성 TypeScript·검증 보고서를 함께 검토해야 합니다. 일반 앱 빌드에서 자동 실행하지 않습니다.
범위 추정 스크립트는 실행 시점의 HTML을 읽으므로, 비교하려는 배포 스냅샷과 결과 파일을 보존한 뒤 실행합니다.
글꼴 원본 자체를 교체하는 경우에는 이 명령만으로 처리하지 않고 라이선스·문자 범위·기존 화면을 별도로 검토합니다.
원본 배포처는 [Pretendard 릴리스](https://github.com/orioncactus/pretendard/releases)입니다.

## 첫 방문, 재방문과 미포함 문자

각 범위는 `display: "swap"`을 사용합니다. 먼저 시스템 글꼴로 내용을 표시하고 웹 글꼴을 받은 뒤
Pretendard 기반 글꼴로 전환합니다. 기존 `optional`은 짧은 초기 표시 시간 안에 다운로드하지 못하면
그 방문 동안 시스템 글꼴을 유지하여 기기나 방문마다 다른 인상을 주었습니다.

Latin과 공통 Korean 두 범위만 preload하여 대부분의 한국어 화면에서 필요한 글꼴을 일찍 요청합니다.
나머지 네 범위는 실제 문자가 필요한 경우에만 내려받습니다. 두 preload의 합은 223,592바이트입니다.
한국어 공통 문자를 쓰지 않는 영문 페이지에도 Korean 111,880바이트가 추가로 선요청되는 비용이 있습니다.
위 2026-09-09 범위 분석은 문자가 요구하는 전송량이며, 현재 preload에 따른 이 추가 요청은 포함하지 않습니다.

모든 범위의 `adjustFontFallback`은 `false`입니다. Latin에 자동 생성된 Arial 대체 family가 있으면
뒤에 이어진 한국어 범위보다 먼저 선택될 수 있으므로, 여섯 웹 글꼴 범위를 먼저 나열하고 마지막에
Apple SD Gothic Neo, 맑은 고딕, Noto Sans KR 및 시스템 sans-serif를 한 번만 연결합니다.
맑은 고딕 파일을 복사하거나 재배포하지 않으며 사용자의 기기에 설치된 경우에만 대체 글꼴로 사용합니다.
원본에 없는 희귀 한글·문자와 네트워크 오류 시에도 같은 대체 목록을 사용합니다.

2026-12-25부터 맑은 고딕(Windows)과 Noto Sans CJK KR(순정 안드로이드·ChromeOS·Linux)은 폭 보정 `@font-face`
(`globals.css`의 `fallback-faces` 묶음, `MSY Malgun`·`MSY Noto`)를 거쳐 Pretendard와 거의 같은 폭으로 먼저 보입니다.
두 글꼴은 Pretendard보다 한글 폭이 각각 16%·6% 넓어, 웹 글꼴이 도착할 때 줄 수가 바뀌며 화면이 밀렸습니다.
`local()`만 사용하므로 추가 다운로드가 없고, 그 글꼴이 없는 기기(삼성 전용 글꼴, 아이폰)는 종전과 같습니다.
삼성·애플 글꼴은 폭 자료를 확인하지 못해 넣지 않았습니다. 값은 다음 명령으로 다시 만듭니다.

```sh
python src/app/fonts/build-fallback-faces.py <글꼴 폴더> <대표 화면 글자를 모은 텍스트 파일>
```

## 가독성 기준

본문은 16px, 굵기 400, 줄 높이 1.65, 자간 -0.01em을 기본으로 합니다. 가이드 본문은 줄 높이 1.8입니다.
제목은 굵기 600–700과 자간 -0.015em~-0.025em을 사용하고, 기존 `font-extrabold`/`font-black` 화면은
가변 굵기 750으로 통일해 작은 한글의 속공간이 지나치게 좁아지지 않도록 합니다.
`tracking-tight`/`tracking-tighter`도 각각 -0.015em/-0.025em으로 완화합니다.
한국어 제목·본문·목록·라벨은 단어 단위로 줄바꿈하며 긴 문자열은 컨테이너 안에서 줄바꿈합니다.
수치 입력, 표, `output` 및 `font-mono-tabular`는 동일한 글꼴의 tabular 숫자를 사용합니다.

토스 전용 글꼴은 포함하지 않습니다. 사용한 Pretendard 파생 글꼴에는 이 디렉터리의 OFL과
바이너리에 포함된 원저작자·라이선스 정보를 그대로 보존합니다.

동작 배경은 [Chrome의 웹 글꼴 최적화 안내](https://web.dev/learn/performance/optimize-web-fonts)를 참고합니다.
출시 전에는 한국어·영어의 실제 요청 파일과 바이트, 첫 방문·캐시 재방문, 폰트 요청 실패 시 가독성과 배치 이동을 확인합니다.

## Windows 로컬 빌드 주의 (2026-11-01 감사 PD-10)

Windows에서 만든 로컬 빌드(`.pages-qa`, `.next-qa`)의 HTML에는 분할 글꼴의 `<link rel="preload" as="font">`가 빠집니다.
Next 15.5의 `next/dist/build/webpack/plugins/next-font-manifest-plugin.js` 60번째 줄이 글꼴 로더 경로를
슬래시(`/next-font-loader/index.js?`)로만 찾기 때문에, 경로 구분자가 역슬래시인 Windows에서는
`next-font-manifest.json`이 비고 preload가 만들어지지 않습니다. 운영(Linux) 빌드의 HTML은 Latin과 공통 Korean
두 `.p.woff2` 파일을 정상적으로 preload합니다.

preload와 LCP는 Linux CI 결과나 운영 HTML로만 판단합니다. 운영 HTML은 렌더링하지 않는 HTTP GET
(`MoneySalary-QA/1.0` User-Agent, 리디렉션 수동 처리)으로만 받습니다.
Windows 결과 때문에 글꼴 설정이나 분할 파일을 바꾸지 않습니다.
