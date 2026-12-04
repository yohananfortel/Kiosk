<template>
  <div class="build-schema">
    <aside class="build-schema__sidebar">
      <h3 class="build-schema__title">Інформація про аудиторію</h3>

      <div v-if="roomInfo" class="build-schema__info-card">
        <div class="build-schema__room-head">
          <h4 class="build-schema__room-name">{{ roomInfo.name }}</h4>
          <span class="build-schema__floor-tag">{{ roomInfo.floorLabel }}</span>
        </div>
        <p v-if="roomInfo.description" class="build-schema__room-desc">
          {{ roomInfo.description }}
        </p>
        <p v-if="roomInfo.floorGroup === 'other'" class="build-schema__other-note">
          Локація розташована поза основними трьома поверхами загальної схеми корпусу.
        </p>

        <div v-if="visibleRoomImages.length" class="build-schema__gallery">
          <button
            v-for="img in visibleRoomImages"
            :key="img"
            type="button"
            class="build-schema__image-btn"
            aria-label="Збільшити фото аудиторії"
            @click="openLightbox(img)"
          >
            <img
              :src="img"
              class="build-schema__image"
              :alt="roomInfo.name"
              decoding="async"
              @error="markImageBroken(img)"
            />
          </button>
          <span class="build-schema__photo-hint">Торкніться фото, щоб збільшити</span>
        </div>
        <div v-else class="build-schema__no-photos">
          Фотографії цієї локації додаються.
        </div>
      </div>

      <div v-else class="build-schema__empty-state">
        <svg class="build-schema__touch-svg" viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" stroke-dasharray="3 3" />
          <path d="M12 8v8M8 12h8" />
        </svg>
        <p class="build-schema__empty-hint">
          Оберіть аудиторію на схемі справа або натисніть на потрібний номер зі списку нижче.
        </p>
      </div>
    </aside>

    <div class="build-schema__main">
      <div class="build-schema__viewport">
        <div class="build-schema__map-stage">
          <img
            :src="buildingMapUrl"
            alt="Ізометрична схема поверхів коледжу"
            class="build-schema__map-img"
            width="1024"
            height="819"
            decoding="async"
            draggable="false"
          />

          <svg
            viewBox="0 0 1024 819"
            class="build-schema__hotspot-layer"
            aria-label="Інтерактивні аудиторії на схемі"
          >
            <polygon
              v-for="hotspot in mapHotspots"
              :key="hotspot.key"
              :points="hotspot.points"
              :data-room="hotspot.key"
              role="button"
              tabindex="0"
              :aria-label="classrooms[hotspot.key]?.name"
              class="build-schema__hotspot"
              :class="{
                'build-schema__hotspot--active': selectedRoom === hotspot.key
              }"
              @click="selectRoom(hotspot.key)"
              @keydown.enter.prevent="selectRoom(hotspot.key)"
              @keydown.space.prevent="selectRoom(hotspot.key)"
            >
              <title>{{ classrooms[hotspot.key]?.name }}</title>
            </polygon>
          </svg>
        </div>
      </div>

      <div class="build-schema__selector">
        <div class="build-schema__floor-tabs">
          <button
            v-for="group in floorGroups"
            :key="group.id"
            type="button"
            class="build-schema__floor-tab"
            :class="{ 'build-schema__floor-tab--active': activeFloorGroup === group.id }"
            @click="activeFloorGroup = group.id"
          >
            {{ group.label }}
          </button>
        </div>

        <div class="build-schema__chips">
          <button
            v-for="roomKey in activeGroupRooms"
            :key="roomKey"
            type="button"
            class="build-schema__chip"
            :class="{ 'build-schema__chip--active': selectedRoom === roomKey }"
            @click="selectRoom(roomKey)"
          >
            {{ classrooms[roomKey]?.shortLabel || classrooms[roomKey]?.name }}
          </button>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="lightboxImage"
          class="kiosk-modal__overlay kiosk-modal__overlay--top kiosk-modal__overlay--dark notranslate"
          translate="no"
          @click.self="lightboxImage = null"
        >
          <div class="kiosk-modal__dialog kiosk-modal__dialog--lightbox">
            <button
              type="button"
              class="kiosk-modal__close-btn"
              aria-label="Закрити"
              @click="lightboxImage = null"
            >
              &times;
            </button>
            <img
              :src="lightboxImage"
              :alt="roomInfo?.name || 'Фото аудиторії'"
              class="schema-lightbox__image"
              decoding="async"
            />
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

const base = import.meta.env.BASE_URL;
const buildingMapUrl = `${base}img/building-map.png`;

const buildImgPaths = (folder, count) =>
  Array.from({ length: count }, (_, i) => `${base}img/auditories/${folder}/${i + 1}.jpg`);

const selectedRoom = ref(null);
const activeFloorGroup = ref("floor3");
const brokenImages = ref(new Set());
const lightboxImage = ref(null);

const classrooms = {
  audience1: {
    name: "Аудиторія №1",
    shortLabel: "№1",
    floorGroup: "floor1",
    floorLabel: "І поверх",
    description: "Навчальна аудиторія першого поверху",
    images: buildImgPaths("1", 2),
  },
  audience2: {
    name: "Аудиторія №2",
    shortLabel: "№2",
    floorGroup: "floor1",
    floorLabel: "І поверх",
    description: "Навчальна аудиторія першого поверху",
    images: buildImgPaths("2", 2),
  },
  conference: {
    name: "Конференц-зала",
    shortLabel: "Конференц-зала",
    floorGroup: "floor1",
    floorLabel: "І поверх",
    description: "Зала для засідань, круглих столів та нарад",
    images: [],
  },
  library: {
    name: "Бібліотека",
    shortLabel: "Бібліотека",
    floorGroup: "floor1",
    floorLabel: "І поверх",
    description: "Бібліотечний фонд та читальний зал коледжу",
    images: [],
  },
  audience3: {
    name: "Аудиторія №3",
    shortLabel: "№3",
    floorGroup: "floor2",
    floorLabel: "ІІ поверх",
    description: "Навчальна аудиторія другого поверху",
    images: buildImgPaths("3", 2),
  },
  audience4: {
    name: "Аудиторія №4",
    shortLabel: "№4",
    floorGroup: "floor2",
    floorLabel: "ІІ поверх",
    description: "Навчальна аудиторія другого поверху",
    images: buildImgPaths("4", 2),
  },
  audience5: {
    name: "Аудиторія №5",
    shortLabel: "№5",
    floorGroup: "floor2",
    floorLabel: "ІІ поверх",
    description: "Навчальна аудиторія другого поверху",
    images: buildImgPaths("5", 2),
  },
  audience6: {
    name: "Аудиторія №6",
    shortLabel: "№6",
    floorGroup: "floor2",
    floorLabel: "ІІ поверх",
    description: "Навчальна аудиторія другого поверху",
    images: buildImgPaths("6", 2),
  },
  audience7: {
    name: "Аудиторія №7",
    shortLabel: "№7",
    floorGroup: "floor2",
    floorLabel: "ІІ поверх",
    description: "Навчальна аудиторія другого поверху",
    images: buildImgPaths("7", 2),
  },
  audience8: {
    name: "Аудиторія №8",
    shortLabel: "№8",
    floorGroup: "floor2",
    floorLabel: "ІІ поверх",
    description: "Навчальна аудиторія другого поверху",
    images: buildImgPaths("8", 2),
  },
  audience9: {
    name: "Аудиторія №9",
    shortLabel: "№9",
    floorGroup: "floor2",
    floorLabel: "ІІ поверх",
    description: "Навчальна аудиторія другого поверху",
    images: buildImgPaths("9", 2),
  },
  audience10: {
    name: "Аудиторія №10",
    shortLabel: "№10",
    floorGroup: "floor2",
    floorLabel: "ІІ поверх",
    description: "Навчальна аудиторія другого поверху",
    images: buildImgPaths("10", 2),
  },
  audience11: {
    name: "Аудиторія №11",
    shortLabel: "№11",
    floorGroup: "floor3",
    floorLabel: "ІІІ поверх",
    description: "Навчальна аудиторія третього поверху",
    images: buildImgPaths("11", 2),
  },
  audience12: {
    name: "Аудиторія №12",
    shortLabel: "№12",
    floorGroup: "floor3",
    floorLabel: "ІІІ поверх",
    description: "Навчальна аудиторія третього поверху",
    images: buildImgPaths("12", 2),
  },
  audience13: {
    name: "Аудиторія №13",
    shortLabel: "№13",
    floorGroup: "floor3",
    floorLabel: "ІІІ поверх",
    description: "Навчальна аудиторія третього поверху",
    images: buildImgPaths("13", 2),
  },
  audience14: {
    name: "Аудиторія №14",
    shortLabel: "№14",
    floorGroup: "floor3",
    floorLabel: "ІІІ поверх",
    description: "Навчальна аудиторія третього поверху",
    images: buildImgPaths("14", 2),
  },
  audience15: {
    name: "Аудиторія №15",
    shortLabel: "№15",
    floorGroup: "floor3",
    floorLabel: "ІІІ поверх",
    description: "Навчальна аудиторія третього поверху",
    images: buildImgPaths("15", 2),
  },
  audience16: {
    name: "Аудиторія №16",
    shortLabel: "№16",
    floorGroup: "floor3",
    floorLabel: "ІІІ поверх",
    description: "Навчальна аудиторія третього поверху",
    images: buildImgPaths("16", 2),
  },
  act: {
    name: "Актова зала",
    shortLabel: "Актова зала",
    floorGroup: "floor3",
    floorLabel: "ІІІ поверх",
    description: "Актова зала коледжу для урочистих подій та конференцій",
    images: buildImgPaths("act", 2),
  },
  audience11a: {
    name: "Аудиторія №11а",
    shortLabel: "№11а",
    floorGroup: "other",
    floorLabel: "Інші приміщення",
    description: "Додаткова навчальна аудиторія",
    images: buildImgPaths("11a", 2),
  },
  audience20: {
    name: "Аудиторія №20",
    shortLabel: "№20",
    floorGroup: "other",
    floorLabel: "Інші приміщення",
    description: "Навчальна аудиторія",
    images: buildImgPaths("20", 2),
  },
  audience21: {
    name: "Аудиторія №21",
    shortLabel: "№21",
    floorGroup: "other",
    floorLabel: "Інші приміщення",
    description: "Навчальна аудиторія",
    images: buildImgPaths("21", 2),
  },
  sport: {
    name: "Спортивна зала",
    shortLabel: "Спортзал",
    floorGroup: "other",
    floorLabel: "Інші приміщення",
    description: "Спортивна зала коледжу для занять фізичним вихованням",
    images: buildImgPaths("sport", 2),
  },
};

const floorGroups = [
  { id: "floor3", label: "ІІІ поверх", rooms: ["audience11", "audience16", "audience12", "act", "audience13", "audience14", "audience15"] },
  { id: "floor2", label: "ІІ поверх", rooms: ["audience3", "audience4", "audience5", "audience6", "audience7", "audience8", "audience9", "audience10"] },
  { id: "floor1", label: "І поверх", rooms: ["audience1", "audience2", "library", "conference"] },
  { id: "other", label: "Інші", rooms: ["audience11a", "audience20", "audience21", "sport"] },
];

// Точні координати полігонів кімнат поверх PNG-схеми 1024x819
const mapHotspots = [
  // III поверх
  { key: "audience11", points: "283,133 332,124 380,180 331,189" },
  { key: "audience16", points: "336,195 385,186 419,225 369,234" },
  { key: "audience12", points: "375,241 501,217 530,252 404,275" },
  { key: "act", points: "564,196 760,159 797,202 601,239" },
  { key: "audience13", points: "787,162 923,137 952,172 817,197" },
  { key: "audience14", points: "833,98 881,89 917,130 868,140" },
  { key: "audience15", points: "782,38 830,29 876,83 827,92" },
  // II поверх
  { key: "audience5", points: "283,378 332,369 380,425 331,434" },
  { key: "audience4", points: "336,440 385,431 419,470 369,479" },
  { key: "audience3", points: "375,485 501,462 530,497 405,520" },
  { key: "audience7", points: "558,400 694,375 718,404 583,429" },
  { key: "audience8", points: "571,448 762,411 795,446 606,483" },
  { key: "audience6", points: "787,407 923,382 952,417 817,442" },
  { key: "audience9", points: "833,343 881,334 917,375 868,385" },
  { key: "audience10", points: "782,283 830,274 876,328 827,337" },
  // I поверх
  { key: "audience1", points: "283,623 336,613 422,714 369,724" },
  { key: "audience2", points: "375,730 498,706 530,742 405,765" },
  { key: "library", points: "714,541 831,519 914,617 798,639" },
  { key: "conference", points: "786,651 918,625 953,662 817,688" },
];

const roomInfo = computed(() => {
  if (!selectedRoom.value) return null;
  return classrooms[selectedRoom.value] || null;
});

const visibleRoomImages = computed(() => {
  if (!roomInfo.value?.images) return [];
  return roomInfo.value.images.filter((src) => !brokenImages.value.has(src));
});

const activeGroupRooms = computed(() => {
  const found = floorGroups.find((g) => g.id === activeFloorGroup.value);
  return found ? found.rooms : [];
});

const selectRoom = (roomKey) => {
  const data = classrooms[roomKey];
  if (!data) return;
  selectedRoom.value = roomKey;
  activeFloorGroup.value = data.floorGroup;
};

const markImageBroken = (src) => {
  const next = new Set(brokenImages.value);
  next.add(src);
  brokenImages.value = next;
};

const openLightbox = (src) => {
  lightboxImage.value = src;
};

const closeModal = () => {
  lightboxImage.value = null;
};

defineExpose({
  closeModal,
});
</script>

<style scoped>
/* ==========================================================================
   Блок: build-schema (Схема будівлі та аудиторій)
   Методологія: БЕМ
   ========================================================================== */

.build-schema {
  display: flex;
  width: 100%;
  height: 75vh;
  min-height: 550px;
  background-color: #f8fafc;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.04);
}

/* Сайдбар з інформацією про кабінет */
.build-schema__sidebar {
  width: 38%;
  max-width: 430px;
  min-width: 300px;
  padding: 24px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  overflow-y: auto;
  overscroll-behavior: contain;
  touch-action: pan-y;
  display: flex;
  flex-direction: column;
}

.build-schema__title {
  font-size: 1.45rem;
  font-weight: 800;
  color: #166534;
  margin-bottom: 16px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.build-schema__info-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.build-schema__room-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.build-schema__room-name {
  font-size: 1.75rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0;
}

.build-schema__floor-tag {
  font-size: 0.85rem;
  font-weight: 800;
  color: #166534;
  background: #dcfce7;
  padding: 4px 10px;
  border-radius: 999px;
}

.build-schema__room-desc {
  font-size: 1.1rem;
  color: #64748b;
  line-height: 1.45;
}

.build-schema__other-note {
  font-size: 0.95rem;
  font-weight: 600;
  color: #166534;
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 10px;
  padding: 8px 12px;
  line-height: 1.35;
}

.build-schema__empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  flex: 1;
  text-align: center;
  padding: 24px;
  background: #f8fafc;
  border-radius: 16px;
  border: 2px dashed #cbd5e1;
}

.build-schema__touch-svg {
  color: #166534;
}

.build-schema__empty-hint {
  font-size: 1.15rem;
  color: #64748b;
  line-height: 1.5;
}

.build-schema__gallery {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 6px;
}

.build-schema__image-btn {
  padding: 0;
  border: none;
  background: transparent;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  touch-action: manipulation;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  transition: transform 0.15s ease;
}

.build-schema__image-btn:active {
  transform: scale(0.98);
}

.build-schema__image {
  width: 100%;
  height: auto;
  display: block;
  object-fit: cover;
}

.build-schema__photo-hint {
  font-size: 0.9rem;
  font-weight: 600;
  color: #64748b;
  text-align: center;
}

.build-schema__no-photos {
  padding: 16px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  color: #64748b;
  font-weight: 600;
}

/* Права частина: PNG карта + панель вибору */
.build-schema__main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.build-schema__viewport {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 16px 20px 10px;
}

.build-schema__map-stage {
  position: relative;
  width: 100%;
  max-width: 720px;
  max-height: 100%;
  aspect-ratio: 1024 / 819;
  display: flex;
  align-items: center;
  justify-content: center;
}

.build-schema__map-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  user-select: none;
}

.build-schema__hotspot-layer {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.build-schema__hotspot {
  fill: transparent;
  stroke: transparent;
  stroke-width: 4;
  cursor: pointer;
  touch-action: manipulation;
  transition: fill 0.15s ease, stroke 0.15s ease;
}

.build-schema__hotspot:active {
  fill: rgba(22, 101, 52, 0.25);
  stroke: #166534;
}

.build-schema__hotspot--active {
  fill: rgba(22, 163, 74, 0.28);
  stroke: #14532d;
  stroke-width: 5;
}

/* Панель швидких кнопок по поверхах */
.build-schema__selector {
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  padding: 12px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.build-schema__floor-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.build-schema__floor-tab {
  padding: 7px 14px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #475569;
  font-size: 0.95rem;
  font-weight: 800;
  cursor: pointer;
  touch-action: manipulation;
}

.build-schema__floor-tab:active {
  transform: scale(0.96);
}

.build-schema__floor-tab--active {
  background: #166534;
  border-color: #166534;
  color: #ffffff;
}

.build-schema__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.build-schema__chip {
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid #86efac;
  background: #f0fdf4;
  color: #166534;
  font-size: 1rem;
  font-weight: 800;
  cursor: pointer;
  touch-action: manipulation;
}

.build-schema__chip:active {
  transform: scale(0.95);
}

.build-schema__chip--active {
  background: #166534;
  border-color: #166534;
  color: #ffffff;
}

/* Лайтбокс перегляду фото */
.schema-lightbox__image {
  max-width: 100%;
  max-height: calc(88vh - 48px);
  border-radius: 14px;
  object-fit: contain;
  display: block;
}
</style>
