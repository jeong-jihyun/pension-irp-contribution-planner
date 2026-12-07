/** 설계 입력값(임시 저장) — 이 기기 브라우저에만 저장하고 서버로 보내지 않는다 */
import type { Profile } from "./engine";

/** 계좌 종류 — taxCredit: 세액공제 계산 대상 여부(DC는 개인 추가납입분만, 6단계에서 반영) */
export const ACCOUNT_TYPES = {
  pension: { label: "연금저축", taxCredit: true, hint: "세액공제 대상" },
  irp: { label: "IRP", taxCredit: true, hint: "세액공제 대상" },
  dc: { label: "퇴직연금 DC", taxCredit: false, hint: "은퇴자금에 포함 · 월 납입액은 회사 부담금 포함 전체, 개인 추가납입분은 아래에 따로 (세액공제 대상)" },
  db: { label: "퇴직연금 DB", taxCredit: false, hint: "은퇴자금에 포함 · 현재 예상 퇴직급여 입력, 월 납입은 보통 0" },
  other: { label: "기타(ISA·연금보험 등)", taxCredit: false, hint: "은퇴자금에만 포함, 세액공제 계산 제외" },
} as const;
export type AccountType = keyof typeof ACCOUNT_TYPES;

export interface Account {
  id: string;
  type: AccountType;
  name: string; // 별칭(선택)
  balance: number | null;
  monthly: number | null;
  personal_monthly?: number | null; // DC: 그중 개인 추가납입(월) — 세액공제 대상
}

export const newAccount = (type: AccountType): Account => ({
  id: Math.random().toString(36).slice(2, 9), type, name: "", balance: null, monthly: null,
});

export interface Draft {
  age: number | null;
  retire_age: number | null;
  life_age: number | null;
  salary: number | null;
  accounts: Account[]; // 가진 계좌만 추가(없으면 빈 목록 = 0원)
  extra_capacity: number | null; // 추가로 낼 수 있는 월 금액(선택)
  target_monthly_today: number | null; // 현재 가치 기준 목표 월 연금
  inflation: number | null; // %
  return_rate: number | null; // %
  post_return_rate: number | null; // %
  high_rate_ok: boolean; // 높은 수익률 가정 확인
}

export const EMPTY: Draft = {
  age: null, retire_age: null, life_age: null, salary: null,
  accounts: [], extra_capacity: null,
  target_monthly_today: null, inflation: null, return_rate: null, post_return_rate: null, high_rate_ok: false,
};

/** 예시값(설계 문서·sample/profile.json 기준) */
export const SAMPLE: Draft = {
  age: 40, retire_age: 60, life_age: 90, salary: 60_000_000,
  accounts: [
    { id: "s1", type: "pension", name: "", balance: 12_000_000, monthly: 200_000 },
    { id: "s2", type: "irp", name: "", balance: 8_000_000, monthly: 100_000 },
  ],
  extra_capacity: null,
  target_monthly_today: 2_000_000, inflation: 2, return_rate: 5, post_return_rate: 3, high_rate_ok: false,
};

const KEY = "pensionplan.draft.v1";

export function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const o = JSON.parse(raw);
    // 이전 형식(연금저축·IRP 고정 칸) → 계좌 목록으로 옮김
    if (!Array.isArray(o.accounts)) {
      o.accounts = [];
      if (o.pension_balance || o.pension_monthly) o.accounts.push({ ...newAccount("pension"), balance: o.pension_balance ?? null, monthly: o.pension_monthly ?? null });
      if (o.irp_balance || o.irp_monthly) o.accounts.push({ ...newAccount("irp"), balance: o.irp_balance ?? null, monthly: o.irp_monthly ?? null });
    }
    for (const k of ["pension_balance", "irp_balance", "pension_monthly", "irp_monthly"]) delete o[k];
    o.accounts = o.accounts.filter((a: Account) => a && a.type in ACCOUNT_TYPES);
    return { ...EMPTY, ...o };
  } catch {
    return EMPTY;
  }
}

export function saveDraft(d: Draft) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* 저장 불가 환경은 무시 */ }
}

export function clearDraft() {
  try { localStorage.removeItem(KEY); } catch { /* 무시 */ }
}

const n0 = (v: number | null) => v ?? 0;

export const totals = (d: Draft) => ({
  balance: d.accounts.reduce((t, a) => t + n0(a.balance), 0),
  monthly: d.accounts.reduce((t, a) => t + n0(a.monthly), 0),
  taxMonthly: d.accounts.reduce((t, a) => t + (ACCOUNT_TYPES[a.type].taxCredit ? n0(a.monthly) : a.type === "dc" ? n0(a.personal_monthly ?? null) : 0), 0),
});

/** 입력값 → 계산 엔진 입력(비율 %는 소수로) */
export function toProfile(d: Draft): Profile {
  return {
    age: d.age as number,
    retire_age: d.retire_age as number,
    life_age: d.life_age as number,
    salary: d.salary as number,
    balance: totals(d).balance,
    monthly_now: totals(d).monthly,
    return_rate: (d.return_rate as number) / 100,
    post_return_rate: (d.post_return_rate as number) / 100,
    inflation: (d.inflation as number) / 100,
    target_monthly_today: d.target_monthly_today as number,
  };
}

/** 받침에 맞는 목적격 조사(을/를) */
export function eulReul(word: string): string {
  const c = word.charCodeAt(word.length - 1);
  if (c < 0xac00 || c > 0xd7a3) return `${word}을(를)`;
  return (c - 0xac00) % 28 ? `${word}을` : `${word}를`;
}

export type Errors = Partial<Record<keyof Draft, string>>;

export const RATE_MIN = -50;
export const RATE_MAX = 20;
export const HIGH_RATE = 10;

/** 단계별 검증 — 각 필드 아래에 보여 줄 문구 */
export function validateStep(step: number, d: Draft): Errors {
  const e: Errors = {};
  const need = (k: keyof Draft, label: string) => { if (d[k] === null || d[k] === undefined) e[k] = `${eulReul(label)} 입력해 주세요`; };
  if (step === 1) {
    need("age", "현재 나이"); need("retire_age", "은퇴 희망 나이"); need("life_age", "기대수명"); need("salary", "연봉");
    if (d.age !== null && (d.age < 15 || d.age > 100)) e.age = "15~100세 사이로 입력해 주세요";
    if (!e.age && !e.retire_age && d.age !== null && d.retire_age !== null && d.retire_age <= d.age)
      e.retire_age = "은퇴 나이는 현재 나이보다 커야 합니다";
    if (!e.retire_age && !e.life_age && d.retire_age !== null && d.life_age !== null && d.life_age <= d.retire_age)
      e.life_age = "기대수명은 은퇴 나이보다 커야 합니다";
    if (d.life_age !== null && d.life_age > 120) e.life_age = "120세 이하로 입력해 주세요";
  }
  if (step === 2) {
    // 잔액·납입액은 비워 두면 0원으로 계산
    if ((d.extra_capacity ?? 0) < 0) e.extra_capacity = "0원 이상으로 입력해 주세요";
    const bad = d.accounts.find((a) => a.type === "dc" && (a.personal_monthly ?? 0) > (a.monthly ?? 0));
    if (bad) e.accounts = "DC 개인 추가납입은 그 계좌의 월 납입액보다 클 수 없습니다";
  }
  if (step === 3) {
    need("target_monthly_today", "목표 월 연금"); need("inflation", "물가상승률"); need("return_rate", "적립 기간 수익률"); need("post_return_rate", "은퇴 후 수익률");
    if (d.target_monthly_today === 0) e.target_monthly_today = "0원보다 큰 금액을 입력해 주세요";
    for (const k of ["inflation", "return_rate", "post_return_rate"] as const) {
      const v = d[k];
      if (v !== null && (v < RATE_MIN || v > RATE_MAX)) e[k] = `${RATE_MIN}% ~ ${RATE_MAX}% 사이로 입력해 주세요`;
    }
    if (!e.return_rate && d.return_rate !== null && d.return_rate > HIGH_RATE && !d.high_rate_ok)
      e.high_rate_ok = "수익률 10% 초과는 낙관적인 가정입니다. 확인란에 체크해 주세요";
  }
  return e;
}
