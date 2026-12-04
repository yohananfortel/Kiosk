<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { applyImageFallback, DAYS_IN_WEEK, formatShortDate } from '../utils/format';

const props = defineProps({
  active: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(['open-schedule']);

const base = import.meta.env.BASE_URL;
const logoUrl = `${base}img/logo.png`;

const currentDate = ref('');
const currentTimeStr = ref('');

const updateTime = () => {
  const now = new Date();
  const dayOfWeek = (DAYS_IN_WEEK[now.getDay()] || '').toLowerCase();

  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const seconds = now.getSeconds().toString().padStart(2, '0');

  currentDate.value = formatShortDate(now);
  currentTimeStr.value = `${dayOfWeek} ${hours}:${minutes}:${seconds}`;
};

let timer;
const startClock = () => {
  updateTime();
  if (!timer) {
    timer = setInterval(updateTime, 1000);
  }
};

const stopClock = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

watch(
  () => props.active,
  (isActive) => {
    if (isActive) startClock();
    else stopClock();
  }
);

onMounted(() => {
  if (props.active) startClock();
});

onUnmounted(() => {
  stopClock();
});

const handleLogoError = (e) => {
  applyImageFallback(e, `${base}img/college.png`);
};
</script>

<template>
  <div class="main-page" :class="{ 'main-page--paused': !active }">
    <div class="main-page__top">
      <img
        :src="logoUrl"
        alt="Емблема коледжу"
        class="main-page__logo"
        fetchpriority="high"
        decoding="sync"
        @error="handleLogoError"
      />
    </div>
    
    <div class="main-page__middle">
      <div class="main-page__time-container">
        <div class="main-page__date">{{ currentDate }}</div>
        <div class="main-page__time">{{ currentTimeStr }}</div>
      </div>
    </div>
    
    <div class="main-page__bottom">
      <button type="button" class="main-page__help-btn" @click="emit('open-schedule')">
        <span class="main-page__help-icon">
          <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"/>
            <path d="M12 16.5V17M12 7V13"/>
          </svg>
        </span>
        Торкніться щоб отримати допомогу
      </button>
    </div>
  </div>
</template>

<style scoped>
.main-page {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  width: 100%;
  padding: 40px 20px;
}

.main-page__top {
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 40px;
}

.main-page__logo {
  height: 160px;
  max-width: 100%;
  object-fit: contain;
}

.main-page__middle {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.main-page__time-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.main-page__date {
  font-size: 6.5rem;
  font-weight: 800;
  color: #064e3b;
  text-shadow: 0 4px 15px rgba(255, 255, 255, 0.8);
}

.main-page__time {
  font-size: 5.5rem;
  font-weight: 700;
  color: #064e3b;
  text-align: center;
  text-shadow: 0 4px 15px rgba(255, 255, 255, 0.8);
  letter-spacing: 2px;
}

.main-page__bottom {
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 60px;
}

.main-page__help-btn {
  display: flex;
  align-items: center;
  gap: 16px;
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  color: white;
  border: none;
  border-radius: 100px;
  padding: 24px 60px;
  font-size: 2.2rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 20px 40px rgba(5, 150, 105, 0.3);
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.2s ease;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.main-page__help-btn:active {
  transform: scale(0.95);
  box-shadow: 0 10px 20px rgba(5, 150, 105, 0.2);
}

.main-page__help-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pulse 2s infinite;
}

.main-page--paused .main-page__help-icon {
  animation: none;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}
</style>
