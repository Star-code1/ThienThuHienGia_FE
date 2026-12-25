<template lang="pug">
optgroup(v-if="groups.upcoming.length" label="Sắp tới")
  option(v-for="e in groups.upcoming" :key="e.messageId" :value="e.messageId") {{ eventLabel(e) }}
optgroup(v-if="groups.past.length" label="Đã qua")
  option(v-for="e in groups.past" :key="e.messageId" :value="e.messageId") {{ eventLabel(e) }}
</template>

<script setup>
import { computed } from 'vue';
import { splitEvents, eventLabel } from '../../utils/events';

const props = defineProps({ events: { type: Array, default: () => [] } });
const groups = computed(() => splitEvents(props.events));
</script>
