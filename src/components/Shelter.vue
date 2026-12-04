<template>
  <div class="shelter">
    <header class="kiosk-section-header kiosk-section-header--compact">
      <h2 class="kiosk-section-title">Схема укриття</h2>
      <p class="kiosk-section-subtitle">
        План евакуації та розташування безпечних зон коледжу
      </p>
    </header>

    <div class="shelter__stage">
      <img
        :src="shelterMapUrl"
        alt="Схема укриття та маршрут евакуації коледжу"
        class="shelter__image"
        width="976"
        height="571"
        decoding="async"
      />
    </div>
  </div>
</template>

<script setup>
const shelterMapUrl = `${import.meta.env.BASE_URL}img/shelter-map.png`;
</script>

<style scoped>
/* ==========================================================================
   Блок: shelter (Схема укриття)
   Методологія: БЕМ
   ========================================================================== */

.shelter {
  width: 100%;
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 16px 16px;
}

.shelter__stage {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.shelter__image {
  display: block;
  width: auto;
  max-width: min(100%, 1180px);
  height: auto;
  max-height: 70vh;
  object-fit: contain;
}
</style>
