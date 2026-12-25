<template lang="pug">
Teleport(to="body")
  Transition(name="fade")
    .modal-backdrop(v-if="visible" @click.self="$emit('close')")
      .ins-card(:class="themeStore.theme === 'light' ? 'card-light' : 'card-dark'")
        .ins-head
          h3 ✨ Gợi Ý Xếp Đội
          button.btn-x(@click="$emit('close')" aria-label="Đóng") ✕

        .ins-body
          p.hint(v-if="loading") Đang xem lại các trận gần đây...
          p.hint(v-else-if="!plan.picks.length") {{ store.attendancePool.length ? 'Sơ đồ không còn ô trống.' : 'Hàng Chờ đang trống, không còn ai cần xếp.' }}
          template(v-else)
            p.hint Dựa trên vị trí 10 trận gần nhất và cân bằng phái. Người đã có chỗ được giữ nguyên. Bỏ tick người bạn muốn tự xếp.
            p.warn(v-if="noHistory") Không tải được vị trí các trận trước nên chỉ cân bằng theo phái.
            .group(v-for="g in groups" :key="g.key")
              .group-title {{ g.title }}
              label.pick(v-for="p in g.picks" :key="p.member.userId")
                input(type="checkbox" :value="p.member.userId" v-model="chosen")
                img.pick-icon(v-if="getClassIcon(p.member.className)" :src="getClassIcon(p.member.className)" :alt="p.member.className")
                span.pick-name {{ p.member.displayName || p.member.username }}
                span.pick-reason {{ p.reason }}
            p.warn(v-if="plan.left.length") Hết ô trống, còn {{ plan.left.length }} người ở lại Hàng Chờ.

        .ins-actions
          button.btn-cancel(@click="$emit('close')") Đóng
          button.btn-confirm(:disabled="loading || !chosen.length" @click="confirm") Xếp {{ chosen.length }} người
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import api from '../../services/api';
import { useLineupStore } from '../../stores/lineupStore';
import { useThemeStore } from '../../stores/themeStore';
import { getClassIcon, getClassInfo } from '../../theme/classColors';
import { suggestLineup } from '../../utils/suggestLineup';

const props = defineProps({ visible: { type: Boolean, default: false } });
const emit = defineEmits(['close']);
const store = useLineupStore();
const themeStore = useThemeStore();

const loading = ref(false);
const noHistory = ref(false);
const plan = ref({ picks: [], left: [] });
const chosen = ref([]);

const groups = computed(() => {
  const map = new Map();
  plan.value.picks.forEach((p) => {
    const key = `${p.dIdx}-${p.tIdx}`;
    const div = store.divisions[p.dIdx];
    if (!map.has(key)) {
      map.set(key, { key, title: `${div?.divisionName || `Đoàn ${p.dIdx + 1}`} · ${div?.teams?.[p.tIdx]?.teamName || `Team ${p.tIdx + 1}`}`, picks: [] });
    }
    map.get(key).picks.push(p);
  });
  return [...map.values()];
});

watch(() => props.visible, async (v) => {
  if (!v) return;
  loading.value = true;
  noHistory.value = false;
  let history = {};
  try {
    history = (await api.getPositionHistory(store.eventId)).data?.users || {};
  } catch (e) {
    noHistory.value = true;
  }
  plan.value = suggestLineup({
    divisions: store.divisions,
    pool: store.attendancePool,
    history,
    classOf: (m) => getClassInfo(m.className || m.class).name,
  });
  chosen.value = plan.value.picks.map((p) => p.member.userId);
  loading.value = false;
});

const confirm = () => {
  store.applySuggestion(plan.value.picks.filter((p) => chosen.value.includes(p.member.userId)));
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
  max-width 40rem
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

.group
  padding 0.6rem 0.8rem
  border-radius 12px
  background rgba(148, 163, 184, 0.12)

.group-title
  font-weight 800
  font-size 0.82rem
  margin-bottom 0.3rem

.pick
  display flex
  align-items center
  gap 0.5rem
  padding 0.25rem 0
  font-size 0.85rem
  cursor pointer

.pick-icon
  width 1.2rem
  height 1.2rem
  object-fit contain

.pick-name
  font-weight 700

.pick-reason
  margin-left auto
  font-size 0.74rem
  opacity 0.7
  text-align right
</style>
