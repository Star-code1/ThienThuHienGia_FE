import { describe, it, expect } from 'vitest';
import { buildPosterModel, skillLayout } from './posterModel';

const resolveClass = (name) => ({ name: name || '', hex: '#123456', icon: name ? `/i/${name}.png` : null });
const slot = (i, extra = {}) => ({ slotIndex: i, userId: null, displayName: '', className: '', note: '', skills: [], ...extra });
const person = (i, extra = {}) => slot(i, { userId: `u${i}`, displayName: `N${i}`, className: 'Tố Vấn', ...extra });
const base = { title: 'T', eventName: 'E', dateText: '12/12', meetTime: '19:30', startTime: '20:00', slogan: 'S', resolveClass };

describe('buildPosterModel', () => {
  it('đếm người, ô trống, trưởng team và cờ hiển thị', () => {
    const divisions = [{
      id: 'd1', divisionName: 'Đoàn 1', leaderName: 'Ly Chấn', note: 'gn',
      teams: [{ id: 't1', teamName: 'Team 1', teamTag: 'TRỤ', note: 'tn', slots: [
        person(0, { note: 'x', isExternal: true, skills: [{ name: 'K', iconUrl: '/k.png' }] }), person(1), slot(2), slot(3), slot(4), slot(5),
      ] }],
    }];
    const m = buildPosterModel({ ...base, divisions });
    expect(m.totalAssigned).toBe(2);
    expect(m.divisions[0].leaderName).toBe('Ly Chấn');
    const t = m.divisions[0].teams[0];
    expect(t.tag).toBe('TRỤ');
    expect(t.slots[0]).toMatchObject({ kind: 'member', name: 'N0', isLeader: true, isExternal: true, hasNote: true, classHex: '#123456', classIcon: '/i/Tố Vấn.png' });
    expect(t.slots[0].skills).toEqual([{ name: 'K', iconUrl: '/k.png' }]);
    expect(t.slots[1]).toMatchObject({ kind: 'member', isLeader: false, hasNote: false });
    expect(t.slots[2]).toEqual({ kind: 'empty' });
  });

  it('không chứa bất kỳ dấu hiệu Dream Team nào', () => {
    const divisions = [{ id: 'd', divisionName: 'D', teams: [{ id: 't', teamName: 'T', slots: [person(0, { dreamTeamId: 'a', dreamTeamName: 'X', dreamTeamColor: '#fff' })] }] }];
    expect(JSON.stringify(buildPosterModel({ ...base, divisions }))).not.toMatch(/dreamTeam|Dream/i);
  });

  it('0 Đoàn không lỗi', () => {
    const m = buildPosterModel({ ...base, divisions: [] });
    expect(m.divisions).toEqual([]);
    expect(m.totalAssigned).toBe(0);
  });

  it('thiếu leaderName/tên/ghi chú -> chuỗi rỗng, tên mặc định', () => {
    const divisions = [{ teams: [{ slots: [] }] }];
    const m = buildPosterModel({ ...base, divisions });
    expect(m.divisions[0].leaderName).toBe('');
    expect(m.divisions[0].name).toBe('ĐOÀN 1');
    expect(m.divisions[0].teams[0].name).toBe('TEAM 1');
    expect(m.divisions[0].teams[0].tag).toBe('');
  });

  it('Đoàn nhiều hơn 5 team giữ đủ team', () => {
    const teams = Array.from({ length: 6 }, (_, i) => ({ id: `t${i}`, teamName: `T${i}`, slots: [person(0)] }));
    const m = buildPosterModel({ ...base, divisions: [{ id: 'd', divisionName: 'D', teams }] });
    expect(m.divisions[0].teams).toHaveLength(6);
  });

  it('slot có userId nhưng thiếu tên -> dùng username hoặc "?"', () => {
    const divisions = [{ id: 'd', divisionName: 'D', teams: [{ id: 't', teamName: 'T', slots: [slot(0, { userId: 'x' }), slot(1, { userId: 'y', username: 'Zed' })] }] }];
    const s = buildPosterModel({ ...base, divisions }).divisions[0].teams[0].slots;
    expect(s[0].name).toBe('?');
    expect(s[1].name).toBe('Zed');
  });
});

describe('skillLayout', () => {
  it('mặc định lưới 4 cột x 2 hàng = 8 ô, icon 25px, kể cả khi chưa có kỹ năng', () => {
    expect(skillLayout(0)).toEqual({ cols: 4, rows: 2, size: 25, slots: 8 });
    expect(skillLayout(3)).toEqual({ cols: 4, rows: 2, size: 25, slots: 8 });
    expect(skillLayout(8)).toEqual({ cols: 4, rows: 2, size: 25, slots: 8 });
  });
  it('quá 8 kỹ năng: thêm hàng (4 cột), vẫn hiện đủ', () => {
    expect(skillLayout(9)).toEqual({ cols: 4, rows: 3, size: 25, slots: 12 });
    expect(skillLayout(13)).toEqual({ cols: 4, rows: 4, size: 25, slots: 16 });
  });
});
