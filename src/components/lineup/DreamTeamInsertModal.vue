<template lang="pug">
Teleport(to="body")
  Transition(name="fade")
    .modal-backdrop(v-if="visible" @click.self="$emit('close')")
      .ins-card(:class="themeStore.theme === 'light' ? 'card-light' : 'card-dark'")
        .ins-head
          h3 ★ Chèn Dream Team Vào Sơ Đồ
          button.btn-x(@click="$emit('close')") ✕

        .ins-body
          p.hint(v-if="!store.eventId") Hãy chọn chiến kỳ trước để biết ai đã vote đi đánh.
          template(v-else)
            label Dream Team
            select.sel(v-model="dreamTeamId")
              option(value="") -- Chọn Dream Team --
              option(v-for="d in store.dreamTeams" :key="d._id" :value="d._id") {{ d.name }} ({{ d.units.length }} đội)

            label Đoàn
            select.sel(v-model.number="dIdx")
              option(v-for="(div, i) in store.divisions" :key="div.id || i" :value="i") {{ div.divisionName || 'Đoàn ' + (i + 1) }}

            label Bắt đầu từ team
            .team-pick
              button.tbtn(
                v-for="(t, i) in teamsOfDivision"
                :key="t.id || i"
                :class="{ active: tIdx === i }"
                :disabled="!fits(i)"
                :title="fits(i) ? '' : 'Không đủ team liền kề phía sau'"
                @click="tIdx = i"
              ) {{ t.teamName || 'Team ' + (i + 1) }}

            .preview(v-if="selected")
              template(v-if="plan && plan.ok")
                p.sum Sẽ điền <b>{{ plan.seats.length - plan.emptyCount }}</b> người, để trống <b>{{ plan.emptyCount }}</b> ghế (người chưa vote hoặc báo bận).
                ul.list(v-if="displaced.length")
                  li.warn Người đang đứng trong khối sẽ về Hàng Chờ: {{ displaced.join(', ') }}
                ul.list(v-if="plan.conflicts.length")
                  li.warn(v-for="c in plan.conflicts" :key="c.userId + c.tIdx + c.sIdx") {{ c.displayName }} đang ở {{ locationOf(c) }} → bị gỡ khỏi vị trí cũ (lần chèn sau cùng được giữ).
              p.warn(v-else) Vị trí này không đủ team liền kề trong Đoàn.

        .ins-actions
          button.btn-cancel(@click="$emit('close')") Đóng
          button.btn-confirm(:disabled="!canConfirm" @click="confirm") Chèn vào sơ đồ
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useLineupStore } from '../../stores/lineupStore';
import { useThemeStore } from '../../stores/themeStore';
import { canPlace } from '../../utils/dreamTeamOps';

const props = defineProps({ visible: { type: Boolean, default: false } });
const emit = defineEmits(['close']);

const store = useLineupStore();
const themeStore = useThemeStore();

const dreamTeamId = ref('');
const dIdx = ref(0);
const tIdx = ref(0);

const selected = computed(() => store.dreamTeams.find((d) => String(d._id) === String(dreamTeamId.value)) || null);
const teamsOfDivision = computed(() => store.divisions[dIdx.value]?.teams || []);
const fits = (i) => !selected.value || canPlace(store.divisions[dIdx.value], i, selected.value.units.length);

watch(() => props.visible, async (v) => {
  if (!v) return;
  await store.fetchDreamTeams();
  dreamTeamId.value = '';
  dIdx.value = 0;
  tIdx.value = 0;
});
watch([dreamTeamId, dIdx], () => { tIdx.value = 0; });

const plan = computed(() => (selected.value ? store.previewDreamTeamInsert({ dreamTeamId: dreamTeamId.value, dIdx: dIdx.value, tIdx: tIdx.value }) : null));
const displaced = computed(() => (plan.value?.seats || []).filter((s) => s.previous).map((s) => s.previous.displayName));
const canConfirm = computed(() => !!plan.value && plan.value.ok);

const locationOf = (c) => {
  const div = store.divisions[c.dIdx];
  return `${div?.divisionName || 'Đoàn ' + (c.dIdx + 1)} — ${div?.teams?.[c.tIdx]?.teamName || 'Team ' + (c.tIdx + 1)} (vị trí ${c.sIdx + 1})`;
};

const confirm = () => {
  store.insertDreamTeam({ dreamTeamId: dreamTeamId.value, dIdx: dIdx.value, tIdx: tIdx.value });
  emit('close');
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

.ins-card
  width 100%
  max-width 34rem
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

.ins-head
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

.ins-body
  padding 1rem 1.2rem
  overflow-y auto
  display flex
  flex-direction column
  gap 0.45rem
  label
    font-size 0.75rem
    font-weight 700
    opacity 0.75
    margin-top 0.3rem

.sel
  padding 0.45rem 0.7rem
  border-radius 10px
  border 1px solid rgba(148, 163, 184, 0.5)
  background transparent
  color inherit
  font-size 0.85rem

.team-pick
  display flex
  flex-wrap wrap
  gap 0.4rem

.tbtn
  padding 0.3rem 0.7rem
  border-radius 999px
  border 1px solid rgba(148, 163, 184, 0.5)
  background transparent
  color inherit
  cursor pointer
  font-size 0.78rem
  &.active
    background var(--color-brand)
    border-color var(--color-brand)
    color #fff
  &:disabled
    opacity 0.35
    cursor not-allowed

.preview
  margin-top 0.6rem
  padding 0.7rem 0.9rem
  border-radius 12px
  background rgba(148, 163, 184, 0.12)
  font-size 0.82rem

.sum
  margin 0 0 0.3rem

.list
  margin 0.2rem 0 0
  padding-left 1.1rem

.warn
  color #d97706

.hint
  opacity 0.7
  font-size 0.85rem

.ins-actions
  display flex
  justify-content flex-end
  gap 0.6rem
  padding 0.8rem 1.2rem
  border-top 1px solid rgba(148, 163, 184, 0.3)

.btn-cancel, .btn-confirm
  padding 0.45rem 1.1rem
  border-radius 10px
  font-size 0.8rem
  font-weight 700
  cursor pointer
  border 1px solid rgba(148, 163, 184, 0.5)
  background transparent
  color inherit

.btn-confirm
  background var(--color-brand)
  border-color var(--color-brand)
  color #fff
  &:disabled
    opacity 0.45
    cursor not-allowed
</style>
