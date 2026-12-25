// Gợi ý xếp người trong Hàng Chờ vào ô trống. Không di chuyển ai đã có chỗ.
const RESERVE = 2.5; // team "Dự bị" chỉ dùng khi team chính hết chỗ hoặc người đó hay ngồi dự bị
const normName = (s) => (s || '').trim().toLowerCase();
const RECENCY = 0.8; // trận càng cũ càng ít ảnh hưởng
const SAME_DIVISION = 3;
const SAME_TEAM = 2;
const DUPLICATE_CLASS = 1.5; // mỗi người cùng phái đã có trong team
const NEW_CLASS = 1;
const DIVISION_CLASS = 0.15; // rải đều phái giữa các đoàn

/** Vị trí cũ có thuộc đoàn này không: khớp tên đoàn trước, tên không khớp đoàn nào thì khớp số thứ tự. */
function sameDivision(entry, dIdx, names) {
  const byName = names.indexOf(normName(entry.divisionName));
  return byName === -1 ? entry.d === dIdx : byName === dIdx;
}

/**
 * @param divisions sơ đồ hiện tại
 * @param pool người đã vote đi, chưa có chỗ
 * @param history { userId: [{ d, t, divisionName, leader }] } mới nhất trước
 * @returns {{ picks: Array, left: Array }} picks: { dIdx, tIdx, sIdx, member, reason }
 */
export function suggestLineup({ divisions, pool, history = {}, classOf = (m) => m.className || '' }) {
  const names = divisions.map((d) => normName(d.divisionName));
  const divClasses = divisions.map(() => new Map());
  const bump = (map, key) => { if (key) map.set(key, (map.get(key) || 0) + 1); };

  const teams = [];
  divisions.forEach((d, dIdx) => (d.teams || []).forEach((t, tIdx) => {
    const team = { dIdx, tIdx, free: [], classes: new Map(), reserve: normName(t.teamName).includes('dự bị') };
    (t.slots || []).forEach((s, sIdx) => {
      if (!s.userId) { team.free.push(sIdx); return; }
      const cls = classOf(s);
      bump(team.classes, cls);
      bump(divClasses[dIdx], cls);
    });
    if (team.free.length) teams.push(team);
  }));

  const people = pool.map((member) => {
    const past = (history[member.userId] || []).map((h, i) => ({ ...h, w: RECENCY ** i }));
    return { member, cls: classOf(member), past, leader: past.filter((h) => h.leader).length > past.length / 2 };
  });

  const scoreOf = (p, team) => {
    let habit = 0;
    let teamHits = 0;
    let divHits = 0;
    p.past.forEach((h) => {
      if (!sameDivision(h, team.dIdx, names)) return;
      divHits += 1;
      habit += SAME_DIVISION * h.w;
      if (h.t === team.tIdx) { teamHits += 1; habit += SAME_TEAM * h.w; }
    });
    const same = p.cls ? team.classes.get(p.cls) || 0 : 0;
    const balance = p.cls ? (same ? -DUPLICATE_CLASS * same : NEW_CLASS) - DIVISION_CLASS * (divClasses[team.dIdx].get(p.cls) || 0) : 0;
    return { score: habit + balance - (team.reserve ? RESERVE : 0), teamHits, divHits, same };
  };

  const picks = [];
  const waiting = [...people];
  while (waiting.length) {
    let best = null;
    waiting.forEach((p, pi) => teams.forEach((team) => {
      if (!team.free.length) return;
      const s = scoreOf(p, team);
      if (!best || s.score > best.score) best = { ...s, p, pi, team };
    }));
    if (!best) break;

    const { p, team } = best;
    waiting.splice(best.pi, 1);
    // Ô đầu là trưởng team: ưu tiên người hay dẫn team, người khác chỉ vào khi hết ô thường
    const at = p.leader && team.free.includes(0) ? team.free.indexOf(0) : Math.max(team.free.findIndex((i) => i !== 0), 0);
    const [sIdx] = team.free.splice(at, 1);
    bump(team.classes, p.cls);
    bump(divClasses[team.dIdx], p.cls);

    let reason = 'Ô còn trống';
    if (best.teamHits) reason = `Đánh ${best.teamHits}/${p.past.length} trận gần đây ở team này`;
    else if (best.divHits) reason = `Đánh ${best.divHits}/${p.past.length} trận gần đây ở đoàn này`;
    else if (p.cls && !best.same) reason = `Team chưa có ${p.cls}`;
    picks.push({ dIdx: team.dIdx, tIdx: team.tIdx, sIdx, member: p.member, reason });
  }

  picks.sort((a, b) => a.dIdx - b.dIdx || a.tIdx - b.tIdx || a.sIdx - b.sIdx);
  return { picks, left: waiting.map((p) => p.member) };
}
