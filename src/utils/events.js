// Giờ khai chiến và tách sự kiện "sắp tới" / "đã qua".
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const GRACE_MS = 3 * 60 * 60 * 1000; // trận đang đánh vẫn tính là sắp tới

/** `date` lưu 00:00Z của ngày, `time` là giờ Việt Nam ("19:30", "20h"). */
export function eventStart(event) {
  const day = new Date(event?.date);
  if (Number.isNaN(day.getTime())) return null;
  const m = String(event.time || '').match(/(\d{1,2})\s*(?:[:hg]\s*(\d{1,2})?)?/i);
  const [h, min] = [m ? Number(m[1]) : 20, m?.[2] ? Number(m[2]) : 0];
  return new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), h, min) - VN_OFFSET_MS);
}

/** Sắp tới: gần nhất trước. Đã qua: mới nhất trước. */
export function splitEvents(events, now = Date.now()) {
  const rows = (events || []).map((event) => ({ event, at: eventStart(event)?.getTime() ?? 0 }));
  const isUpcoming = ({ event, at }) => !event.closedAt && at + GRACE_MS > now;
  return {
    upcoming: rows.filter(isUpcoming).sort((a, b) => a.at - b.at).map((r) => r.event),
    past: rows.filter((r) => !isUpcoming(r)).sort((a, b) => b.at - a.at).map((r) => r.event),
  };
}

const VN = { timeZone: 'Asia/Ho_Chi_Minh' };

export function formatStart(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const time = d.toLocaleTimeString('vi-VN', { ...VN, hour: '2-digit', minute: '2-digit' });
  const day = d.toLocaleDateString('vi-VN', { ...VN, weekday: 'long', day: '2-digit', month: '2-digit' });
  return `${time} · ${day}`;
}

export function eventLabel(event) {
  const at = eventStart(event);
  const title = event.name || event.title || 'Trận chưa đặt tên';
  return at ? `${title} (${at.toLocaleDateString('vi-VN', { ...VN, day: '2-digit', month: '2-digit' })})` : title;
}
