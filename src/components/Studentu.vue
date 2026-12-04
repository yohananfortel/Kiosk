<template>
  <div class="student-menu">
    <div class="student-menu__grid">
      <button
        v-for="item in menuItemsStudent"
        :key="item.id"
        type="button"
        class="kiosk-tile"
        :style="{ backgroundColor: item.color || '#00a53f' }"
        @click="handleItemClick(item)"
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

    <!-- Модальне вікно для карти аудиторій -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="isModalOpen && activeComponent"
          class="kiosk-modal__overlay kiosk-modal__overlay--nested notranslate"
          translate="no"
          @click.self="closeModal"
        >
          <div class="kiosk-modal__dialog">
            <button type="button" class="kiosk-modal__close-btn" aria-label="Закрити" @click="closeModal">
              &times;
            </button>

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
import { ref, defineAsyncComponent } from "vue";
import { useDelayedModal } from "../composables/useDelayedModal";

const emit = defineEmits(["open-schedule"]);

const BuildSchema = defineAsyncComponent(() => import("./BuildSchema.vue"));

const base = import.meta.env.BASE_URL;
const { isOpen: isModalOpen, activeItem: activeComponent, open: openComponent, close: closeModalContainer } = useDelayedModal();
const activeComponentRef = ref(null);

const menuItemsStudent = [
  {
    id: 1,
    title: "Карта аудиторій",
    color: "#00a53f",
    component: BuildSchema,
    image: `${base}img/route.png`,
  },
  {
    id: 2,
    title: "Розклад занять",
    color: "#00a53f",
    action: "open-schedule",
    image: `${base}img/rozkladzanyat.png`,
  },
];

const handleItemClick = (item) => {
  if (item.action === "open-schedule") {
    emit("open-schedule");
    return;
  }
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
});
</script>

<style scoped>
/* ==========================================================================
   Блок: student-menu (Меню для студентів)
   Методологія: БЕМ
   ========================================================================== */

.student-menu {
  width: 100%;
  min-height: 65vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
}

.student-menu__grid {
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  justify-content: center;
  align-items: center;
  max-width: 1000px;
  margin: 0 auto;
}
</style>
