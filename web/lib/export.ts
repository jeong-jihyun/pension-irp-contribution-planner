/** CSV·파일 내려받기 */
import type { LastPlan } from "./lastPlan";
import { ACCOUNT_TYPES } from "./draft";
import { taxDetail } from "./tax";

const q = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;

export function planCsv(l: LastPlan, name = "연금플랜 계산 결과"): string {
  const p = l.profile, r = l.result, t = taxDetail(l.draft);
  const rows: [string, string | number][] = [
    ["이름", name], ["계산 시각", l.at], ["엔진 버전", l.engine], ["세액공제 설정", `${l.taxRule}(예시값)`],
    ["현재 나이", p.age], ["은퇴 나이", p.retire_age], ["기대수명", p.life_age], ["연봉(원)", p.salary],
    ...l.draft.accounts.map((a, i) => [`계좌${i + 1} ${ACCOUNT_TYPES[a.type].label}${a.name ? `(${a.name})` : ""} 잔액/월납입(원)`, `${a.balance ?? 0}/${a.monthly ?? 0}`] as [string, string]),
    ["잔액 합계(원)", p.balance], ["월 납입 합계(원)", p.monthly_now],
    ["목표 월 연금 현재가치(원)", p.target_monthly_today], ["물가상승률", p.inflation], ["적립 수익률", p.return_rate], ["은퇴 후 수익률", p.post_return_rate],
    ["은퇴 시점 목표 월 연금(원)", r.target_then], ["은퇴 시 필요자금(원)", r.need], ["지금 방식 유지 시 예상 자금(원)", r.fv_now],
    ["부족액(원)", r.shortfall], ["필요 월 적립액(원)", r.required_monthly], ["추가 필요 월 적립액(원)", r.extra_monthly],
    ["예상 세액공제-필요액 기준(원)", r.credit], ["예상 세액공제-현재 납입 기준(원)", t.credit], ["공제율", r.credit_rate],
    ...r.warnings.map((w, i) => [`주의${i + 1}`, w] as [string, string]),
    ["안내", "가정 기반 예상치이며 세무·투자 자문이 아닙니다. 세액공제 한도·공제율은 예시 설정값입니다."],
  ];
  return "﻿" + ["항목,값", ...rows.map(([k, v]) => `${q(k)},${q(v)}`)].join("\r\n");
}

export function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const fileDate = () => {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
};

/** 파일 이름에 쓸 수 있는 글자(문자·숫자·공백·._-)만 남김 */
export const safeName = (s: string) => s.replace(/[^\p{L}\p{N} ._-]/gu, "_").replace(/_+/g, "_").replace(/^_|_$/g, "").trim() || "계획";
