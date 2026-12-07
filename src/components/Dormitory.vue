<template>
  <div class="dormitory">
    <header class="kiosk-section-header">
      <h2 class="kiosk-section-title">Студентський гуртожиток</h2>
      <p class="kiosk-section-subtitle">
        Інформація про розташування та контакти адміністрації
      </p>
    </header>

    <div class="dormitory__grid">
      <!-- Адреса -->
      <div class="kiosk-info-card kiosk-info-card--green">
        <div class="kiosk-info-card__icon">
          <KioskIcon name="mapPin" :size="34" color="#166534" />
        </div>
        <span class="kiosk-info-card__label">Адреса</span>
        <div class="kiosk-info-card__value">вул. Сумська, 43</div>
      </div>

      <!-- Телефон -->
      <div class="kiosk-info-card kiosk-info-card--blue">
        <div class="kiosk-info-card__icon">
          <KioskIcon name="phone" :size="34" color="#3b82f6" />
        </div>
        <span class="kiosk-info-card__label">Черговий / Адміністрація</span>
        <div class="kiosk-info-card__value">+38 (05446) 2-20-66</div>
      </div>

      <!-- Email -->
      <div class="kiosk-info-card kiosk-info-card--amber">
        <div class="kiosk-info-card__icon">
          <KioskIcon name="mail" :size="34" color="#f59e0b" />
        </div>
        <span class="kiosk-info-card__label">Електронна пошта</span>
        <div class="kiosk-info-card__value">oc_snau@ukr.net</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import KioskIcon from "./KioskIcon.vue";
</script>

<style scoped>
/* ==========================================================================
   Блок: dormitory (Гуртожиток коледжу)
   Методологія: БЕМ
   ========================================================================== */

.dormitory {
  width: 100%;
  min-height: 65vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background-color: #ffffff;
}

.dormitory__grid {
  display: flex;
  flex-wrap: wrap;
  gap: 35px;
  justify-content: center;
  align-items: stretch;
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}
</style>
