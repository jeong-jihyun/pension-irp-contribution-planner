"use client";
import { useEffect, useRef, useState } from "react";
import { IntInput, MoneyInput, RateInput, koreanWon } from "@/components/Inputs";
import { EMPTY, SAMPLE, ACCOUNT_TYPES, newAccount, totals, loadDraft, saveDraft, clearDraft, toProfile, validateStep, type Draft, type Errors, type Account, type AccountType } from "@/lib/draft";
import { plan, type PlanResult } from "@/lib/engine";

const STEPS = ["기본정보", "연금 현황", "은퇴 목표"];
const won = (v: number) => `${v.toLocaleString("ko-KR")}원`;

export default function PlanWizard() {
  const [d, setD] = useState<Draft>(EMPTY);
  const [rateText, setRateText] = useState<Record<string, string>>({});
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<PlanResult | null>(null);
  const [loaded, setLoaded] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  // 이전에 입력하던 값 불러오기(이 기기 브라우저)
  useEffect(() => { setD(loadDraft()); setLoaded(true); }, []);
  useEffect(() => { if (loaded) saveDraft(d); }, [d, loaded]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setD((p) => ({ ...p, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
    setResult(null);
  };
  const setRate = (k: "inflation" | "return_rate" | "post_return_rate") => (v: number | null, t: string) => {
    setRateText((r) => ({ ...r, [k]: t }));
    set(k, v);
    if (k === "return_rate") set("high_rate_ok", false);
  };

  const go = (s: number) => {
    setStep(s);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const next = () => {
    const e = validateStep(step, d);
    setErrors(e);
    if (Object.keys(e).length) {
      // 첫 오류 칸으로 이동
      requestAnimationFrame(() => (document.querySelector('[aria-invalid="true"], .check-row.has-error input') as HTMLElement | null)?.focus());
      return;
    }
    if (step < 3) return go(step + 1);
    try {
      setResult(plan(toProfile(d)));
      requestAnimationFrame(() => document.getElementById("plan-result")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      setErrors({ age: (err as Error).message });
    }
  };

  const fillSample = () => { setD({ ...SAMPLE, accounts: SAMPLE.accounts.map((a) => ({ ...a })) }); setRateText({}); setErrors({}); setResult(null); };
  const reset = () => { clearDraft(); setD(EMPTY); setRateText({}); setErrors({}); setResult(null); go(1); };

  const { balance: totalBal, monthly: totalMon, taxMonthly } = totals(d);
  const [picking, setPicking] = useState(false);
  const addAccount = (type: AccountType) => {
    const a = newAccount(type);
    set("accounts", [...d.accounts, a]);
    setPicking(false);
    requestAnimationFrame(() => (document.querySelector(`#acc-${a.id} input[inputmode="numeric"]`) as HTMLElement | null)?.focus());
  };
  const updAccount = (id: string, patch: Partial<Account>) => set("accounts", d.accounts.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  const delAccount = (id: string) => set("accounts", d.accounts.filter((a) => a.id !== id));
  const countOf = (type: AccountType, id: string) => {
    const same = d.accounts.filter((a) => a.type === type);
    return same.length > 1 ? ` ${same.findIndex((a) => a.id === id) + 1}` : "";
  };

  return (
    <div ref={topRef} className="wizard">
      <ol className="stepper" aria-label="입력 단계">
        {STEPS.map((s, i) => (
          <li key={s} className={i + 1 === step ? "on" : i + 1 < step ? "done" : ""}>
            <button type="button" onClick={() => (i + 1 < step ? go(i + 1) : undefined)} disabled={i + 1 > step} aria-current={i + 1 === step ? "step" : undefined}>
              <span className="num">{i + 1 < step ? "✓" : i + 1}</span>
              <span className="txt">{s}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="tool-row">
        <button type="button" className="btn-text" onClick={fillSample}>예시값 채우기</button>
        <button type="button" className="btn-text" onClick={reset}>처음부터 다시</button>
      </div>

      <form className="card form-card" noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
        {step === 1 && (
          <>
            <h2>기본정보</h2>
            <div className="form-grid">
              <IntInput label="현재 나이" unit="세" placeholder="예: 40" value={d.age} onChange={(v) => set("age", v)} error={errors.age} />
              <IntInput label="은퇴 희망 나이" unit="세" placeholder="예: 60" value={d.retire_age} onChange={(v) => set("retire_age", v)} error={errors.retire_age} />
              <IntInput label="기대수명" unit="세" placeholder="예: 90" value={d.life_age} onChange={(v) => set("life_age", v)} error={errors.life_age} hint="이 나이까지 연금을 받는다고 가정" />
              <MoneyInput label="연봉(세전)" placeholder="예: 60,000,000" value={d.salary} onChange={(v) => set("salary", v)} error={errors.salary} hint="세액공제율 구간 판단에만 사용" />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2>연금 현황</h2>
            <p className="kpi-sub">가진 계좌만 추가하세요. 같은 종류를 여러 개 넣어도 됩니다. 없으면 그대로 다음으로 넘어가면 0원으로 계산합니다.</p>
            {d.accounts.length === 0 && <div className="empty-box">아직 추가한 계좌가 없습니다</div>}
            <div className="acc-list">
              {d.accounts.map((a) => (
                <fieldset key={a.id} id={`acc-${a.id}`} className="acc-card">
                  <legend className="sr-only">{ACCOUNT_TYPES[a.type].label}{countOf(a.type, a.id)}</legend>
                  <div className="acc-head">
                    <span className={`acc-badge t-${a.type}`}>{ACCOUNT_TYPES[a.type].label}{countOf(a.type, a.id)}</span>
                    <input className="acc-name" placeholder="별칭(선택)" value={a.name} maxLength={20} onChange={(e) => updAccount(a.id, { name: e.target.value })} aria-label="계좌 별칭" />
                    <button type="button" className="acc-del" onClick={() => delAccount(a.id)} aria-label={`${ACCOUNT_TYPES[a.type].label} 계좌 삭제`}>삭제</button>
                  </div>
                  <p className="hint" style={{ marginTop: 0 }}>{ACCOUNT_TYPES[a.type].hint}</p>
                  <div className="form-grid">
                    <MoneyInput label="잔액" placeholder="예: 10,000,000" value={a.balance} onChange={(v) => updAccount(a.id, { balance: v })} />
                    <MoneyInput label="월 납입액" placeholder="예: 200,000" value={a.monthly} onChange={(v) => updAccount(a.id, { monthly: v })} />
                  </div>
                </fieldset>
              ))}
            </div>
            {picking ? (
              <div className="type-pick" role="group" aria-label="추가할 계좌 종류">
                <p className="kpi-sub" style={{ margin: "0 0 8px" }}>어떤 계좌를 추가할까요?</p>
                <div className="chips">
                  {(Object.keys(ACCOUNT_TYPES) as AccountType[]).map((k) => (
                    <button type="button" key={k} className="chip" onClick={() => addAccount(k)}>{ACCOUNT_TYPES[k].label}</button>
                  ))}
                  <button type="button" className="chip ghost" onClick={() => setPicking(false)}>취소</button>
                </div>
              </div>
            ) : (
              <button type="button" className="btn secondary add-acc" onClick={() => setPicking(true)}>+ 계좌 추가</button>
            )}
            <MoneyInput label="추가로 낼 수 있는 월 금액(선택)" placeholder="예: 300,000" value={d.extra_capacity} onChange={(v) => set("extra_capacity", v)} error={errors.extra_capacity} hint="결과에서 필요 금액과 비교" />
            <div className="sum-row">
              <span>합계 잔액 <strong>{won(totalBal)}</strong></span>
              <span>합계 월 납입 <strong>{won(totalMon)}</strong></span>
              {taxMonthly !== totalMon && <span className="sum-sub">그중 세액공제 대상(연금저축·IRP) 월 {won(taxMonthly)}</span>}
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2>은퇴 목표</h2>
            <div className="form-grid">
              <MoneyInput label="목표 월 연금(현재 가치)" placeholder="예: 2,000,000" value={d.target_monthly_today} onChange={(v) => set("target_monthly_today", v)} error={errors.target_monthly_today} hint="오늘 물가 기준으로 매달 받고 싶은 금액" />
              <RateInput label="물가상승률(연)" placeholder="예: 2" value={d.inflation} text={rateText.inflation} onChange={setRate("inflation")} error={errors.inflation} hint="은퇴 시점의 목표 금액을 키우는 데 사용" />
              <RateInput label="적립 기간 수익률(연)" placeholder="예: 5" value={d.return_rate} text={rateText.return_rate} onChange={setRate("return_rate")} error={errors.return_rate} hint="가정일 뿐이며 보장되지 않습니다" />
              <RateInput label="은퇴 후 수익률(연)" placeholder="예: 3" value={d.post_return_rate} text={rateText.post_return_rate} onChange={setRate("post_return_rate")} error={errors.post_return_rate} hint="연금을 받는 동안의 운용 수익률 가정" />
            </div>
            {d.return_rate !== null && d.return_rate > 10 && (
              <label className={errors.high_rate_ok ? "check-row has-error" : "check-row"}>
                <input type="checkbox" checked={d.high_rate_ok} onChange={(e) => set("high_rate_ok", e.target.checked)} />
                <span>수익률 {d.return_rate}%는 낙관적인 가정임을 알고 계산합니다</span>
              </label>
            )}
            {errors.high_rate_ok && <p className="field-error" role="alert">{errors.high_rate_ok}</p>}
          </>
        )}

        <div className="btn-row">
          {step > 1 && <button type="button" className="btn ghost" onClick={() => go(step - 1)}>이전</button>}
          <button type="submit" className="btn">{step < 3 ? "다음" : "내 은퇴 계획 계산하기"}</button>
        </div>
      </form>

      {result && (
        <section id="plan-result" className="card kpi-hero" aria-live="polite">
          <div className="kpi-label">목표 달성에 필요한 월 적립액(예상)</div>
          <div className="kpi-value">{won(result.required_monthly)}</div>
          <div className="kpi-sub">
            지금 월 {won(totalMon)} → {result.extra_monthly > 0 ? `${won(result.extra_monthly)} 더 필요` : "현재 납입으로 목표 도달 예상"}
            {" · "}은퇴 시 필요자금 {koreanWon(result.need)}
          </div>
          {result.warnings.length > 0 && (
            <ul className="warn-list">{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
          )}
          <p className="kpi-sub" style={{ marginTop: 10 }}>입력한 가정으로 계산한 예상치입니다. 자세한 결과 화면은 4단계에서 연결됩니다.</p>
        </section>
      )}
    </div>
  );
}
