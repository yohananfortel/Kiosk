<template>
  <div class="applicant-menu">
    <div class="applicant-menu__grid">
      <button
        v-for="item in menuItemsAbit"
        :key="item.id"
        type="button"
        class="kiosk-tile"
        :style="{ backgroundColor: item.color || '#00a53f' }"
        @click="openModal(item)"
      >
        <div class="kiosk-tile__media">
          <img
            :src="item.image"
            :alt="item.title"
            class="kiosk-tile__image"
            decoding="async"
          />
        </div>
        <h3 class="kiosk-tile__title">{{ item.title }}</h3>
      </button>
    </div>

    <!-- Модальне вікно підрозділу для абітурієнтів -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="isModalOpen && activeComponent"
          class="kiosk-modal__overlay kiosk-modal__overlay--nested notranslate"
          translate="no"
          @click.self="closeModal"
        >
          <div class="kiosk-modal__dialog">
            <button type="button" class="kiosk-modal__close-btn" aria-label="Закрити" @click="closeModal">&times;</button>

            <div class="kiosk-modal__content">
              <component :is="activeComponent" ref="activeComponentRef" />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent } from "vue";
import AbiturientMap from "./AbiturientMap.vue";
import AdmissionDates from "./AdmissionDates.vue";
import { useDelayedModal } from "../composables/useDelayedModal";

const Speciality = defineAsyncComponent(() => import("./Speciality.vue"));

const base = import.meta.env.BASE_URL;
const { isOpen: isModalOpen, activeItem: activeComponent, open: openComponent, close: closeModalContainer } = useDelayedModal();
const activeComponentRef = ref(null);
const isReadingModalOpen = computed(() => Boolean(activeComponentRef.value?.isReadingModalOpen));

const menuItemsAbit = [
  {
    id: 1,
    title: "Карта вступника",
    color: "#00a53f",
    component: AbiturientMap,
    image: `${base}img/route.png`,
  },
  {
    id: 2,
    title: "Наші Спеціальності",
    color: "#00a53f",
    component: Speciality,
    image: `${base}img/specialty.png`,
  },
  {
    id: 3,
    title: "Терміни кампанії",
    color: "#00a53f",
    component: AdmissionDates,
    image: `${base}img/derjavnezamovlena.png`,
  },
];

const openModal = (item) => {
  openComponent(item.component);
};

const closeModal = () => {
  if (activeComponentRef.value?.closeModal) {
    activeComponentRef.value.closeModal();
  }
  closeModalContainer();
};

defineExpose({
  closeModal,
  isModalOpen,
  isReadingModalOpen,
});
</script>

<style scoped>
/* ==========================================================================
   Блок: applicant-menu (Меню для абітурієнтів)
   Методологія: БЕМ
   ========================================================================== */

.applicant-menu {
  width: 100%;
  min-height: 65vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.applicant-menu__grid {
  display: flex;
  flex-wrap: wrap;
  gap: 35px;
  justify-content: center;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}
</style>
