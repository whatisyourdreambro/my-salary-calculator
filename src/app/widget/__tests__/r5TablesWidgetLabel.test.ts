// R5 TABLES — N2-app-data-pages-06 (2): 연말정산 위젯이 계산하지 않는 상태에서 직전 라벨을 남기지 않는다 (app-data-pages-b05-F02, 2026-11-18)
// 실행은 inputValidation.test.ts 와 같은 방식(가짜 DOM, 브라우저·네트워크·광고 없음).
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { GET as getYearEndTax } from "../year-end-tax/route";

async function calculator(get: () => Promise<Response>, values: Record<string, string>) {
  const elements = new Map<string, {
    value: string; textContent: string; innerHTML: string; className: string;
    setAttribute: () => void; removeAttribute: () => void; addEventListener: () => void;
  }>();
  const document = {
    getElementById(id: string) {
      if (!elements.has(id)) elements.set(id, {
        value: values[id] ?? "", textContent: "", innerHTML: "", className: "",
        setAttribute() {}, removeAttribute() {}, addEventListener() {},
      });
      return elements.get(id)!;
    },
  };
  const html = await (await get()).text();
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  expect(script).toBeDefined();
  runInNewContext(script!, { document }, { timeout: 1000 });
  return (id: string) => document.getElementById(id);
}

describe("(2) 연말정산 위젯 — 빈 칸·2억 초과에서 '예상 추가 납부' 라벨을 남기지 않는다", () => {
  it.each([
    [{ salary: "", prepaid: "200" }, "—"],
    [{ salary: "0", prepaid: "200" }, "—"],
    [{ salary: "25000", prepaid: "200" }, "2억 초과"],
  ])("%j", async (values, valueText) => {
    const el = await calculator(getYearEndTax, values);
    expect(el("resLabel").textContent).toBe("올해 결정세액(추정)");
    expect(el("res").className).toBe("value");
    expect(el("res").textContent + el("res").innerHTML).toContain(valueText);
  });

  it("계산하는 상태의 라벨은 그대로 (환급·추가 납부)", async () => {
    expect((await calculator(getYearEndTax, { salary: "5000", prepaid: "0" }))("resLabel").textContent).toBe("예상 추가 납부");
    expect((await calculator(getYearEndTax, { salary: "5000", prepaid: "1000" }))("resLabel").textContent).toBe("예상 환급액");
  });
});
