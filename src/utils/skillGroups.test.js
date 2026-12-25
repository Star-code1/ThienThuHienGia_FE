import { describe, it, expect } from 'vitest';
import { resolveGroup, groupState, toggleGroup } from './skillGroups';

const sk = (id) => ({ _id: id, name: `K${id}`, iconUrl: `/${id}.png`, category: 'X' });
const on = (id) => ({ id, name: `K${id}`, iconUrl: `/${id}.png` });
const group = [sk('1'), sk('2')];

describe('skillGroups', () => {
  it('gán: thêm phần còn thiếu, giữ kỹ năng riêng, không trùng', () => {
    expect(toggleGroup([on('9'), on('1')], group)).toEqual([on('9'), on('1'), on('2')]);
  });
  it('bấm lại khi đã đủ thì bỏ cả nhóm, giữ kỹ năng riêng', () => {
    expect(toggleGroup([on('1'), on('9'), on('2')], group)).toEqual([on('9')]);
  });
  it('trạng thái nhóm; bớt một kỹ năng thì không còn là đủ', () => {
    expect([[], [on('1')], [on('1'), on('2')]].map((a) => groupState(a, group))).toEqual(['none', 'some', 'all']);
    expect(groupState([], [])).toBe('none');
  });
  it('bỏ qua kỹ năng đã bị xoá khỏi database', () => {
    expect(resolveGroup({ skillIds: ['2', 'x', '1'] }, group).map((s) => s._id)).toEqual(['2', '1']);
  });
});
