<script setup>
import { ref, watch, onMounted, onUnmounted } from "vue";
import Schedule from "./components/Schedule.vue";
import WelcomeToTheCollege from "./components/WelcomeToTheCollege.vue";
import MainPage from "./components/MainPage.vue";
import { applyImageFallback } from "./utils/format";

const currentPage = ref(1);
const totalPages = 3;

const kioskRef = ref(null);
const scheduleRef = ref(null);
const welcomeRef = ref(null);

const idleTimeout = ref(null);
const IDLE_TIME = 60000; // 60 секунд бездіяльності на звичайних екранах
const READING_IDLE_TIME = 90000; // 90 секунд при читанні новин або опису спеціальності
const COUNTDOWN_TIME = 10; // 10 секунд на підтвердження

const showInactivityModal = ref(false);
const countdown = ref(COUNTDOWN_TIME);
let countdownInterval = null;
let lastActivityReset = 0;

const clearIdleTimers = () => {
  if (idleTimeout.value) {
    clearTimeout(idleTimeout.value);
    idleTimeout.value = null;
  }
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
};

const resetScrollPositions = () => {
  const pages = kioskRef.value?.querySelectorAll?.(".kiosk__page");
  pages?.forEach((pageEl) => {
    pageEl.scrollTo?.({ top: 0, left: 0, behavior: "auto" });
  });
};

const getActiveIdleDuration = () => {
  return welcomeRef.value?.isReadingModalOpen ? READING_IDLE_TIME : IDLE_TIME;
};

const resetIdleTimer = (force = false) => {
  if (currentPage.value === 1 || showInactivityModal.value) return;

  const now = Date.now();
  if (!force && now - lastActivityReset < 500) return;
  lastActivityReset = now;

  if (idleTimeout.value) clearTimeout(idleTimeout.value);

  idleTimeout.value = setTimeout(() => {
    triggerInactivityModal();
  }, getActiveIdleDuration());
};

const handleScrollOrMoveActivity = () => {
  resetIdleTimer(false);
};

const handlePointerActivity = () => {
  resetIdleTimer(true);
};

const triggerInactivityModal = () => {
  // На головному екрані-заставці (сторінка 1) модальне вікно не потрібне
  if (currentPage.value === 1) {
    return;
  }

  showInactivityModal.value = true;
  countdown.value = COUNTDOWN_TIME;

  if (countdownInterval) clearInterval(countdownInterval);

  countdownInterval = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(countdownInterval);
      countdownInterval = null;
      handleInactivityTimeout();
    }
  }, 1000);
};

const handleInactivityTimeout = () => {
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  clearIdleTimers();
  showInactivityModal.value = false;
  currentPage.value = 1;
  if (welcomeRef.value?.closeModal) welcomeRef.value.closeModal();
  if (scheduleRef.value?.resetToDefault) scheduleRef.value.resetToDefault();
  resetScrollPositions();
};

const confirmPresence = () => {
  showInactivityModal.value = false;
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
  resetIdleTimer(true);
};

watch(currentPage, (newPage) => {
  if (newPage === 1) {
    clearIdleTimers();
    showInactivityModal.value = false;
    resetScrollPositions();
  } else {
    resetIdleTimer(true);
  }
});

watch(
  () => welcomeRef.value?.isReadingModalOpen,
  () => {
    if (currentPage.value !== 1 && !showInactivityModal.value) {
      resetIdleTimer(true);
    }
  }
);

const touchStartX = ref(0);
const touchStartY = ref(0);
const touchEndX = ref(0);
const touchEndY = ref(0);
const touchSwipeBlocked = ref(false);
const touchStartPageScrollTop = ref(0);
let activeTouchPageEl = null;

const isAnyModalOpen = () => {
  return Boolean(welcomeRef.value?.isModalOpen || showInactivityModal.value);
};

const isSwipeBlockedTarget = (target) => {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      "select, option, input, textarea, .schedule-table-wrap, .schedule-tabs, .schedule-week-grid, .kiosk-modal__overlay"
    )
  );
};

const handleTouchStart = (e) => {
  if (
    showInactivityModal.value ||
    isAnyModalOpen() ||
    e.touches.length !== 1 ||
    isSwipeBlockedTarget(e.target)
  ) {
    touchSwipeBlocked.value = true;
    activeTouchPageEl = null;
    return;
  }

  touchSwipeBlocked.value = false;
  touchStartX.value = e.changedTouches[0].screenX;
  touchStartY.value = e.changedTouches[0].screenY;
  activeTouchPageEl = e.currentTarget?.querySelector?.(".kiosk__page--active") || null;
  touchStartPageScrollTop.value = activeTouchPageEl ? activeTouchPageEl.scrollTop : 0;
};

const handleTouchMove = (e) => {
  if (e.touches.length > 1) {
    touchSwipeBlocked.value = true;
  }
};

const handleTouchCancel = () => {
  touchSwipeBlocked.value = true;
  activeTouchPageEl = null;
};

const handleTouchEnd = (e) => {
  if (touchSwipeBlocked.value || showInactivityModal.value || e.touches.length > 0) {
    touchSwipeBlocked.value = false;
    activeTouchPageEl = null;
    return;
  }

  if (
    activeTouchPageEl &&
    Math.abs(activeTouchPageEl.scrollTop - touchStartPageScrollTop.value) > 12
  ) {
    activeTouchPageEl = null;
    return;
  }

  activeTouchPageEl = null;
  touchEndX.value = e.changedTouches[0].screenX;
  touchEndY.value = e.changedTouches[0].screenY;
  handleSwipe();
};

const handleSwipe = () => {
  // Не перемикаємо головні сторінки, якщо користувач взаємодіє з модальним вікном
  if (isAnyModalOpen()) return;

  const diffX = touchEndX.value - touchStartX.value;
  const diffY = touchEndY.value - touchStartY.value;
  const minSwipeDistance = 90;

  // Горизонтальний свайп має чітко переважати вертикальний рух
  if (
    Math.abs(diffX) > minSwipeDistance &&
    Math.abs(diffX) > Math.abs(diffY) * 2 &&
    Math.abs(diffY) < 90
  ) {
    if (diffX < 0 && currentPage.value < totalPages) {
      currentPage.value++;
    } else if (diffX > 0 && currentPage.value > 1) {
      currentPage.value--;
    }
  }
};

const base = import.meta.env.BASE_URL;
const logoUrl = `${base}img/logo.png`;

const handleLogoError = (e) => {
  applyImageFallback(e, `${base}img/college.png`);
};

// Захист кіоску: повна заборона відкриття будь-яких посилань та переходу на сторонні сайти
const blockAllLinks = (e) => {
  const target = e.target?.closest?.("a");
  if (target) {
    e.preventDefault();
    e.stopPropagation();
  }
};

onMounted(() => {
  window.addEventListener("pointerdown", handlePointerActivity, { passive: true });
  window.addEventListener("touchmove", handleScrollOrMoveActivity, { passive: true });
  window.addEventListener("wheel", handleScrollOrMoveActivity, { passive: true });
  window.addEventListener("scroll", handleScrollOrMoveActivity, { capture: true, passive: true });
  window.addEventListener("click", blockAllLinks, { capture: true });
  window.addEventListener("auxclick", blockAllLinks, { capture: true });
});

onUnmounted(() => {
  clearIdleTimers();
  window.removeEventListener("pointerdown", handlePointerActivity);
  window.removeEventListener("touchmove", handleScrollOrMoveActivity);
  window.removeEventListener("wheel", handleScrollOrMoveActivity);
  window.removeEventListener("scroll", handleScrollOrMoveActivity, { capture: true });
  window.removeEventListener("click", blockAllLinks, { capture: true });
  window.removeEventListener("auxclick", blockAllLinks, { capture: true });
});
</script>

<template>
  <div class="kiosk-watermark" aria-hidden="true"></div>
  <div class="kiosk-bar"></div>

  <div
    ref="kioskRef"
    class="kiosk notranslate"
    translate="no"
    @touchstart.passive="handleTouchStart"
    @touchmove.passive="handleTouchMove"
    @touchend.passive="handleTouchEnd"
    @touchcancel.passive="handleTouchCancel"
  >
    <header v-if="currentPage !== 1" class="kiosk__header">
      <div class="kiosk__logo-box">
        <img
          :src="logoUrl"
          alt="Логотип ОКСНАУ"
          class="kiosk__logo-image"
          decoding="async"
          @error="handleLogoError"
        />
      </div>

      <Transition name="fade">
        <div v-if="currentPage === 3" class="kiosk__hero">
          <h1 class="kiosk__hero-title">Весь коледж на одному екрані</h1>
        </div>
      </Transition>
    </header>

    <div class="kiosk__pages">
      <div
        class="kiosk__page"
        :class="{
          'kiosk__page--active': currentPage === 1,
          'kiosk__page--left': currentPage > 1,
        }"
      >
        <MainPage class="kiosk__page-content" :active="currentPage === 1" @open-schedule="currentPage = 2" />
      </div>

      <div
        class="kiosk__page"
        :class="{
          'kiosk__page--active': currentPage === 2,
          'kiosk__page--left': currentPage > 2,
          'kiosk__page--right': currentPage < 2,
        }"
      >
        <Schedule ref="scheduleRef" :active="currentPage === 2" class="kiosk__page-content" @open-info="currentPage = 3" @open-main="currentPage = 1" />
      </div>

      <div
        class="kiosk__page"
        :class="{
          'kiosk__page--active': currentPage === 3,
          'kiosk__page--left': currentPage > 3,
          'kiosk__page--right': currentPage < 3,
        }"
      >
        <WelcomeToTheCollege
          ref="welcomeRef"
          class="kiosk__page-content"
          @open-schedule="currentPage = 2"
        />
      </div>
    </div>

    <!-- Вікно неактивності поверх усіх модалок (включно з Teleport у body) -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="showInactivityModal"
          class="inactivity-modal notranslate"
          translate="no"
          @click="confirmPresence"
        >
          <div class="inactivity-modal__content">
            <h2 class="inactivity-modal__title">Ви ще тут?</h2>
            <p class="inactivity-modal__text">Повернення на головний екран через <strong>{{ countdown }}</strong> сек.</p>
            <button type="button" class="inactivity-modal__btn" @click.stop="confirmPresence">Так, я тут</button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <div class="kiosk__dots" v-if="currentPage !== 1">
      <button
        type="button"
        class="kiosk__dot"
        :class="{ 'kiosk__dot--active': currentPage === 2 }"
        aria-label="Розклад занять"
        @click="currentPage = 2"
      ></button>
      <button
        type="button"
        class="kiosk__dot"
        :class="{ 'kiosk__dot--active': currentPage === 3 }"
        aria-label="Меню коледжу"
        @click="currentPage = 3"
      ></button>
    </div>
  </div>
</template>

<style>
/* ==========================================================================
   ГЛОБАЛЬНІ СТИЛІ КІОСКУ
   ========================================================================== */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

/* Кастомний сенсорний скролбар для сенсорних панелей / кіосків */
::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}
::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 8px;
}
::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 8px;
  border: 2px solid #f1f5f9;
}
::-webkit-scrollbar-thumb:active {
  background: #166534;
}

html,
body {
  width: 100vw;
  height: 100vh;
  overflow: hidden !important;
  overscroll-behavior: none;
  font-family: "Roboto", system-ui, -apple-system, sans-serif;
  background-color: #ffffff;
  color: #064e3b;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
}

button,
input,
select,
textarea {
  font-family: inherit;
}

button,
select {
  touch-action: manipulation;
}

/* Повна заборона переходу за посиланнями для автономного кіоску */
a,
a:visited,
a:hover,
a:active,
a:focus {
  pointer-events: none !important;
  cursor: default !important;
  text-decoration: none !important;
  color: inherit !important;
}

#app {
  position: relative;
  width: 100%;
  height: 100%;
  background-color: #ffffff;
  overflow: hidden;
}

.kiosk-watermark {
  position: fixed;
  inset: 0;
  background: url('@/assets/bg.png') no-repeat center center / cover;
  opacity: 0.1;
  pointer-events: none;
  z-index: 0;
  contain: strict;
  will-change: transform;
}

.kiosk-bar {
  position: relative;
  z-index: 1;
  height: 8px;
  background: #005f47;
  width: 100%;
}

/* ==========================================================================
   Блок: kiosk (Оболонка терміналу)
   Методологія: БЕМ
   ========================================================================== */

.kiosk {
  height: calc(100vh - 8px);
  display: flex;
  flex-direction: column;
  padding: 1.2rem;
  position: relative;
  z-index: 1;
  overflow: hidden;
}

.kiosk__header {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
}

.kiosk__logo-box {
  grid-column: 1;
  justify-self: start;
  display: flex;
  align-items: center;
}

.kiosk__logo-image {
  height: 130px;
  max-width: 100%;
  object-fit: contain;
}

.kiosk__hero {
  grid-column: 2;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.kiosk__hero-title {
  font-size: clamp(1.8rem, 2.4vw, 2.8rem);
  font-weight: 900;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #166534;
  text-shadow: 0 4px 15px rgba(22, 101, 52, 0.12);
}

/* ==========================================================================
   Сторінки кіоску (Слайдер)
   ========================================================================== */

.kiosk__pages {
  position: relative;
  flex: 1;
  width: 100%;
  overflow: hidden;
  margin-top: 10px;
}

.kiosk__page {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease, visibility 0s linear 0.3s;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  overflow-y: auto;
  overscroll-behavior: contain;
  touch-action: pan-y;
  contain: layout style;
  will-change: transform;
}

.kiosk__page--active {
  transform: translateX(0);
  opacity: 1;
  visibility: visible;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease, visibility 0s;
  pointer-events: auto;
}

.kiosk__page--left {
  transform: translateX(-100%);
}

.kiosk__page--right {
  transform: translateX(100%);
}

.kiosk__page-content {
  width: 100%;
  flex: 1;
}

/* ==========================================================================
   Елемент: kiosk__dots (Пагінація слайдера)
   ========================================================================== */

.kiosk__dots {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 0.8rem 0 1.2rem 0;
  z-index: 10;
}

.kiosk__dot {
  width: 48px;
  height: 48px;
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.kiosk__dot::after {
  content: "";
  display: block;
  width: 18px;
  height: 18px;
  background-color: #cbd5e1;
  border-radius: 50%;
  transition: width 0.25s ease, background-color 0.25s ease, border-radius 0.25s ease;
}

.kiosk__dot--active::after {
  background-color: #166534;
  width: 42px;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(22, 101, 52, 0.25);
}

/* Загальні анімації появи */
/* ==========================================================================
   Вікно неактивності
   ========================================================================== */
.inactivity-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(6, 78, 59, 0.88);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.inactivity-modal__content {
  background: #ffffff;
  padding: 50px 70px;
  border-radius: 24px;
  text-align: center;
  box-shadow: 0 20px 50px rgba(0,0,0,0.3);
  max-width: 600px;
}

.inactivity-modal__title {
  font-size: 3rem;
  color: #064e3b;
  margin-bottom: 20px;
  font-weight: 800;
}

.inactivity-modal__text {
  font-size: 1.8rem;
  color: #334155;
  margin-bottom: 40px;
}

.inactivity-modal__text strong {
  color: #e11d48;
  font-size: 2.2rem;
}

.inactivity-modal__btn {
  background-color: #00a53f;
  color: white;
  border: none;
  padding: 20px 50px;
  font-size: 2rem;
  font-weight: 700;
  border-radius: 16px;
  cursor: pointer;
  transition: transform 0.2s, background-color 0.2s;
  box-shadow: 0 8px 20px rgba(0, 165, 63, 0.3);
}

.inactivity-modal__btn:active {
  transform: scale(0.95);
  background-color: #008f36;
}
</style>

