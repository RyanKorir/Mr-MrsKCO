import { approvalText } from "./messages";
import { stageMessage, type StageInfo } from "./stages";
// Sends mail via Gmail SMTP (GMAIL_USER + GMAIL_APP_PASSWORD) or Resend (RESEND_API_KEY). With neither set it silently skips,
// so email problems never block registration or approvals. Replies always go to the event's inbox.
const REPLY_TO = process.env.EMAIL_REPLY_TO || "info@mrandmrskericho.co.ke";
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

async function send(to: string, subject: string, html: string): Promise<boolean> {
  if (!to) return false;
  const gUser = process.env.GMAIL_USER, gPass = process.env.GMAIL_APP_PASSWORD;
  try {
    const sHost = process.env.SMTP_HOST, sUser = process.env.SMTP_USER, sPass = process.env.SMTP_PASS;
    if (sHost && sUser && sPass) {
      // @ts-ignore – nodemailer is loaded only when SMTP sending is configured
      const nodemailer: any = (await import("nodemailer")).default;
      const port = Number(process.env.SMTP_PORT || 465);
      await nodemailer.createTransport({ host: sHost, port, secure: port === 465, auth: { user: sUser, pass: sPass } })
        .sendMail({ from: `Mr & Miss Kericho <${process.env.SMTP_FROM || sUser}>`, to, replyTo: REPLY_TO, subject, html });
      return true;
    }
    if (gUser && gPass) {
      // @ts-ignore – nodemailer is loaded only when Gmail sending is configured
      const nodemailer: any = (await import("nodemailer")).default;
      await nodemailer.createTransport({ service: "gmail", auth: { user: gUser, pass: gPass } })
        .sendMail({ from: `Mr & Miss Kericho <${gUser}>`, to, replyTo: REPLY_TO, subject, html });
      return true;
    }
    const key = process.env.RESEND_API_KEY; if (!key) return false;
    const res = await fetch("https://api.resend.com/emails", { method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || "Mr & Miss Kericho <onboarding@resend.dev>", reply_to: REPLY_TO, to: [to], subject, html }) });
    return res.ok;
  } catch (e: any) { console.error("email_failed", e?.code ?? "", e?.message ?? ""); return false; }
}
export const sendMail = (to: string, subject: string, html: string) => send(to, subject, html);
export const textToHtml = (t: string) => esc(t).replace(/(https:\/\/[^\s<]+)/g, '<a href="$1">$1</a>').replace(/\n/g, "<br>");
export async function notifyApplication(o: { kind: string; name: string; email: string; reference?: string; detail: string; skipApplicant?: boolean }) {
  const org = process.env.ORGANISER_EMAIL;
  await Promise.all([
    org ? send(org, `New ${o.kind} application: ${o.name}`, `<p>${esc(o.name)} applied (${esc(o.detail)}).</p>${o.reference ? `<p>Registration code: ${esc(o.reference)}</p>` : ""}<p>Contact: ${esc(o.email)}</p>`) : Promise.resolve(false),
    o.skipApplicant ? Promise.resolve(false) : send(o.email, "We received your application – Mr & Miss Kericho 2027",
      `<p>Hello ${esc(o.name)},</p><p>Thank you for applying to Mr &amp; Miss Kericho 2027.${o.reference ? ` Your registration code is <b>${esc(o.reference)}</b>.` : ""}</p><p>The organisers will review your application and contact you on WhatsApp.</p>`),
  ]);
}
export const alertOrganiser = (subject: string, html: string) => send(process.env.ORGANISER_EMAIL || "", subject, html);
export const sendApprovalEmail = (o: { to: string; name: string; title: string; no: number | null; group?: string | null }) =>
  send(o.to, "You are approved – Mr & Miss Kericho 2027", `<p>${esc(approvalText({ name: o.name, title: o.title, no: o.no }))}</p>${o.group ? `<p>Join the contestants' WhatsApp group for updates (parents or guardians should join for contestants under 18): <a href="${esc(o.group)}">${esc(o.group)}</a></p>` : ""}<p>Dwell Events Limited</p>`);

export const sendStageEmail = (o: { to: string; name: string; stage: StageInfo }) =>
  send(o.to, `Next stage: ${o.stage.name} – Mr & Miss Kericho 2027`, `<p>${esc(stageMessage(o.name, o.stage))}</p><p>Dwell Events Limited</p>`);
