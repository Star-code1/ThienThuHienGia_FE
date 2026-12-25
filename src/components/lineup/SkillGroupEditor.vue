<template lang="pug">
.group-editor
  h4.heading 🧩 Nhóm Kỹ Năng ({{ skillStore.groups.length }})
  p.hint Đặt sẵn bộ kỹ năng để gán cho thành viên chỉ với một lần bấm.

  .group-row(v-for="g in skillStore.groups" :key="g._id")
    .group-main
      span.group-name {{ g.name }}
      .group-icons
        img(v-for="s in skillsOf(g)" :key="s._id" :src="s.iconUrl" :alt="s.name" :title="s.name")
        span.hint(v-if="!skillsOf(g).length") Các kỹ năng của nhóm đã bị xoá
    template(v-if="authStore.canEdit")
      button.btn-text(type="button" @click="startEdit(g)") Sửa
      button.btn-text.danger(type="button" @click="remove(g)") Xoá

  button.btn-new(v-if="authStore.canEdit && !editing" type="button" @click="startEdit(null)") ➕ Tạo nhóm mới

  form.group-form(v-if="editing" @submit.prevent="save")
    label.form-label(for="skill-group-name") {{ editingId ? 'Sửa nhóm' : 'Tên nhóm mới' }}
    input.name-input(id="skill-group-name" v-model="name" maxlength="40" placeholder="VD: Bộ chống chịu, Bộ dồn sát thương...")
    span.form-label Chọn kỹ năng ({{ picked.length }})
    template(v-for="c in categories" :key="c.name")
      span.cat-name {{ c.name }}
      .pick-list
        button.pick(
          v-for="s in c.skills"
          :key="s._id"
          type="button"
          :class="{ active: picked.includes(s._id) }"
          :aria-pressed="picked.includes(s._id)"
          @click="togglePick(s._id)"
        )
          img(:src="s.iconUrl" alt="")
          | {{ s.name }}
    p.error(v-if="error") {{ error }}
    .form-actions
      button.btn-text(type="button" @click="editing = false") Hủy
      button.btn-save(type="submit" :disabled="saving || !name.trim() || !picked.length") {{ saving ? 'Đang lưu...' : 'Lưu nhóm' }}
</template>

<script setup>
import { ref, computed } from 'vue';
import Swal from 'sweetalert2';
import { useSkillStore } from '../../stores/skillStore';
import { useAuthStore } from '../../stores/authStore';
import { resolveGroup } from '../../utils/skillGroups';

const skillStore = useSkillStore();
const authStore = useAuthStore();

const editing = ref(false);
const editingId = ref('');
const name = ref('');
const picked = ref([]);
const saving = ref(false);
const error = ref('');

const skillsOf = (g) => resolveGroup(g, skillStore.allSkills);
const categories = computed(() => {
  const map = new Map();
  skillStore.allSkills.filter((s) => s._id).forEach((s) => {
    const key = s.category || 'Chung';
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(s);
  });
  return [...map].map(([catName, skills]) => ({ name: catName, skills }));
});

const startEdit = (g) => {
  editingId.value = g?._id || '';
  name.value = g?.name || '';
  picked.value = g ? skillsOf(g).map((s) => s._id) : [];
  error.value = '';
  editing.value = true;
};
const togglePick = (id) => {
  picked.value = picked.value.includes(id) ? picked.value.filter((x) => x !== id) : [...picked.value, id];
};
const save = async () => {
  saving.value = true;
  error.value = '';
  try {
    await skillStore.saveGroup({ id: editingId.value, name: name.value, skillIds: picked.value });
    editing.value = false;
  } catch (e) {
    error.value = e.response?.data?.message || e.message;
  } finally {
    saving.value = false;
  }
};
const remove = async (g) => {
  const ok = await Swal.fire({
    title: `Xoá nhóm "${g.name}"?`,
    text: 'Kỹ năng đã gán cho thành viên vẫn giữ nguyên.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Xoá nhóm',
    cancelButtonText: 'Hủy',
    confirmButtonColor: '#ef4444',
  });
  if (!ok.isConfirmed) return;
  try {
    await skillStore.deleteGroup(g._id);
    if (editingId.value === g._id) editing.value = false;
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Chưa xoá được nhóm', text: e.response?.data?.message || e.message });
  }
};
</script>

<style lang="stylus" scoped>
.group-editor
  display flex
  flex-direction column
  gap 0.6rem
  padding 1.25rem
  border-radius var(--radius-md, 12px)
  border 1px solid var(--color-border)

.heading, .hint, .error
  margin 0

.heading
  font-size 0.9rem
  font-weight 700

.hint
  font-size 0.76rem
  color var(--color-muted)

.group-row
  display flex
  align-items center
  gap 0.6rem
  padding 0.5rem 0.75rem
  border-radius var(--radius-md, 12px)
  border 1px solid var(--color-border)

.group-main
  flex 1
  min-width 0

.group-name
  font-size 0.85rem
  font-weight 700

.group-icons
  display flex
  flex-wrap wrap
  gap 0.25rem
  margin-top 0.25rem
  img
    width 24px
    height 24px
    border-radius 4px
    object-fit cover

.btn-text
  padding 0.35rem 0.5rem
  border none
  background none
  color var(--color-brand)
  font-size 0.8rem
  font-weight 700
  cursor pointer
  &.danger
    color #ef4444

.btn-new, .btn-save
  align-self flex-start
  padding 0.5rem 1rem
  border-radius var(--radius-md, 12px)
  border 1px solid var(--color-brand)
  background transparent
  color var(--color-brand)
  font-size 0.8rem
  font-weight 700
  cursor pointer

.btn-save
  background var(--color-brand)
  color #fff
  &:disabled
    opacity 0.5
    cursor not-allowed

.group-form
  display flex
  flex-direction column
  gap 0.5rem

.form-label
  font-size 0.78rem
  font-weight 700

.name-input
  padding 0.5rem 0.75rem
  border-radius var(--radius-sm, 8px)
  border 1px solid var(--color-border)
  background var(--color-surface)
  color var(--color-text)
  font-size 0.85rem

.cat-name
  font-size 0.72rem
  color var(--color-muted)

.pick-list
  display flex
  flex-wrap wrap
  gap 0.4rem

.pick
  display flex
  align-items center
  gap 0.35rem
  padding 0.3rem 0.65rem 0.3rem 0.35rem
  border-radius 9999px
  border 1px solid var(--color-border)
  background transparent
  color inherit
  font-size 0.76rem
  font-weight 600
  cursor pointer
  img
    width 20px
    height 20px
    border-radius 50%
    object-fit cover
  &.active
    background var(--color-brand)
    border-color var(--color-brand)
    color #fff

.error
  font-size 0.8rem
  color #ef4444

.form-actions
  display flex
  justify-content flex-end
  gap 0.5rem
</style>
