// One message for a contestant who has been moved into a stage. Used for WhatsApp, the mail button and the email.
export type StageInfo = { name: string; event_date?: string | null; event_time?: string | null; venue?: string | null; note?: string | null };
export const stageMessage = (name: string, s: StageInfo) => {
  const date = s.event_date ? new Date(s.event_date + "T00:00:00").toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
  return `Congratulations ${name}! You have been selected for the ${s.name} of Mr & Miss Kericho 2027.` +
    (date ? ` Date: ${date}${s.event_time ? ` at ${s.event_time}` : ""}.` : "") + (s.venue ? ` Venue: ${s.venue}.` : "") +
    (s.note ? ` ${s.note}` : date || s.venue ? "" : " The organisers will share the date and venue soon.");
};
