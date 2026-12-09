<template lang="pug">
.tactical-group-card(
  :data-focus-key="`team:${divisionId}:${team.id}`"
  :class="[themeStore.theme === 'light' ? 'card-light' : 'card-dark', { 'has-dream-team': !!dreamTag }]"
  :style="dreamTag ? { '--dt-color': dreamTag.color || '#e0b854' } : null"
)
  //- Huy hiệu Dream Team (chỉ hiện trên web, không đưa vào ảnh poster)
  .dream-team-badge(v-if="dreamTag")
    span ★ {{ dreamTag.name }}
    button.btn-remove-dt(
      v-if="isEditMode && canEdit"
      type="button"
      title="Gỡ cả khối Dream Team này khỏi sơ đồ"
      @click.stop="handleRemoveDreamTeam"
    ) Gỡ
  //- Header của Team
  .team-card-header
    .header-left
      .team-emblem-badge ⚔️
      template(v-if="!isEditMode")
        h3.team-title {{ team.teamName }}
      template(v-else)
        input.team-name-input(
          v-model="team.teamName"
          placeholder="Tên Team..."
        )

    .header-actions
      button.btn-header-action.btn-team-delete(
        v-if="isEditMode"
        type="button"
        @click.stop="handleDeleteTeam"
        title="Xoá Team này khỏi Đoàn (thành viên về danh sách chờ)"
      ) 🗑
      button.btn-header-action.btn-team-note(
        type="button"
        @click.stop="$emit('openTeamNote', { tIdx: teamIndex })"
        :title="team.note ? `Ghi chú Team: ${team.note}` : 'Ghi chú cho toàn đội'"
        :class="{ 'has-note': !!team.note }"
      )
        span.note-icon 📝
        span.note-text Ghi chú
        span.note-dot(v-if="team.note")

  //- Table Column Headers (Ingame | Phân công)
  .team-table-header
    .th-col.th-ingame Ingame
    .th-col.th-skills Phân công

  //- 6 Slot Rows
  .slots-container
    .slot-row-wrapper(
      v-for="(slot, sIdx) in team.slots"
      :key="sIdx"
      :data-focus-key="`slot:${divisionId}:${team.id}:${sIdx}`"
      :class="{ 'drag-over': isEditMode && dragOverIndex === sIdx }"
      @dragover.prevent="dragOverIndex = sIdx"
      @dragleave="dragOverIndex = null"
      @drop="onDrop($event, sIdx)"
    )
      .slot-draggable(
        :draggable="isEditMode && !!slot.userId"
        @dragstart="onDragStart($event, slot, sIdx)"
        :class="{ 'is-draggable': isEditMode && !!slot.userId }"
      )
        TacticalSlotRow(
          :slot="slot"
          :isEditMode="isEditMode"
          @toggleCheck="$emit('toggleCheck', sIdx)"
          @remove="$emit('removeSlot', sIdx)"
          @clickSlot="$emit('clickSlot', sIdx)"
          @openNote="() => $emit('openNote', { tIdx: teamIndex, sIdx })"
          @openSkillAssign="$emit('openSkillAssign', sIdx)"
          @deleteExternal="store.deleteExternalMember(slot.userId)"
        )
</template>

<script setup>
import { ref, computed } from 'vue';
import TacticalSlotRow from './TacticalSlotRow.vue';
import { useLineupStore } from '../../stores/lineupStore';
import { useThemeStore } from '../../stores/themeStore';
import { useAuthStore } from '../../stores/authStore';
import { teamDreamTag } from '../../utils/dreamTeamOps';
import Swal from 'sweetalert2';

const props = defineProps({
  divisionIndex: { type: Number, required: true },
  teamIndex: { type: Number, required: true },
  team: { type: Object, required: true },
  isEditMode: { type: Boolean, default: false },
});

const emit = defineEmits(['toggleCheck', 'removeSlot', 'clickSlot', 'openSkillAssign', 'deleteTeam', 'openNote', 'openTeamNote']);

const store = useLineupStore();
const themeStore = useThemeStore();
const dragOverIndex = ref(null);
const divisionId = computed(() => store.divisions[props.divisionIndex]?.id);
const canEdit = computed(() => useAuthStore().canEdit);
const dreamTag = computed(() => teamDreamTag(props.team));

const handleRemoveDreamTeam = async () => {
  if (!dreamTag.value) return;
  const result = await Swal.fire({
    title: `Gỡ Dream Team "${dreamTag.value.name}"?`,
    text: 'Toàn bộ khối sẽ được xoá khỏi sơ đồ, người trong khối về danh sách chờ.',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Gỡ',
    cancelButtonText: 'Huỷ',
    confirmButtonColor: '#ef4444',
  });
  if (result.isConfirmed) store.removeDreamTeamBlock(dreamTag.value.id);
};

const onDragStart = (evt, slot, sIdx) => {
  if (!slot.userId) return;
  const payload = {
    source: 'slot',
    dIdx: props.divisionIndex,
    tIdx: props.teamIndex,
    sIdx: sIdx,
  };
  evt.dataTransfer.setData('application/json', JSON.stringify(payload));
};

const onDrop = (evt, targetSIdx) => {
  dragOverIndex.value = null;
  try {
    const raw = evt.dataTransfer.getData('application/json');
    if (!raw) return;
    const data = JSON.parse(raw);

    if (data.source === 'slot') {
      store.moveOrSwapSlot({
        srcDIdx: data.dIdx,
        srcTIdx: data.tIdx,
        srcSIdx: data.sIdx,
        targetDIdx: props.divisionIndex,
        targetTIdx: props.teamIndex,
        targetSIdx: targetSIdx,
      });
    } else if (data.source === 'pool') {
      store.assignFromPool({
        targetDIdx: props.divisionIndex,
        targetTIdx: props.teamIndex,
        targetSIdx: targetSIdx,
        member: data.member,
      });
    } else if (data.source === 'leader') {
      store.assignLeaderToSlot({
        targetDIdx: props.divisionIndex,
        targetTIdx: props.teamIndex,
        targetSIdx: targetSIdx,
        leader: data.leader,
      });
    }
  } catch (e) {
    console.error('Lỗi khi thả vào slot:', e);
  }
};

const handleDeleteTeam = async () => {
  const result = await Swal.fire({
    title: 'Xoá Team này?',
    text: `Bạn có chắc muốn xoá "${props.team.teamName}"? Các thành viên sẽ được trả về danh sách chờ.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Xoá Team',
    cancelButtonText: 'Huỷ',
    confirmButtonColor: '#ef4444',
  });
  if (result.isConfirmed) emit('deleteTeam');
};

const handleClearTeam = async () => {
  const result = await Swal.fire({
    title: 'Xoá thành viên Team?',
    text: `Bạn có muốn gạt tất cả thành viên trong ${props.team.teamName} về danh sách chờ?`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Đồng ý',
    cancelButtonText: 'Huỷ',
    confirmButtonColor: '#ef4444',
  });

  if (result.isConfirmed) {
    store.clearTeam(props.divisionIndex, props.teamIndex);
  }
};
</script>

<style lang="stylus" scoped>
.tactical-group-card
  border-radius var(--radius-md, 12px)
  border 1px solid
  display flex
  flex-direction column
  overflow hidden
  min-width 205px
  flex 1
  transition all 0.2s ease
  box-shadow var(--shadow-sm)

  &.card-light
    background var(--color-surface)
    border-color var(--color-border)

  &.card-dark
    background #201315
    border-color #3b2327
    box-shadow var(--shadow-md)

.tactical-group-card.has-dream-team
  border-color var(--dt-color)
  box-shadow 0 0 0 2px var(--dt-color), 0 0 14px var(--dt-color)

.dream-team-badge
  display flex
  align-items center
  justify-content space-between
  gap 0.4rem
  padding 0.15rem 0.6rem
  font-size 0.7rem
  font-weight 800
  letter-spacing 0.05em
  color #1a1004
  background var(--dt-color)

.btn-remove-dt
  border 1px solid rgba(0, 0, 0, 0.35)
  background rgba(255, 255, 255, 0.5)
  border-radius 6px
  font-size 0.65rem
  font-weight 700
  padding 0 0.4rem
  cursor pointer

.team-card-header
  display flex
  align-items center
  justify-content space-between
  padding 0.4rem 0.65rem
  border-bottom 1px solid
  gap 0.35rem

  .card-light &
    background var(--color-bg-subtle)
    border-color var(--color-border)

  .card-dark &
    background #321e21
    border-color #3b2327

.header-left
  display flex
  align-items center
  gap 0.35rem
  overflow hidden

.team-emblem-badge
  font-size 0.85rem
  display flex
  align-items center
  justify-content center
  width 22px
  height 22px
  border-radius 50%
  background rgba(234, 179, 8, 0.15)
  border 1px solid rgba(234, 179, 8, 0.4)
  flex-shrink 0

.team-title
  font-family var(--font-body)
  font-size 0.85rem
  font-weight 700
  letter-spacing 0.02em
  margin 0
  color var(--color-brand)

  .card-dark &
    color var(--color-brand)

.team-name-input
  font-family var(--font-body)
  font-size 0.8rem
  font-weight 700
  padding 0.15rem 0.4rem
  border-radius var(--radius-xs, 4px)
  border 1px solid #bfdbfe
  width 90px
  outline none
  background var(--color-surface)

  .card-dark &
    background var(--color-surface)
    border-color var(--color-brand)
    color #ffffff

.header-actions
  display flex
  align-items center
  gap 0.25rem
  flex-shrink 0

.btn-header-action
  padding 0.2rem 0.4rem
  font-size 0.72rem
  font-weight 600
  border-radius var(--radius-xs, 4px)
  border 1px solid
  cursor pointer
  transition all 0.15s ease

  &.btn-team-delete
    background rgba(239, 68, 68, 0.1)
    border-color rgba(239, 68, 68, 0.35)
    color #dc2626
    &:hover
      background rgba(239, 68, 68, 0.25)

  &.btn-team-note
    display inline-flex
    align-items center
    gap 0.25rem
    background rgba(245, 158, 11, 0.12)
    border-color rgba(245, 158, 11, 0.35)
    color #9b1c31
    padding 0.2rem 0.45rem
    border-radius var(--radius-xs, 4px)
    position relative
    .card-dark &
      background rgba(245, 158, 11, 0.15)
      border-color rgba(245, 158, 11, 0.4)
      color #fbbf24
    &:hover
      background rgba(245, 158, 11, 0.25)
      border-color #f59e0b
      color #f59e0b

    &.has-note
      border-color #f59e0b
      box-shadow 0 0 6px rgba(245, 158, 11, 0.25)

    .note-dot
      width 5px
      height 5px
      border-radius 50%
      background #f59e0b
      margin-left 0.1rem

.team-table-header
  display flex
  align-items center
  padding 0.3rem 0.5rem
  font-size 0.72rem
  font-weight 700
  text-transform uppercase
  letter-spacing 0.04em
  border-bottom 1px solid

  .card-light &
    background var(--color-bg-subtle)
    border-color var(--color-border)
    color var(--color-text-secondary)

  .card-dark &
    background #543237
    border-color #3b2327
    color var(--color-brand)

.th-col
  &.th-ingame
    flex 1.4
    text-align center

  &.th-skills
    flex 0.8
    text-align center

.slots-container
  display flex
  flex-direction column

.slot-row-wrapper
  &.drag-over
    background rgba(59, 130, 246, 0.15)
    outline 2px dashed var(--color-brand)

.slot-draggable
  &.is-draggable
    cursor grab
    &:active
      cursor grabbing
</style>
