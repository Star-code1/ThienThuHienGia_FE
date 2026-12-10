<template lang="pug">
.home
  //- ===== GIỚI THIỆU BANG =====
  section.hero
    img.hero-logo(
      src="/assets/img/logo-nobg-512.webp"
      alt="Thiên Thư Môn"
      width="300" height="300"
      fetchpriority="high"
    )
    .hero-text
      span.eyebrow Bang hội Nghịch Thủy Hàn
      h1.hero-title Thiên Thư Môn
      p.hero-lede
        | Nơi đệ tử bát phái tụ về một mái môn: cùng luyện công, kề vai trên chiến trường
        | và vui vầy mỗi ngày. Vào môn là huynh đệ, ra trận là một khối.
      .hero-stats
        .stat
          b {{ authStore.guildMemberCount || '—' }}
          span Đệ tử
        .stat
          b {{ CLASS_LIST.length }}
          span Võ phái
      .actions
        a.btn.btn-main(href="#ve-mon") 🏯 Tìm hiểu môn phái
        RouterLink.btn.btn-ghost(to="/roster") 👥 Môn sinh

  //- ===== VỀ THIÊN THƯ MÔN =====
  .ttm-rule.rule(id="ve-mon") VỀ THIÊN THƯ MÔN
  .pillars
    article.pillar(v-for="p in pillars" :key="p.title")
      .th
        span.th-icon {{ p.icon }}
        | {{ p.title }}
      p.pillar-desc {{ p.desc }}

  //- ===== BÁT ĐẠI VÕ PHÁI =====
  .ribbon-wrap
    .ttm-ribbon.ribbon BÁT ĐẠI VÕ PHÁI

  .sects
    .sect(v-for="c in CLASS_LIST" :key="c.name" :style="{ '--c': c.hex }")
      img.ic(v-if="c.icon" :src="c.icon" :alt="c.name" loading="lazy")
      span.ic.ic-text(v-else) {{ c.short }}
      span.sect-name {{ c.name }}

  //- ===== LỐI VÀO CHO ĐỆ TỬ =====
  .ttm-rule.rule THIÊN THƯ QUYẾT BẢNG
  .features
    RouterLink.feature(v-for="f in features" :key="f.to" :to="f.to")
      span.feature-icon {{ f.icon }}
      span.feature-body
        span.feature-title {{ f.title }}
        span.feature-desc {{ f.desc }}
      span.feature-go ➔

  .ttm-rule.rule.foot THIÊN THƯ NHẤT QUYỂN · VẠN CỔ TRƯỜNG TỒN
</template>

<script setup>
import { onMounted } from 'vue';
import { CLASS_LIST } from '../theme/classColors';
import { useAuthStore } from '../stores/authStore';

const authStore = useAuthStore();

// Nội dung giới thiệu bang — sửa chữ tại đây
const pillars = [
  { icon: '🤝', title: 'Đồng Môn', desc: 'Một nhà trên Discord: chào đón tân đệ tử, hỗ trợ nhau luyện công, chuyện trò mỗi ngày cùng Hiền Giả.' },
  { icon: '⚔️', title: 'Chinh Chiến', desc: 'Bang chiến và scrim hằng tuần, đội hình phân công rõ ràng, đánh xong cùng xem lại để tiến bộ.' },
  { icon: '🎲', title: 'Tiêu Dao', desc: 'Ngoài chiến trường có bầu cua, xì dách, nối từ, tu vi, linh thú và cả chuyện kết đạo lữ.' },
];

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

/* ---------- Banner giới thiệu ---------- */
.hero
  display grid
  grid-template-columns auto minmax(0, 1fr)
  align-items center
  gap 3rem

.hero-logo
  width clamp(200px, 26vw, 340px)
  height auto
  aspect-ratio 1
  object-fit contain
  filter drop-shadow(0 10px 18px rgba(110, 15, 34, 0.35))

.eyebrow
  font-family var(--font-heading)
  font-weight 700
  font-size 1rem
  letter-spacing 0.28em
  text-transform uppercase
  color var(--color-text-secondary)

.hero-title
  display inline-block
  margin 0.2rem 0 0.6rem
  padding-bottom 4px
  font-family var(--font-heading)
  font-size clamp(2.2rem, 5vw, 3.8rem)
  font-weight 700
  line-height 1.1
  letter-spacing 0.05em
  text-transform uppercase
  color var(--color-brand)
  border-bottom 2px solid var(--ttm-gold)

.hero-lede
  max-width 38rem
  margin 0
  font-size 1.05rem
  line-height 1.75
  color var(--color-text-secondary)

.hero-stats
  display flex
  flex-wrap wrap
  gap 2.25rem
  margin 1.1rem 0 0.2rem

.stat
  display flex
  flex-direction column

  b
    font-family var(--font-heading)
    font-size 2rem
    line-height 1.1
    font-variant-numeric lining-nums
    color var(--color-brand)

  span
    font-family var(--font-heading)
    font-weight 700
    letter-spacing 0.14em
    text-transform uppercase
    color var(--color-muted)

.actions
  display flex
  flex-wrap wrap
  gap 0.75rem
  margin-top 1.1rem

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

/* ---------- Ba trụ cột của môn ---------- */
.pillars
  display grid
  grid-template-columns repeat(3, minmax(0, 1fr))
  gap 1.1rem

.pillar
  background var(--color-surface)
  border 1px solid var(--frame-line)
  box-shadow var(--shadow-md)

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

.pillar-desc
  margin 0
  padding 1rem 1.2rem 1.2rem
  font-size 0.95rem
  line-height 1.7
  text-align center
  color var(--color-text-secondary)

/* ---------- Lối vào cho đệ tử: hàng gọn ---------- */
.features
  display grid
  grid-template-columns repeat(3, minmax(0, 1fr))
  gap 0.9rem

.feature
  display flex
  align-items center
  gap 0.8rem
  padding 0.8rem 1rem
  background var(--color-surface)
  border 1px solid var(--frame-line)
  border-left 4px solid var(--ttm-gold)
  box-shadow var(--shadow-sm)
  text-decoration none
  color inherit
  transition transform 0.15s ease, box-shadow 0.15s ease

  &:hover
    transform translateY(-2px)
    box-shadow var(--shadow-lg)

    .feature-go
      color var(--color-brand)

.feature-icon
  font-size 1.5rem

.feature-body
  flex 1
  min-width 0
  display flex
  flex-direction column

.feature-title
  font-family var(--font-heading)
  font-weight 700
  font-size 1.15rem
  letter-spacing 0.12em
  text-transform uppercase
  color var(--color-brand)

.feature-desc
  font-size 0.82rem
  line-height 1.5
  color var(--color-text-secondary)

.feature-go
  color var(--color-muted)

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

/* ---------- Tablet ---------- */
@media (max-width: 1023px)
  .features
    grid-template-columns repeat(2, minmax(0, 1fr))

  .pillars
    grid-template-columns 1fr

  .sects
    grid-template-columns repeat(4, minmax(0, 1fr))

/* ---------- Điện thoại ---------- */
@media (max-width: 639px)
  .home
    padding 2rem 1rem 2.5rem

  .hero
    grid-template-columns 1fr
    justify-items center
    text-align center
    gap 1rem

  .hero-stats,
  .actions
    justify-content center

  .features
    grid-template-columns 1fr

  .rule
    letter-spacing 0.16em
</style>
