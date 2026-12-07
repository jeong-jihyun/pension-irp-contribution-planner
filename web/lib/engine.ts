/**
 * 연금저축·IRP 적립 계산 엔진 (pensionplan/core.py를 그대로 옮김)
 * - 세법 기준값은 설정(예시)이며 현재 법과 다를 수 있음. 세무·투자 자문이 아님.
 * - 파이썬 결과와 같은지 web/tests/engine.test.ts 에서 시험한다.
 */

export const ENGINE_VERSION = "1.0";

/** 세액공제 설정(예시값). 화면에 버전·기준일을 함께 표시한다. */
export interface TaxRule {
  version: string;
  basis: string; // 설정 기준 설명
  credit_limit_total: number; // 연금저축+IRP 합산 공제 한도(연)
  credit_limit_pension: number; // 연금저축 단독 한도(연)
  credit_rate_low: number; // 연봉이 기준 이하일 때 공제율
  credit_rate_high: number; // 연봉이 기준 초과일 때 공제율
  salary_split: number; // 공제율을 나누는 연봉 기준
  pension_start_age: number; // 연금 개시 가능 나이
}

export const DEFAULT_TAX_RULE: TaxRule = {
  version: "configured-example",
  basis: "예시 설정값 (실제 세법 확인 전)",
  credit_limit_total: 9_000_000,
  credit_limit_pension: 6_000_000,
  credit_rate_low: 0.165,
  credit_rate_high: 0.132,
  salary_split: 55_000_000,
  pension_start_age: 55,
};

export interface Profile {
  age: number;
  retire_age: number;
  life_age: number;
  salary: number;
  balance: number;
  monthly_now: number;
  return_rate: number;
  post_return_rate: number;
  inflation: number;
  target_monthly_today: number;
}

export interface PlanResult {
  months: number;
  pay_months: number;
  target_then: number;
  need: number;
  fv_now: number;
  shortfall: number;
  required_monthly: number;
  extra_monthly: number;
  credit_rate: number;
  credit: number;
  warnings: string[];
}

export interface FieldError {
  field: keyof Profile | "form";
  message: string;
}

export const FIELDS: (keyof Profile)[] = [
  "age", "retire_age", "life_age", "salary", "balance", "monthly_now",
  "return_rate", "post_return_rate", "inflation", "target_monthly_today",
];

/** 파이썬 round()와 같은 반올림(정확히 .5면 짝수 쪽) */
export function pyRound(x: number): number {
  const f = Math.floor(x);
  const d = x - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
}

/** 입력 검증 — 화면에서 필드별로 보여 줄 수 있게 목록으로 돌려준다 */
export function validate(p: Partial<Record<keyof Profile, unknown>>): FieldError[] {
  const err: FieldError[] = [];
  for (const k of FIELDS) {
    const v = p[k];
    if (typeof v !== "number" || !Number.isFinite(v)) err.push({ field: k, message: `${k}가 없거나 숫자가 아닙니다` });
  }
  if (err.length) return err;
  const q = p as Profile;
  if (!(q.age < q.retire_age && q.retire_age < q.life_age))
    err.push({ field: "retire_age", message: "나이는 현재 < 은퇴 < 기대수명 순이어야 합니다" });
  for (const k of ["salary", "balance", "monthly_now", "target_monthly_today"] as const)
    if (q[k] < 0) err.push({ field: k, message: "금액은 0 이상이어야 합니다" });
  if (q.target_monthly_today === 0) err.push({ field: "target_monthly_today", message: "목표 월 연금이 0입니다" });
  return err;
}

export const mrate = (annual: number) => (1 + annual) ** (1 / 12) - 1;
/** 매월 1원씩 n개월 적립한 값의 미래가치 */
export const fvFactor = (r: number, n: number) => (Math.abs(r) < 1e-12 ? n : ((1 + r) ** n - 1) / r);
/** 매월 1원씩 n개월 받기 위해 필요한 현재 금액 */
export const pvFactor = (r: number, n: number) => (Math.abs(r) < 1e-12 ? n : (1 - (1 + r) ** -n) / r);

export function plan(p: Profile, rule: Partial<TaxRule> = {}): PlanResult {
  const c: TaxRule = { ...DEFAULT_TAX_RULE, ...rule };
  const errs = validate(p);
  if (errs.length) throw new Error(errs.map((e) => e.message).join("; "));

  const n = pyRound((p.retire_age - p.age) * 12);
  const payN = pyRound((p.life_age - p.retire_age) * 12);
  const r = mrate(p.return_rate);
  const rp = mrate(p.post_return_rate);
  const targetThen = p.target_monthly_today * (1 + p.inflation) ** (p.retire_age - p.age);
  const need = targetThen * pvFactor(rp, payN);
  const grow = p.balance * (1 + r) ** n;
  const nowFv = grow + p.monthly_now * fvFactor(r, n);
  const gap = Math.max(need - grow, 0);
  const required = gap / fvFactor(r, n);
  const rate = p.salary <= c.salary_split ? c.credit_rate_low : c.credit_rate_high;
  const annual = required * 12;
  const credit = Math.min(annual, c.credit_limit_total) * rate;

  const w: string[] = [];
  if (p.retire_age < c.pension_start_age)
    w.push(`은퇴 나이가 연금 개시 가능 나이(${c.pension_start_age}세)보다 어림 - 중간에 받으면 불이익 가능`);
  if (annual > c.credit_limit_total)
    w.push(`필요 적립액이 연 세액공제 한도(${c.credit_limit_total.toLocaleString("en-US")}원)를 넘음 - 초과분은 공제 안 됨`);
  if (p.return_rate > 0.1) w.push("기대 수익률이 10%를 넘음 - 낙관적인 가정");
  if (p.post_return_rate > p.return_rate) w.push("은퇴 후 수익률이 적립 기간보다 높게 가정됨");

  const requiredMonthly = Math.ceil(required);
  return {
    months: n,
    pay_months: payN,
    target_then: pyRound(targetThen),
    need: pyRound(need),
    fv_now: pyRound(nowFv),
    shortfall: pyRound(Math.max(need - nowFv, 0)),
    required_monthly: requiredMonthly,
    extra_monthly: Math.max(requiredMonthly - p.monthly_now, 0),
    credit_rate: rate,
    credit: pyRound(credit),
    warnings: w,
  };
}

/** 수익률 −2%p / 기준 / +2%p 필요 월 적립액 */
export function scenarios(p: Profile, rule: Partial<TaxRule> = {}): [number, number][] {
  return [-0.02, 0, 0.02].map((d) => [d, plan({ ...p, return_rate: Math.max(p.return_rate + d, -0.5) }, rule).required_monthly]);
}

/** 연도별 예상 잔액(지금 방식 유지, 월말 납입) — 그래프용. 마지막 값은 plan().fv_now와 같다 */
export function projection(p: Profile, monthly = p.monthly_now): { age: number; value: number }[] {
  const r = mrate(p.return_rate);
  const n = pyRound((p.retire_age - p.age) * 12);
  const out = [{ age: p.age, value: p.balance }];
  let v = p.balance;
  for (let m = 1; m <= n; m++) {
    v = v * (1 + r) + monthly;
    if (m % 12 === 0 || m === n) out.push({ age: p.age + m / 12, value: v });
  }
  return out;
}
