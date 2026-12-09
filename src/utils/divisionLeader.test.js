import { describe, it, expect } from 'vitest';
import { divisionMembers, resolveLeader } from './divisionLeader';

const div = {
  teams: [
    { slots: [{ userId: '1', displayName: 'Ly Chấn' }, { userId: null }, { userId: '2', displayName: 'Kwan' }] },
    { slots: [{ userId: '1', displayName: 'Ly Chấn' }, { userId: '3', displayName: '' , username: 'Zed' }] },
  ],
};

describe('divisionMembers', () => {
  it('khử trùng và bỏ slot trống', () => {
    expect(divisionMembers(div).map((m) => m.userId)).toEqual(['1', '2', '3']);
  });
  it('dùng username khi thiếu displayName', () => {
    expect(divisionMembers(div)[2].displayName).toBe('Zed');
  });
});

describe('resolveLeader', () => {
  it('khớp tên không phân biệt hoa thường -> trả userId', () => {
    expect(resolveLeader(div, 'ly chấn')).toEqual({ userId: '1', name: 'Ly Chấn' });
  });
  it('tên lạ -> userId rỗng', () => {
    expect(resolveLeader(div, '  Người Ngoài ')).toEqual({ userId: '', name: 'Người Ngoài' });
  });
  it('cắt 60 ký tự', () => {
    expect(resolveLeader(div, 'a'.repeat(80)).name).toHaveLength(60);
  });
  it('rỗng -> rỗng', () => {
    expect(resolveLeader(div, '')).toEqual({ userId: '', name: '' });
  });
});
