import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";
import typography from "@tailwindcss/typography";
import plugin from "tailwindcss/plugin";

// Keep the legacy numeric palette stable; semantic colors follow the active theme.
const ELECTRIC_BLUE = "#0145F2";
const CANVAS_CLOUD  = "#EDF1F5";
/** 글 모양(prose)의 규칙마다 붙는 [class~="not-prose"] 를 .not-prose 로 바꾼다 — 뜻도 우선순위(:where 안이라 0)도 같다.
 *  속성 고르개로 두면 어느 요소든 class 가 바뀔 때마다 그 아래 전체의 스타일을 다시 셈한다(쪽을 열 때 html 의 class 만 바뀌어도 문서 전체, 2026-12-28 실측). */
const prose = typography() as unknown as { handler: (api: unknown) => void; config: Partial<Config> };
const articleTypography = plugin((api) => {
  const byName = (selector: string) => selector.replaceAll('[class~="not-prose"]', ".not-prose");
  const plain = (rules: unknown): unknown =>
    Array.isArray(rules) ? rules.map(plain)
      : rules && typeof rules === "object" ? Object.fromEntries(Object.entries(rules).map(([selector, body]) => [byName(selector), plain(body)]))
        : rules;
  prose.handler({
    ...api,
    addComponents: (rules: unknown, options: never) => api.addComponents(plain(rules) as Parameters<typeof api.addComponents>[0], options),
    addVariant: (name: string, selector: string) => api.addVariant(name, byName(selector)),
  });
}, prose.config);
const semantic = (token: string) => `hsl(var(--${token}) / <alpha-value>)`;

const config = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-site-sans)"],
        // 기본 목록에 "Malgun Gothic" 만 끼웠다 — 윈도우에서 간이 계산기 "계산 공식" 의 한글이 굴림체 비트맵으로 나왔다.
        // 아이폰·안드로이드에는 없는 글꼴이라 그대로다(2026-12-25).
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "\"Liberation Mono\"", "\"Courier New\"", "\"Malgun Gothic\"", "monospace"],
      },
      // Legacy pages use these heavy utilities throughout their Korean UI.
      // Keep emphasis without closing up small Hangul counters at 800–900.
      fontWeight: {
        extrabold: "750",
        black: "750",
      },
      letterSpacing: {
        tight: "-0.015em",
        tighter: "-0.025em",
      },
      spacing: {
        header: "var(--header-height)",
      },
      typography: {
        DEFAULT: {
          css: {
            fontFamily: "var(--font-site-sans)",
            lineHeight: "1.8",
            letterSpacing: "-0.01em",
            h1: { fontWeight: "700", letterSpacing: "-0.025em", lineHeight: "1.3" },
            h2: { fontWeight: "700", letterSpacing: "-0.02em", lineHeight: "1.4" },
            h3: { fontWeight: "600", letterSpacing: "-0.015em", lineHeight: "1.5" },
            "--tw-prose-body": "hsl(var(--content-muted, var(--muted-foreground)))",
            "--tw-prose-headings": "hsl(var(--content-foreground, var(--foreground)))",
            "--tw-prose-lead": "hsl(var(--content-muted, var(--muted-foreground)))",
            "--tw-prose-links": "hsl(var(--content-link, var(--link)))",
            "--tw-prose-bold": "hsl(var(--content-foreground, var(--foreground)))",
            "--tw-prose-counters": "hsl(var(--content-muted, var(--muted-foreground)))",
            "--tw-prose-bullets": "hsl(var(--content-link, var(--link)))",
            "--tw-prose-hr": "hsl(var(--border))",
            "--tw-prose-quotes": "hsl(var(--content-foreground, var(--foreground)))",
            "--tw-prose-quote-borders": "hsl(var(--border))",
            "--tw-prose-captions": "hsl(var(--content-muted, var(--muted-foreground)))",
            "--tw-prose-code": "hsl(var(--content-foreground, var(--foreground)))",
            "--tw-prose-th-borders": "hsl(var(--border))",
            "--tw-prose-td-borders": "hsl(var(--border))",
          },
        },
        // prose-slate 는 슬레이트 고정색(#0f172a 등)을 넣어 어두운 화면에서 굵은 글자·링크가 배경에 묻혔다.
        // 위 DEFAULT 와 같은 테마 색을 쓰게 한다(색만, 크기·간격 없음).
        slate: {
          css: {
            "--tw-prose-body": "hsl(var(--content-muted, var(--muted-foreground)))",
            "--tw-prose-headings": "hsl(var(--content-foreground, var(--foreground)))",
            "--tw-prose-lead": "hsl(var(--content-muted, var(--muted-foreground)))",
            "--tw-prose-links": "hsl(var(--content-link, var(--link)))",
            "--tw-prose-bold": "hsl(var(--content-foreground, var(--foreground)))",
            "--tw-prose-counters": "hsl(var(--content-muted, var(--muted-foreground)))",
            "--tw-prose-bullets": "hsl(var(--content-link, var(--link)))",
            "--tw-prose-hr": "hsl(var(--border))",
            "--tw-prose-quotes": "hsl(var(--content-foreground, var(--foreground)))",
            "--tw-prose-quote-borders": "hsl(var(--border))",
            "--tw-prose-captions": "hsl(var(--content-muted, var(--muted-foreground)))",
            "--tw-prose-code": "hsl(var(--content-foreground, var(--foreground)))",
            "--tw-prose-th-borders": "hsl(var(--border))",
            "--tw-prose-td-borders": "hsl(var(--border))",
          },
        },
      },
      colors: {
        // ── Semantic tokens → CSS variables ──────────────────────────
        border:     semantic("border"),
        input:      semantic("input"),
        ring:       semantic("ring"),
        background: semantic("background"),
        foreground: "hsl(var(--content-foreground, var(--foreground)) / <alpha-value>)",
        link:       "hsl(var(--content-link, var(--link)) / <alpha-value>)",

        primary: {
          DEFAULT:    semantic("primary"),
          foreground: semantic("primary-foreground"),
        },

        // 사이트 고유 이름 electric. 진한 기본값(.bg-electric·.text-electric 등)은 globals.css 가 정하고, 여기서는 옅은 배경·테두리·
        // 초점 고리(bg-electric/10, border-electric-20, focus:ring-electric/50 …)를 만든다. 2026-12-25 까지는 이 색이 없어서
        // 약 300곳의 클래스가 빌드 CSS 에 생기지 않았다(색이 조용히 빠졌다). 새 이름을 쓰면 deadClassNames.test.ts 가 확인한다.
        electric: {
          DEFAULT: semantic("primary"),
          5: "hsl(var(--primary) / 0.05)",
          10: "hsl(var(--primary) / 0.1)",
          15: "hsl(var(--primary) / 0.15)",
          20: "hsl(var(--primary) / 0.2)",
          30: "hsl(var(--primary) / 0.3)",
        },

        // Legacy names now follow semantic text/border tokens; numbered shades stay fixed.
        faint: "hsl(var(--content-muted, var(--muted-foreground)) / <alpha-value>)",
        canvas: {
          DEFAULT: semantic("background"),
          foreground: semantic("foreground"),
          deep: semantic("border"),
          // Tints
          50:  "#F8FAFB",
          100: "#EDF1F5",
          200: "#DDE4EC",
          300: "#C8D4E0",
          400: "#A8BCCD",
          500: "#7A9AB5",
          600: "#557A98",
          700: "#3D5E78",
          800: "#30343B",
          900: "#202329",
          950: "#101216",
        },

        // Existing numbered utility colors are explicit palettes, not theme tokens.
        blue:   { 600: ELECTRIC_BLUE, DEFAULT: ELECTRIC_BLUE },
        slate:  {
          50:  CANVAS_CLOUD,
          100: "#DDE4EC",
          200: "#C8D4E0",
          300: "#A8BCCD",
          400: "#7A9AB5",
          500: "#557A98",
          600: "#3D5E78",
          700: "#294460",
          800: "#202329",
          900: "#15171C",
          950: "#101216",
        },

        secondary: {
          DEFAULT:    semantic("secondary"),
          foreground: semantic("secondary-foreground"),
        },
        destructive: {
          DEFAULT:    semantic("destructive"),
          foreground: semantic("destructive-foreground"),
        },
        muted: {
          DEFAULT:    semantic("muted"),
          foreground: "hsl(var(--content-muted, var(--muted-foreground)) / <alpha-value>)",
        },
        accent: {
          DEFAULT:    semantic("accent"),
          foreground: semantic("accent-foreground"),
        },
        popover: {
          DEFAULT:    semantic("popover"),
          foreground: semantic("popover-foreground"),
        },
        card: {
          DEFAULT:    semantic("card"),
          foreground: semantic("card-foreground"),
        },
        success: { DEFAULT: semantic("success"), foreground: semantic("success-foreground") },
        warning: { DEFAULT: semantic("warning"), foreground: semantic("warning-foreground") },
      },

      // 바탕으로만 쓰는 이름. bg-navy 는 복사 알림·홈 화면 추가 안내처럼 어두운 화면과 밝은 화면 모두에서 흰 글자를 받치는 남색이다.
      // text-navy 는 테마에 따라 바뀌는 글자색(globals.css)이라 colors 에 넣지 않는다.
      backgroundColor: {
        navy: "hsl(221 52% 19% / <alpha-value>)",
        "faint-blue": "hsl(var(--muted-foreground) / <alpha-value>)",
      },

      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },

      keyframes: {
        "fade-in-up": {
          "0%":   { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },

      animation: {
        "fade-in-up":     "fade-in-up 0.18s ease-out backwards",
      },

      backgroundImage: {
        "gradient-radial":    "radial-gradient(var(--tw-gradient-stops))",
      },

      boxShadow: {
        "card":        "var(--shadow-card)",
        "card-hover":  "var(--shadow-raised)",
      },
    },
  },
  plugins: [tailwindcssAnimate, articleTypography],
} satisfies Config;

export default config;
