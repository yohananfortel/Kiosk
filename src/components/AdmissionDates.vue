<template>
  <div class="admission-dates">
    <header class="kiosk-section-header kiosk-section-header--compact">
      <h2 class="kiosk-section-title">Терміни вступної кампанії</h2>
      <p class="kiosk-section-subtitle">
        Орієнтовні етапи подання документів і зарахування (уточнюйте в приймальній комісії)
      </p>
    </header>

    <table class="admission-dates__table">
      <thead>
        <tr class="admission-dates__tr">
          <th class="admission-dates__th">Етап</th>
          <th class="admission-dates__th">На основі 9 класів (БСО)</th>
          <th class="admission-dates__th">
            На основі 11 класів (ПЗСО)<br />
            <span class="admission-dates__th-sub">
              або диплома кваліфікованого робітника / раніше здобутої освіти
            </span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in admissionRows" :key="row.stage" class="admission-dates__tr">
          <td class="admission-dates__td">{{ row.stage }}</td>

          <td class="admission-dates__td">
            <template v-for="(part, idx) in row.bso" :key="idx">
              <br v-if="idx > 0" />
              <span v-if="part.sub" class="admission-dates__td-sub">{{ part.text }}</span>
              <strong v-else-if="part.bold">{{ part.text }}</strong>
              <template v-else>{{ part.text }}</template>
            </template>
          </td>

          <td
            v-if="!row.skipPzsoCell"
            :rowspan="row.pzsoRowspan || 1"
            class="admission-dates__td"
          >
            <template v-for="(part, idx) in row.pzso" :key="idx">
              <br v-if="idx > 0" />
              <span v-if="part.sub" class="admission-dates__td-sub">{{ part.text }}</span>
              <strong v-else-if="part.bold">{{ part.text }}</strong>
              <template v-else>{{ part.text }}</template>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
const admissionRows = [
  {
    stage: "Реєстрація електронних кабінетів",
    bso: [{ bold: true, text: "25 червня – 15 жовтня" }],
    pzso: [{ bold: true, text: "1 липня – 15 жовтня" }],
  },
  {
    stage: "Подання заяв на бюджет",
    bso: [
      { bold: true, text: "1 липня – 20 липня" },
      { text: " (до 18:00)" },
      { sub: true, text: "(додатковий набір за умови зарахування не пізніше за 15 жовтня)" },
    ],
    pzsoRowspan: 2,
    pzso: [
      { bold: true, text: "Бюджет:" },
      { text: " 1 липня – 20 липня" },
      { text: "" },
      { bold: true, text: "Контракт:" },
      { text: "• 6 липня – 2 серпня (основа НМТ)" },
      { text: "• 6 липня – 27 липня (співбесіда / творчий конкурс)" },
    ],
  },
  {
    stage: "Подання заяв на контракт",
    bso: [{ sub: true, text: "— (уточнюється приймальною комісією)" }],
    skipPzsoCell: true,
    pzso: [],
  },
  {
    stage: "Проведення співбесід, творчих конкурсів",
    bso: [{ bold: true, text: "21 липня – 28 липня" }],
    pzso: [{ bold: true, text: "27 липня – 7 серпня" }],
  },
  {
    stage: "Оприлюднення рейтингових списків",
    bso: [
      { bold: true, text: "29 липня" },
      { text: " (з 14:00) – " },
      { bold: true, text: "31 липня" },
      { text: " (до 12:00)" },
    ],
    pzso: [
      { bold: true, text: "8 серпня" },
      { text: " (з 12:00) – " },
      { bold: true, text: "17 серпня" },
      { text: " (до 12:00)" },
    ],
  },
  {
    stage: "Підтвердження вибору місця (бюджет)",
    bso: [{ bold: true, text: "4 серпня" }, { text: " (до 18:00)" }],
    pzso: [{ bold: true, text: "18 серпня" }, { text: " (до 18:00)" }],
  },
  {
    stage: "Зарахування на бюджет",
    bso: [{ bold: true, text: "7 серпня" }, { text: " (до 18:00)" }],
    pzso: [{ bold: true, text: "19 серпня" }, { text: " (до 18:00)" }],
  },
  {
    stage: "Зарахування на контракт",
    bso: [
      { text: "не пізніше за " },
      { bold: true, text: "11 серпня" },
      { sub: true, text: "(додатковий набір – до 15 жовтня)" },
    ],
    pzso: [{ bold: true, text: "30 серпня" }, { text: " (до 18:00)" }],
  },
  {
    stage: "Переведення на вакантні бюджетні місця",
    bso: [{ text: "не пізніше ніж " }, { bold: true, text: "17 серпня" }],
    pzso: [{ text: "не пізніше ніж " }, { bold: true, text: "30 серпня" }],
  },
  {
    stage: "Додатковий набір на контракт",
    bso: [{ text: "не пізніше за " }, { bold: true, text: "15 жовтня" }],
    pzso: [{ text: "не пізніше за " }, { bold: true, text: "15 жовтня" }],
  },
];
</script>

<style scoped>
/* ==========================================================================
   Блок: admission-dates (Терміни вступної кампанії)
   Методологія: БЕМ
   ========================================================================== */

.admission-dates {
  width: 100%;
}

.admission-dates__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 1.25rem;
  text-align: left;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.04);
}

.admission-dates__th {
  background-color: #166534;
  color: #ffffff;
  padding: 18px 20px;
  font-size: 1.35rem;
  font-weight: 800;
  border: 1px solid #14532d;
}

.admission-dates__th-sub {
  font-size: 0.95rem;
  font-weight: 500;
  color: #bbf7d0;
  display: block;
  margin-top: 4px;
}

.admission-dates__td {
  padding: 14px 20px;
  border: 1px solid #e2e8f0;
  color: #1e293b;
  vertical-align: top;
  line-height: 1.45;
}

.admission-dates__td-sub {
  font-size: 0.95rem;
  color: #64748b;
  display: block;
  margin-top: 3px;
}

.admission-dates__tr:nth-child(even) {
  background-color: #f8fafc;
}
</style>
