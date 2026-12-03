export type Method = { type: "till" | "paybill" | "pochi" | "send"; number: string; name: string; account?: string; notes?: string };
export const METHOD_LABEL: Record<Method["type"], string> = { till: "M-Pesa Till (Buy Goods)", paybill: "M-Pesa Paybill", pochi: "Pochi la Biashara", send: "Send money to a phone number" };

export function validateMethod(m: any): Method | null {
  if (!m || !(m.type in METHOD_LABEL)) return null;
  const number = String(m.number ?? "").replace(/[\s-]/g, "");
  const name = String(m.name ?? "").trim();
  if (name.length < 2 || name.length > 60) return null;
  if (m.type === "till" || m.type === "paybill") { if (!/^\d{5,7}$/.test(number)) return null; }
  else if (!/^(\+?254|0)\d{9}$/.test(number)) return null;
  const account = String(m.account ?? "").trim().slice(0, 30), notes = String(m.notes ?? "").trim().slice(0, 200);
  return { type: m.type, number, name, ...(m.type === "paybill" && account ? { account } : {}), ...(notes ? { notes } : {}) };
}
export function instructions(m: Method, amount: number): string {
  const how = {
    till: `Open M-Pesa > Lipa na M-Pesa > Buy Goods and Services and enter Till Number ${m.number} (${m.name}).`,
    paybill: `Open M-Pesa > Lipa na M-Pesa > Pay Bill. Business No. ${m.number} (${m.name}), Account No. ${m.account || "your full name"}.`,
    pochi: `Open M-Pesa > Pochi la Biashara and send to ${m.number} (${m.name}).`,
    send: `Open M-Pesa > Send Money and send to ${m.number} (${m.name}).`,
  }[m.type];
  return `Pay KES ${amount} by M-Pesa. ${how}${m.notes ? " " + m.notes : ""} Then enter the M-Pesa confirmation code and the phone number you paid from below.`;
}
