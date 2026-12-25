<template lang="pug">
header.navbar-header(
  :class="themeStore.theme === 'light' ? 'nav-light' : 'nav-dark'"
)
  //- Left Section: Menu Toggle + Brand Logo
  .nav-left
    button.menu-btn(
      @click="$emit('toggleMenu')"
      title="Mở Bảng Chức Năng Tiên Môn"
    )
      span.menu-icon ☰
      span.menu-text Bảng Chức Năng

    RouterLink.brand-link(to="/")
      .brand-text
        h1.brand-title THIÊN THƯ MÔN
        span.brand-subtitle QUẢN TRỊ TIÊN MÔN

  //- Logo không nền ở giữa, như đầu poster. Trang chủ đã có logo lớn nên không lặp lại ở đây.
  RouterLink.brand-center(v-if="route.path !== '/'" to="/" title="Trang chủ")
    img.brand-logo(src="/assets/img/logo-nobg-256.webp" alt="Thiên Thư Môn" width="68" height="68")

  //- Right Section: Server Time & Discord User Login
  .nav-right
    .server-time
      span.time-label Ấn Định Khắc
      span.time-value {{ currentTime }}

    button.theme-toggle-btn(
      @click="themeStore.toggleTheme()"
      :title="themeStore.theme === 'dark' ? 'Chuyển sang Giao diện Sáng (Thanh Vân)' : 'Chuyển sang Giao diện Tối (Huyền Dạ)'"
    )
      span.theme-icon {{ themeStore.theme === 'dark' ? '☀️' : '🌙' }}
      span.theme-label {{ themeStore.theme === 'dark' ? 'Dạ Cảnh' : 'Bạch Nhật' }}

    .user-section(v-if="authStore.isAuthenticated" ref="userMenuRef")
      button.user-btn(@click.stop="isUserMenuOpen = !isUserMenuOpen")
        img.user-avatar(
          :src="authStore.user?.avatar"
          :alt="authStore.user?.username"
        )
        .user-info
          .user-header-row
            span.user-name {{ authStore.user?.nickname || authStore.user?.globalName || authStore.user?.username }}
            span.role-badge(
              :class="userRoleClass"
              :title="'Chức Vị: ' + userPrimaryRole"
            ) {{ userRoleBadgeText }}
          span.user-class(:style="{ color: userClassInfo.hex }")
            img.class-icon(v-if="userClassInfo.icon" :src="userClassInfo.icon")
            span {{ authStore.user?.className || 'Bang Chúng' }}
        span.arrow-down ▼

      Transition(name="dropdown")
        .user-dropdown(v-if="isUserMenuOpen")
          .dropdown-header
            .flex-row-between
              span.label-sub Biệt Danh Xuất Trận:
              span.role-badge(:class="userRoleClass") {{ userPrimaryRole }}
            span.user-name-highlight {{ authStore.user?.nickname || authStore.user?.username }}
            .flex-row-class
              span.label-sub Môn Phái:
              span.class-pill(
                :style="{ backgroundColor: `${userClassInfo.hex}20`, borderColor: `${userClassInfo.hex}50`, color: userClassInfo.hex }"
              )
                img.class-icon(v-if="userClassInfo.icon" :src="userClassInfo.icon")
                span {{ authStore.user?.className || 'Bang Chúng' }}

          RouterLink.dropdown-link(
            to="/profile"
            @click="isUserMenuOpen = false"
          )
            span 👤 Tiên Môn Hồ Sơ
            span ➔

          button.dropdown-link(
            @click="themeStore.toggleTheme()"
          )
            .flex-row-gap
              span {{ themeStore.theme === 'dark' ? '☀️' : '🌙' }}
              span Chế Độ: {{ themeStore.theme === 'dark' ? 'Sáng (Thanh Vân)' : 'Tối (Huyền Dạ)' }}
            span.theme-status-tag(
              :class="themeStore.theme === 'dark' ? 'tag-dark' : 'tag-light'"
            ) {{ themeStore.theme === 'dark' ? 'Tối' : 'Sáng' }}

          button.dropdown-link.logout-btn(
            @click="authStore.logout(); isUserMenuOpen = false;"
          )
            span Đăng Xuất
            span ➔

    button.login-btn(
      v-else
      @click="authStore.loginWithDiscord()"
    )
      span 👾
      span.btn-text Quy Nhập Discord
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';
import { getClassInfo } from '../../theme/classColors';

defineEmits(['toggleMenu']);
const route = useRoute();
const authStore = useAuthStore();
const themeStore = useThemeStore();

const userClassInfo = computed(() => getClassInfo(authStore.user?.className || ''));

const userPrimaryRole = computed(() => {
  if (authStore.user?.primaryRole) return authStore.user.primaryRole;
  if (authStore.user?.roles && authStore.user.roles.includes('Đương Gia')) return 'Đương Gia';
  if (authStore.user?.roles && authStore.user.roles.includes('Đường Chủ')) return 'Đường Chủ';
  if (authStore.canEdit) return 'Đương Gia';
  return 'Bang Chúng';
});

const userRoleBadgeText = computed(() => {
  if (userPrimaryRole.value === 'Đương Gia') return '⭐ Đương Gia';
  if (userPrimaryRole.value === 'Đường Chủ') return '👑 Đường Chủ';
  if (userPrimaryRole.value === 'Trí Giả Cơ') return '📖 Trí Giả Cơ';
  return 'Bang Chúng';
});

const userRoleClass = computed(() => {
  if (userPrimaryRole.value === 'Đương Gia') return 'role-duong-gia';
  if (['Đường Chủ', 'Trí Giả Cơ'].includes(userPrimaryRole.value)) return 'role-duong-chu';
  return 'role-bang-chung';
});

const currentTime = ref('');
const isUserMenuOpen = ref(false);
const userMenuRef = ref(null);

let timer = null;
const updateTime = () => {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

const handleOutsideClick = (e) => {
  if (userMenuRef.value && !userMenuRef.value.contains(e.target)) {
    isUserMenuOpen.value = false;
  }
};

onMounted(() => {
  updateTime();
  timer = setInterval(updateTime, 1000);
  authStore.fetchUser();
  window.addEventListener('click', handleOutsideClick);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
  window.removeEventListener('click', handleOutsideClick);
});
</script>

<style lang="stylus" scoped>
/* Đầu trang kiểu poster: trái tiêu đề · giữa logo · phải thời khắc & đệ tử */
.navbar-header
  position relative
  z-index 30
  margin 18px 18px 0
  padding 0.55rem 1.25rem
  display grid
  grid-template-columns 1fr auto 1fr
  align-items center
  gap 1rem
  user-select none
  background var(--color-surface)
  border 1px solid var(--frame-line)
  box-shadow var(--shadow-md)

  &::after
    content ''
    position absolute
    left 0
    right 0
    bottom -6px
    height 2px
    background linear-gradient(90deg, transparent, var(--ttm-gold) 18%, var(--ttm-gold) 82%, transparent)
    pointer-events none

.nav-left
  display flex
  align-items center
  gap 0.9rem
  min-width 0

.menu-btn
  padding 0.45rem 0.9rem
  border-radius var(--radius-sm)
  font-size 0.9rem
  font-weight 700
  letter-spacing 0.08em
  cursor pointer
  display flex
  align-items center
  gap 0.5rem
  font-family var(--font-heading)
  background var(--ribbon-bg)
  color var(--ttm-gold-2)
  border 1px solid var(--ttm-gold)
  box-shadow var(--shadow-sm)
  transition filter 0.2s ease, transform 0.2s ease
  flex-shrink 0

  &:hover
    filter brightness(1.15)
    transform translateY(-1px)

.menu-icon
  font-size 0.95rem

.brand-link
  display flex
  align-items center
  text-decoration none
  min-width 0

.brand-title
  margin 0
  font-family var(--font-heading)
  font-size 1.6rem
  font-weight 700
  letter-spacing 0.06em
  line-height 1.1
  color var(--color-brand)
  white-space nowrap
  border-bottom 2px solid var(--ttm-gold)
  padding-bottom 2px
  display inline-block

  .nav-light &
    color var(--ttm-wine)

.brand-subtitle
  display block
  margin-top 3px
  font-family var(--font-heading)
  font-size 0.85rem
  font-weight 700
  letter-spacing 0.18em
  text-transform uppercase
  color var(--color-text-secondary)

/* Logo giữa — nằm gọn trong thanh */
.brand-center
  grid-column 2
  display block
  line-height 0
  position relative
  z-index 2

.brand-logo
  width 68px
  height 68px
  object-fit contain
  filter drop-shadow(0 6px 12px rgba(110, 15, 34, 0.35))
  transition transform 0.25s ease

  .brand-center:hover &
    transform scale(1.04) rotate(-2deg)

.nav-right
  grid-column 3
  display flex
  align-items center
  justify-content flex-end
  gap 0.75rem
  min-width 0

.server-time
  display none
  flex-direction column
  align-items flex-end
  text-align right

@media (min-width: 1280px)
  .server-time
    display flex

.time-label
  font-family var(--font-heading)
  font-size 0.85rem
  font-weight 700
  letter-spacing 0.14em
  text-transform uppercase
  color var(--color-text-secondary)

.time-value
  font-family var(--font-heading)
  font-size 1.15rem
  font-weight 700
  letter-spacing 0.08em
  color var(--color-brand)

.theme-toggle-btn
  padding 0.4rem 0.8rem
  border-radius var(--radius-sm)
  font-size 0.9rem
  font-weight 700
  letter-spacing 0.05em
  cursor pointer
  display flex
  align-items center
  gap 0.4rem
  font-family var(--font-heading)
  background var(--color-bg-subtle)
  color var(--color-text)
  border 1px solid var(--frame-line)
  transition border-color 0.2s ease, color 0.2s ease

  &:hover
    border-color var(--ttm-gold)
    color var(--color-brand)

.user-section
  position relative

.user-btn
  display flex
  align-items center
  gap 0.5rem
  padding 0.3rem 0.7rem 0.3rem 0.3rem
  border-radius var(--radius-sm)
  cursor pointer
  background var(--color-surface)
  border 1px solid var(--frame-line)
  color var(--color-text)
  transition border-color 0.2s ease

  &:hover
    border-color var(--ttm-gold)

.user-avatar
  width 2rem
  height 2rem
  border-radius 50%
  object-fit cover
  border 2px solid var(--ttm-gold)

.user-info
  text-align left
  display none

@media (min-width: 640px)
  .user-info
    display block

.user-header-row
  display flex
  align-items center
  gap 0.35rem

.user-name
  font-size 0.8rem
  font-weight 700
  max-width 120px
  white-space nowrap
  overflow hidden
  text-overflow ellipsis
  line-height 1.25
  color var(--color-text)

.role-badge
  font-size 0.68rem
  padding 0.05rem 0.35rem
  border-radius var(--radius-xs)
  font-weight 700
  flex-shrink 0
  border 1px solid

  &.role-duong-gia
    background rgba(200, 160, 74, 0.18)
    color #8a5a10
    border-color rgba(200, 160, 74, 0.6)
    .nav-dark &
      color var(--ttm-gold-2)

  &.role-duong-chu
    background rgba(155, 28, 49, 0.12)
    color var(--ttm-crimson)
    border-color rgba(155, 28, 49, 0.4)
    .nav-dark &
      color #f0a0ad
      border-color rgba(240, 160, 173, 0.4)

  &.role-bang-chung
    background var(--color-bg-subtle)
    color var(--color-muted)
    border-color var(--color-border-subtle)

.user-class
  font-size 0.72rem
  font-weight 700
  display flex
  align-items center
  gap 0.25rem
  margin-top 0.1rem

.class-icon
  width 0.8rem
  height 0.8rem
  object-fit contain
  display inline-block

.arrow-down
  font-size 0.65rem
  margin-left 0.2rem
  color var(--color-muted)

.user-dropdown
  position absolute
  right 0
  top 100%
  margin-top 0.5rem
  width 15rem
  padding 0.65rem
  z-index 50
  background var(--color-surface)
  border 1px solid var(--frame-line)
  box-shadow var(--shadow-lg)

  &::after
    content ''
    position absolute
    inset 4px
    border 1px solid var(--frame-line)
    opacity 0.5
    pointer-events none

.dropdown-header
  padding 0.5rem
  border-bottom 1px solid var(--color-border-subtle)
  margin-bottom 0.5rem

.flex-row-between
  display flex
  align-items center
  justify-content space-between

.flex-row-class
  display flex
  align-items center
  gap 0.35rem
  margin-top 0.25rem

.flex-row-gap
  display flex
  align-items center
  gap 0.5rem

.label-sub
  font-size 0.72rem
  color var(--color-muted)

.user-name-highlight
  font-family var(--font-heading)
  font-size 1.05rem
  font-weight 700
  display block
  color var(--color-brand)

.class-pill
  font-size 0.72rem
  font-weight 700
  padding 0.1rem 0.5rem
  border-radius var(--radius-xs)
  border 1px solid
  display flex
  align-items center
  gap 0.25rem

.dropdown-link
  position relative
  z-index 1
  width 100%
  text-align left
  padding 0.5rem 0.65rem
  border-radius var(--radius-xs)
  font-size 0.8rem
  font-weight 600
  font-family var(--font-body)
  display flex
  align-items center
  justify-content space-between
  margin-bottom 0.2rem
  text-decoration none
  background none
  border none
  cursor pointer
  color var(--color-text)
  transition background 0.15s ease, color 0.15s ease

  &:hover
    background var(--color-bg-subtle)
    color var(--color-brand)

.theme-status-tag
  font-size 0.68rem
  padding 0.05rem 0.35rem
  border-radius var(--radius-xs)
  font-weight 700
  border 1px solid var(--frame-line)
  color var(--color-brand)

.logout-btn
  color var(--color-rose-light) !important

  .nav-dark &
    color var(--color-rose-dark) !important

  &:hover
    background rgba(194, 51, 77, 0.1) !important

.login-btn
  background var(--ribbon-bg)
  border 1px solid var(--ttm-gold)
  color var(--ttm-gold-2)
  padding 0.45rem 0.9rem
  border-radius var(--radius-sm)
  font-size 0.9rem
  font-weight 700
  letter-spacing 0.05em
  display flex
  align-items center
  gap 0.5rem
  cursor pointer
  font-family var(--font-heading)
  transition filter 0.2s ease, transform 0.2s ease

  &:hover
    filter brightness(1.15)
    transform translateY(-1px)

/* ---- Tablet ---- */
@media (max-width: 1023px)
  .brand-subtitle
    display none
  .brand-title
    font-size 1.3rem

/* ---- Điện thoại ---- */
@media (max-width: 767px)
  .navbar-header
    margin 0
    padding 0.45rem 0.7rem
    gap 0.4rem
    border-width 0 0 1px
  .menu-text
    display none
  .brand-link
    display none
  .brand-logo
    width 48px
    height 48px
  .theme-toggle-btn
    display none !important
  .arrow-down
    display none
  .nav-right
    gap 0.4rem
  .login-btn .btn-text
    display none

.dropdown-enter-active, .dropdown-leave-active
  transition all 0.15s ease

.dropdown-enter-from, .dropdown-leave-to
  opacity 0
  transform translateY(-6px)
</style>
