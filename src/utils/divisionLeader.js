// Gợi ý/nhận diện trưởng đoàn từ các thành viên đang đứng trong Đoàn.

export function divisionMembers(division) {
  const seen = new Set();
  const list = [];
  (division?.teams || []).forEach((t) => (t.slots || []).forEach((s) => {
    if (!s.userId || seen.has(s.userId)) return;
    seen.add(s.userId);
    list.push({ userId: s.userId, displayName: s.displayName || s.username || '' });
  }));
  return list;
}

export function resolveLeader(division, text) {
  const name = String(text || '').trim().slice(0, 60);
  if (!name) return { userId: '', name: '' };
  const hit = divisionMembers(division).find((m) => m.displayName.toLowerCase() === name.toLowerCase());
  return hit ? { userId: hit.userId, name: hit.displayName.slice(0, 60) } : { userId: '', name };
}
