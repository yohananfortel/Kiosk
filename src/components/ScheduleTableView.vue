<template>
  <div class="schedule-table-view">
    <div ref="tableWrapRef" class="schedule-table-wrap">
      <table class="schedule-table">
        <colgroup>
          <col style="width: 48px" />
          <col style="width: 38px" />
          <col style="width: 112px" />
          <col v-for="group in groups" :key="group" style="width: 175px" />
        </colgroup>
        <thead>
          <tr class="schedule-table__row schedule-table__row--head">
            <th class="schedule-table__th schedule-table__th--day">День</th>
            <th class="schedule-table__th schedule-table__th--num">№</th>
            <th class="schedule-table__th schedule-table__th--time">Час</th>
            <th
              v-for="group in groups"
              :key="group"
              class="schedule-table__th schedule-table__th--group"
              :class="{ 'schedule-table__th--selected': group === selectedGroup }"
            >
              Група {{ group }}
            </th>
          </tr>
        </thead>
        <tbody
          v-for="day in workDays"
          :key="day"
          class="schedule-table__tbody"
        >
          <tr
            v-for="para in lessonsPerDay"
            :key="`${day}-${para}`"
            class="schedule-table__row"
            :class="{
              'schedule-table__row--today': currentDayName === day,
              'schedule-table__row--active': currentDayName === day && activeParaIndex === para,
            }"
          >
            <td v-if="para === 1" :rowspan="lessonsPerDay" class="schedule-table__day-cell">
              {{ day }}
            </td>

            <td class="schedule-table__num-cell">{{ para }}</td>
            <td class="schedule-table__time-cell">{{ timeTab[para - 1]?.join(' - ') }}</td>

            <td
              v-for="cell in getParaCells(day, para)"
              :key="cell.group"
              class="schedule-table__lesson-cell"
              :class="{ 'schedule-table__lesson-cell--selected': cell.group === selectedGroup }"
            >
              <span class="schedule-table__subject">
                {{ cell.subject || '—' }}
              </span>
              <span
                v-if="cell.teacher"
                class="schedule-table__teacher"
              >
                {{ cell.teacher }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
  workDays: {
    type: Array,
    required: true,
  },
  lessonsPerDay: {
    type: Number,
    required: true,
  },
  timeTab: {
    type: Array,
    required: true,
  },
  groups: {
    type: Array,
    required: true,
  },
  selectedGroup: {
    type: String,
    required: true,
  },
  currentDayName: {
    type: String,
    required: true,
  },
  activeParaIndex: {
    type: Number,
    required: true,
  },
  getParaCells: {
    type: Function,
    required: true,
  },
});

const tableWrapRef = ref(null);

const resetScroll = () => {
  tableWrapRef.value?.scrollTo?.({ top: 0, left: 0, behavior: 'auto' });
};

defineExpose({
  resetScroll,
});
</script>

<style scoped>
.schedule-table-view {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.schedule-table-wrap {
  width: 100%;
  overflow-x: auto;
  overscroll-behavior: contain;
  touch-action: pan-x pan-y;
  contain: layout style;
  max-height: 65vh;
  border: 2px solid #cbd5e1;
  border-radius: 16px;
  background: #ffffff;
}

.schedule-table {
  width: max-content;
  min-width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
}

.schedule-table__tbody {
  contain: layout style;
}

.schedule-table__th,
.schedule-table__day-cell,
.schedule-table__num-cell,
.schedule-table__time-cell,
.schedule-table__lesson-cell {
  border-right: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
  padding: 8px 10px;
  text-align: center;
  vertical-align: middle;
}

.schedule-table__th {
  background-color: #166534;
  color: #ffffff;
  font-weight: 800;
  font-size: 0.95rem;
  position: sticky;
  top: 0;
  z-index: 3;
}

.schedule-table__th--group {
  width: 175px;
  min-width: 175px;
}

.schedule-table__th--selected {
  background-color: #064e3b;
  border-left: 2px solid #86efac;
  border-right: 2px solid #86efac;
}

.schedule-table__day-cell {
  width: 48px;
  min-width: 48px;
  font-weight: 900;
  background-color: #f8fafc;
  color: #166534;
  writing-mode: vertical-rl;
  text-orientation: mixed;
  font-size: 1rem;
}

.schedule-table__num-cell {
  width: 38px;
  min-width: 38px;
  font-weight: 800;
  background-color: #f1f5f9;
  font-size: 1rem;
}

.schedule-table__time-cell {
  width: 112px;
  min-width: 112px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #475569;
  background-color: #f8fafc;
  white-space: nowrap;
}

.schedule-table__row--today .schedule-table__day-cell {
  background-color: #dcfce7;
  color: #15803d;
}

.schedule-table__row--active {
  background-color: #fef08a !important;
}

.schedule-table__lesson-cell {
  text-align: left;
  line-height: 1.25;
}

.schedule-table__lesson-cell--selected {
  background-color: #f0fdf4;
  border-left: 2px solid #86efac;
  border-right: 2px solid #86efac;
}

.schedule-table__subject {
  display: block;
  font-weight: 800;
  font-size: 0.95rem;
  color: #0f172a;
}

.schedule-table__teacher {
  display: block;
  margin-top: 4px;
  font-size: 0.85rem;
  color: #166534;
  font-weight: 600;
}
</style>
