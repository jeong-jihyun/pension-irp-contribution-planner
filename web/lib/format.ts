export const won = (v: number) => `${Math.round(v).toLocaleString("ko-KR")}원`;
export const pct = (v: number, digits = 1) => `${(v * 100).toFixed(digits)}%`;

/** 원 금액을 '7억 856만원'처럼 읽기 쉽게 */
export function koreanWon(v: number): string {
  if (!v) return "0원";
  const sign = v < 0 ? "-" : "";
  v = Math.abs(Math.round(v));
  const eok = Math.floor(v / 100_000_000);
  const man = Math.floor((v % 100_000_000) / 10_000);
  const rest = v % 10_000;
  const parts: string[] = [];
  if (eok) parts.push(`${eok.toLocaleString("ko-KR")}억`);
  if (man) parts.push(`${man.toLocaleString("ko-KR")}만`);
  if (rest && !eok && !man) parts.push(rest.toLocaleString("ko-KR"));
  else if (rest && !eok) parts[parts.length - 1] += ` ${rest.toLocaleString("ko-KR")}`;
  return sign + parts.join(" ") + "원";
}

export const dateKo = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
