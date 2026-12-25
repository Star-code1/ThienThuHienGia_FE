<template lang="pug">
Teleport(to="body")
  Transition(name="fade")
    .modal-backdrop(v-if="visible" @click.self="$emit('close')")
      .ins-card(:class="themeStore.theme === 'light' ? 'card-light' : 'card-dark'")
        .ins-head
          h3 🕘 Lịch Sử Đội Hình
          button.btn-x(@click="$emit('close')" aria-label="Đóng") ✕

        .ins-body
          p.hint Bản được lưu khi bấm "Lưu Trận Đồ", định kỳ lúc đang sửa và trước mỗi lần xoá nhiều người. Giữ 20 bản gần nhất.
          p.hint(v-if="loading") Đang tải...
          p.warn(v-else-if="error") {{ error }}
          p.hint(v-else-if="!rows.length") Trận này chưa có bản lưu nào.
          .row(v-for="r in rows" :key="r.id")
            .row-main
              .row-time {{ formatTime(r.savedAt) }}
              .row-sub {{ r.people }} người · {{ r.divisions }} đoàn · {{ r.teams }} team
              .row-sub {{ REASONS[r.reason] || 'Bản lưu' }}{{ r.savedBy ? ' · ' + r.savedBy : '' }}
            button.btn-confirm(:disabled="!!restoring" @click="restore(r)") {{ restoring === r.id ? 'Đang khôi phục...' : 'Khôi phục' }}

        .ins-actions
          button.btn-cancel(@click="$emit('close')") Đóng
</template>

<script setup>
import { ref, watch } from 'vue';
import Swal from 'sweetalert2';
import api from '../../services/api';
import { useLineupStore } from '../../stores/lineupStore';
import { useThemeStore } from '../../stores/themeStore';

const props = defineProps({ visible: { type: Boolean, default: false } });
const emit = defineEmits(['close']);
const store = useLineupStore();
const themeStore = useThemeStore();

const REASONS = { save: 'Bấm lưu', auto: 'Tự lưu trước khi sửa', 'before-restore': 'Trước khi khôi phục' };
const rows = ref([]);
const loading = ref(false);
const error = ref('');
const restoring = ref('');

const formatTime = (d) => new Date(d).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
const messageOf = (e) => e.response?.data?.message || e.message;

watch(() => props.visible, async (v) => {
  if (!v) return;
  const eventId = store.eventId;
  rows.value = [];
  error.value = '';
  loading.value = true;
  try {
    const res = await api.getLineupHistory(eventId);
    if (eventId === store.eventId) rows.value = res.data?.data || [];
  } catch (e) {
    error.value = `Không tải được lịch sử: ${messageOf(e)}`;
  } finally {
    loading.value = false;
  }
});

const restore = async (row) => {
  const ok = await Swal.fire({
    title: 'Khôi phục đội hình?',
    text: `Sơ đồ sẽ trở về bản lúc ${formatTime(row.savedAt)} (${row.people} người). Sơ đồ hiện tại được giữ lại trong lịch sử.`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Khôi phục',
    cancelButtonText: 'Hủy',
    confirmButtonColor: '#9b1c31',
    background: '#12161f',
    color: '#ffffff',
  });
  if (!ok.isConfirmed) return;
  restoring.value = row.id;
  try {
    await store.restoreLineupHistory(row.id);
    emit('close');
    Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã khôi phục đội hình', showConfirmButton: false, timer: 1800, background: '#12161f', color: '#e0b854' });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Khôi phục thất bại', text: messageOf(e), background: '#12161f', color: '#ffffff' });
  } finally {
    restoring.value = '';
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
  label
    font-size 0.75rem
    font-weight 700
    opacity 0.75
    margin-top 0.3rem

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

.row
  display flex
  align-items center
  justify-content space-between
  gap 0.8rem
  padding 0.6rem 0.8rem
  border-radius 12px
  background rgba(148, 163, 184, 0.12)

.row-main
  min-width 0

.row-time
  font-weight 700
  font-size 0.88rem

.row-sub
  font-size 0.76rem
  opacity 0.75

.row .btn-confirm
  flex-shrink 0
</style>
