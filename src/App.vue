<template lang="pug">
.app-wrapper(
  :class="themeStore.theme === 'light' ? 'light-theme' : 'dark-theme'"
)
  //- Nền giấy poster + ấn logo mờ + khung viền vàng
  .paper-bg(aria-hidden="true")
  img.paper-wm(src="/assets/img/logo-nobg-512.webp" alt="" aria-hidden="true")
  .paper-frame(aria-hidden="true")
    svg.corner(
      v-for="pos in corners" :key="pos" :class="pos"
      viewBox="0 0 150 150" fill="none" stroke="currentColor" stroke-width="2.2"
    )
      path(d="M8 140V30Q8 8 30 8H140")
      path(d="M20 128V38Q20 20 38 20H128" opacity=".6")
      path(d="M34 34c18 0 30 12 30 30M34 34c0 18 12 30 30 30M52 52c10-14 28-14 36-4-10 2-14 8-14 18")
      circle(cx="34" cy="34" r="5" fill="currentColor")
  span.petal.p1(aria-hidden="true")
  span.petal.p2(aria-hidden="true")
  span.petal.p3(aria-hidden="true")
  span.petal.p4(aria-hidden="true")

  Navbar(@toggleMenu="isMenuOpen = !isMenuOpen")
  SidebarDrawer(:isOpen="isMenuOpen" @close="isMenuOpen = false")
  BottomNav(@more="isMenuOpen = true")
  LoginPromptModal

  main.main-content
    router-view(v-slot="{ Component }")
      transition(name="page-fade" mode="out-in")
        component(:is="Component")
</template>

<script setup>
import { ref, onMounted } from 'vue';
import Navbar from './components/common/Navbar.vue';
import SidebarDrawer from './components/common/SidebarDrawer.vue';
import BottomNav from './components/common/BottomNav.vue';
import LoginPromptModal from './components/common/LoginPromptModal.vue';
import { useThemeStore } from './stores/themeStore';

const isMenuOpen = ref(false);
const themeStore = useThemeStore();
const corners = ['tl', 'tr', 'bl', 'br'];

onMounted(() => {
  themeStore.initTheme();
});
</script>

<style lang="stylus">
.app-wrapper
  min-height 100vh
  display flex
  flex-direction column
  font-family var(--font-body)
  position relative
  overflow-x hidden
  color var(--color-text)
  background-color var(--color-bg)
  transition background-color 0.25s ease, color 0.25s ease

/* ---- Nền giấy giống poster ---- */
.paper-bg
  position fixed
  inset 0
  z-index 0
  pointer-events none
  transform translateZ(0)

  .light-theme &
    background radial-gradient(1100px 520px at 50% -40px, #fff6ee, transparent 70%), radial-gradient(800px 500px at 0% 100%, rgba(155, 28, 49, 0.10), transparent 70%), radial-gradient(800px 500px at 100% 100%, rgba(200, 160, 74, 0.16), transparent 70%), linear-gradient(135deg, #f6e4da, #fbf1ea 50%, #f2dccf)

  .dark-theme &
    background radial-gradient(1100px 520px at 50% -40px, rgba(155, 28, 49, 0.28), transparent 70%), radial-gradient(800px 500px at 0% 100%, rgba(110, 15, 34, 0.35), transparent 70%), radial-gradient(800px 500px at 100% 100%, rgba(200, 160, 74, 0.12), transparent 70%), linear-gradient(135deg, #1a0b0e, #140809 50%, #1d0c0f)

.paper-wm
  position fixed
  left 50%
  top 55%
  width min(900px, 110vw)
  height auto
  aspect-ratio 1
  transform translate(-50%, -50%)
  object-fit contain
  pointer-events none
  z-index 0
  opacity 0.06

  .dark-theme &
    opacity 0.05

/* Khung viền vàng kép bao quanh màn hình (desktop) */
.paper-frame
  position fixed
  inset 8px
  z-index 1
  pointer-events none
  border 2px solid var(--ttm-gold)
  color var(--ttm-gold)
  opacity 0.85

  &::after
    content ''
    position absolute
    inset 5px
    border 1px solid rgba(200, 160, 74, 0.5)

  .corner
    position absolute
    width 92px
    height 92px

    &.tl
      left -2px
      top -2px
    &.tr
      right -2px
      top -2px
      transform scaleX(-1)
    &.bl
      left -2px
      bottom -2px
      transform scaleY(-1)
    &.br
      right -2px
      bottom -2px
      transform scale(-1, -1)

.petal
  position fixed
  z-index 1
  width 22px
  height 17px
  pointer-events none
  border-radius 80% 0 80% 0
  background radial-gradient(circle at 30% 30%, #fff, #f6c9cf 60%, #e58fa0)
  opacity 0.75

  .dark-theme &
    opacity 0.35

.p1
  left 9%
  top 110px
  transform rotate(20deg)
.p2
  right 12%
  top 150px
  transform rotate(60deg)
.p3
  left 4%
  bottom 18%
  transform rotate(40deg)
  width 16px
  height 12px
.p4
  right 5%
  bottom 24%
  transform rotate(-50deg)

.main-content
  position relative
  z-index 10
  flex 1
  display flex
  flex-direction column
  padding 0 14px 18px

@media (max-width: 767px)
  .paper-frame,
  .petal
    display none

  .main-content
    padding 0 0 calc(60px + env(safe-area-inset-bottom))

.page-fade-enter-active,
.page-fade-leave-active
  transition opacity 0.18s ease, transform 0.18s ease

.page-fade-enter-from
  opacity 0
  transform translateY(4px)

.page-fade-leave-to
  opacity 0
  transform translateY(-4px)
</style>
