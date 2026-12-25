<template lang="pug">
Teleport(to="body")
  .assign-modal-overlay(v-if="visible" @click.self="$emit('close')")
    .assign-modal-container(
      :class="themeStore.theme === 'light' ? 'modal-light' : 'modal-dark'"
    )
      .modal-header
        .header-title-box
          span.header-icon 🎯
          .header-text-group
            h4.modal-title Phân Công Kỹ Năng / Tuyệt Kỹ
            span.modal-subtitle(v-if="targetInfo") {{ targetInfo.title }} ({{ targetInfo.memberName || 'Chưa xếp' }})
        button.btn-close(@click="$emit('close')") ✕

      .modal-body
        .current-skills-box(v-if="assignedSkills.length > 0")
          span.section-label Đang gán ({{ assignedSkills.length }}):
          .selected-skills-row
            .selected-skill-chip(
              v-for="s in assignedSkills"
              :key="s._id || s.id || s.name"
              @click="handleToggle(s)"
              title="Click để bỏ gán"
            )
              img.chip-img(:src="s.iconUrl" :alt="s.name")
              span.chip-name {{ s.name }}
              span.chip-remove ✕

        //- Lưu bộ đang gán thành nhóm để dùng lại
        form.save-group(v-if="canSaveGroup" @submit.prevent="saveAsGroup")
          button.category-chip(v-if="!naming" type="button" @click="startNaming") 💾 Lưu bộ này thành nhóm
          template(v-else)
            input.group-input(v-model="groupName" maxlength="40" placeholder="Tên nhóm..." aria-label="Tên nhóm" @keydown.esc="naming = false")
            button.category-chip.active(type="submit" :disabled="savingGroup || !groupName.trim()") {{ savingGroup ? 'Đang lưu...' : 'Lưu' }}
            button.category-chip(type="button" @click="naming = false") Hủy
          span.group-error(v-if="groupError") {{ groupError }}

        .skill-groups-section(v-if="groups.length")
          span.section-label Nhóm kỹ năng (bấm để gán, bấm lại để bỏ):
          .group-list
            button.group-card(
              v-for="g in groups"
              :key="g._id"
              type="button"
              :class="'is-' + g.state"
              :aria-pressed="g.state === 'all'"
              :title="g.skills.map((s) => s.name).join(', ')"
              @click="$emit('toggleGroup', g.skills)"
            )
              span.group-card-name {{ g.state === 'all' ? '✓ ' : '' }}{{ g.name }}
              span.group-card-icons
                img(v-for="s in g.skills" :key="s._id" :src="s.iconUrl" :alt="s.name")

        .available-skills-section
          span.section-label Chọn kỹ năng từ Database:
          //- Lọc theo phân loại đang có trong Database
          .category-filter(v-if="categories.length > 1" role="group" aria-label="Lọc theo phân loại")
            button.category-chip(
              v-for="c in [{ name: '', count: skillStore.allSkills.length }, ...categories]"
              :key="c.name"
              type="button"
              :class="{ active: activeCategory === c.name }"
              :aria-pressed="activeCategory === c.name"
              @click="pickedCategory = c.name"
            ) {{ c.name || 'Tất cả' }} ({{ c.count }})
          .skills-grid(v-if="skillStore.allSkills.length > 0")
            .skill-pick-card(
              v-for="skill in filteredSkills"
              :key="skill._id || skill.id"
              :class="{ 'is-selected': isSelected(skill) }"
              @click="handleToggle(skill)"
            )
              .pick-card-left
                img.skill-pick-img(:src="skill.iconUrl" :alt="skill.name")
                .skill-pick-info
                  span.skill-pick-name {{ skill.name }}
                  span.skill-pick-desc(v-if="skill.category") {{ skill.category }}
              .check-indicator(v-if="isSelected(skill)") ✓

          .empty-assign-box(v-else)
            span.empty-icon 📜
            p.empty-text Chưa có kỹ năng nào trong Database.
            button.btn-add-prompt(@click="$emit('openSkillManager')") ➕ Thêm kỹ năng mới ngay

      .modal-footer
        button.btn-manage-skills(@click="$emit('openSkillManager')") ⚙️ Quản lý kỹ năng & nhóm
        button.btn-done(@click="$emit('close')") Hoàn tất
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useAuthStore } from '../../stores/authStore';
import { resolveGroup, groupState } from '../../utils/skillGroups';
import { useSkillStore } from '../../stores/skillStore';
import { useThemeStore } from '../../stores/themeStore';

const props = defineProps({
  visible: { type: Boolean, default: false },
  targetInfo: { type: Object, default: null }, // { dIdx, tIdx, sIdx, title, memberName, skills: [] }
});

const emit = defineEmits(['close', 'toggleSkill', 'toggleGroup', 'openSkillManager']);

const skillStore = useSkillStore();
const themeStore = useThemeStore();

const assignedSkills = computed(() => {
  return props.targetInfo?.skills || [];
});

// ---- Nhóm kỹ năng ----
const authStore = useAuthStore();
const groups = computed(() => skillStore.groups
  .map((g) => ({ ...g, skills: resolveGroup(g, skillStore.allSkills) }))
  .filter((g) => g.skills.length)
  .map((g) => ({ ...g, state: groupState(assignedSkills.value, g.skills) })));

// ID trong database của các kỹ năng đang gán (kỹ năng cũ có thể chỉ khớp theo tên)
const assignedIds = computed(() => skillStore.allSkills.filter((s) => s._id && isSelected(s)).map((s) => s._id));
const canSaveGroup = computed(() => authStore.canEdit && assignedIds.value.length > 1
  && !groups.value.some((g) => g.state === 'all' && g.skills.length === assignedIds.value.length));

const naming = ref(false);
const groupName = ref('');
const groupError = ref('');
const savingGroup = ref(false);
const startNaming = () => {
  groupName.value = '';
  groupError.value = '';
  naming.value = true;
};
watch(() => props.visible, () => { naming.value = false; groupError.value = ''; });
const saveAsGroup = async () => {
  if (!naming.value || !groupName.value.trim()) return;
  savingGroup.value = true;
  groupError.value = '';
  try {
    await skillStore.saveGroup({ name: groupName.value, skillIds: assignedIds.value });
    naming.value = false;
  } catch (e) {
    groupError.value = e.response?.data?.message || e.message;
  } finally {
    savingGroup.value = false;
  }
};

// Giữ loại đang lọc khi chuyển sang người khác để gán liên tiếp cho nhanh
const pickedCategory = ref('');
const categoryOf = (skill) => skill.category || 'Chung';
const categories = computed(() => {
  const counts = new Map();
  skillStore.allSkills.forEach((s) => counts.set(categoryOf(s), (counts.get(categoryOf(s)) || 0) + 1));
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'vi'));
});
// Loại đang chọn không còn kỹ năng nào thì quay về "Tất cả"
const activeCategory = computed(() => (categories.value.some((c) => c.name === pickedCategory.value) ? pickedCategory.value : ''));
const filteredSkills = computed(() => skillStore.allSkills.filter((s) => !activeCategory.value || categoryOf(s) === activeCategory.value));

const isSelected = (skill) => {
  const sId = skill._id || skill.id;
  return assignedSkills.value.some((s) => (s._id || s.id) === sId || s.name === skill.name);
};

const handleToggle = (skill) => {
  emit('toggleSkill', skill);
};
</script>

<style lang="stylus" scoped>
.assign-modal-overlay
  position fixed
  inset 0
  background rgba(10, 4, 6, 0.55)
  backdrop-filter blur(4px)
  z-index 9999
  display flex
  align-items center
  justify-content center
  padding 1rem

.assign-modal-container
  width 100%
  max-width 560px
  max-height 85vh
  border-radius var(--radius-xl, 20px)
  border 1px solid
  display flex
  flex-direction column
  overflow hidden
  box-shadow var(--shadow-modal)

  &.modal-light
    background var(--color-surface)
    border-color var(--color-border)
    color var(--color-text)

  &.modal-dark
    background #2a191c
    border-color #3b2327
    color #f8fafc

.modal-header
  display flex
  justify-content space-between
  align-items center
  padding 1rem 1.25rem
  border-bottom 1px solid
  background var(--color-bg-subtle)

  .modal-light &
    border-color var(--color-border)

  .modal-dark &
    border-color #3b2327

.header-title-box
  display flex
  align-items center
  gap 0.5rem

.header-icon
  font-size 1.25rem

.modal-title
  font-family var(--font-heading)
  font-size 1rem
  font-weight 800
  margin 0

.modal-subtitle
  font-size 0.75rem
  font-weight 600
  color var(--color-brand)

  .modal-dark &
    color var(--color-brand)

.btn-close
  background none
  border none
  font-size 1.1rem
  cursor pointer
  color inherit
  padding 0.2rem 0.4rem
  border-radius 50%
  transition all 0.2s ease

  &:hover
    background rgba(239, 68, 68, 0.15)
    color #ef4444

.modal-body
  padding 1.25rem
  overflow-y auto
  display flex
  flex-direction column
  gap 1rem

.section-label
  font-size 0.75rem
  font-weight 700
  text-transform uppercase
  letter-spacing 0.03em
  margin-bottom 0.4rem
  display block
  color var(--color-muted)

.selected-skills-row
  display flex
  flex-wrap wrap
  gap 0.4rem

.selected-skill-chip
  display flex
  align-items center
  gap 0.35rem
  padding 0.3rem 0.65rem
  border-radius var(--radius-full, 9999px)
  background var(--color-brand-subtle)
  border 1px solid #bfdbfe
  color var(--color-brand)
  cursor pointer
  transition all 0.15s ease

  .modal-dark &
    background rgba(37, 99, 235, 0.2)
    border-color rgba(59, 130, 246, 0.4)
    color var(--color-brand)

  &:hover
    background #fef2f2
    border-color #fecaca
    color #ef4444
    .chip-remove
      color #ef4444

.chip-img
  width 18px
  height 18px
  border-radius 50%
  object-fit cover

.chip-name
  font-size 0.75rem
  font-weight 600

.chip-remove
  font-size 0.75rem
  color var(--color-muted)
  margin-left 0.2rem

.save-group
  display flex
  flex-wrap wrap
  align-items center
  gap 0.4rem

.group-input
  flex 1
  min-width 8rem
  padding 0.4rem 0.7rem
  border-radius var(--radius-sm, 8px)
  border 1px solid var(--color-border)
  background var(--color-surface)
  color var(--color-text)
  font-size 0.8rem

.group-error
  font-size 0.76rem
  color #ef4444

.group-list
  display flex
  flex-wrap wrap
  gap 0.5rem

.group-card
  display flex
  flex-direction column
  gap 0.3rem
  padding 0.5rem 0.75rem
  border-radius var(--radius-md, 12px)
  border 1px solid var(--color-border)
  background transparent
  color inherit
  text-align left
  cursor pointer
  &:hover, &.is-some
    border-color var(--color-brand)
  &.is-all
    background var(--color-brand)
    border-color var(--color-brand)
    color #ffffff

.group-card-name
  font-size 0.8rem
  font-weight 700

.group-card-icons
  display flex
  flex-wrap wrap
  gap 0.2rem
  img
    width 22px
    height 22px
    border-radius 4px
    object-fit cover

.category-filter
  display flex
  flex-wrap wrap
  gap 0.4rem
  margin-bottom 0.6rem

.category-chip
  padding 0.35rem 0.8rem
  border-radius var(--radius-full, 9999px)
  border 1px solid var(--color-border)
  background transparent
  color inherit
  font-size 0.75rem
  font-weight 600
  cursor pointer

  &:hover
    border-color var(--color-brand)

  &.active
    background var(--color-brand)
    border-color var(--color-brand)
    color #ffffff

.skills-grid
  display grid
  grid-template-columns repeat(auto-fill, minmax(220px, 1fr))
  gap 0.5rem

.skill-pick-card
  display flex
  align-items center
  justify-content space-between
  padding 0.5rem 0.75rem
  border-radius var(--radius-md, 12px)
  border 1px solid
  cursor pointer
  transition all 0.2s ease

  .modal-light &
    background var(--color-bg-subtle)
    border-color var(--color-border)

    &:hover
      background var(--color-surface)
      border-color var(--color-brand)

    &.is-selected
      background var(--color-brand-subtle)
      border-color var(--color-brand)

  .modal-dark &
    background #321e21
    border-color #3b2327

    &:hover
      background var(--color-surface)
      border-color var(--color-brand)

    &.is-selected
      background rgba(37, 99, 235, 0.2)
      border-color var(--color-brand)

.pick-card-left
  display flex
  align-items center
  gap 0.5rem
  overflow hidden

.skill-pick-img
  width 28px
  height 28px
  border-radius var(--radius-xs, 4px)
  object-fit cover
  border 1px solid rgba(56, 189, 248, 0.4)
  flex-shrink 0

.skill-pick-info
  display flex
  flex-direction column
  overflow hidden

.skill-pick-name
  font-size 0.8rem
  font-weight 700
  white-space nowrap
  overflow hidden
  text-overflow ellipsis

.skill-pick-desc
  font-size 0.72rem
  color var(--color-muted)

.check-indicator
  font-size 0.85rem
  font-weight 900
  color var(--color-brand)

  .modal-dark &
    color var(--color-brand)

.modal-footer
  padding 0.75rem 1.25rem
  border-top 1px solid
  display flex
  justify-content space-between
  align-items center

  .modal-light &
    border-color var(--color-border)

  .modal-dark &
    border-color #3b2327

.btn-manage-skills
  background none
  border none
  color var(--color-brand)
  font-size 0.75rem
  font-weight 600
  cursor pointer
  padding 0.3rem 0.5rem

  .modal-dark &
    color var(--color-brand)

  &:hover
    text-decoration underline

.btn-done
  padding 0.45rem 1.25rem
  border-radius var(--radius-md, 12px)
  background var(--color-brand)
  color #ffffff
  border none
  font-family var(--font-body)
  font-size 0.8rem
  font-weight 600
  cursor pointer
  transition all 0.2s ease
  box-shadow var(--shadow-sm)

  &:hover
    background var(--color-brand)

.empty-assign-box
  padding 2rem 1rem
  text-align center
  border 1px dashed var(--color-border)
  border-radius var(--radius-md, 12px)
  background var(--color-bg-subtle)
  display flex
  flex-direction column
  align-items center
  gap 0.5rem

.empty-icon
  font-size 2rem

.empty-text
  font-size 0.85rem
  color var(--color-text-muted)
  margin 0

.btn-add-prompt
  padding 0.4rem 0.85rem
  border-radius var(--radius-sm, 8px)
  background var(--color-brand)
  color #ffffff
  border none
  font-size 0.75rem
  font-weight 600
  cursor pointer
  transition all 0.2s ease

  &:hover
    background var(--color-brand)
</style>
