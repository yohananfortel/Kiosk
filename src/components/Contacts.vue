<template>
  <section class="contacts">
    <header class="kiosk-section-header">
      <h2 class="kiosk-section-title">Контактна інформація</h2>
      <p class="kiosk-section-subtitle">
        Відскануйте QR-код для швидкого збереження або переходу
      </p>
    </header>

    <div class="contacts__grid">
      <div
        v-for="item in contactItems"
        :key="item.type"
        :class="['kiosk-info-card', `kiosk-info-card--${item.accent}`, 'contact-card']"
      >
        <div class="kiosk-info-card__icon">
          <KioskIcon :name="item.icon" :size="32" :color="item.iconColor" />
        </div>

        <div class="contact-card__content">
          <span class="kiosk-info-card__label">{{ item.label }}</span>
          <div class="kiosk-info-card__value">{{ item.value }}</div>
        </div>

        <div class="contact-card__qr-box">
          <img
            :src="item.qr"
            :alt="item.label"
            class="contact-card__qr-img"
            width="130"
            height="130"
            decoding="async"
          />
          <span class="contact-card__qr-hint">{{ item.qrHint }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import KioskIcon from "./KioskIcon.vue";

const base = import.meta.env.BASE_URL;

const contactItems = [
  {
    type: "email",
    accent: "green",
    icon: "mail",
    iconColor: "#00a53f",
    label: "Електронна пошта",
    value: "oc_snau@ukr.net",
    qr: `${base}img/qr/email.png`,
    qrHint: "Сканувати Email",
  },
  {
    type: "phone",
    accent: "blue",
    icon: "phone",
    iconColor: "#3b82f6",
    label: "Приймальна комісія / Телефон",
    value: "+38 (05446) 2-20-66",
    qr: `${base}img/qr/telephone.png`,
    qrHint: "Сканувати номер",
  },
  {
    type: "site",
    accent: "amber",
    icon: "globe",
    iconColor: "#f59e0b",
    label: "Офіційний сайт",
    value: "ocsnau.net",
    qr: `${base}img/qr/ocsnau.png`,
    qrHint: "Перейти на сайт",
  },
];
</script>

<style scoped>
/* ==========================================================================
   Блок: contacts (Контактна інформація)
   Методологія: БЕМ
   ========================================================================== */

.contacts {
  width: 100%;
  min-height: 65vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background-color: #ffffff;
}

.contacts__grid {
  display: flex;
  flex-wrap: wrap;
  gap: 35px;
  justify-content: center;
  align-items: stretch;
  width: 100%;
  max-width: 1250px;
  margin: 0 auto;
}

.contact-card__content {
  margin-bottom: 20px;
  flex-grow: 1;
}

.contact-card__qr-box {
  background: #ffffff;
  border: 2px solid #e2e8f0;
  padding: 12px;
  border-radius: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 160px;
}

.contact-card__qr-img {
  width: 130px;
  height: 130px;
  object-fit: contain;
  margin-bottom: 6px;
}

.contact-card__qr-hint {
  font-size: 0.8rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
}
</style>
