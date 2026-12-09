<template lang="pug">
Teleport(to="body")
  Transition(name="fade")
    .modal-backdrop(v-if="visible" @click.self="$emit('close')")
      .pv-card(:class="themeStore.theme === 'light' ? 'card-light' : 'card-dark'")
        .pv-head
          h3 🖼 Họa Đồ Trận Phái
          button.btn-x(@click="$emit('close')") ✕

        .pv-fields
          label Ngày
            input(v-model="dateText" maxlength="30" placeholder="vd: Thứ 7 · 12/12")
          label Tập hợp
            input(v-model="meetTime" maxlength="10")
          label Khai chiến
            input(v-model="startTime" maxlength="10")
          label.wide Khẩu hiệu
            input(v-model="slogan" maxlength="90")

        .pv-stage(ref="stageRef")
          .pv-fit(:style="{ width: `${1920 * scale}px`, height: `${posterHeight * scale}px` }")
            .pv-scale(:style="{ transform: `scale(${scale})`, width: '1920px' }")
              PosterTemplate(ref="posterRef" :model="model")

        .pv-actions
          button.btn-cancel(@click="$emit('close')") Đóng
          button.btn-copy(@click="copy" :disabled="busy") 📋 Sao chép ảnh
          button.btn-confirm(@click="download" :disabled="busy") {{ busy ? 'Đang xuất...' : '⬇ Tải PNG' }}
</template>

<script setup>
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue';
import Swal from 'sweetalert2';
import PosterTemplate from './PosterTemplate.vue';
import { useLineupStore } from '../../../stores/lineupStore';
import { useThemeStore } from '../../../stores/themeStore';
import { getClassInfo } from '../../../theme/classColors';
import { buildPosterModel } from '../../../utils/posterModel';
import { renderPosterPng, downloadBlob, copyBlobToClipboard } from '../../../utils/posterExport';

const props = defineProps({ visible: { type: Boolean, default: false } });
defineEmits(['close']);

const store = useLineupStore();
const themeStore = useThemeStore();

const pad = (n) => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };

const dateText = ref(today());
const meetTime = ref('19:30');
const startTime = ref('20:00');
const slogan = ref('TRĂM SÔNG ĐỔ VỀ MỘT BIỂN · TỪ HỢP LƯU ĐẾN THIÊN THƯ');
const busy = ref(false);

const stageRef = ref(null);
const posterRef = ref(null);
const scale = ref(0.5);
const posterHeight = ref(1200);

const eventName = computed(() => {
  const ev = store.events.find((e) => e.messageId === store.eventId);
  return ev ? (ev.name || ev.title || '') : '';
});

const model = computed(() => buildPosterModel({
  title: store.title,
  eventName: eventName.value,
  dateText: dateText.value,
  meetTime: meetTime.value,
  startTime: startTime.value,
  slogan: slogan.value,
  divisions: store.divisions,
  resolveClass: (name) => getClassInfo(name),
}));

let ro = null;
const measure = () => {
  const w = stageRef.value?.clientWidth || 960;
  scale.value = Math.min(1, w / 1920);
  const el = posterRef.value?.$el;
  if (el) posterHeight.value = el.offsetHeight;
};

watch(() => props.visible, async (v) => {
  if (!v) { ro?.disconnect(); ro = null; return; }
  dateText.value = today();
  await nextTick();
  measure();
  if (typeof ResizeObserver !== 'undefined' && stageRef.value) {
    ro = new ResizeObserver(measure);
    ro.observe(stageRef.value);
  }
});
watch(model, () => nextTick(measure));
onBeforeUnmount(() => ro?.disconnect());

const render = () => renderPosterPng(posterRef.value.$el);

const download = async () => {
  busy.value = true;
  try {
    const blob = await render();
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    downloadBlob(blob, `tran-do-thien-thu-${stamp}.png`);
  } catch (e) {
    console.error('Lỗi xuất poster:', e);
    Swal.fire({ icon: 'error', title: 'Xuất ảnh thất bại', text: e.message || 'Đã có lỗi xảy ra.' });
  } finally {
    busy.value = false;
  }
};

const copy = async () => {
  busy.value = true;
  try {
    await copyBlobToClipboard(await render());
    Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Đã sao chép ảnh', showConfirmButton: false, timer: 1500 });
  } catch (e) {
    Swal.fire({ icon: 'error', title: 'Không sao chép được', text: e.message || 'Hãy dùng nút Tải PNG.' });
  } finally {
    busy.value = false;
  }
};
</script>

<style lang="stylus" scoped>
.modal-backdrop
  position fixed
  inset 0
  z-index 60
  display flex
  align-items center
  justify-content center
  background var(--shade-2)
  backdrop-filter blur(4px)
  padding 1rem

.pv-card
  width 100%
  max-width 78rem
  max-height 94vh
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

.pv-head
  display flex
  justify-content space-between
  align-items center
  padding 0.8rem 1.2rem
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

.pv-fields
  display flex
  flex-wrap wrap
  gap 0.6rem 1rem
  padding 0.7rem 1.2rem
  label
    display flex
    align-items center
    gap 0.4rem
    font-size 0.75rem
    font-weight 700
    &.wide
      flex 1
      min-width 16rem
    input
      flex 1
      padding 0.3rem 0.6rem
      border-radius 8px
      border 1px solid rgba(148, 163, 184, 0.5)
      background transparent
      color inherit
      font-size 0.8rem
      min-width 5rem

.pv-stage
  flex 1
  overflow auto
  padding 0 1.2rem
  background rgba(148, 163, 184, 0.08)

.pv-fit
  overflow hidden
  margin 0 auto

.pv-scale
  transform-origin top left

.pv-actions
  display flex
  justify-content flex-end
  gap 0.6rem
  padding 0.8rem 1.2rem
  border-top 1px solid rgba(148, 163, 184, 0.3)

.btn-cancel, .btn-copy, .btn-confirm
  padding 0.45rem 1.1rem
  border-radius 10px
  font-size 0.8rem
  font-weight 700
  cursor pointer
  border 1px solid rgba(148, 163, 184, 0.5)
  background transparent
  color inherit
  &:disabled
    opacity 0.5

.btn-confirm
  background var(--color-brand)
  border-color var(--color-brand)
  color #fff
</style>
