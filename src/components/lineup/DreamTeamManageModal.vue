<template lang="pug">
Teleport(to="body")
  Transition(name="fade")
    .modal-backdrop(v-if="visible" @click.self="$emit('close')")
      .dt-card(:class="themeStore.theme === 'light' ? 'card-light' : 'card-dark'")
        .dt-head
          h3 ★ Quản Lý Dream Team
          button.btn-x(@click="$emit('close')") ✕

        .dt-body
          //- Cột trái: danh sách
          .dt-list
            button.btn-new(v-if="canEdit" @click="startNew") ➕ Dream Team mới
            .dt-item(
              v-for="d in store.dreamTeams"
              :key="d._id"
              :class="{ active: form && form._id === d._id }"
              @click="startEdit(d)"
            )
              span.dot(:style="{ background: d.color }")
              span.nm {{ d.name }}
              small {{ countMembers(d) }} người
            p.empty-hint(v-if="!store.dreamTeams.length") Chưa có Dream Team nào.

          //- Cột phải: soạn thảo
          .dt-editor(v-if="form")
            .row
              input.inp(v-model="form.name" maxlength="40" placeholder="Tên Dream Team..." :disabled="!canEdit")
              input.color(type="color" v-model="form.color" :disabled="!canEdit")
            .unit(
              v-for="(unit, uIdx) in form.units"
              :key="uIdx"
              :class="{ current: uIdx === currentUnit }"
              @click="currentUnit = uIdx"
            )
              .unit-head
                strong Đội {{ uIdx + 1 }}
                small {{ unit.length }}/6
                button.btn-mini(v-if="canEdit && form.units.length > 1" @click.stop="removeUnit(uIdx)") Xoá đội
              .chips
                span.chip(v-for="(m, mIdx) in unit" :key="m.userId")
                  span(v-if="mIdx === 0") ♛
                  | {{ m.displayName }}
                  button.chip-x(v-if="canEdit" @click.stop="removeMember(uIdx, mIdx)") ✕
            .row
              button.btn-mini(v-if="canEdit && form.units.length < 3" @click="addUnit") ➕ Thêm đội (+6)
            .picker(v-if="canEdit")
              input.inp(v-model="search" placeholder="Tìm thành viên Bang Chúng để thêm vào Đội đang chọn...")
              .picker-list
                button.pick(
                  v-for="m in filteredMembers"
                  :key="m.userId"
                  @click="addMember(m)"
                ) {{ m.displayName }}
                  small {{ m.className }}
                p.empty-hint(v-if="loadingMembers") Đang tải danh sách...
            .row.actions(v-if="canEdit")
              button.btn-save(@click="save" :disabled="saving") {{ saving ? 'Đang lưu...' : '💾 Lưu Dream Team' }}
              button.btn-del(v-if="form._id" @click="remove") 🗑 Xoá
          .dt-editor.placeholder(v-else)
            p Chọn một Dream Team ở bên trái hoặc tạo mới.
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import Swal from 'sweetalert2';
import api from '../../services/api';
import { useLineupStore } from '../../stores/lineupStore';
import { useThemeStore } from '../../stores/themeStore';
import { useAuthStore } from '../../stores/authStore';

const props = defineProps({ visible: { type: Boolean, default: false } });
defineEmits(['close']);

const store = useLineupStore();
const themeStore = useThemeStore();
const canEdit = computed(() => useAuthStore().canEdit);

const form = ref(null);
const currentUnit = ref(0);
const members = ref([]);
const loadingMembers = ref(false);
const search = ref('');
const saving = ref(false);

const countMembers = (d) => (d.units || []).reduce((n, u) => n + u.length, 0);
const blank = () => ({ _id: null, name: '', color: '#e0b854', units: [[]] });

const usedIds = computed(() => new Set((form.value?.units || []).flat().map((m) => m.userId)));
const filteredMembers = computed(() => {
  const q = search.value.trim().toLowerCase();
  return members.value
    .filter((m) => !usedIds.value.has(m.userId) && (!q || (m.displayName || '').toLowerCase().includes(q)))
    .slice(0, 60);
});

watch(() => props.visible, async (v) => {
  if (!v) return;
  form.value = null;
  await store.fetchDreamTeams();
  if (members.value.length) return;
  loadingMembers.value = true;
  try {
    const res = await api.getGuildMembers();
    members.value = (res.data?.members || []).map((m) => ({
      userId: String(m.userId || m.discordId),
      displayName: m.displayName || m.username || '',
      className: m.className || '',
    }));
  } catch (e) {
    console.error('Lỗi tải thành viên Bang Chúng:', e);
  } finally {
    loadingMembers.value = false;
  }
});

const startNew = () => { form.value = blank(); currentUnit.value = 0; };
const startEdit = (d) => {
  form.value = { _id: d._id, name: d.name, color: d.color, units: JSON.parse(JSON.stringify(d.units || [[]])) };
  currentUnit.value = 0;
};
const addUnit = () => { form.value.units.push([]); currentUnit.value = form.value.units.length - 1; };
const removeUnit = (i) => { form.value.units.splice(i, 1); currentUnit.value = 0; };
const removeMember = (u, m) => form.value.units[u].splice(m, 1);
const addMember = (m) => {
  const unit = form.value.units[currentUnit.value];
  if (!unit || unit.length >= 6) {
    Swal.fire({ toast: true, position: 'top-end', icon: 'info', title: 'Đội đã đủ 6 người', showConfirmButton: false, timer: 1500 });
    return;
  }
  unit.push({ userId: m.userId, displayName: m.displayName, className: m.className });
};

const save = async () => {
  const body = {
    name: form.value.name,
    color: form.value.color,
    units: form.value.units.filter((u) => u.length > 0),
  };
  saving.value = true;
  try {
    const res = form.value._id ? await api.updateDreamTeam(form.value._id, body) : await api.createDreamTeam(body);
    await store.fetchDreamTeams();
    startEdit(res.data);
    Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã lưu Dream Team', showConfirmButton: false, timer: 1500 });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Lưu thất bại', text: e.response?.data?.message || e.message });
  } finally {
    saving.value = false;
  }
};

const remove = async () => {
  const r = await Swal.fire({ title: 'Xoá Dream Team?', text: 'Khối đã chèn trong sơ đồ vẫn giữ nguyên.', icon: 'warning', showCancelButton: true, confirmButtonText: 'Xoá', cancelButtonText: 'Huỷ', confirmButtonColor: '#ef4444' });
  if (!r.isConfirmed) return;
  try {
    await api.deleteDreamTeam(form.value._id);
    form.value = null;
    await store.fetchDreamTeams();
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Xoá thất bại', text: e.response?.data?.message || e.message });
  }
};
</script>

<style lang="stylus" scoped>
.modal-backdrop
  position fixed
  inset 0
  z-index 50
  display flex
  align-items center
  justify-content center
  background var(--shade-2)
  backdrop-filter blur(4px)
  padding 1rem

.dt-card
  width 100%
  max-width 62rem
  max-height 90vh
  display flex
  flex-direction column
  border-radius var(--radius-xl, 20px)
  box-shadow var(--shadow-modal)
  overflow hidden
  &.card-light
    background var(--color-surface)
    border 1px solid var(--color-border)
    color var(--color-text)
  &.card-dark
    background #2a191c
    border 1px solid #3b2327
    color #f8fafc

.dt-head
  display flex
  justify-content space-between
  align-items center
  padding 0.9rem 1.2rem
  border-bottom 1px solid rgba(148, 163, 184, 0.3)
  h3
    margin 0
    font-size 1.05rem
    font-weight 800

.btn-x
  border none
  background transparent
  color inherit
  cursor pointer
  font-size 1rem

.dt-body
  display flex
  gap 1rem
  padding 1rem 1.2rem
  overflow hidden
  min-height 24rem

.dt-list
  width 14rem
  flex-shrink 0
  overflow-y auto
  display flex
  flex-direction column
  gap 0.4rem

.dt-item
  display flex
  align-items center
  gap 0.4rem
  padding 0.45rem 0.6rem
  border-radius 10px
  border 1px solid rgba(148, 163, 184, 0.3)
  cursor pointer
  font-size 0.82rem
  &.active
    border-color var(--color-brand)
    background rgba(148, 163, 184, 0.12)
  .nm
    flex 1
    font-weight 700
    overflow hidden
    text-overflow ellipsis
    white-space nowrap
  small
    opacity 0.7

.dot
  width 12px
  height 12px
  border-radius 50%

.btn-new, .btn-save, .btn-del, .btn-mini
  padding 0.4rem 0.8rem
  border-radius 10px
  font-size 0.78rem
  font-weight 700
  cursor pointer
  border 1px solid rgba(148, 163, 184, 0.4)
  background transparent
  color inherit

.btn-save
  background var(--color-brand)
  border-color var(--color-brand)
  color #fff
  &:disabled
    opacity 0.6

.btn-del
  color #ef4444
  border-color rgba(239, 68, 68, 0.5)

.dt-editor
  flex 1
  min-width 0
  overflow-y auto
  display flex
  flex-direction column
  gap 0.7rem
  &.placeholder
    align-items center
    justify-content center
    opacity 0.6

.row
  display flex
  gap 0.5rem
  align-items center

.inp
  flex 1
  padding 0.45rem 0.7rem
  border-radius 10px
  border 1px solid rgba(148, 163, 184, 0.5)
  background transparent
  color inherit
  font-size 0.85rem

.color
  width 2.6rem
  height 2.2rem
  border none
  background transparent
  cursor pointer

.unit
  border 1px solid rgba(148, 163, 184, 0.4)
  border-radius 12px
  padding 0.5rem 0.7rem
  cursor pointer
  &.current
    border-color var(--color-brand)
    box-shadow 0 0 0 1px var(--color-brand)

.unit-head
  display flex
  align-items center
  gap 0.5rem
  margin-bottom 0.35rem
  .btn-mini
    margin-left auto
    padding 0.1rem 0.5rem

.chips
  display flex
  flex-wrap wrap
  gap 0.35rem
  min-height 1.6rem

.chip
  display inline-flex
  align-items center
  gap 0.3rem
  padding 0.15rem 0.5rem
  border-radius 999px
  background rgba(148, 163, 184, 0.2)
  font-size 0.78rem
  font-weight 600

.chip-x
  border none
  background transparent
  color inherit
  cursor pointer
  font-size 0.7rem

.picker-list
  display flex
  flex-wrap wrap
  gap 0.35rem
  max-height 9rem
  overflow-y auto
  margin-top 0.4rem

.pick
  padding 0.2rem 0.6rem
  border-radius 999px
  border 1px solid rgba(148, 163, 184, 0.4)
  background transparent
  color inherit
  cursor pointer
  font-size 0.76rem
  small
    opacity 0.6
    margin-left 0.3rem

.actions
  margin-top 0.3rem

.empty-hint
  font-size 0.78rem
  opacity 0.6

@media (max-width: 720px)
  .dt-body
    flex-direction column
    overflow-y auto
  .dt-list
    width 100%
    max-height 9rem
</style>
