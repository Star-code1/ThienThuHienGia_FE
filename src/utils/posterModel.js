// Dựng dữ liệu hiển thị cho poster từ sơ đồ. Thuần: resolveClass được tiêm vào để test không cần import asset.
// Cố ý KHÔNG đưa nhãn Dream Team vào poster.

/**
 * @param {{title:string,eventName:string,dateText:string,meetTime:string,startTime:string,slogan:string,
 *   divisions:any[], resolveClass:(name:string)=>{name:string,hex:string,icon:string|null}}} input
 */
export function buildPosterModel({ title, eventName, dateText, meetTime, startTime, slogan, divisions, resolveClass }) {
  let totalAssigned = 0;

  const outDivisions = (divisions || []).map((div, dIdx) => ({
    name: div.divisionName || `ĐOÀN ${dIdx + 1}`,
    leaderName: div.leaderName || '',
    note: div.note || '',
    teams: (div.teams || []).map((team, tIdx) => ({
      name: team.teamName || `TEAM ${tIdx + 1}`,
      tag: team.teamTag || '',
      note: team.note || '',
      slots: (team.slots || []).map((slot, sIdx) => {
        if (!slot.userId) return { kind: 'empty' };
        totalAssigned += 1;
        const cls = resolveClass(slot.className || slot.class || '');
        return {
          kind: 'member',
          name: slot.displayName || slot.username || '?',
          className: cls.name,
          classHex: cls.hex,
          classIcon: cls.icon,
          isLeader: sIdx === 0,
          isExternal: !!(slot.isExternal || String(slot.userId).startsWith('ext_')),
          hasNote: !!slot.note,
          skills: (slot.skills || []).map((k) => ({ name: k.name, iconUrl: k.iconUrl })),
        };
      }),
    })),
  }));

  return { title, eventName, dateText, meetTime, startTime, slogan, totalAssigned, divisions: outDivisions };
}

/** Lưới kỹ năng mặc định của mỗi thành viên trên poster: 4 cột x 2 hàng (8 ô), icon 25px; quá 8 thì thêm hàng. */
export function skillLayout(count) {
  const cols = 4;
  const rows = Math.max(2, Math.ceil(count / cols));
  return { cols, rows, size: 25, slots: cols * rows };
}
