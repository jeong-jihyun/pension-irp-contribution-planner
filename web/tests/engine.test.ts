import { describe, expect, it } from "vitest";
import golden from "./golden.json";
import { plan, scenarios, validate, pyRound, mrate, fvFactor, type Profile } from "../lib/engine";

// 파이썬 엔진(pensionplan/core.py)이 만든 정답표와 한 원도 다르지 않아야 한다
describe("파이썬 엔진과 결과 일치", () => {
  for (const [i, c] of (golden.cases as any[]).entries()) {
    it(`case ${i}`, () => {
      const p = c.input as Profile;
      expect(plan(p)).toEqual(c.plan);
      expect(scenarios(p)).toEqual(c.scenarios);
    });
  }
});

describe("잘못된 입력은 계산 전에 막는다", () => {
  for (const e of golden.errors as any[]) {
    it(e.expect, () => {
      expect(() => plan(e.input)).toThrow(e.message);
    });
  }
  it("필드별 오류를 돌려준다", () => {
    const p = (golden.cases[0] as any).input;
    expect(validate({ ...p, retire_age: 30 })[0].field).toBe("retire_age");
    expect(validate({ ...p, balance: -1 })[0].field).toBe("balance");
  });
});

describe("파이썬 테스트와 같은 성질", () => {
  const P = (golden.cases[0] as any).input as Profile;
  it("필요 적립액으로 목표 도달(올림 오차 1개월분 이내)", () => {
    const r = plan(P); const rm = mrate(P.return_rate); const n = r.months;
    const got = P.balance * (1 + rm) ** n + r.required_monthly * fvFactor(rm, n);
    expect(got).toBeGreaterThanOrEqual(r.need); expect(got - r.need).toBeLessThan(fvFactor(rm, n));
  });
  it("수익률이 높을수록 필요액이 적다", () => {
    const s = Object.fromEntries(scenarios(P)); expect(s[0.02]).toBeLessThan(s[0]); expect(s[0]).toBeLessThan(s[-0.02]);
  });
  it("공제율 설정 덮어쓰기", () => expect(plan(P, { credit_rate_high: 0.2 }).credit_rate).toBe(0.2));
  it("파이썬식 반올림", () => { expect(pyRound(2.5)).toBe(2); expect(pyRound(3.5)).toBe(4); expect(pyRound(2.6)).toBe(3); });
});

import { projection } from "../lib/engine";
describe("연도별 예상 잔액", () => {
  it("마지막 값이 지금 방식 유지 시 예상 자금과 같다", () => {
    for (const c of (golden.cases as any[]).slice(0, 50)) {
      const pr = projection(c.input);
      expect(Math.abs(pr[pr.length - 1].value - c.plan.fv_now)).toBeLessThan(1);
      expect(pr[0].value).toBe(c.input.balance);
    }
  });
});

import { taxDetail } from "../lib/tax";
import { EMPTY, type Draft } from "../lib/draft";
describe("세액공제 상세(설정 예시값)", () => {
  const mk = (salary: number, accs: [string, number, number?][]): Draft => ({ ...EMPTY, salary, accounts: accs.map(([type, monthly, personal], i) => ({ id: String(i), type: type as any, name: "", balance: 0, monthly, personal_monthly: personal })) });
  it("연금저축 한도 600만, 합산 900만", () => {
    const t = taxDetail(mk(60_000_000, [["pension", 700_000], ["irp", 300_000]])); // 연 840만 + 360만
    expect(t.pensionEligible).toBe(6_000_000); expect(t.totalEligible).toBe(9_000_000); expect(t.excess).toBe(3_000_000);
    expect(t.rate).toBe(0.132); expect(t.credit).toBe(1_188_000); expect(t.remaining).toBe(0);
  });
  it("DC는 개인 추가납입만 대상, 연봉 기준 이하 16.5%", () => {
    const t = taxDetail(mk(40_000_000, [["dc", 500_000, 100_000], ["other", 1_000_000]]));
    expect(t.totalEligible).toBe(1_200_000); expect(t.credit).toBe(198_000); expect(t.remaining).toBe(7_800_000); expect(t.excess).toBe(0);
  });
  it("계좌 없으면 0", () => expect(taxDetail(mk(60_000_000, [])).credit).toBe(0));
});
