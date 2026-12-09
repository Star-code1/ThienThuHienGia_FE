// Logic thuần cho việc chèn Dream Team vào sơ đồ. Không import Vue/asset để test được.
// Nhãn Dream Team gắn lên slot (theo vị trí, không theo người):
//   dreamTeamId, dreamTeamName, dreamTeamColor

const TAG_KEYS = ['dreamTeamId', 'dreamTeamName', 'dreamTeamColor'];

function resetSlot(slot) {
  slot.userId = null;
  slot.displayName = '';
  slot.className = '';
  slot.roleName = '';
  slot.note = '';
  slot.isChecked = false;
  slot.isExternal = false;
  slot.skills = [];
}

const tagOf = (slot) => (slot.dreamTeamId ? String(slot.dreamTeamId) : null);

export function canPlace(division, tIdx, unitCount) {
  const n = division && division.teams ? division.teams.length : 0;
  return Number.isInteger(tIdx) && tIdx >= 0 && unitCount >= 1 && tIdx + unitCount <= n;
}

/** Tính trước kết quả chèn, không sửa divisions. */
export function planInsert({ divisions, dIdx, tIdx, dreamTeam, presentUsers }) {
  const empty = { seats: [], conflicts: [], emptyCount: 0 };
  const division = divisions[dIdx];
  if (!division) return { ok: false, reason: 'bad-target', ...empty };
  const units = dreamTeam.units || [];
  if (!canPlace(division, tIdx, units.length)) return { ok: false, reason: 'no-room', ...empty };

  const dtId = String(dreamTeam._id);
  const presentMap = new Map((presentUsers || []).map((u) => [String(u.userId), u]));

  const inTarget = (d, t) => d === dIdx && t >= tIdx && t < tIdx + units.length;

  // Vị trí hiện tại của từng người (bỏ qua khối cũ của chính Dream Team này và các ô sẽ bị ghi đè)
  const located = new Map();
  divisions.forEach((div, d) => (div.teams || []).forEach((team, t) => (team.slots || []).forEach((slot, s) => {
    if (!slot.userId || tagOf(slot) === dtId || inTarget(d, t)) return;
    located.set(String(slot.userId), { dIdx: d, tIdx: t, sIdx: s, displayName: slot.displayName });
  })));

  const seats = [];
  const conflicts = [];
  units.forEach((unit, u) => {
    for (let s = 0; s < 6; s++) {
      const m = unit[s];
      const user = m ? presentMap.get(String(m.userId)) : null;
      const cell = division.teams[tIdx + u].slots[s];
      const previous = cell && cell.userId && tagOf(cell) !== dtId ? { userId: String(cell.userId), displayName: cell.displayName } : null;
      const member = user
        ? { userId: String(user.userId), displayName: user.displayName || user.username || m.displayName, className: user.className || user.class || m.className || '', roleName: user.roleName || user.role || '' }
        : null;
      seats.push({ tIdx: tIdx + u, sIdx: s, member, previous });
      if (member && located.has(member.userId)) {
        const at = located.get(member.userId);
        conflicts.push({ userId: member.userId, displayName: at.displayName, dIdx: at.dIdx, tIdx: at.tIdx, sIdx: at.sIdx });
        located.delete(member.userId);
      }
    }
  });
  return { ok: true, seats, conflicts, emptyCount: seats.filter((x) => !x.member).length };
}

/** Gỡ khối Dream Team: xóa nội dung + nhãn của mọi slot mang nhãn này. */
export function removeBlock(divisions, dreamTeamId) {
  const id = String(dreamTeamId);
  divisions.forEach((div) => (div.teams || []).forEach((team) => (team.slots || []).forEach((slot) => {
    if (tagOf(slot) !== id) return;
    resetSlot(slot);
    TAG_KEYS.forEach((k) => delete slot[k]);
  })));
}

/** Áp dụng plan lên divisions (sửa tại chỗ). Người bị thay thế do store xử lý qua _withPoolSync. */
export function applyInsert(divisions, dIdx, plan, dreamTeam) {
  if (!plan || !plan.ok) return;
  const id = String(dreamTeam._id);
  removeBlock(divisions, id);

  plan.conflicts.forEach((c) => {
    const slot = divisions[c.dIdx]?.teams?.[c.tIdx]?.slots?.[c.sIdx];
    if (slot) resetSlot(slot);
  });

  plan.seats.forEach((seat) => {
    const slot = divisions[dIdx].teams[seat.tIdx].slots[seat.sIdx];
    resetSlot(slot);
    if (seat.member) {
      slot.userId = seat.member.userId;
      slot.displayName = seat.member.displayName;
      slot.className = seat.member.className;
      slot.roleName = seat.member.roleName;
    }
    slot.dreamTeamId = id;
    slot.dreamTeamName = dreamTeam.name;
    slot.dreamTeamColor = dreamTeam.color;
  });
}

/** Nhãn của slot đầu tiên có nhãn trong team, hoặc null. */
export function teamDreamTag(team) {
  const slot = (team.slots || []).find((s) => s.dreamTeamId);
  return slot ? { id: String(slot.dreamTeamId), name: slot.dreamTeamName, color: slot.dreamTeamColor } : null;
}
