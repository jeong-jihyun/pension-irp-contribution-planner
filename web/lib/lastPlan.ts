/** 마지막 계산 결과(이 기기 브라우저에만 저장) — 홈·결과 화면이 함께 읽는다 */
import { DEFAULT_TAX_RULE, ENGINE_VERSION, plan, type PlanResult, type Profile } from "./engine";
import { totals, toProfile, type Draft } from "./draft";

export interface LastPlan {
  at: string; // 계산 시각(ISO)
  engine: string;
  taxRule: string;
  profile: Profile;
  draft: Draft;
  result: PlanResult;
}

const KEY = "pensionplan.last.v1";

export function computeAndSave(d: Draft): LastPlan {
  const profile = toProfile(d);
  const last: LastPlan = {
    at: new Date().toISOString(), engine: ENGINE_VERSION, taxRule: DEFAULT_TAX_RULE.version,
    profile, draft: d, result: plan(profile),
  };
  try { localStorage.setItem(KEY, JSON.stringify(last)); } catch { /* 무시 */ }
  return last;
}

export function loadLast(): LastPlan | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as LastPlan;
    // 저장값이 깨졌거나 엔진이 바뀌었으면 입력값으로 다시 계산
    return { ...o, result: plan(o.profile), engine: ENGINE_VERSION };
  } catch {
    return null;
  }
}

export function clearLast() {
  try { localStorage.removeItem(KEY); } catch { /* 무시 */ }
}

/** 목표 대비 준비율: 지금 방식 유지 시 예상 자금 / 필요자금 */
export const readiness = (r: PlanResult) => (r.need > 0 ? Math.min(r.fv_now / r.need, 1) : 1);

export { totals };
