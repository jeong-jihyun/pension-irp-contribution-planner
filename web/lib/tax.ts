/**
 * 세액공제 상세(현재 납입 기준) — 설정 예시값으로 계산한 단순 추정.
 * 실제 공제액은 개인별 과세표준·결정세액·다른 공제에 따라 달라지며 확정값이 아님.
 * 배분 최적화나 상품 추천은 하지 않는다(기능정의서 4장).
 */
import { DEFAULT_TAX_RULE, pyRound, type TaxRule } from "./engine";
import type { Draft } from "./draft";

export interface TaxDetail {
  pensionAnnual: number; // 연금저축 연 납입
  irpAnnual: number; // IRP 연 납입
  dcPersonalAnnual: number; // DC 개인 추가납입(연)
  pensionEligible: number; // 연금저축 중 공제 대상(연금저축 한도 적용)
  totalEligible: number; // 합산 한도 적용 후 공제 대상
  excess: number; // 한도 초과분(공제 안 됨)
  remaining: number; // 합산 한도까지 남은 금액(연)
  rate: number; // 공제율
  credit: number; // 예상 세액공제(연)
  rule: TaxRule;
}

export function taxDetail(d: Draft, rule: TaxRule = DEFAULT_TAX_RULE): TaxDetail {
  const sum = (t: string, k: "monthly" | "personal_monthly") =>
    d.accounts.filter((a) => a.type === t).reduce((s, a) => s + ((a[k] as number | null | undefined) ?? 0), 0) * 12;
  const pensionAnnual = sum("pension", "monthly");
  const irpAnnual = sum("irp", "monthly");
  const dcPersonalAnnual = sum("dc", "personal_monthly");
  const pensionEligible = Math.min(pensionAnnual, rule.credit_limit_pension);
  const totalEligible = Math.min(pensionEligible + irpAnnual + dcPersonalAnnual, rule.credit_limit_total);
  const paid = pensionAnnual + irpAnnual + dcPersonalAnnual;
  const rate = (d.salary ?? 0) <= rule.salary_split ? rule.credit_rate_low : rule.credit_rate_high;
  return {
    pensionAnnual, irpAnnual, dcPersonalAnnual, pensionEligible, totalEligible,
    excess: paid - totalEligible,
    remaining: Math.max(rule.credit_limit_total - totalEligible, 0),
    rate, credit: pyRound(totalEligible * rate), rule,
  };
}
