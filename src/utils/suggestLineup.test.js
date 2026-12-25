import { describe, it, expect } from 'vitest';
import { suggestLineup } from './suggestLineup';

const team = (...users) => ({ slots: Array.from({ length: 6 }, (_, i) => users[i] || { userId: null }) });
const seat = (id, className) => ({ userId: id, className });
const divs = (names = ['Đoàn 1 - Mid', 'Đoàn 2 - Trụ']) => names.map((divisionName) => ({ divisionName, teams: [team(), team()] }));
const at = (picks, id) => { const p = picks.find((x) => x.member.userId === id); return [p.dIdx, p.tIdx]; };

describe('suggestLineup', () => {
  it('xếp về đúng đoàn và team hay đánh', () => {
    const history = { a: [{ d: 1, t: 1, divisionName: 'Đoàn 2 - Trụ' }], b: [{ d: 0, t: 0, divisionName: 'Đoàn 1 - Mid' }] };
    const { picks } = suggestLineup({ divisions: divs(), pool: [seat('a', 'Tố Vấn'), seat('b', 'Tố Vấn')], history });
    expect(at(picks, 'a')).toEqual([1, 1]);
    expect(at(picks, 'b')).toEqual([0, 0]);
    expect(picks.find((p) => p.member.userId === 'a').reason).toContain('1/1');
  });

  it('đoàn đổi thứ tự thì theo tên, đổi tên thì theo số thứ tự', () => {
    const history = { a: [{ d: 1, t: 0, divisionName: 'Đoàn 2 - Trụ' }] };
    expect(at(suggestLineup({ divisions: divs(['Đoàn 2 - Trụ', 'Khác']), pool: [seat('a')], history }).picks, 'a')[0]).toBe(0);
    expect(at(suggestLineup({ divisions: divs(['X', 'Y']), pool: [seat('a')], history }).picks, 'a')[0]).toBe(1);
  });

  it('không có lịch sử thì rải đều phái', () => {
    const pool = ['1', '2', '3', '4'].map((id) => seat(id, 'Tố Vấn'));
    const { picks } = suggestLineup({ divisions: divs(), pool });
    expect(new Set(picks.map((p) => `${p.dIdx}-${p.tIdx}`)).size).toBe(4);
  });

  it('chỉ dùng ô trống, không trùng ô, không sửa đầu vào, dư người thì trả lại', () => {
    const divisions = [{ divisionName: 'A', teams: [team(seat('x', 'Thiết Y'), seat('y', 'Thiết Y'))] }];
    const before = JSON.stringify(divisions);
    const pool = Array.from({ length: 6 }, (_, i) => seat(`p${i}`, 'Long Ngâm'));
    const { picks, left } = suggestLineup({ divisions, pool });
    expect(picks.map((p) => p.sIdx)).toEqual([2, 3, 4, 5]);
    expect(left).toHaveLength(2);
    expect(JSON.stringify(divisions)).toBe(before);
  });

  it('ô trưởng team dành cho người hay dẫn team', () => {
    const history = { lead: [{ d: 0, t: 0, divisionName: 'A', leader: true }], m: [{ d: 0, t: 0, divisionName: 'A' }] };
    const { picks } = suggestLineup({ divisions: [{ divisionName: 'A', teams: [team()] }], pool: [seat('m'), seat('lead')], history });
    expect(picks.find((p) => p.member.userId === 'lead').sIdx).toBe(0);
    expect(picks.find((p) => p.member.userId === 'm').sIdx).toBe(1);
  });

  it('team dự bị chỉ dùng khi team chính hết chỗ', () => {
    const divisions = [{ divisionName: 'A', teams: [{ teamName: 'Dự bị', ...team() }, { teamName: 'Team 1', slots: [seat('x', 'Tố Vấn'), { userId: null }] }] }];
    const history = { a: [{ d: 0, t: 4, divisionName: 'A' }], b: [{ d: 0, t: 4, divisionName: 'A' }] };
    const { picks } = suggestLineup({ divisions, pool: [seat('a', 'Tố Vấn'), seat('b', 'Tố Vấn')], history });
    expect(picks.map((p) => p.tIdx)).toEqual([0, 1]);
  });

  it('hàng chờ hoặc sơ đồ trống', () => {
    expect(suggestLineup({ divisions: divs(), pool: [] })).toEqual({ picks: [], left: [] });
    expect(suggestLineup({ divisions: [], pool: [seat('a')] }).left).toHaveLength(1);
  });
});
