import { describe, it, expect } from 'vitest';
import { canPlace, planInsert, applyInsert, removeBlock, teamDreamTag } from './dreamTeamOps';

const emptySlot = (i) => ({ slotIndex: i, userId: null, displayName: '', roleName: '', className: '', note: '', isLeader: i === 0, isChecked: false, skills: [] });
const makeDivisions = (dCount, tCount) =>
  Array.from({ length: dCount }, (_, d) => ({
    id: `d${d}`,
    divisionName: `Đoàn ${d + 1}`,
    teams: Array.from({ length: tCount }, (_, t) => ({ id: `t${d}_${t}`, teamName: `Team ${t + 1}`, slots: Array.from({ length: 6 }, (_, i) => emptySlot(i)) })),
  }));
const mem = (id) => ({ userId: String(id), displayName: `U${id}`, className: 'Tố Vấn' });
const six = (from) => [0, 1, 2, 3, 4, 5].map((i) => mem(from + i));
const present = (ids) => ids.map((id) => ({ ...mem(id), roleName: '' }));
const dt = (id, units, extra = {}) => ({ _id: id, name: `DT${id}`, color: '#e0b854', units, ...extra });
const putUser = (divs, d, t, s, id) => { Object.assign(divs[d].teams[t].slots[s], mem(id)); };

describe('canPlace', () => {
  it('chặn khi thiếu team phía sau', () => {
    const div = makeDivisions(1, 5)[0];
    expect(canPlace(div, 3, 2)).toBe(true);
    expect(canPlace(div, 4, 2)).toBe(false);
    expect(canPlace(div, -1, 1)).toBe(false);
  });
});

describe('planInsert', () => {
  it('điền đủ khi mọi người đã vote', () => {
    const divs = makeDivisions(1, 5);
    const plan = planInsert({ divisions: divs, dIdx: 0, tIdx: 0, dreamTeam: dt('a', [six(1)]), presentUsers: present([1, 2, 3, 4, 5, 6]) });
    expect(plan.ok).toBe(true);
    expect(plan.seats).toHaveLength(6);
    expect(plan.seats.every((s) => s.member)).toBe(true);
    expect(plan.emptyCount).toBe(0);
    expect(plan.conflicts).toEqual([]);
  });

  it('người chưa vote -> ghế trống', () => {
    const divs = makeDivisions(1, 5);
    const plan = planInsert({ divisions: divs, dIdx: 0, tIdx: 0, dreamTeam: dt('a', [six(1)]), presentUsers: present([1, 2, 3, 4]) });
    expect(plan.emptyCount).toBe(2);
    expect(plan.seats.filter((s) => s.member === null)).toHaveLength(2);
  });

  it('toàn người vắng -> ok, toàn ghế trống', () => {
    const divs = makeDivisions(1, 5);
    const plan = planInsert({ divisions: divs, dIdx: 0, tIdx: 0, dreamTeam: dt('a', [six(1), six(10)]), presentUsers: [] });
    expect(plan.ok).toBe(true);
    expect(plan.emptyCount).toBe(12);
  });

  it('thiếu chỗ -> no-room và không đổi dữ liệu', () => {
    const divs = makeDivisions(1, 5);
    const before = JSON.stringify(divs);
    const plan = planInsert({ divisions: divs, dIdx: 0, tIdx: 4, dreamTeam: dt('a', [six(1), six(10)]), presentUsers: present([1]) });
    expect(plan.ok).toBe(false);
    expect(plan.reason).toBe('no-room');
    expect(JSON.stringify(divs)).toBe(before);
  });

  it('đích không tồn tại -> bad-target', () => {
    const plan = planInsert({ divisions: makeDivisions(1, 5), dIdx: 3, tIdx: 0, dreamTeam: dt('a', [six(1)]), presentUsers: [] });
    expect(plan.ok).toBe(false);
    expect(plan.reason).toBe('bad-target');
  });

  it('báo conflict khi người đang đứng nơi khác', () => {
    const divs = makeDivisions(2, 5);
    putUser(divs, 1, 0, 3, 2);
    const plan = planInsert({ divisions: divs, dIdx: 0, tIdx: 0, dreamTeam: dt('a', [six(1)]), presentUsers: present([1, 2, 3, 4, 5, 6]) });
    expect(plan.conflicts).toEqual([{ userId: '2', displayName: 'U2', dIdx: 1, tIdx: 0, sIdx: 3 }]);
  });

  it('ghi nhận người bị thay trong slot đích (previous)', () => {
    const divs = makeDivisions(1, 5);
    putUser(divs, 0, 0, 1, 77);
    const plan = planInsert({ divisions: divs, dIdx: 0, tIdx: 0, dreamTeam: dt('a', [six(1)]), presentUsers: present([1, 2, 3]) });
    expect(plan.seats[1].previous).toEqual({ userId: '77', displayName: 'U77' });
  });
});

describe('applyInsert', () => {
  it('gắn nhãn và điền người', () => {
    const divs = makeDivisions(1, 5);
    const d = dt('a', [six(1)]);
    const plan = planInsert({ divisions: divs, dIdx: 0, tIdx: 1, dreamTeam: d, presentUsers: present([1, 2, 3]) });
    applyInsert(divs, 0, plan, d);
    const slots = divs[0].teams[1].slots;
    expect(slots[0].userId).toBe('1');
    expect(slots[3].userId).toBeNull();
    expect(slots.every((s) => s.dreamTeamId === 'a' && s.dreamTeamName === 'DTa' && s.dreamTeamColor === '#e0b854')).toBe(true);
    expect(divs[0].teams[0].slots[0].dreamTeamId).toBeUndefined();
  });

  it('chèn A rồi B cùng có người X: slot trong A trống nhưng còn nhãn A', () => {
    const divs = makeDivisions(1, 5);
    const A = dt('A', [six(1)]);
    const B = dt('B', [six(1)]); // cùng 6 người
    const pu = present([1, 2, 3, 4, 5, 6]);
    applyInsert(divs, 0, planInsert({ divisions: divs, dIdx: 0, tIdx: 0, dreamTeam: A, presentUsers: pu }), A);
    applyInsert(divs, 0, planInsert({ divisions: divs, dIdx: 0, tIdx: 1, dreamTeam: B, presentUsers: pu }), B);
    expect(divs[0].teams[1].slots[0].userId).toBe('1');
    const old = divs[0].teams[0].slots;
    expect(old.every((s) => s.userId === null)).toBe(true);
    expect(old.every((s) => s.dreamTeamId === 'A')).toBe(true);
  });

  it('chèn lại cùng Dream Team ở vị trí khác -> chỉ còn một khối', () => {
    const divs = makeDivisions(1, 5);
    const A = dt('A', [six(1)]);
    const pu = present([1, 2, 3, 4, 5, 6]);
    applyInsert(divs, 0, planInsert({ divisions: divs, dIdx: 0, tIdx: 0, dreamTeam: A, presentUsers: pu }), A);
    applyInsert(divs, 0, planInsert({ divisions: divs, dIdx: 0, tIdx: 3, dreamTeam: A, presentUsers: pu }), A);
    const tagged = divs[0].teams.flatMap((t, ti) => t.slots.some((s) => s.dreamTeamId === 'A') ? [ti] : []);
    expect(tagged).toEqual([3]);
    expect(divs[0].teams[3].slots[0].userId).toBe('1');
  });

  it('xóa người ở nơi khác (conflict) nhưng giữ cấu trúc slot', () => {
    const divs = makeDivisions(2, 5);
    putUser(divs, 1, 0, 3, 2);
    const d = dt('a', [six(1)]);
    applyInsert(divs, 0, planInsert({ divisions: divs, dIdx: 0, tIdx: 0, dreamTeam: d, presentUsers: present([1, 2]) }), d);
    const gone = divs[1].teams[0].slots[3];
    expect(gone.userId).toBeNull();
    expect(gone.slotIndex).toBe(3);
    expect(divs[1].teams[0].slots[0].isLeader).toBe(true);
  });
});

describe('removeBlock / teamDreamTag', () => {
  it('gỡ nhãn và nội dung', () => {
    const divs = makeDivisions(1, 5);
    const d = dt('a', [six(1)]);
    applyInsert(divs, 0, planInsert({ divisions: divs, dIdx: 0, tIdx: 0, dreamTeam: d, presentUsers: present([1, 2, 3, 4, 5, 6]) }), d);
    expect(teamDreamTag(divs[0].teams[0])).toEqual({ id: 'a', name: 'DTa', color: '#e0b854' });
    removeBlock(divs, 'a');
    expect(teamDreamTag(divs[0].teams[0])).toBeNull();
    expect(divs[0].teams[0].slots.every((s) => s.userId === null && s.dreamTeamId === undefined)).toBe(true);
  });
});
