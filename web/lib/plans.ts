/** 저장한 계산안 목록 — 이 기기 브라우저(localStorage)에만 보관 */
import { loadLast, computeAndSave, type LastPlan } from "./lastPlan";
import { loadDraft, saveDraft, clearDraft, EMPTY, type Draft } from "./draft";
import { clearLast } from "./lastPlan";

export interface SavedPlan extends LastPlan {
  id: string;
  name: string;
  memo: string;
  savedAt: string;
}

const KEY = "pensionplan.plans.v1";
export const MAX_PLANS = 30;

export function listPlans(): SavedPlan[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? (JSON.parse(raw) as SavedPlan[]) : [];
    return Array.isArray(arr) ? arr.filter((p) => p && p.id && p.draft) : [];
  } catch {
    return [];
  }
}

function write(list: SavedPlan[]): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; }
}

export function savePlan(last: LastPlan, name: string, memo = ""): SavedPlan | null {
  const list = listPlans();
  if (list.length >= MAX_PLANS) return null;
  const p: SavedPlan = { ...last, id: Math.random().toString(36).slice(2, 10), name: name.trim() || "내 계획", memo, savedAt: new Date().toISOString() };
  return write([p, ...list]) ? p : null;
}

export function updatePlan(id: string, patch: Partial<Pick<SavedPlan, "name" | "memo">>) {
  write(listPlans().map((p) => (p.id === id ? { ...p, ...patch, name: (patch.name ?? p.name).trim() || p.name } : p)));
}

export function deletePlan(id: string) {
  write(listPlans().filter((p) => p.id !== id));
}

/** 저장안을 현재 계획으로 불러오기 → 입력값·결과 모두 교체 */
export function openPlan(p: SavedPlan) {
  saveDraft(p.draft);
  computeAndSave(p.draft);
}

/** 백업 파일(JSON) 내용 */
export function backupData() {
  return { app: "pensionplan", version: 1, exportedAt: new Date().toISOString(), draft: loadDraft(), last: loadLast(), plans: listPlans() };
}

/** 백업 파일 가져오기 — 저장안은 합치고(같은 id 제외), 현재 입력값은 백업 것으로 */
export function restoreBackup(json: unknown): { plans: number } {
  const o = json as { app?: string; draft?: Draft; plans?: SavedPlan[] };
  if (!o || o.app !== "pensionplan") throw new Error("연금플랜 백업 파일이 아닙니다");
  const cur = listPlans();
  const ids = new Set(cur.map((p) => p.id));
  const add = (Array.isArray(o.plans) ? o.plans : []).filter((p) => p && p.id && p.draft && !ids.has(p.id));
  write([...add, ...cur].slice(0, MAX_PLANS));
  if (o.draft) { saveDraft({ ...EMPTY, ...o.draft }); try { computeAndSave({ ...EMPTY, ...o.draft }); } catch { /* 입력이 덜 된 백업 */ } }
  return { plans: add.length };
}

export function clearAll() {
  clearDraft(); clearLast();
  try { localStorage.removeItem(KEY); } catch { /* 무시 */ }
}
