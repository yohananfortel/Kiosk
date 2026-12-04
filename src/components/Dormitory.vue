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
          <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#166534" stroke-width="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
        </div>
        <span class="kiosk-info-card__label">Адреса</span>
        <div class="kiosk-info-card__value">вул. Сумська, 43</div>
      </div>

      <!-- Телефон -->
      <div class="kiosk-info-card kiosk-info-card--blue">
        <div class="kiosk-info-card__icon">
          <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#3b82f6" stroke-width="2">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
        </div>
        <span class="kiosk-info-card__label">Черговий / Адміністрація</span>
        <div class="kiosk-info-card__value">+38 (05446) 2-20-66</div>
      </div>

      <!-- Email -->
      <div class="kiosk-info-card kiosk-info-card--amber">
        <div class="kiosk-info-card__icon">
          <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#f59e0b" stroke-width="2">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
        </div>
        <span class="kiosk-info-card__label">Електронна пошта</span>
        <div class="kiosk-info-card__value">oc_snau@ukr.net</div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Інформаційний екран гуртожитку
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
