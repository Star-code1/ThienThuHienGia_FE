<template lang="pug">
.tactical-division-box(
  :data-focus-key="`div:${division.id}`"
  :class="[themeStore.theme === 'light' ? 'div-light' : 'div-dark', { 'is-collapsed': division.isCollapsed }]"
)
  //- Division Header Bar
  .division-bar
    //- Left: Collapse toggle button
    .bar-left
      button.btn-collapse-toggle(
        @click="$emit('toggleCollapse')"
        :title="division.isCollapsed ? 'Mở rộng Đoàn' : 'Thu gọn Đoàn'"
      )
        span.toggle-symbol {{ division.isCollapsed ? '➕' : '➖' }}

    //- Center: Division Title
    .bar-center
      template(v-if="!isEditMode")
        h2.division-title {{ division.divisionName }}
        span.division-leader(v-if="division.leaderName") ✦ {{ division.leaderName }}
      template(v-else)
        input.division-title-input(
          v-model="division.divisionName"
          placeholder="Tên Đoàn..."
        )
        input.division-leader-input(
          v-model="leaderText"
          :list="`leader-opts-${division.id || divisionIndex}`"
          maxlength="60"
          placeholder="Trưởng đoàn..."
          title="Chọn từ thành viên trong Đoàn hoặc nhập tên"
          @change="commitLeader"
        )
        datalist(:id="`leader-opts-${division.id || divisionIndex}`")
          option(v-for="m in members" :key="m.userId" :value="m.displayName")

    //- Right: Actions (+ Team, Ghi chú Toàn Đoàn)
    .bar-right
      button.btn-bar-action.btn-add-team(
        v-if="isEditMode"
        @click="$emit('addTeam')"
        title="Thêm 1 Team mới vào Đoàn này"
      )
        span ➕ Team

      button.btn-bar-action.btn-delete-division(
        v-if="isEditMode"
        type="button"
        @click.stop="handleDeleteDivision"
        title="Xoá cả Đoàn này (thành viên về danh sách chờ)"
      )
        span 🗑 Xoá Đoàn

      button.btn-bar-action.btn-div-note(
        type="button"
        @click.stop="$emit('openDivisionNote', divisionIndex)"
        :title="division.note ? `Ghi chú Đoàn: ${division.note}` : 'Ghi chú cho toàn đoàn'"
        :class="{ 'has-note': !!division.note }"
      )
        span.note-icon 📝
        span.note-text Ghi chú
        span.note-dot(v-if="division.note")

  //- Teams Grid (Khi không bị thu gọn)
  .division-teams-grid(v-show="!division.isCollapsed")
    TacticalGroupCard(
      v-for="(team, tIdx) in division.teams"
      :key="team.id || tIdx"
      :divisionIndex="divisionIndex"
      :teamIndex="tIdx"
      :team="team"
      :isEditMode="isEditMode"
      @toggleCheck="(sIdx) => $emit('toggleCheck', { tIdx, sIdx })"
      @removeSlot="(sIdx) => $emit('removeSlot', { tIdx, sIdx })"
      @clickSlot="(sIdx) => $emit('clickSlot', { tIdx, sIdx })"
      @openNote="(payload) => $emit('openNote', { dIdx: divisionIndex, ...payload })"
      @openTeamNote="(payload) => $emit('openTeamNote', { dIdx: divisionIndex, ...payload })"
      @openSkillAssign="(sIdx) => $emit('openSkillAssign', { tIdx, sIdx })"
      @deleteTeam="() => $emit('removeTeam', tIdx)"
    )
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import TacticalGroupCard from './TacticalGroupCard.vue';
import { useThemeStore } from '../../stores/themeStore';
import { useLineupStore } from '../../stores/lineupStore';
import { divisionMembers, resolveLeader } from '../../utils/divisionLeader';
import Swal from 'sweetalert2';

const props = defineProps({
  divisionIndex: { type: Number, required: true },
  division: { type: Object, required: true },
  isEditMode: { type: Boolean, default: false },
});

const emit = defineEmits([
  'toggleCollapse',
  'toggleCheck',
  'removeSlot',
  'clickSlot',
  'openSkillAssign',
  'addTeam',
  'removeTeam',
  'deleteDivision',
  'openDivisionNote',
  'openTeamNote',
  'openNote',
]);

const themeStore = useThemeStore();
const store = useLineupStore();

// Trưởng đoàn: chọn từ thành viên trong Đoàn hoặc nhập tên
const leaderText = ref(props.division.leaderName || '');
watch(() => props.division.leaderName, (v) => { leaderText.value = v || ''; });
const members = computed(() => divisionMembers(props.division));
const commitLeader = () => {
  const { userId, name } = resolveLeader(props.division, leaderText.value);
  leaderText.value = name;
  store.setDivisionLeader(props.divisionIndex, { userId, name });
};

const handleDeleteDivision = async () => {
  const result = await Swal.fire({
    title: 'Xoá Đoàn này?',
    text: `Bạn có chắc muốn xoá toàn bộ "${props.division.divisionName}"? Các thành viên sẽ được trả về danh sách chờ.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Xoá Đoàn',
    cancelButtonText: 'Huỷ',
    confirmButtonColor: '#ef4444',
  });

  if (result.isConfirmed) {
    emit('deleteDivision', props.divisionIndex);
  }
};
</script>

<style lang="stylus" scoped>
.tactical-division-box
  display flex
  flex-direction column
  gap 0.5rem
  margin-bottom 1.25rem

.division-bar
  display flex
  align-items center
  justify-content space-between
  padding 0.5rem 1rem
  border-radius var(--radius-md, 12px)
  border 1px solid
  box-shadow var(--shadow-sm)
  transition all 0.2s ease

  .div-light &
    background var(--color-bg-subtle)
    border-color var(--color-border)

  .div-dark &
    background #321e21
    border-color #3b2327

.bar-left
  display flex
  align-items center
  flex: 1

.btn-collapse-toggle
  background transparent
  border 1px solid var(--color-border)
  border-radius var(--radius-sm, 8px)
  width 28px
  height 28px
  display flex
  align-items center
  justify-content center
  font-size 0.75rem
  cursor pointer
  color inherit
  transition all 0.2s ease

  &:hover
    border-color var(--color-brand)
    background rgba(59, 130, 246, 0.1)

.bar-center
  flex: 2
  text-align center

.division-title
  font-family var(--font-heading)
  font-size 1.15rem
  font-weight 800
  letter-spacing 0.03em
  margin 0

  .div-light &
    color var(--color-text)

  .div-dark &
    color #f8fafc

.division-leader
  margin-left 0.6rem
  font-size 0.8rem
  font-weight 700
  color var(--color-brand)

.division-leader-input
  margin-left 0.5rem
  width 11rem
  padding 0.3rem 0.6rem
  border-radius 8px
  border 1px solid var(--color-border)
  background transparent
  color inherit
  font-size 0.78rem

.division-title-input
  font-family var(--font-heading)
  font-size 1.1rem
  font-weight 800
  text-align center
  padding 0.25rem 0.65rem
  border-radius var(--radius-sm, 8px)
  border 1px solid var(--color-brand)
  outline none
  background var(--color-surface)
  color inherit

.bar-right
  flex: 1
  display flex
  align-items center
  justify-content flex-end
  gap 0.4rem

.btn-bar-action
  padding 0.35rem 0.65rem
  border-radius var(--radius-sm, 8px)
  font-size 0.75rem
  font-weight 600
  font-family var(--font-body)
  border 1px solid
  cursor pointer
  transition all 0.2s ease
  display flex
  align-items center
  gap 0.25rem

  &.btn-add-team
    background var(--color-brand-subtle)
    border-color #bfdbfe
    color var(--color-brand)
    .div-dark &
      background rgba(37, 99, 235, 0.2)
      border-color rgba(59, 130, 246, 0.4)
      color var(--color-brand)
    &:hover
      background var(--color-brand)
      color #ffffff

  &.btn-delete-division
    background rgba(239, 68, 68, 0.1)
    border-color rgba(239, 68, 68, 0.35)
    color #dc2626
    &:hover
      background #ef4444
      color #ffffff

  &.btn-div-note
    background rgba(245, 158, 11, 0.12)
    border-color rgba(245, 158, 11, 0.35)
    color #9b1c31
    .div-dark &
      background rgba(245, 158, 11, 0.18)
      border-color rgba(245, 158, 11, 0.45)
      color #fbbf24
    &:hover
      background rgba(245, 158, 11, 0.28)
      border-color #f59e0b
      color #f59e0b

    &.has-note
      border-color #f59e0b
      box-shadow 0 0 8px rgba(245, 158, 11, 0.3)

    .note-dot
      width 5px
      height 5px
      border-radius 50%
      background #f59e0b
      margin-left 0.1rem

.division-teams-grid
  display grid
  grid-template-columns repeat(5, minmax(0, 1fr))
  gap 0.75rem
  overflow-x auto
  padding-bottom 0.25rem

  @media (max-width: 1200px)
    grid-template-columns repeat(auto-fit, minmax(200px, 1fr))

/* Mobile: tiêu đề Đoàn xếp 2 hàng (toggle + hành động / tên đoàn) */
@media (max-width: 639px)
  .division-bar
    flex-wrap wrap
    gap 0.5rem
    padding 0.5rem 0.6rem

  .bar-left
    flex 0 0 auto
    order 1

  .bar-right
    flex 1
    order 2

  .bar-center
    flex 1 0 100%
    order 3

  .division-title-input
    width 100%
    box-sizing border-box
</style>
