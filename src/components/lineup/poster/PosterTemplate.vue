<template lang="pug">
.poster
  img.wm(src="/assets/img/logo-nobg-1024.webp" alt="")
  .frame
  svg.corner.tl(viewBox="0 0 150 150" fill="none" stroke="#c8a04a" stroke-width="2.2")
    path(d="M8 140V30Q8 8 30 8H140")
    path(d="M20 128V38Q20 20 38 20H128" opacity=".6")
    path(d="M34 34c18 0 30 12 30 30M34 34c0 18 12 30 30 30M52 52c10-14 28-14 36-4-10 2-14 8-14 18")
    circle(cx="34" cy="34" r="5" fill="#c8a04a")
  svg.corner.tr(viewBox="0 0 150 150" fill="none" stroke="#c8a04a" stroke-width="2.2")
    path(d="M8 140V30Q8 8 30 8H140")
    path(d="M20 128V38Q20 20 38 20H128" opacity=".6")
    path(d="M34 34c18 0 30 12 30 30M34 34c0 18 12 30 30 30M52 52c10-14 28-14 36-4-10 2-14 8-14 18")
    circle(cx="34" cy="34" r="5" fill="#c8a04a")
  svg.corner.bl(viewBox="0 0 150 150" fill="none" stroke="#c8a04a" stroke-width="2.2")
    path(d="M8 140V30Q8 8 30 8H140")
    path(d="M20 128V38Q20 20 38 20H128" opacity=".6")
    path(d="M34 34c18 0 30 12 30 30M34 34c0 18 12 30 30 30M52 52c10-14 28-14 36-4-10 2-14 8-14 18")
    circle(cx="34" cy="34" r="5" fill="#c8a04a")
  svg.corner.br(viewBox="0 0 150 150" fill="none" stroke="#c8a04a" stroke-width="2.2")
    path(d="M8 140V30Q8 8 30 8H140")
    path(d="M20 128V38Q20 20 38 20H128" opacity=".6")
    path(d="M34 34c18 0 30 12 30 30M34 34c0 18 12 30 30 30M52 52c10-14 28-14 36-4-10 2-14 8-14 18")
    circle(cx="34" cy="34" r="5" fill="#c8a04a")
  span.petal.p1
  span.petal.p2
  span.petal.p3
  span.petal.p4

  .content
    .top
      .side
        .l1(:class="titleSize") {{ leftTitle }}
        .l2 {{ model.totalAssigned }} ĐỆ TỬ XUẤT TRẬN
      .brand
        img(src="/assets/img/logo-nobg-1024.webp" alt="Thiên Thư Môn")
      .side.r
        .l1 TẬP HỢP {{ model.meetTime }}
        .l2 KHAI CHIẾN {{ model.startTime }}

    .rule
      i
      span DANH SÁCH CHÍNH THỨC
      i

    .division(v-for="(div, dIdx) in model.divisions" :key="dIdx")
      .ribbon
        | {{ div.name }}
        small(v-if="div.leaderName") {{ div.leaderName }}
      .dnote(v-if="div.note") {{ div.note }}
      .teams
        .team(v-for="(team, tIdx) in div.teams" :key="tIdx")
          .th
            | {{ team.name }}
            small(v-if="team.tag") {{ team.tag }}
          .tnote(v-if="team.note") {{ team.note }}
          template(v-for="(s, sIdx) in team.slots" :key="sIdx")
            .s(v-if="s.kind === 'member'" :style="{ '--c': s.classHex }")
              .s-main
                img.ic(v-if="s.classIcon" :src="s.classIcon" :alt="s.className")
                span.ic.ic-text(v-else) {{ (s.className || '?').slice(0, 2) }}
                span.nm
                  span.ld(v-if="s.isLeader") ♛
                  | {{ s.name }}
                  span.ext(v-if="s.isExternal") ⭐
                  span.nt(v-if="s.hasNote") 📝
                .sk-grid(v-if="s.skills.length" :style="{ '--cols': layoutOf(s).cols }")
                  img(v-for="(k, kIdx) in s.skills" :key="kIdx" :src="k.iconUrl" :alt="k.name" :title="k.name")
            .s.empty(v-else)
              .s-main
                span.ic.ic-empty
                span.nm Trống

    .rule.foot
      i
      span {{ model.slogan }}
      i
    .legend
      span ♛ Trưởng team
      span ⭐ Ngoại bang
      span 📝 Có ghi chú
</template>

<script setup>
import { computed } from 'vue';
import { skillLayout } from '../../../utils/posterModel';
import '@fontsource/cormorant-garamond/vietnamese-600.css';
import '@fontsource/cormorant-garamond/vietnamese-700.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-700.css';
import '@fontsource/noto-serif/vietnamese-400.css';
import '@fontsource/noto-serif/vietnamese-600.css';
import '@fontsource/noto-serif/latin-400.css';
import '@fontsource/noto-serif/latin-600.css';

const props = defineProps({ model: { type: Object, required: true } });

const layoutOf = () => skillLayout();

const leftTitle = computed(() => {
  const parts = [props.model.eventName, props.model.dateText].filter(Boolean);
  return (parts.join(' · ') || props.model.title || 'CÔNG THÀNH').toUpperCase();
});
// Logo luôn ở giữa: tên dài thì thu nhỏ chữ, xuống dòng (tối đa 3 dòng, quá nữa cắt bằng …)
const titleSize = computed(() => {
  const n = leftTitle.value.length;
  return n > 52 ? 'xs' : n > 26 ? 'sm' : '';
});
</script>

<style scoped>
.poster{--wine:#6e0f22;--crim:#9b1c31;--gold:#c8a04a;--gold2:#f0d58a;--card:#fffaf5;--ink:#2b1216;--mute:#9a7a6c;
  width:1920px;position:relative;overflow:hidden;font-family:'Noto Serif',serif;color:var(--ink);padding:40px 60px 34px;box-sizing:border-box;
  background:radial-gradient(1100px 520px at 50% -40px,#fff6ee,transparent 70%),radial-gradient(800px 500px at 0% 100%,rgba(155,28,49,.10),transparent 70%),radial-gradient(800px 500px at 100% 100%,rgba(200,160,74,.16),transparent 70%),linear-gradient(135deg,#f6e4da,#fbf1ea 50%,#f2dccf)}
.poster *{box-sizing:border-box;margin:0}
.poster{font-variant-numeric:lining-nums;font-feature-settings:'lnum' 1,'kern' 1}
.wm{position:absolute;left:50%;top:56%;width:1000px;height:1000px;transform:translate(-50%,-50%);object-fit:contain;opacity:.07;pointer-events:none}
.frame{position:absolute;inset:12px;border:3px solid var(--gold);pointer-events:none}
.frame:after{content:"";position:absolute;inset:8px;border:1px solid rgba(200,160,74,.55)}
.corner{position:absolute;width:150px;height:150px;pointer-events:none}
.corner.tl{left:12px;top:12px}.corner.tr{right:12px;top:12px;transform:scaleX(-1)}.corner.bl{left:12px;bottom:12px;transform:scaleY(-1)}.corner.br{right:12px;bottom:12px;transform:scale(-1,-1)}
.petal{position:absolute;width:26px;height:20px;background:radial-gradient(circle at 30% 30%,#fff,#f6c9cf 60%,#e58fa0);border-radius:80% 0 80% 0;opacity:.8;pointer-events:none}
.p1{left:230px;top:70px;transform:rotate(20deg)}.p2{right:260px;top:90px;transform:rotate(60deg)}.p3{left:120px;bottom:210px;transform:rotate(40deg);width:20px;height:15px}.p4{right:130px;bottom:260px;transform:rotate(-50deg)}
.content{position:relative}
.top{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center}
.side .l1{font-family:'Cormorant Garamond',serif;font-size:38px;font-weight:700;letter-spacing:.04em;color:var(--wine);white-space:nowrap;border-bottom:2px solid var(--gold);padding-bottom:6px;display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.side .l2{font-family:'Cormorant Garamond',serif;font-size:25px;font-weight:700;letter-spacing:.1em;margin-top:8px;color:#5b3a3a}
.side.r{text-align:right}
.side .l1.sm,.side .l1.xs{white-space:normal;line-height:1.12;font-size:32px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;width:fit-content}
.side .l1.xs{font-size:27px}
.side.r .l1{margin-left:auto}
.top .side:first-child{padding-right:20px}.top .side.r{padding-left:20px}
.brand img{width:240px;height:240px;object-fit:contain;margin-top:-24px;filter:drop-shadow(0 8px 16px rgba(110,15,34,.35))}
.rule{display:flex;align-items:center;gap:16px;margin:8px 0 14px;color:var(--wine)}
.rule i{flex:1;height:2px;background:linear-gradient(90deg,transparent,var(--gold))}
.rule i:last-child{background:linear-gradient(270deg,transparent,var(--gold))}
.rule span{font-family:'Cormorant Garamond',serif;font-weight:700;font-size:32px;letter-spacing:.42em;white-space:nowrap;text-align:center}
.rule.foot{margin-top:16px}.rule.foot span{font-size:26px;letter-spacing:.3em;white-space:normal}
.division{margin-bottom:8px}
.ribbon{position:relative;margin:2px auto 8px;width:max-content;min-width:420px;max-width:92%;text-align:center;color:var(--gold2);padding:8px 56px;background:linear-gradient(180deg,#a3213a,var(--wine));text-transform:uppercase;
  font-family:'Cormorant Garamond',serif;font-weight:700;font-size:28px;letter-spacing:.34em;clip-path:polygon(0 0,100% 0,calc(100% - 22px) 50%,100% 100%,0 100%,22px 50%);border-top:2px solid var(--gold);border-bottom:2px solid var(--gold)}
.ribbon small{letter-spacing:.06em;font-size:24px;color:#fff;margin-left:6px;font-weight:600;text-transform:none}
.ribbon small:before{content:"✦ ";color:var(--gold2)}
.dnote{font-size:15px;font-style:italic;color:var(--mute);text-align:center;margin:-2px 0 8px}
.teams{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:20px;margin-bottom:6px}
.team{background:var(--card);border:1px solid rgba(200,160,74,.6);box-shadow:0 4px 12px rgba(110,15,34,.14);padding:0 14px 8px}
.th{margin:0 -14px 4px;text-align:center;font-family:'Cormorant Garamond',serif;font-weight:700;font-size:25px;letter-spacing:.3em;color:var(--gold2);padding:5px 0 4px;text-transform:uppercase;
  background:linear-gradient(180deg,var(--crim),var(--wine));border-bottom:2px solid var(--gold);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.th small{display:block;font-size:13px;letter-spacing:.34em;color:#f1c9cf;margin-top:-3px;font-weight:600}
.tnote{font-size:12.5px;font-style:italic;color:var(--mute);text-align:center;padding:2px 0}
.s{border-bottom:1px solid rgba(200,160,74,.35);font-size:20px}
.s:last-child{border-bottom:0}
.s-main{display:flex;align-items:center;gap:9px;min-height:38px;padding:3px 0}
.ic{width:31px;height:31px;border-radius:50%;border:2.5px solid var(--c);object-fit:cover;flex:none;background:#fff}
.ic-text{display:grid;place-items:center;font-size:11px;font-weight:700;color:var(--c)}
.ic-empty{border:2px dashed #d8bfb4;background:transparent}
.nm{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
.ld{color:var(--gold);margin-right:3px}.ext{color:var(--gold);font-size:14px;margin-left:3px}.nt{font-size:14px;margin-left:4px;opacity:.85}
.sk-grid{display:flex;flex-wrap:wrap;justify-content:flex-end;width:calc(var(--cols) * 25px + (var(--cols) - 1) * 3px);gap:3px;flex:none}
.sk-grid img{width:25px;height:25px;border-radius:5px;object-fit:cover;border:1px solid var(--gold);background:#fff}
.s.empty{color:#c0a59a;font-style:italic;font-size:17px}
.legend{display:flex;justify-content:center;gap:26px;font-size:15px;color:var(--mute);margin-top:6px;font-family:'Cormorant Garamond',serif;font-weight:700;letter-spacing:.05em}
</style>
