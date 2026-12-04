<template>
  <div class="schedule__clock">
    <svg class="schedule__clock-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
    <div class="schedule__clock-details">
      <span class="schedule__time">{{ timeDisplay }}</span>
      <span class="schedule__date">{{ dateDisplay }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { formatLongDate } from '../utils/format';

const emit = defineEmits(['minute-change']);

const timeDisplay = ref('');
const dateDisplay = ref('');
let lastMinuteKey = '';
let timer;

const tick = () => {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');
  timeDisplay.value = `${hours}:${minutes}:${seconds}`;

  const minuteKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}-${now.getMinutes()}`;
  if (minuteKey !== lastMinuteKey) {
    lastMinuteKey = minuteKey;
    dateDisplay.value = formatLongDate(now);
    emit('minute-change', now);
  }
};

onMounted(() => {
  tick();
  timer = setInterval(tick, 1000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>

<style scoped>
.schedule__clock {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f0fdf4;
  border: 2px solid #bbf7d0;
  padding: 8px 18px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(22, 101, 52, 0.05);
}

.schedule__clock-svg {
  color: #166534;
  flex-shrink: 0;
}

.schedule__clock-details {
  display: flex;
  flex-direction: column;
}

.schedule__time {
  font-size: 1.4rem;
  font-weight: 800;
  color: #166534;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.schedule__date {
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
  text-transform: capitalize;
}
</style>
