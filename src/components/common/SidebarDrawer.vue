<template lang="pug">
Teleport(to="body")
  //- Backdrop Overlay
  Transition(name="fade")
    .backdrop-overlay(
      v-if="isOpen"
      @click="$emit('close')"
    )

  //- Slide-out Drawer Box
  Transition(:name="drawerPosition === 'left' ? 'slide-left' : 'slide-right'")
    .drawer-box(
      v-if="isOpen"
      :class="[drawerPosition === 'left' ? 'pos-left' : 'pos-right', themeStore.theme === 'light' ? 'drawer-light' : 'drawer-dark']"
    )
      //- Header Menu
      .drawer-header
        .brand-group
          img.brand-logo(src="/assets/img/logo-nobg-96.webp" alt="Thiên Thư Môn" width="52" height="52")
          .brand-info
            h2.brand-title THIÊN THƯ MÔN
            span.brand-subtitle THIÊN THƯ QUYẾT BẢNG

        button.close-btn(
          @click="$emit('close')"
          title="Đóng Menu"
        ) ✕

      //- Position & Theme Settings Bar
      .settings-bar
        .setting-row
          span.setting-label Vị trí Bảng:
          .btn-group-sm
            button.setting-btn(
              @click="setDrawerPosition('left')"
              :class="drawerPosition === 'left' ? 'btn-active' : 'btn-inactive'"
            ) ⬅️ Trái
            button.setting-btn(
              @click="setDrawerPosition('right')"
              :class="drawerPosition === 'right' ? 'btn-active' : 'btn-inactive'"
            ) Phải ➡️

        .setting-row.setting-border-top
          span.setting-label Giao Diện:
          .btn-group-sm
            button.setting-btn(
              @click="themeStore.setTheme('dark')"
              :class="themeStore.theme === 'dark' ? 'btn-dark-active' : 'btn-inactive'"
            ) 🌙 Tối (Dạ)
            button.setting-btn(
              @click="themeStore.setTheme('light')"
              :class="themeStore.theme === 'light' ? 'btn-light-active' : 'btn-inactive'"
            ) ☀️ Sáng (Nhật)

      //- Menu Links
      nav.drawer-nav
        RouterLink.nav-link-card(
          v-for="item in menuItems"
          :key="item.path"
          :to="item.path"
          @click="$emit('close')"
          :class="[isActive(item.path) ? 'link-active' : 'link-inactive']"
        )
          span.active-indicator(v-if="isActive(item.path)")
          span.link-icon {{ item.icon }}

          .link-content
            .link-title-row
              span.link-title {{ item.name }}
              span.item-badge(v-if="item.badge") {{ item.badge }}
            span.link-desc {{ item.desc }}

      //- Footer Drawer Auth / User Profile
      .drawer-footer
        .user-card(v-if="authStore.isAuthenticated")
          .user-main-row
            .user-avatar-group
              img.avatar-img(
                :src="authStore.user?.avatar"
                :alt="authStore.user?.username"
              )
              .user-details
                span.user-name {{ authStore.user?.nickname || authStore.user?.username }}
                span.user-class {{ authStore.user?.className || 'Bang Chúng' }}

            RouterLink.profile-btn(
              to="/profile"
              @click="$emit('close')"
            ) Hồ Sơ

          .user-sub-row
            span.sub-label Chức Vị Thẩm Quyền:
            span.role-value(
              :class="{ 'role-duong-gia': userRole === 'Đương Gia', 'role-duong-chu': ['Đường Chủ', 'Trí Giả Cơ'].includes(userRole) }"
            ) {{ userRole }}

        button.discord-login-btn(
          v-else
          @click="authStore.loginWithDiscord()"
        )
          span 👾
          span Quy Nhập Discord
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';

const props = defineProps({
  isOpen: { type: Boolean, default: false }
});

defineEmits(['close']);

const route = useRoute();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const drawerPosition = ref(localStorage.getItem('ttm_drawer_pos') || 'left');

const setDrawerPosition = (pos) => {
  drawerPosition.value = pos;
  localStorage.setItem('ttm_drawer_pos', pos);
};

const userRole = computed(() => {
  return authStore.user?.primaryRole || (authStore.canEdit ? 'Đương Gia' : 'Bang Chúng');
});

const menuItems = [
  {
    name: 'Trang Chủ',
    path: '/',
    icon: '🏠',
    desc: 'Tổng quan môn phái',
    badge: null
  },
  {
    name: 'Tiên Môn Hồ Sơ',
    path: '/profile',
    icon: '👤',
    desc: 'Thông tin đệ tử & Võ phái',
    badge: null
  },
  {
    name: 'Thiên Thư Trận Phái',
    path: '/lineup',
    icon: '📜',
    desc: 'Ma trận xếp đội hình tác chiến',
    badge: 'HOT'
  },
  {
    name: 'Bản Đồ Chiến Thuật',
    path: '/tactical-map',
    icon: '🗺️',
    desc: 'Bản đồ tác chiến bang chiến tương tác',
    badge: 'MỚI'
  },
  {
    name: 'Công Thành Chiến Kỳ',
    path: '/schedule',
    icon: '⚔️',
    desc: 'Thời gian ấn định xuất trận',
    badge: null
  },
  {
    name: 'Dữ Liệu Trận Đấu',
    path: '/match-analysis',
    icon: '📊',
    desc: 'Lưu trữ hình ảnh & rút kinh nghiệm sai sót',
    badge: 'MỚI'
  },
  {
    name: 'Trị Bang Hiền Giả',
    path: '/roster',
    icon: '👥',
    desc: 'Ghi danh võ phái đệ tử',
    badge: null
  },
  {
    name: 'Uy Danh Thống Kê',
    path: '/stats',
    icon: '📊',
    desc: 'Bảng phong thần vắng mặt & hiệu suất',
    badge: 'MỚI'
  }
];

const isActive = (path) => {
  if (path === '/') return route.path === '/';
  return route.path.startsWith(path);
};
</script>

<style lang="stylus" scoped>
.backdrop-overlay
  position fixed
  inset 0
  z-index 50
  background rgba(43, 18, 22, 0.5)
  backdrop-filter blur(3px)

.drawer-box
  position fixed
  top 0
  bottom 0
  z-index 50
  width 20rem
  max-width 88vw
  display flex
  flex-direction column
  user-select none
  font-family var(--font-body)
  color var(--color-text)
  box-shadow var(--shadow-modal)

  &.drawer-light
    background radial-gradient(500px 300px at 50% -60px, #fff6ee, transparent 70%), linear-gradient(160deg, #f6e4da, #fbf1ea 55%, #f2dccf)

  &.drawer-dark
    background radial-gradient(500px 300px at 50% -60px, rgba(155, 28, 49, 0.3), transparent 70%), linear-gradient(160deg, #1a0b0e, #140809 55%, #1d0c0f)

  &.pos-left
    left 0
    border-right 3px double var(--ttm-gold)

  &.pos-right
    right 0
    border-left 3px double var(--ttm-gold)

/* Đầu: logo + tên môn, như poster */
.drawer-header
  padding 1rem 1.1rem 0.9rem
  display flex
  align-items center
  justify-content space-between
  border-bottom 2px solid var(--ttm-gold)
  background var(--ribbon-bg)

.brand-group
  display flex
  align-items center
  gap 0.6rem

.brand-logo
  width 48px
  height 48px
  flex-shrink 0
  object-fit contain
  filter drop-shadow(0 3px 6px rgba(0, 0, 0, 0.35))

.brand-title
  margin 0
  font-family var(--font-heading)
  font-size 1.2rem
  font-weight 700
  letter-spacing 0.06em
  white-space nowrap
  color var(--ttm-gold-2)

.brand-subtitle
  display block
  font-family var(--font-heading)
  font-size 0.68rem
  font-weight 700
  letter-spacing 0.12em
  white-space nowrap
  text-transform uppercase
  color #f1c9cf

.close-btn
  width 2rem
  height 2rem
  display flex
  align-items center
  justify-content center
  cursor pointer
  border-radius var(--radius-xs)
  background transparent
  border 1px solid rgba(240, 213, 138, 0.55)
  color var(--ttm-gold-2)
  transition background 0.2s ease

  &:hover
    background rgba(240, 213, 138, 0.15)

.settings-bar
  padding 0.6rem 1.1rem
  display flex
  flex-direction column
  gap 0.45rem
  font-size 0.75rem
  border-bottom 1px solid var(--frame-line)

.setting-row
  display flex
  align-items center
  justify-content space-between

  &.setting-border-top
    padding-top 0.45rem
    border-top 1px dashed var(--frame-line)

.setting-label
  font-family var(--font-heading)
  font-size 0.9rem
  font-weight 700
  letter-spacing 0.05em
  color var(--color-text-secondary)

.btn-group-sm
  display flex
  padding 2px
  border 1px solid var(--frame-line)
  background var(--color-surface)
  border-radius var(--radius-sm)

.setting-btn
  padding 0.15rem 0.5rem
  font-size 0.72rem
  font-weight 600
  font-family var(--font-body)
  border-radius var(--radius-xs)
  border none
  cursor pointer
  transition all 0.15s ease

  &.btn-active,
  &.btn-dark-active,
  &.btn-light-active
    background var(--ribbon-bg)
    color var(--ttm-gold-2)

  &.btn-inactive
    background transparent
    color var(--color-muted)

    &:hover
      color var(--color-brand)

/* Danh mục */
.drawer-nav
  padding 0.9rem 1rem
  display flex
  flex-direction column
  gap 0.45rem
  overflow-y auto
  flex 1

.nav-link-card
  position relative
  display flex
  align-items center
  gap 0.8rem
  padding 0.6rem 0.85rem
  border 1px solid var(--frame-line)
  border-radius var(--radius-xs)
  text-decoration none
  background var(--color-surface)
  color var(--color-text)
  transition border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease
  overflow hidden

  &.link-inactive:hover
    border-color var(--ttm-gold)
    transform translateX(2px)
    box-shadow var(--shadow-sm)

  &.link-active
    background var(--ribbon-bg)
    border-color var(--ttm-gold)
    color var(--ttm-gold-2)
    box-shadow var(--shadow-md)

    .link-desc
      color #f1c9cf

.active-indicator
  position absolute
  left 0
  top 0
  bottom 0
  width 4px
  background var(--ttm-gold)

.link-icon
  font-size 1.2rem
  flex-shrink 0

.link-content
  flex 1
  min-width 0

.link-title-row
  display flex
  align-items center
  justify-content space-between
  gap 0.4rem

.link-title
  font-family var(--font-heading)
  font-weight 700
  font-size 1.05rem
  letter-spacing 0.03em

.item-badge
  font-size 0.62rem
  padding 0.05rem 0.4rem
  border-radius var(--radius-xs)
  font-weight 700
  letter-spacing 0.08em
  text-transform uppercase
  background rgba(200, 160, 74, 0.18)
  color #8a5a10
  border 1px solid rgba(200, 160, 74, 0.55)

  .drawer-dark &,
  .link-active &
    color var(--ttm-gold-2)

.link-desc
  display block
  margin-top 0.1rem
  font-size 0.72rem
  font-style italic
  color var(--color-muted)
  white-space nowrap
  overflow hidden
  text-overflow ellipsis

/* Chân */
.drawer-footer
  padding 0.9rem 1rem
  border-top 2px solid var(--ttm-gold)

.user-card
  padding 0.7rem
  border 1px solid var(--frame-line)
  background var(--color-surface)

.user-main-row
  display flex
  align-items center
  justify-content space-between

.user-avatar-group
  display flex
  align-items center
  gap 0.6rem

.avatar-img
  width 2.3rem
  height 2.3rem
  border-radius 50%
  object-fit cover
  border 2px solid var(--ttm-gold)

.user-name
  display block
  max-width 130px
  font-size 0.8rem
  font-weight 700
  white-space nowrap
  overflow hidden
  text-overflow ellipsis
  color var(--color-text)

.user-class
  display block
  font-size 0.72rem
  font-weight 600
  color var(--color-muted)

.profile-btn
  padding 0.25rem 0.65rem
  font-family var(--font-heading)
  font-size 0.85rem
  font-weight 700
  letter-spacing 0.05em
  text-decoration none
  border-radius var(--radius-xs)
  background var(--ribbon-bg)
  color var(--ttm-gold-2)
  border 1px solid var(--ttm-gold)

  &:hover
    filter brightness(1.15)

.user-sub-row
  display flex
  align-items center
  justify-content space-between
  font-size 0.72rem
  padding-top 0.45rem
  margin-top 0.45rem
  border-top 1px dashed var(--frame-line)

.sub-label
  color var(--color-muted)

.role-value
  font-weight 700
  color var(--color-text-secondary)

  &.role-duong-gia,
  &.role-duong-chu
    color var(--color-brand)

.discord-login-btn
  width 100%
  padding 0.65rem
  background var(--ribbon-bg)
  color var(--ttm-gold-2)
  font-family var(--font-heading)
  font-weight 700
  font-size 1rem
  letter-spacing 0.06em
  border 1px solid var(--ttm-gold)
  border-radius var(--radius-sm)
  cursor pointer
  display flex
  align-items center
  justify-content center
  gap 0.5rem

  &:hover
    filter brightness(1.15)

.fade-enter-active, .fade-leave-active
  transition opacity 0.2s ease
.fade-enter-from, .fade-leave-to
  opacity 0

.slide-left-enter-active, .slide-left-leave-active
  transition transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)
.slide-left-enter-from, .slide-left-leave-to
  transform translateX(-100%)

.slide-right-enter-active, .slide-right-leave-active
  transition transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)
.slide-right-enter-from, .slide-right-leave-to
  transform translateX(100%)
</style>
