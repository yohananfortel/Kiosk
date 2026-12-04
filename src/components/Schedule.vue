<template>
  <div class="schedule">
    <!-- Шапка з назвою та годинником -->
    <header class="schedule__header">
      <div class="schedule__brand">
        <h2 class="schedule__title">Розклад занять</h2>
        <span class="schedule__badge">ВСП «Охтирський фаховий коледж СНАУ»</span>
      </div>

      <div class="schedule__info-bar">
        <div
          class="schedule__week-pill"
          :class="currentWeekType === 'numerator' ? 'schedule__week-pill--numerator' : 'schedule__week-pill--denominator'"
        >
          <span class="schedule__week-label">Зараз:</span>
          <strong class="schedule__week-value">{{ currentWeekLabel }}</strong>
        </div>

        <LiveClock @minute-change="handleMinuteChange" />

        <button
          type="button"
          class="schedule__info-btn"
          title="Інша інформація"
          @click="emit('open-info')"
        >
          Інша інформація
        </button>

        <button
          type="button"
          class="schedule__info-btn schedule__main-btn"
          title="На головний екран"
          @click="emit('open-main')"
        >
          На головний екран
        </button>
      </div>
    </header>

    <!-- Панель керування: Вибір групи, курсу, дня та перемикач режимів -->
    <section class="schedule__toolbar">
      <div class="schedule__filter-group">
        <!-- Випадаючий список груп -->
        <div class="schedule__field">
          <label for="schedule-group-select" class="schedule__label">Група:</label>
          <div class="schedule__select-box">
            <select
              id="schedule-group-select"
              name="group"
              v-model="selectedGroup"
              class="schedule__select schedule__select--group"
            >
              <option value="all">Усі групи</option>
              <option
                v-for="group in availableGroups"
                :key="group"
                :value="group"
              >
                Група {{ group }}
              </option>
            </select>
          </div>
        </div>

        <!-- Фільтри за курсами -->
        <div v-if="courses.length > 0" class="schedule__course-chips">
          <button
            type="button"
            class="schedule__chip"
            :class="{ 'schedule__chip--active': selectedCourse === 'all' }"
            @click="selectedCourse = 'all'"
          >
            Всі курси
          </button>
          <button
            v-for="c in courses"
            :key="c"
            type="button"
            class="schedule__chip"
            :class="{ 'schedule__chip--active': selectedCourse === c }"
            @click="selectedCourse = c"
          >
            {{ c }} курс
          </button>
        </div>
      </div>

      <!-- Перемикач режиму відображення: Картки vs Таблиця -->
      <div class="schedule__view-switcher">
        <button
          type="button"
          class="schedule__switch-btn"
          :class="{ 'schedule__switch-btn--active': viewMode === 'cards' }"
          @click="viewMode = 'cards'"
        >
          Картки розкладу
        </button>
        <button
          type="button"
          class="schedule__switch-btn"
          :class="{ 'schedule__switch-btn--active': viewMode === 'table' }"
          @click="viewMode = 'table'"
        >
          Зведена таблиця
        </button>
      </div>
    </section>

    <!-- Стан: Завантаження -->
    <div v-if="loading && scheduleData.length === 0" class="kiosk-state kiosk-state--loading">
      <div class="kiosk-spinner"></div>
      <p>Завантаження та обробка розкладу занять...</p>
    </div>

    <!-- Стан: Помилка -->
    <div v-else-if="error && scheduleData.length === 0" class="kiosk-state kiosk-state--error">
      <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <p>{{ error }}</p>
      <button type="button" class="schedule__retry-btn" @click="fetchData(true)">Спробувати знову</button>
    </div>

    <!-- Основний вміст -->
    <main v-else-if="hasActivated" class="schedule__main">
      <!-- Вкладки вибору дня тижня -->
      <nav ref="tabsRef" class="schedule-tabs" aria-label="Вибір дня тижня">
        <button
          v-for="day in WORK_DAYS"
          :key="day"
          type="button"
          class="schedule-tabs__tab"
          :class="{
            'schedule-tabs__tab--active': selectedDay === day,
            'schedule-tabs__tab--today': currentDayName === day,
          }"
          @click="selectedDay = day"
        >
          <span class="schedule-tabs__name">{{ day }}</span>
          <span v-if="currentDayName === day" class="schedule-tabs__indicator">Сьогодні</span>
          <span v-else-if="isWeekend && day === 'Понеділок'" class="schedule-tabs__sub">Найближчий</span>
        </button>

        <button
          v-if="selectedGroup !== 'all'"
          type="button"
          class="schedule-tabs__tab schedule-tabs__tab--all"
          :class="{ 'schedule-tabs__tab--active': selectedDay === 'all' }"
          @click="selectedDay = 'all'"
        >
          <span class="schedule-tabs__name">Весь тиждень</span>
        </button>
      </nav>

      <!-- ВАРІАНТ 1: УСІ ГРУПИ ТА ЇХНІЙ РОЗКЛАД -->
      <div v-if="viewMode === 'cards' && selectedGroup === 'all'" class="schedule-all-groups">
        <div class="schedule-all-groups__banner">
          <div class="schedule-all-groups__info">
            <span class="schedule-all-groups__label">Розклад усіх груп на:</span>
            <span class="schedule-all-groups__day-name">{{ activeDayTitle }}</span>
          </div>

          <div class="schedule-all-groups__counter">
            Показано груп: <strong>{{ displayGroups.length }}</strong>
          </div>
        </div>

        <div class="groups-grid">
          <div
            v-for="group in displayGroups"
            :key="group"
            class="group-schedule-card"
          >
            <div class="group-schedule-card__header">
              <h3 class="group-schedule-card__title">Група {{ group }}</h3>
              <button
                type="button"
                class="group-schedule-card__select-btn"
                title="Переглянути детальний розклад цієї групи"
                @click="selectedGroup = group"
              >
                Тільки ця група →
              </button>
            </div>

            <div class="group-schedule-card__lessons">
              <div
                v-for="slot in getGroupDaySlots(effectiveDayName, group)"
                :key="slot.para"
                class="group-lesson-row"
                :class="{
                  'group-lesson-row--active': activeTodayPara === slot.para,
                  'group-lesson-row--empty': !slot.subject,
                }"
              >
                <div class="group-lesson-row__time-col">
                  <span class="group-lesson-row__para">{{ slot.para }} пара</span>
                  <span class="group-lesson-row__time">{{ TIME_TAB[slot.para - 1]?.[0] }}</span>
                  <span
                    v-if="activeTodayPara === slot.para"
                    class="group-lesson-row__live-badge"
                  >
                    Зараз
                  </span>
                </div>

                <div class="group-lesson-row__info-col">
                  <template v-if="slot.subject">
                    <div class="group-lesson-row__subject">{{ slot.subject }}</div>
                    <div v-if="slot.teacher" class="group-lesson-row__teacher">
                      {{ slot.teacher }}
                    </div>
                  </template>
                  <div v-else class="group-lesson-row__empty">—</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ВАРІАНТ 2: РОЗКЛАД КОНКРЕТНОЇ ОБРАНОЇ ГРУПИ -->
      <div v-else-if="viewMode === 'cards' && selectedGroup !== 'all'" class="schedule-single-group">
        <div class="schedule-single-group__banner">
          <div class="schedule-single-group__target">
            <span class="schedule-single-group__label">Група:</span>
            <span class="schedule-single-group__group-name">{{ selectedGroup }}</span>
            <button
              type="button"
              class="schedule-single-group__back-btn"
              @click="selectedGroup = 'all'"
            >
              ← Показати всі групи
            </button>
          </div>

          <div class="schedule-single-group__day-info">
            <span class="schedule-single-group__day-name">{{ activeDayTitle }}</span>
            <span v-if="selectedDay === currentDayName && !isWeekend" class="schedule-single-group__badge-live">
              Зараз у коледжі
            </span>
          </div>
        </div>

        <!-- Денний вигляд для однієї групи -->
        <div v-if="selectedDay !== 'all'" class="schedule-cards-list">
          <article
            v-for="slot in selectedGroupDaySlots"
            :key="slot.para"
            class="lesson-card"
            :class="{
              'lesson-card--active': activeTodayPara === slot.para,
              'lesson-card--empty': !slot.subject,
            }"
          >
            <div class="lesson-card__meta">
              <div class="lesson-card__num">{{ slot.para }} пара</div>
              <div class="lesson-card__time">{{ TIME_TAB[slot.para - 1]?.join(' - ') }}</div>
              <div v-if="activeTodayPara === slot.para" class="lesson-card__badge-live">
                <span class="lesson-card__live-dot"></span>
                Зараз іде
              </div>
            </div>

            <div class="lesson-card__details">
              <template v-if="slot.subject">
                <div class="lesson-card__header">
                  <h3 class="lesson-card__subject">{{ slot.subject }}</h3>
                </div>

                <div v-if="slot.teacher" class="lesson-card__teacher-row">
                  <span class="lesson-card__teacher-label">Викладач:</span>
                  <span class="lesson-card__teacher-name">{{ slot.teacher }}</span>
                </div>
              </template>

              <div v-else class="lesson-card__empty-state">
                <span class="lesson-card__empty-text">Занять немає</span>
              </div>
            </div>
          </article>
        </div>

        <!-- Тижневий вигляд для однієї групи -->
        <div v-else ref="weekGridRef" class="schedule-week-grid">
          <div
            v-for="day in WORK_DAYS"
            :key="day"
            class="week-column"
            :class="{ 'week-column--today': currentDayName === day }"
          >
            <div class="week-column__header">
              <h3 class="week-column__title">{{ day }}</h3>
              <span v-if="currentDayName === day" class="week-column__badge-today">Сьогодні</span>
            </div>

            <div class="week-column__lessons">
              <div
                v-for="slot in getGroupDaySlots(day, selectedGroup)"
                :key="slot.para"
                class="week-lesson"
                :class="{
                  'week-lesson--active': currentDayName === day && activeParaIndex === slot.para,
                  'week-lesson--empty': !slot.subject,
                }"
              >
                <div class="week-lesson__top">
                  <span class="week-lesson__num">{{ slot.para }} пара</span>
                  <span class="week-lesson__time">{{ TIME_TAB[slot.para - 1]?.[0] }}</span>
                </div>

                <div v-if="slot.subject" class="week-lesson__body">
                  <div class="week-lesson__subject">{{ slot.subject }}</div>
                  <div v-if="slot.teacher" class="week-lesson__teacher">{{ slot.teacher }}</div>
                </div>
                <div v-else class="week-lesson__empty">—</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ВАРІАНТ 3: ЗВЕДЕНА ТАБЛИЦЯ -->
      <ScheduleTableView
        v-else
        ref="tableViewRef"
        :work-days="WORK_DAYS"
        :lessons-per-day="LESSONS_PER_DAY"
        :time-tab="TIME_TAB"
        :groups="tableGroups"
        :selected-group="selectedGroup"
        :current-day-name="currentDayName"
        :active-para-index="activeParaIndex"
        :get-para-cells="getTableParaCells"
      />
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import LiveClock from './LiveClock.vue';
import ScheduleTableView from './ScheduleTableView.vue';
import { DAYS_IN_WEEK, WORK_DAYS } from '../utils/format';
import { getCachedData, setCachedData, getApiUrl, fetchWithTimeout } from '../utils/cache';
import {
  LESSONS_PER_DAY,
  TIME_TAB,
  TIME_TAB_MINUTES,
  EMPTY_LESSON,
  EMPTY_DAY_SLOTS,
  getWeekType,
  getWeekLabel,
  getDefaultWorkDay,
  getDateKey,
  buildLessonsMap,
  buildGroupDaySlotsMap,
  discoverLatestSchedulePath,
  parseScheduleExcel,
  DEFAULT_EXCEL_PATH,
} from '../utils/scheduleParser';

const props = defineProps({
  active: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(['open-info', 'open-main']);

const hasActivated = ref(props.active);
const currentTime = ref(new Date());
const scheduleData = ref([]);
const groups = ref([]);
const selectedGroup = ref('all');
const selectedCourse = ref('all');
const selectedDay = ref(getDefaultWorkDay());
const viewMode = ref('cards');
const loading = ref(true);
const error = ref(null);
const tabsRef = ref(null);
const weekGridRef = ref(null);
const tableViewRef = ref(null);

let lastDateKey = getDateKey(currentTime.value);

const resetToDefault = () => {
  selectedGroup.value = 'all';
  selectedCourse.value = 'all';
  selectedDay.value = getDefaultWorkDay();
  viewMode.value = 'cards';
  tabsRef.value?.scrollTo?.({ top: 0, left: 0, behavior: 'auto' });
  weekGridRef.value?.scrollTo?.({ top: 0, left: 0, behavior: 'auto' });
  tableViewRef.value?.resetScroll?.();
  if (document.activeElement && document.activeElement.blur) {
    document.activeElement.blur();
  }
};

watch(
  () => props.active,
  (isActive) => {
    if (isActive) {
      hasActivated.value = true;
      const todayKey = getDateKey(new Date());
      if (todayKey !== lastDateKey) {
        lastDateKey = todayKey;
        resetToDefault();
      }
    }
  },
  { immediate: true }
);

const handleMinuteChange = (date) => {
  const newKey = getDateKey(date);
  const prevDefaultDay = getDefaultWorkDay(currentTime.value);
  currentTime.value = date;
  if (newKey !== lastDateKey) {
    lastDateKey = newKey;
    if (selectedDay.value === prevDefaultDay || !props.active) {
      selectedDay.value = getDefaultWorkDay(date);
    }
  }
};

const currentDayName = computed(() => DAYS_IN_WEEK[currentTime.value.getDay()] || '');
const currentWeekType = computed(() => getWeekType(currentTime.value));
const currentWeekLabel = computed(() => getWeekLabel(currentWeekType.value));

const isWeekend = computed(() => {
  const day = currentTime.value.getDay();
  return day === 0 || day === 6;
});

const effectiveDayName = computed(() => {
  if (selectedDay.value === 'all') {
    return isWeekend.value ? 'Понеділок' : currentDayName.value;
  }
  return selectedDay.value;
});

const activeDayTitle = computed(() => {
  if (selectedGroup.value !== 'all' && selectedDay.value === 'all') {
    return 'Весь навчальний тиждень';
  }
  if (selectedDay.value === currentDayName.value && !isWeekend.value) {
    return `${selectedDay.value} (сьогодні)`;
  }
  if (isWeekend.value && effectiveDayName.value === 'Понеділок') {
    return 'Понеділок (найближчий навчальний день)';
  }
  return effectiveDayName.value;
});

const courses = computed(() => {
  const set = new Set();
  groups.value.forEach((g) => {
    const match = String(g).trim().match(/^(\d)/);
    if (match) set.add(match[1]);
  });
  return Array.from(set).sort();
});

const availableGroups = computed(() => {
  if (selectedCourse.value === 'all') return groups.value;
  return groups.value.filter((g) => String(g).trim().startsWith(selectedCourse.value));
});

watch(selectedCourse, () => {
  if (selectedGroup.value !== 'all' && !availableGroups.value.includes(selectedGroup.value)) {
    selectedGroup.value = 'all';
  }
});

// Скидаємо "Весь тиждень" на поточний день при поверненні до режиму "Усі групи"
watch(selectedGroup, (newGroup) => {
  if (newGroup === 'all' && selectedDay.value === 'all') {
    selectedDay.value = getDefaultWorkDay(currentTime.value);
  }
});

const displayGroups = computed(() =>
  availableGroups.value.length > 0 ? availableGroups.value : groups.value
);

const tableGroups = computed(() =>
  selectedGroup.value !== 'all' ? [selectedGroup.value] : displayGroups.value
);

const currentMinutesOfDay = computed(
  () => currentTime.value.getHours() * 60 + currentTime.value.getMinutes()
);

const activeParaIndex = computed(() => {
  if (isWeekend.value) return -1;
  const now = currentMinutesOfDay.value;
  for (let i = 0; i < TIME_TAB_MINUTES.length; i++) {
    const [start, end] = TIME_TAB_MINUTES[i];
    if (now >= start && now <= end) return i + 1;
  }
  return -1;
});

const activeTodayPara = computed(() =>
  !isWeekend.value && effectiveDayName.value === currentDayName.value
    ? activeParaIndex.value
    : -1
);

const lessonsMap = computed(() => buildLessonsMap(scheduleData.value, currentWeekType.value));

const getLesson = (dayName, para, groupName) => {
  if (!groupName) return EMPTY_LESSON;
  return lessonsMap.value.get(`${dayName}|${para}|${groupName}`) || EMPTY_LESSON;
};

const groupDaySlotsMap = computed(() => buildGroupDaySlotsMap(groups.value, lessonsMap.value));

const getGroupDaySlots = (dayName, groupName) => {
  if (!groupName) return EMPTY_DAY_SLOTS;
  return groupDaySlotsMap.value.get(`${dayName}|${groupName}`) || EMPTY_DAY_SLOTS;
};

const selectedGroupDaySlots = computed(() =>
  selectedGroup.value === 'all'
    ? EMPTY_DAY_SLOTS
    : getGroupDaySlots(effectiveDayName.value, selectedGroup.value)
);

const tableRowsMap = computed(() => {
  const map = new Map();
  const visibleGroups = tableGroups.value;
  for (const dayName of WORK_DAYS) {
    for (let para = 1; para <= LESSONS_PER_DAY; para++) {
      const cells = visibleGroups.map((group) => {
        const lesson = getLesson(dayName, para, group);
        return { group, subject: lesson.subject, teacher: lesson.teacher };
      });
      map.set(`${dayName}|${para}`, cells);
    }
  }
  return map;
});

const getTableParaCells = (dayName, para) =>
  tableRowsMap.value.get(`${dayName}|${para}`) || [];

const SCHEDULE_BUNDLE_KEY = 'parsed_schedule_bundle_v2';
const LEGACY_SCHEDULE_KEY = 'parsed_schedule_2026_sem1_new2';
const LEGACY_GROUPS_KEY = 'parsed_groups_2026_sem1_new2';

const restoreCachedSchedule = () => {
  const bundle = getCachedData(SCHEDULE_BUNDLE_KEY, true);
  if (bundle?.rows?.length > 0 && bundle?.groups?.length > 0) {
    scheduleData.value = bundle.rows;
    groups.value = bundle.groups;
    return true;
  }
  const legacySchedule = getCachedData(LEGACY_SCHEDULE_KEY, true);
  const legacyGroups = getCachedData(LEGACY_GROUPS_KEY, true);
  if (legacySchedule?.length > 0 && legacyGroups?.length > 0) {
    scheduleData.value = legacySchedule;
    groups.value = legacyGroups;
    return true;
  }
  return false;
};

const downloadExcelResponse = async (path) => {
  const resp = await fetchWithTimeout(getApiUrl(path));
  if (!resp || !resp.ok) {
    throw new Error(`HTTP ${resp?.status || 'fetch'} for ${path}`);
  }
  return resp.arrayBuffer();
};

const fetchData = async (forceRefresh = false) => {
  try {
    loading.value = true;
    error.value = null;

    if (!forceRefresh) {
      restoreCachedSchedule();
    }

    const discoveredPath = await discoverLatestSchedulePath();
    let arrayBuffer;
    let activePath = discoveredPath;

    try {
      arrayBuffer = await downloadExcelResponse(discoveredPath);
    } catch {
      if (discoveredPath !== DEFAULT_EXCEL_PATH) {
        activePath = DEFAULT_EXCEL_PATH;
        arrayBuffer = await downloadExcelResponse(DEFAULT_EXCEL_PATH);
      } else {
        throw new Error('Не вдалося завантажити файл розкладу');
      }
    }

    const { rows, groups: parsedGroups } = await parseScheduleExcel(arrayBuffer);
    if (rows.length > 0 && parsedGroups.length > 0) {
      scheduleData.value = rows;
      groups.value = parsedGroups;
      setCachedData(
        SCHEDULE_BUNDLE_KEY,
        { path: activePath, rows, groups: parsedGroups },
        1000 * 60 * 60 * 6,
      );
    }
  } catch (err) {
    if (scheduleData.value.length === 0) {
      error.value = "Не вдалося завантажити розклад. Будь ласка, перевірте звʼязок з інтернетом.";
    }
    console.error('[Schedule] Помилка завантаження:', err);
  } finally {
    loading.value = false;
  }
};

let prewarmTimer = 0;
let deferredFetchTimer = 0;

onMounted(() => {
  const hasCache = restoreCachedSchedule();
  if (hasCache) {
    loading.value = false;
  }
  prewarmTimer = setTimeout(() => {
    hasActivated.value = true;
  }, 450);
  deferredFetchTimer = setTimeout(() => {
    fetchData();
  }, hasCache ? 750 : 350);
});

onUnmounted(() => {
  if (prewarmTimer) clearTimeout(prewarmTimer);
  if (deferredFetchTimer) clearTimeout(deferredFetchTimer);
});

defineExpose({
  resetToDefault,
});
</script>

<style scoped>
/* ==========================================================================
   Блок: schedule (Розклад занять кіоску)
   ========================================================================== */

.schedule {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100%;
  padding: 10px 15px 30px;
  color: #0f172a;
  background-color: transparent;
}

.schedule__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 2px solid #e2e8f0;
  margin-bottom: 20px;
}

.schedule__brand {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.schedule__title {
  font-size: 2.2rem;
  font-weight: 800;
  color: #166534;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0;
  line-height: 1.1;
}

.schedule__badge {
  font-size: 1rem;
  font-weight: 600;
  color: #64748b;
}

.schedule__info-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.schedule__info-btn {
  background: #16a34a;
  color: white;
  border: none;
  border-radius: 12px;
  padding: 10px 20px;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.2s ease;
  box-shadow: 0 4px 10px rgba(22, 163, 74, 0.2);
}

.schedule__info-btn:active {
  transform: scale(0.95);
}

.schedule__main-btn {
  background: #0284c7;
  box-shadow: 0 4px 10px rgba(2, 132, 199, 0.2);
}

.schedule__week-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: 14px;
  border: 2px solid #bbf7d0;
  background: #f0fdf4;
  color: #166534;
  font-size: 1.05rem;
  font-weight: 700;
  user-select: none;
}

.schedule__week-pill--denominator {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #1d4ed8;
}

.schedule__week-label {
  font-weight: 600;
  opacity: 0.85;
}

.schedule__week-value {
  font-weight: 800;
}

/* Панель інструментів */
.schedule__toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  padding: 16px 22px;
  margin-bottom: 24px;
}

.schedule__filter-group {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.schedule__field {
  display: flex;
  align-items: center;
  gap: 12px;
}

.schedule__label {
  font-size: 1.25rem;
  font-weight: 800;
  color: #1e293b;
}

.schedule__select-box {
  position: relative;
}

.schedule__select--group {
  min-width: 200px;
  padding: 12px 42px 12px 18px;
  font-size: 1.3rem;
  font-weight: 800;
  color: #166534;
  background-color: #ffffff;
  border: 2px solid #86efac;
  border-radius: 14px;
  cursor: pointer;
  outline: none;
  appearance: auto;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.04);
  transition: border-color 0.2s, box-shadow 0.2s;
}

.schedule__select--group:focus {
  border-color: #166534;
  box-shadow: 0 0 0 3px rgba(22, 101, 52, 0.15);
}

.schedule__course-chips {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.schedule__chip {
  padding: 8px 16px;
  font-size: 1rem;
  font-weight: 700;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.schedule__chip:active {
  transform: scale(0.96);
}

.schedule__chip--active {
  background: #166534;
  color: #ffffff;
  border-color: #166534;
  box-shadow: 0 4px 10px rgba(22, 101, 52, 0.2);
}

.schedule__view-switcher {
  display: flex;
  background: #e2e8f0;
  padding: 4px;
  border-radius: 14px;
  gap: 4px;
}

.schedule__switch-btn {
  padding: 10px 18px;
  font-size: 1.05rem;
  font-weight: 700;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #475569;
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.2s ease, color 0.2s ease;
}

.schedule__switch-btn:active {
  transform: scale(0.96);
}

.schedule__switch-btn--active {
  background: #ffffff;
  color: #166534;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.schedule__retry-btn {
  padding: 12px 28px;
  font-size: 1.15rem;
  font-weight: 700;
  background: #dc2626;
  color: white;
  border: none;
  border-radius: 12px;
  cursor: pointer;
}

/* Вкладки днів тижня */
.schedule-tabs {
  display: flex;
  align-items: stretch;
  gap: 10px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  touch-action: pan-x pan-y;
  padding-bottom: 8px;
  margin-bottom: 20px;
}

.schedule-tabs__tab {
  flex: 1;
  min-width: 130px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: #f8fafc;
  border: 2px solid #e2e8f0;
  border-radius: 16px;
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
  user-select: none;
}

.schedule-tabs__tab:active {
  transform: scale(0.97);
}

.schedule-tabs__tab--active {
  background: #166534 !important;
  color: #ffffff !important;
  border-color: #166534 !important;
  box-shadow: 0 8px 18px rgba(22, 101, 52, 0.25);
  transform: translateY(-2px);
}

.schedule-tabs__name {
  font-size: 1.2rem;
  font-weight: 800;
  color: #334155;
}

.schedule-tabs__tab--active .schedule-tabs__name {
  color: #ffffff;
}

.schedule-tabs__sub {
  font-size: 0.85rem;
  font-weight: 600;
  color: #64748b;
}

.schedule-tabs__tab--active .schedule-tabs__sub {
  color: #bbf7d0;
}

.schedule-tabs__indicator {
  font-size: 0.75rem;
  font-weight: 700;
  background: #dcfce7;
  color: #15803d;
  padding: 2px 8px;
  border-radius: 10px;
}

.schedule-tabs__tab--active .schedule-tabs__indicator {
  background: #14532d;
  color: #86efac;
}

.schedule-tabs__tab--all {
  background: #fafaf9;
  border-color: #e7e5e4;
}

/* Варіант 1: Усі групи */
.schedule-all-groups {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.schedule-all-groups__banner,
.schedule-single-group__banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 16px;
  padding: 14px 22px;
}

.schedule-all-groups__info,
.schedule-single-group__target,
.schedule-single-group__day-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.schedule-all-groups__label,
.schedule-single-group__label {
  font-size: 1.15rem;
  font-weight: 700;
  color: #166534;
}

.schedule-all-groups__day-name {
  font-size: 1.4rem;
  font-weight: 900;
  color: #064e3b;
}

.schedule-all-groups__counter {
  font-size: 1rem;
  font-weight: 600;
  color: #475569;
}

.groups-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
  width: 100%;
}

.group-schedule-card {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 2px solid #cbd5e1;
  border-radius: 20px;
  contain: layout style paint;
}

.group-schedule-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #166534;
  color: #ffffff;
  padding: 12px 18px;
  border-radius: 17px 17px 0 0;
}

.group-schedule-card__title {
  font-size: 1.35rem;
  font-weight: 800;
  margin: 0;
  letter-spacing: 0.3px;
}

.group-schedule-card__select-btn {
  padding: 6px 12px;
  font-size: 0.85rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
}

.group-schedule-card__select-btn:active {
  background: rgba(255, 255, 255, 0.35);
  transform: scale(0.95);
}

.group-schedule-card__lessons {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  flex: 1;
}

.group-lesson-row {
  display: flex;
  align-items: center;
  border: 1px solid #f1f5f9;
  border-radius: 12px;
  padding: 8px 12px;
  gap: 12px;
  background: #ffffff;
}

.group-lesson-row--active {
  background: #f0fdf4;
  border-color: #22c55e;
  box-shadow: 0 0 0 1px #22c55e;
}

.group-lesson-row--empty {
  background: #f8fafc;
  opacity: 0.65;
}

.group-lesson-row__time-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 60px;
  padding-right: 10px;
  border-right: 1px solid #e2e8f0;
}

.group-lesson-row__para {
  font-size: 0.95rem;
  font-weight: 800;
  color: #166534;
}

.group-lesson-row__time {
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
}

.group-lesson-row__live-badge {
  font-size: 0.65rem;
  font-weight: 800;
  color: #15803d;
  background: #dcfce7;
  padding: 1px 5px;
  border-radius: 6px;
  margin-top: 2px;
}

.group-lesson-row__info-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.group-lesson-row__subject {
  font-size: 1.05rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.group-lesson-row__teacher {
  font-size: 0.85rem;
  font-weight: 600;
  color: #166534;
}

.group-lesson-row__empty {
  color: #cbd5e1;
  font-weight: 700;
}

/* Варіант 2: Одна група */
.schedule-single-group {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.schedule-single-group__group-name {
  font-size: 1.5rem;
  font-weight: 900;
  color: #064e3b;
  background: #ffffff;
  padding: 4px 14px;
  border-radius: 10px;
  border: 1px solid #86efac;
}

.schedule-single-group__back-btn {
  padding: 6px 14px;
  font-size: 0.95rem;
  font-weight: 700;
  background: #ffffff;
  color: #166534;
  border: 1px solid #86efac;
  border-radius: 10px;
  cursor: pointer;
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.schedule-single-group__back-btn:active {
  background: #e2e8f0;
  transform: scale(0.96);
}

.schedule-single-group__day-name {
  font-size: 1.3rem;
  font-weight: 800;
  color: #1e293b;
}

.schedule-single-group__badge-live {
  font-size: 0.9rem;
  font-weight: 700;
  color: #15803d;
  background: #dcfce7;
  padding: 4px 12px;
  border-radius: 12px;
}

.schedule-cards-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.lesson-card {
  display: flex;
  align-items: stretch;
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 20px;
  padding: 18px 24px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.03);
  contain: layout style paint;
}

.lesson-card--active {
  background: #f0fdf4;
  border-color: #22c55e;
  box-shadow: 0 8px 25px rgba(34, 197, 94, 0.15);
}

.lesson-card--empty {
  background: #f8fafc;
  opacity: 0.85;
  border-style: dashed;
}

.lesson-card__meta {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-width: 140px;
  padding-right: 24px;
  border-right: 2px solid #f1f5f9;
  text-align: center;
}

.lesson-card__num {
  font-size: 1.4rem;
  font-weight: 900;
  color: #166534;
  margin-bottom: 4px;
}

.lesson-card__time {
  font-size: 1.05rem;
  font-weight: 700;
  color: #64748b;
  background: #f1f5f9;
  padding: 4px 10px;
  border-radius: 8px;
}

.lesson-card__badge-live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  font-size: 0.85rem;
  font-weight: 800;
  color: #15803d;
  background: #dcfce7;
  padding: 3px 10px;
  border-radius: 12px;
}

.lesson-card__live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #22c55e;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(0.95); opacity: 0.75; }
  50% { transform: scale(1.1); opacity: 1; }
}

.lesson-card__details {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 24px;
  flex: 1;
  gap: 8px;
}

.lesson-card__header {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.lesson-card__subject {
  font-size: 1.55rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
  line-height: 1.25;
}

.lesson-card__teacher-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.lesson-card__teacher-label {
  font-size: 1.1rem;
  font-weight: 600;
  color: #64748b;
}

.lesson-card__teacher-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: #166534;
}

.lesson-card__empty-state {
  display: flex;
  align-items: center;
  color: #94a3b8;
}

.lesson-card__empty-text {
  font-size: 1.2rem;
  font-weight: 600;
}

/* Тижнева сітка для 1 групи */
.schedule-week-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(180px, 1fr));
  gap: 14px;
  width: 100%;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  touch-action: pan-x pan-y;
}

.week-column {
  display: flex;
  flex-direction: column;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  overflow: hidden;
  contain: layout style paint;
}

.week-column--today {
  border: 2px solid #166534;
  background: #f0fdf4;
}

.week-column__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #e2e8f0;
  padding: 12px 14px;
}

.week-column--today .week-column__header {
  background: #166534;
  color: #ffffff;
}

.week-column__title {
  font-size: 1.15rem;
  font-weight: 800;
  margin: 0;
}

.week-column__badge-today {
  font-size: 0.75rem;
  font-weight: 800;
  background: #dcfce7;
  color: #15803d;
  padding: 2px 6px;
  border-radius: 6px;
}

.week-column__lessons {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  flex: 1;
}

.week-lesson {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 8px 10px;
  gap: 4px;
  min-height: 85px;
}

.week-lesson--active {
  border-color: #22c55e;
  background: #f0fdf4;
}

.week-lesson--empty {
  background: #f8fafc;
  border-style: dashed;
}

.week-lesson__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  width: 100%;
  font-size: 0.8rem;
  font-weight: 700;
  color: #64748b;
  border-bottom: 1px solid #f1f5f9;
  padding-bottom: 2px;
}

.week-lesson__subject {
  font-size: 0.95rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.week-lesson__teacher {
  font-size: 0.8rem;
  font-weight: 600;
  color: #166534;
}

.week-lesson__empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #cbd5e1;
  font-weight: 700;
}
</style>
