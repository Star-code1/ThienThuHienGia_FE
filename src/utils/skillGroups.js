// Gán / bỏ cả nhóm kỹ năng trên một ô đội hình.
const idOf = (s) => s._id || s.id;
const same = (a, b) => idOf(a) === idOf(b) || a.name === b.name;

/** Kỹ năng còn tồn tại của nhóm, đúng thứ tự đã chọn. */
export function resolveGroup(group, skills) {
  return group.skillIds.map((id) => skills.find((s) => idOf(s) === id)).filter(Boolean);
}

/** 'all' khi ô đã đủ cả nhóm, 'some' khi có một phần, 'none' khi chưa có. */
export function groupState(assigned, groupSkills) {
  const n = groupSkills.filter((g) => assigned.some((s) => same(s, g))).length;
  if (!n) return 'none';
  return n === groupSkills.length ? 'all' : 'some';
}

/** Thêm những kỹ năng còn thiếu; đã đủ cả nhóm thì bỏ cả nhóm. Kỹ năng ngoài nhóm giữ nguyên. */
export function toggleGroup(assigned, groupSkills) {
  if (groupState(assigned, groupSkills) === 'all') return assigned.filter((s) => !groupSkills.some((g) => same(s, g)));
  const missing = groupSkills.filter((g) => !assigned.some((s) => same(s, g)));
  return [...assigned, ...missing.map((s) => ({ id: idOf(s), name: s.name, iconUrl: s.iconUrl }))];
}
