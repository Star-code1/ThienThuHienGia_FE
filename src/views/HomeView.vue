<template lang="pug">
.home
  //- ===== ĐẦU TRANG KIỂU POSTER =====
  section.top
    .side
      .l1 CÔNG THÀNH CHIẾN
      .l2 {{ authStore.guildMemberCount || '—' }} ĐỆ TỬ TẠI MÔN
    .brand
      img(
        src="/assets/img/logo-nobg-512.webp"
        alt="Thiên Thư Môn"
        width="280" height="280"
        fetchpriority="high"
      )
    .side.r
      .l1 BÁT ĐẠI VÕ PHÁI
      .l2 {{ CLASS_LIST.length }} PHÁI · 60 VỊ TRÍ TRẬN ĐỒ

  p.intro
    | Trung tâm điều hành Công Thành Chiến — xếp đội hình, ấn định giờ xuất trận và theo dõi uy danh đệ tử.

  .actions
    RouterLink.btn.btn-main(to="/lineup") 📜 Xem đội hình
    RouterLink.btn.btn-ghost(to="/schedule") ⚔️ Chiến kỳ

  //- ===== CHỨC NĂNG =====
  .ttm-rule.rule THIÊN THƯ QUYẾT BẢNG

  .features
    RouterLink.feature(v-for="f in features" :key="f.to" :to="f.to")
      .th
        span.th-icon {{ f.icon }}
        | {{ f.title }}
      p.feature-desc {{ f.desc }}
      span.feature-go Tiến vào ➔

  //- ===== BÁT ĐẠI VÕ PHÁI =====
  .ribbon-wrap
    .ttm-ribbon.ribbon BÁT ĐẠI VÕ PHÁI

  .sects
    .sect(v-for="c in CLASS_LIST" :key="c.name" :style="{ '--c': c.hex }")
      img.ic(v-if="c.icon" :src="c.icon" :alt="c.name" loading="lazy")
      span.ic.ic-text(v-else) {{ c.short }}
      span.sect-name {{ c.name }}
      span.sect-tag {{ c.short }}

  .ttm-rule.rule.foot THIÊN THƯ NHẤT QUYỂN · VẠN CỔ TRƯỜNG TỒN
  .legend
    span ♛ Trưởng team
    span ⭐ Ngoại bang
    span 📝 Có ghi chú
</template>

<script setup>
import { onMounted } from 'vue';
import { CLASS_LIST } from '../theme/classColors';
import { useAuthStore } from '../stores/authStore';

const authStore = useAuthStore();

const features = [
  { to: '/lineup', icon: '📜', title: 'Trận Phái', desc: 'Xếp đội hình, phân vị trí và kỹ năng cho từng đệ tử.' },
  { to: '/tactical-map', icon: '🗺️', title: 'Sa Bàn', desc: 'Bản đồ chiến thuật: kéo thả đội hình, vẽ hướng tấn công.' },
  { to: '/schedule', icon: '⚔️', title: 'Chiến Kỳ', desc: 'Giờ xuất trận và điểm danh cho từng sự kiện.' },
  { to: '/match-analysis', icon: '📈', title: 'Chiến Báo', desc: 'Lưu kết quả, hình ảnh và rút kinh nghiệm sau trận.' },
  { to: '/roster', icon: '👥', title: 'Môn Sinh', desc: 'Danh sách đệ tử, võ phái và chức vị, đồng bộ Discord.' },
  { to: '/stats', icon: '📊', title: 'Uy Danh', desc: 'Chuyên cần, vắng mặt và phân bổ lực lượng theo phái.' },
];

onMounted(() => {
  authStore.fetchGuildStats();
});
</script>

<style lang="stylus" scoped>
.home
  width 100%
  max-width 78rem
  margin 0 auto
  padding 2.5rem 1.5rem 3rem
  display flex
  flex-direction column
  color var(--color-text)

/* ---------- Đầu poster ---------- */
.top
  display grid
  grid-template-columns 1fr auto 1fr
  align-items center
  gap 1.5rem

.side
  min-width 0

  .l1
    display inline-block
    max-width 100%
    font-family var(--font-heading)
    font-size clamp(1.4rem, 2.6vw, 2.2rem)
    font-weight 700
    letter-spacing 0.05em
    color var(--color-brand)
    white-space nowrap
    overflow hidden
    text-overflow ellipsis
    border-bottom 2px solid var(--ttm-gold)
    padding-bottom 4px

  .l2
    margin-top 6px
    font-family var(--font-heading)
    font-size clamp(0.95rem, 1.5vw, 1.35rem)
    font-weight 700
    letter-spacing 0.1em
    color var(--color-text-secondary)

  &.r
    text-align right

.brand img
  width clamp(180px, 22vw, 280px)
  height auto
  aspect-ratio 1
  object-fit contain
  filter drop-shadow(0 10px 18px rgba(110, 15, 34, 0.35))

.intro
  margin 0.5rem auto 0
  max-width 40rem
  text-align center
  font-size 1rem
  font-style italic
  line-height 1.7
  color var(--color-text-secondary)

.actions
  display flex
  flex-wrap wrap
  justify-content center
  gap 0.75rem
  margin 1.25rem 0 0.5rem

.btn
  display inline-flex
  align-items center
  justify-content center
  min-height 44px
  padding 0 1.5rem
  border-radius var(--radius-sm)
  font-family var(--font-heading)
  font-weight 700
  font-size 1.15rem
  letter-spacing 0.08em
  text-decoration none
  transition transform 0.15s ease, filter 0.15s ease, box-shadow 0.15s ease

  &:hover
    transform translateY(-2px)

.btn-main
  background var(--ribbon-bg)
  color var(--ttm-gold-2)
  border 1px solid var(--ttm-gold)
  box-shadow 0 6px 16px rgba(110, 15, 34, 0.3)

  &:hover
    filter brightness(1.12)

.btn-ghost
  color var(--color-brand)
  background var(--color-surface)
  border 1px solid var(--ttm-gold)

/* ---------- Kẻ chỉ ---------- */
.rule
  margin 2rem 0 1rem
  font-size clamp(1.15rem, 2.4vw, 1.8rem)
  text-align center

  &.foot
    margin-top 2.5rem
    font-size clamp(0.95rem, 1.8vw, 1.4rem)
    letter-spacing 0.24em

/* ---------- Chức năng: thẻ như team poster ---------- */
.features
  display grid
  grid-template-columns repeat(3, minmax(0, 1fr))
  gap 1.1rem

.feature
  display flex
  flex-direction column
  background var(--color-surface)
  border 1px solid var(--frame-line)
  box-shadow var(--shadow-md)
  text-decoration none
  color inherit
  transition transform 0.15s ease, box-shadow 0.15s ease

  &:hover
    transform translateY(-3px)
    box-shadow var(--shadow-lg)

    .feature-go
      color var(--color-brand)
      letter-spacing 0.12em

.th
  display flex
  align-items center
  justify-content center
  gap 0.5rem
  padding 0.45rem 0.5rem 0.35rem
  text-align center
  font-family var(--font-heading)
  font-weight 700
  font-size 1.35rem
  letter-spacing 0.22em
  text-transform uppercase
  color var(--ttm-gold-2)
  background var(--ribbon-bg)
  border-bottom 2px solid var(--ttm-gold)

.th-icon
  font-size 1rem
  letter-spacing 0

.feature-desc
  flex 1
  margin 0
  padding 0.8rem 1rem 0.4rem
  font-size 0.9rem
  line-height 1.55
  text-align center
  color var(--color-text-secondary)

.feature-go
  padding 0.2rem 1rem 0.7rem
  text-align center
  font-family var(--font-heading)
  font-weight 700
  font-size 0.95rem
  letter-spacing 0.06em
  color var(--color-muted)
  border-top 1px solid rgba(200, 160, 74, 0.35)
  margin 0 1rem
  padding-top 0.45rem
  transition color 0.15s ease, letter-spacing 0.15s ease

/* ---------- Băng rôn ---------- */
.ribbon-wrap
  display flex
  justify-content center
  margin 2.25rem 0 1rem

.ribbon
  min-width min(420px, 90%)
  font-size clamp(1.05rem, 2vw, 1.5rem)

/* ---------- Bát phái ---------- */
.sects
  display grid
  grid-template-columns repeat(8, minmax(0, 1fr))
  gap 0.75rem

.sect
  display flex
  flex-direction column
  align-items center
  gap 0.35rem
  padding 0.9rem 0.3rem 0.7rem
  background var(--color-surface)
  border 1px solid var(--frame-line)
  box-shadow var(--shadow-sm)

.ic
  width 3rem
  height 3rem
  border-radius 50%
  border 2.5px solid var(--c)
  object-fit cover
  background #fff

.ic-text
  display grid
  place-items center
  font-size 0.8rem
  font-weight 700
  color var(--c)

.sect-name
  font-size 0.82rem
  font-weight 700
  text-align center

.sect-tag
  font-family var(--font-heading)
  font-size 0.95rem
  font-weight 700
  letter-spacing 0.12em
  color var(--c)

.legend
  display flex
  justify-content center
  flex-wrap wrap
  gap 0.5rem 1.6rem
  margin-top 0.5rem
  font-family var(--font-heading)
  font-weight 700
  font-size 1rem
  letter-spacing 0.05em
  color var(--color-muted)

/* ---------- Tablet ---------- */
@media (max-width: 1023px)
  .features
    grid-template-columns repeat(2, minmax(0, 1fr))

  .sects
    grid-template-columns repeat(4, minmax(0, 1fr))

/* ---------- Điện thoại ---------- */
@media (max-width: 639px)
  .home
    padding 2rem 1rem 2.5rem

  .top
    grid-template-columns 1fr
    justify-items center
    text-align center
    gap 0.75rem

  .brand
    order -1

  .side,
  .side.r
    width 100%
    text-align center

    .l1
      white-space normal

  .features
    grid-template-columns 1fr

  .rule
    letter-spacing 0.16em
</style>
