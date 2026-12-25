import { describe, it, expect } from 'vitest';
import { eventStart, splitEvents, eventLabel } from './events';

const ev = (id, date, extra = {}) => ({ messageId: id, title: id, date: `${date}T00:00:00.000Z`, time: '19:30', ...extra });
const NOW = Date.parse('2026-12-25T13:00:00Z'); // 20:00 giờ VN

describe('events', () => {
  it('giờ khai chiến là giờ Việt Nam', () => {
    expect(eventStart(ev('a', '2026-12-26')).toISOString()).toBe('2026-12-26T12:30:00.000Z');
    expect(eventStart({ ...ev('a', '2026-12-26'), time: '20h15' }).toISOString()).toBe('2026-12-26T13:15:00.000Z');
    expect(eventStart({ date: 'x' })).toBe(null);
  });

  it('tách sắp tới (gần trước) và đã qua (mới trước); trận đang đánh vẫn là sắp tới', () => {
    const { upcoming, past } = splitEvents([ev('xa', '2027-01-02'), ev('mai', '2026-12-26'), ev('nay', '2026-12-25'), ev('cu', '2026-12-19'), ev('cuhon', '2026-12-12')], NOW);
    expect(upcoming.map((e) => e.title)).toEqual(['nay', 'mai', 'xa']);
    expect(past.map((e) => e.title)).toEqual(['cu', 'cuhon']);
  });

  it('sự kiện đã đóng luôn là đã qua', () => {
    expect(splitEvents([ev('a', '2026-12-26', { closedAt: '2026-12-25' })], NOW).past).toHaveLength(1);
  });

  it('nhãn có ngày', () => expect(eventLabel(ev('Trận', '2026-12-26'))).toMatch(/^Trận \(26.12\)$/));
});
