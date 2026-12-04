<template>
  <div class="dashboard">
    <div class="dashboard__grid">
      <button
        v-for="item in menuItems"
        :key="item.id"
        type="button"
        class="kiosk-tile"
        :style="{ backgroundColor: item.color || '#00a53f' }"
        @click="openModal(item)"
      >
        <div class="kiosk-tile__media">
          <img
            v-if="item.image"
            :src="item.image"
            :alt="item.title"
            class="kiosk-tile__image"
            decoding="async"
          />
        </div>
        <h3 class="kiosk-tile__title">{{ item.title }}</h3>
      </button>
    </div>

    <!-- Модальне вікно підрозділу -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="isModalOpen"
          class="kiosk-modal__overlay notranslate"
          translate="no"
          @click.self="closeModal"
        >
          <div class="kiosk-modal__dialog">
            <button type="button" class="kiosk-modal__close-btn" aria-label="Закрити" @click="closeModal">&times;</button>
            <div class="kiosk-modal__content">
              <component
                :is="activeComponent"
                ref="activeComponentRef"
                @open-schedule="handleOpenSchedule"
              />
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent } from "vue";
import Abiturientu from "./Abiturientu.vue";
import Studentu from "./Studentu.vue";
import Contacts from "./Contacts.vue";
import Dormitory from "./Dormitory.vue";
import { useDelayedModal } from "../composables/useDelayedModal";

const emit = defineEmits(["open-schedule"]);

const Shelter = defineAsyncComponent(() => import("./Shelter.vue"));
const News = defineAsyncComponent(() => import("./News.vue"));

const base = import.meta.env.BASE_URL;
const { isOpen: isModalOpen, activeItem: activeComponent, open: openComponent, close: closeModalContainer } = useDelayedModal();
const activeComponentRef = ref(null);
const isReadingModalOpen = computed(() => Boolean(activeComponentRef.value?.isReadingModalOpen));

const menuItems = [
  {
    id: 1,
    title: "Абітурієнту",
    image: `${base}img/abiturient.png`,
    color: "#00a53f",
    component: Abiturientu,
  },
  {
    id: 2,
    title: "Студенту",
    image: `${base}img/student.png`,
    color: "#00a53f",
    component: Studentu,
  },
  {
    id: 3,
    title: "Контакти",
    image: `${base}img/telephone-call.png`,
    color: "#00a53f",
    component: Contacts,
  },
  {
    id: 4,
    title: "Гуртожиток",
    image: `${base}img/hostel.png`,
    color: "#00a53f",
    component: Dormitory,
  },
  {
    id: 5,
    title: "Укриття",
    image: `${base}img/location.png`,
    color: "#00a53f",
    component: Shelter,
  },
  {
    id: 6,
    title: "Новини",
    image: `${base}img/news.png`,
    color: "#00a53f",
    component: News,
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

const handleOpenSchedule = () => {
  closeModal();
  emit("open-schedule");
};

// Експортуємо closeModal, щоб батьківський App.vue міг закривати модалки при таймауті
defineExpose({
  closeModal,
  isModalOpen,
  isReadingModalOpen,
});
</script>

<style scoped>
/* ==========================================================================
   Блок: dashboard (Головне навігаційне меню кіоску)
   Методологія: БЕМ
   ========================================================================== */

.dashboard {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
}

.dashboard__grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 35px;
  padding: 10px;
  max-width: 1200px;
  margin: 0 auto;
}
</style>
