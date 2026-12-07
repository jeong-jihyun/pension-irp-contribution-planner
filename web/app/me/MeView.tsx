"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { loadLast, readiness, type LastPlan } from "@/lib/lastPlan";
import { listPlans, savePlan, updatePlan, deletePlan, openPlan, backupData, restoreBackup, clearAll, MAX_PLANS, type SavedPlan } from "@/lib/plans";
import { planCsv, download, fileDate, safeName } from "@/lib/export";
import { DEFAULT_TAX_RULE, ENGINE_VERSION } from "@/lib/engine";
import { won, pct, koreanWon, dateKo } from "@/lib/format";
import { eulReul } from "@/lib/draft";

export default function MeView() {
  const [last, setLast] = useState<LastPlan | null>(null);
  const [plans, setPlans] = useState<SavedPlan[]>([]);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = () => { setLast(loadLast()); setPlans(listPlans()); };
  useEffect(refresh, []);
  const say = (m: string) => { setMsg(m); setTimeout(() => setMsg((x) => (x === m ? "" : x)), 3500); };

  const onSave = () => {
    if (!last) return;
    const p = savePlan(last, name || `계획 ${plans.length + 1}`);
    if (!p) return say(plans.length >= MAX_PLANS ? `최대 ${MAX_PLANS}개까지 저장됩니다. 안 쓰는 안을 지워 주세요.` : "이 브라우저에 저장할 수 없습니다");
    setName(""); refresh(); say(`${eulReul(p.name)} 저장했습니다`);
  };

  const onImport = async (f: File | undefined) => {
    if (!f) return;
    try {
      const r = restoreBackup(JSON.parse(await f.text()));
      refresh(); say(`백업을 불러왔습니다 (계산안 ${r.plans}개 추가)`);
    } catch (e) {
      say(`불러오지 못했습니다: ${(e as Error).message}`);
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <>
      <div className="toast" role="status" aria-live="polite">{msg && <span>{msg}</span>}</div>

      <section className="card" id="save">
        <h2>현재 계산 저장</h2>
        {last ? (
          <>
            <p className="kpi-sub">필요 월 적립액 {won(last.result.required_monthly)} · 은퇴 {last.profile.retire_age}세 · 계산 {dateKo(last.at)}</p>
            <div className="inline-form">
              <input className="field" placeholder={`이름 (예: 계획 ${plans.length + 1})`} value={name} maxLength={30} onChange={(e) => setName(e.target.value)} aria-label="계산안 이름" onKeyDown={(e) => e.key === "Enter" && onSave()} />
              <button type="button" className="btn" onClick={onSave}>저장</button>
            </div>
          </>
        ) : (
          <p className="kpi-sub">아직 계산한 결과가 없습니다. <Link href="/plan" className="link">설계에서 계산하기 ›</Link></p>
        )}
      </section>

      <h2 className="section-title">저장한 계산안 <span className="count">{plans.length}/{MAX_PLANS}</span></h2>
      {plans.length === 0 ? (
        <div className="empty-box">저장한 계산안이 없습니다. 위에서 현재 계산을 저장해 보세요.</div>
      ) : (
        <ul className="plan-list">
          {plans.map((p) => (
            <li key={p.id} className="card plan-item">
              {editing === p.id ? (
                <div className="inline-form">
                  <input className="field" value={editName} maxLength={30} autoFocus aria-label="새 이름" onChange={(e) => setEditName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { updatePlan(p.id, { name: editName }); setEditing(null); refresh(); } }} />
                  <button type="button" className="btn" onClick={() => { updatePlan(p.id, { name: editName }); setEditing(null); refresh(); }}>확인</button>
                </div>
              ) : (
                <div className="row-between"><strong className="plan-name">{p.name}</strong><span className="kpi-sub">{dateKo(p.savedAt)}</span></div>
              )}
              <p className="kpi-sub plan-sum">월 {won(p.result.required_monthly)} 필요 · 준비율 {pct(readiness(p.result), 0)} · 은퇴 {p.profile.retire_age}세 · 목표 월 {koreanWon(p.profile.target_monthly_today)} · 수익률 {pct(p.profile.return_rate)}</p>
              {confirmDel === p.id ? (
                <div className="confirm-row">
                  <span>{eulReul(p.name)} 삭제할까요?</span>
                  <button type="button" className="btn-text danger" onClick={() => { deletePlan(p.id); setConfirmDel(null); refresh(); say("삭제했습니다"); }}>삭제</button>
                  <button type="button" className="btn-text" onClick={() => setConfirmDel(null)}>취소</button>
                </div>
              ) : (
                <div className="action-row">
                  <button type="button" className="btn-text" onClick={() => { openPlan(p); refresh(); say(`${eulReul(p.name)} 현재 계획으로 불러왔습니다`); }}>불러오기</button>
                  <button type="button" className="btn-text" onClick={() => download(`연금플랜_${safeName(p.name)}_${fileDate()}.csv`, planCsv(p, p.name), "text/csv;charset=utf-8")}>CSV</button>
                  <button type="button" className="btn-text" onClick={() => { setEditing(p.id); setEditName(p.name); }}>이름 변경</button>
                  <button type="button" className="btn-text danger" onClick={() => setConfirmDel(p.id)}>삭제</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <h2 className="section-title">내보내기</h2>
      <section className="card export-grid">
        <button type="button" className="btn secondary" disabled={!last} onClick={() => last && download(`연금플랜_결과_${fileDate()}.csv`, planCsv(last), "text/csv;charset=utf-8")}>현재 결과 CSV</button>
        {last ? <Link className="btn secondary" href="/result?print=1">현재 결과 PDF(인쇄)</Link> : <button type="button" className="btn secondary" disabled>현재 결과 PDF(인쇄)</button>}
        <button type="button" className="btn ghost" onClick={() => download(`연금플랜_백업_${fileDate()}.json`, JSON.stringify(backupData(), null, 1), "application/json")}>백업 파일 내려받기</button>
        <button type="button" className="btn ghost" onClick={() => fileRef.current?.click()}>백업 파일 불러오기</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => onImport(e.target.files?.[0])} />
        <p className="hint" style={{ gridColumn: "1 / -1" }}>CSV는 엑셀에서 바로 열립니다. PDF는 인쇄 창에서 ‘PDF로 저장’을 고르세요. 백업 파일로 다른 기기·브라우저에 옮길 수 있습니다.</p>
      </section>

      <h2 className="section-title">계산 기준</h2>
      <section className="card">
        <div className="detail-list">
          <div><span>계산 엔진</span><strong>v{ENGINE_VERSION} (월말 납입)</strong></div>
          <div><span>세액공제 설정</span><strong>{DEFAULT_TAX_RULE.version}(예시)</strong></div>
          <div><span>합산 한도 / 공제율</span><strong>{koreanWon(DEFAULT_TAX_RULE.credit_limit_total)} / {pct(DEFAULT_TAX_RULE.credit_rate_low)}·{pct(DEFAULT_TAX_RULE.credit_rate_high)}</strong></div>
        </div>
      </section>
      <Link className="card link-card" href="/me/engine"><span><strong>계산 엔진 점검</strong><br /><span className="kpi-sub">웹 계산이 파이썬 엔진과 같은지 확인</span></span><span aria-hidden="true">›</span></Link>

      <h2 className="section-title">개인정보·면책</h2>
      <section className="card">
        <ul className="plain-list small">
          <li>입력한 나이·연봉·잔액 등은 이 기기 브라우저에만 저장되며 서버로 보내지 않습니다. 로그인도 없습니다.</li>
          <li>브라우저 데이터를 지우거나 다른 기기에서 열면 저장안이 보이지 않습니다. 필요하면 백업 파일을 내려받아 두세요.</li>
          <li>결과는 입력한 가정으로 계산한 예상치이며 수익을 보장하지 않습니다. 특정 금융상품을 추천하지 않으며 세무·투자 자문이 아닙니다.</li>
        </ul>
        {confirmAll ? (
          <div className="confirm-row">
            <span>입력값·결과·저장안을 모두 지울까요? 되돌릴 수 없습니다.</span>
            <button type="button" className="btn-text danger" onClick={() => { clearAll(); setConfirmAll(false); refresh(); say("이 기기의 연금플랜 데이터를 모두 지웠습니다"); }}>모두 삭제</button>
            <button type="button" className="btn-text" onClick={() => setConfirmAll(false)}>취소</button>
          </div>
        ) : (
          <button type="button" className="btn-text danger" onClick={() => setConfirmAll(true)}>이 기기 데이터 모두 삭제</button>
        )}
      </section>
    </>
  );
}
