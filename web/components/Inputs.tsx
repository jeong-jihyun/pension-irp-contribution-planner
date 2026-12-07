"use client";
import { useId } from "react";

/** 원 금액을 '1억 2,000만원'처럼 읽기 쉽게 */
export function koreanWon(v: number): string {
  if (!v) return "0원";
  const eok = Math.floor(v / 100_000_000);
  const man = Math.floor((v % 100_000_000) / 10_000);
  const rest = v % 10_000;
  const parts: string[] = [];
  if (eok) parts.push(`${eok.toLocaleString("ko-KR")}억`);
  if (man) parts.push(`${man.toLocaleString("ko-KR")}만`);
  if (rest && !eok) parts.push(rest.toLocaleString("ko-KR"));
  return parts.join(" ") + "원";
}

interface Base {
  label: string;
  hint?: string;
  error?: string;
  placeholder?: string;
}

function Field({ id, label, hint, error, unit, children }: Base & { id: string; unit: string; children: React.ReactNode }) {
  return (
    <div className="field-block">
      <label htmlFor={id}>{label}</label>
      <div className={error ? "field-wrap has-error" : "field-wrap"}>
        {children}
        <span className="unit" aria-hidden="true">{unit}</span>
      </div>
      {error ? (
        <p className="field-error" id={`${id}-err`} role="alert">{error}</p>
      ) : hint ? (
        <p className="hint" id={`${id}-hint`}>{hint}</p>
      ) : null}
    </div>
  );
}

/** 원 단위 금액 — 숫자 키패드, 천 단위 쉼표 */
export function MoneyInput({ value, onChange, ...b }: Base & { value: number | null; onChange: (v: number | null) => void }) {
  const id = useId();
  const shown = value === null ? "" : value.toLocaleString("ko-KR");
  return (
    <Field id={id} unit="원" {...b} hint={value ? `${koreanWon(value)}${b.hint ? ` · ${b.hint}` : ""}` : b.hint}>
      <input
        id={id} className="field" inputMode="numeric" autoComplete="off" placeholder={b.placeholder}
        value={shown} aria-invalid={!!b.error} aria-describedby={b.error ? `${id}-err` : `${id}-hint`}
        onChange={(e) => {
          const digits = e.target.value.replace(/[^0-9]/g, "");
          onChange(digits === "" ? null : Math.min(Number(digits), 1e13));
        }}
      />
    </Field>
  );
}

/** 정수(나이 등) */
export function IntInput({ value, onChange, unit, ...b }: Base & { unit: string; value: number | null; onChange: (v: number | null) => void }) {
  const id = useId();
  return (
    <Field id={id} unit={unit} {...b}>
      <input
        id={id} className="field" inputMode="numeric" autoComplete="off" placeholder={b.placeholder}
        value={value ?? ""} aria-invalid={!!b.error} aria-describedby={b.error ? `${id}-err` : `${id}-hint`}
        onChange={(e) => {
          const digits = e.target.value.replace(/[^0-9]/g, "").slice(0, 3);
          onChange(digits === "" ? null : Number(digits));
        }}
      />
    </Field>
  );
}

/** 비율(%) — 소수점·음수 허용. 입력 중 '5.'·'-' 같은 중간 상태를 유지하려고 문자열로 다룬다 */
export function RateInput({ value, text, onChange, ...b }: Base & { value: number | null; text: string | undefined; onChange: (v: number | null, text: string) => void }) {
  const id = useId();
  return (
    <Field id={id} unit="%" {...b}>
      <input
        id={id} className="field" inputMode="decimal" autoComplete="off" placeholder={b.placeholder}
        value={text ?? (value === null ? "" : String(value))} aria-invalid={!!b.error} aria-describedby={b.error ? `${id}-err` : `${id}-hint`}
        onChange={(e) => {
          let t = e.target.value.replace(/[^0-9.\-]/g, "").replace(/(?!^)-/g, "");
          const dot = t.indexOf(".");
          if (dot >= 0) t = t.slice(0, dot + 1) + t.slice(dot + 1).replace(/\./g, "").slice(0, 2);
          const n = Number(t);
          onChange(t === "" || t === "-" || t === "." || Number.isNaN(n) ? null : n, t);
        }}
      />
    </Field>
  );
}
