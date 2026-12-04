<template>
  <div class="specialties">
    <header class="kiosk-section-header">
      <h1 class="kiosk-section-title">Спеціальності нашого закладу</h1>
      <p class="kiosk-section-subtitle">
        Оберіть спеціальність для отримання детальної інформації
      </p>
    </header>

    <div v-if="loading && specialties.length === 0" class="kiosk-state kiosk-state--loading">
      <div class="kiosk-spinner"></div>
      <p>Завантаження спеціальностей...</p>
    </div>

    <div v-else-if="error && specialties.length === 0" class="kiosk-state kiosk-state--error">
      <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="#dc2626" stroke-width="2">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <p>{{ error }}</p>
      <button type="button" class="kiosk-retry-btn" @click="fetchSpecialties(true)">Спробувати знову</button>
    </div>

    <main v-else class="specialties__grid">
      <button
        v-for="item in specialties"
        :key="item.id"
        type="button"
        class="specialty-card"
        @click="openModal(item)"
      >
        <div class="specialty-card__media">
          <img
            v-if="item.thumbnail && !brokenThumbnails.has(item.id)"
            :src="item.thumbnail"
            :alt="item.cleanTitle"
            class="specialty-card__image"
            decoding="async"
            @error="markThumbnailBroken(item.id)"
          />
          <div v-else class="specialty-card__placeholder" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="52" height="52" fill="none" stroke="#166534" stroke-width="2">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
        </div>

        <div class="specialty-card__content">
          <div class="specialty-card__badges">
            <span v-if="item.code" class="specialty-card__code-pill">{{ item.code }}</span>
            <span class="specialty-card__duration-pill">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {{ item.duration }}
            </span>
          </div>

          <h3 class="specialty-card__title">{{ item.shortTitle }}</h3>
          <p v-if="item.branch" class="specialty-card__branch">{{ item.branch }}</p>

          <span class="specialty-card__cta">Детальніше →</span>
        </div>
      </button>
    </main>

    <!-- Модальне вікно спеціальності -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="isModalOpen && selectedSpecialty"
          class="kiosk-modal__overlay kiosk-modal__overlay--top notranslate"
          translate="no"
          @click.self="closeModal"
        >
          <div class="kiosk-modal__dialog kiosk-modal__dialog--compact">
            <button type="button" class="kiosk-modal__close-btn" aria-label="Закрити" @click="closeModal">
              &times;
            </button>

            <div class="kiosk-modal__content kiosk-modal__content--padded">
              <header class="specialty-modal__header">
                <div class="specialty-modal__title-row">
                  <span v-if="selectedSpecialty.code" class="specialty-modal__code-badge">
                    {{ selectedSpecialty.code }}
                  </span>
                  <h2 class="specialty-modal__title">
                    {{ selectedSpecialty.shortTitle }}
                  </h2>
                </div>
              </header>

              <div class="specialty-modal__body">
                <!-- Інформаційні бейджі (термін + галузь знань) -->
                <div class="specialty-modal__meta-grid">
                  <div class="specialty-modal__meta">
                    <span class="specialty-modal__meta-icon">
                      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#166534" stroke-width="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                    </span>
                    <div class="specialty-modal__meta-info">
                      <span class="specialty-modal__meta-label">Термін навчання</span>
                      <span class="specialty-modal__meta-value">{{ selectedSpecialty.duration }}</span>
                    </div>
                  </div>

                  <div v-if="selectedSpecialty.branch" class="specialty-modal__meta">
                    <span class="specialty-modal__meta-icon">
                      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#166534" stroke-width="2">
                        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                        <path d="M6 12v5c3 3 9 3 12 0v-5" />
                      </svg>
                    </span>
                    <div class="specialty-modal__meta-info">
                      <span class="specialty-modal__meta-label">Галузь знань</span>
                      <span class="specialty-modal__meta-value">{{ selectedSpecialty.branch }}</span>
                    </div>
                  </div>
                </div>

                <!-- Повний буклет без обрізання та без збільшення по тапу -->
                <div
                  v-if="selectedSpecialty.thumbnail && !brokenThumbnails.has(selectedSpecialty.id)"
                  class="specialty-modal__booklet"
                >
                  <img
                    :src="selectedSpecialty.thumbnail"
                    :alt="selectedSpecialty.cleanTitle"
                    class="specialty-modal__booklet-img"
                    decoding="async"
                    @error="markThumbnailBroken(selectedSpecialty.id)"
                  />
                </div>

                <!-- Опис спеціальності по абзацах -->
                <section class="specialty-modal__section">
                  <h4 class="specialty-modal__section-title">Про спеціальність</h4>
                  <div class="specialty-modal__paragraphs">
                    <p
                      v-for="(paragraph, idx) in selectedSpecialty.paragraphs"
                      :key="idx"
                      class="specialty-modal__desc-text"
                    >
                      {{ paragraph }}
                    </p>
                  </div>
                </section>

                <!-- Ключові дисципліни -->
                <section v-if="selectedSpecialty.disciplines.length > 0" class="specialty-modal__section">
                  <h4 class="specialty-modal__section-title">Ключові фахові дисципліни</h4>
                  <div class="specialty-modal__chips">
                    <span
                      v-for="(disc, idx) in selectedSpecialty.disciplines"
                      :key="idx"
                      class="specialty-modal__chip"
                    >
                      {{ disc }}
                    </span>
                  </div>
                </section>

                <!-- Можливі посади та професії -->
                <section
                  v-if="selectedSpecialty.professionsSections.length > 0"
                  class="specialty-modal__section"
                >
                  <h4 class="specialty-modal__section-title">Ким можна працювати</h4>
                  <div
                    v-for="(sec, sIdx) in selectedSpecialty.professionsSections"
                    :key="sIdx"
                    class="specialty-modal__prof-group"
                  >
                    <p v-if="sec.heading" class="specialty-modal__prof-intro">
                      {{ sec.heading }}
                    </p>
                    <ul v-if="sec.items.length > 0" class="specialty-modal__prof-list">
                      <li
                        v-for="(prof, idx) in sec.items"
                        :key="idx"
                        class="specialty-modal__prof-item"
                      >
                        {{ prof }}
                      </li>
                    </ul>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { fetchWithCache, getCachedData, getApiUrl } from "../utils/cache";
import { useDelayedModal } from "../composables/useDelayedModal";

const {
  isOpen: isModalOpen,
  activeItem: selectedSpecialty,
  open: openModal,
  close: closeModal,
} = useDelayedModal();
const specialties = ref([]);
const loading = ref(true);
const error = ref(null);
const brokenThumbnails = ref(new Set());
const isReadingModalOpen = computed(() => Boolean(isModalOpen.value));

let htmlParser = null;
const getHtmlParser = () => (htmlParser ??= new DOMParser());

const stripLinksAndHtmlToText = (rawText) => {
  if (!rawText) return "";
  const str = String(rawText);
  if (!str.includes("<") && !str.includes("&")) return str;

  const doc = getHtmlParser().parseFromString(str, "text/html");
  // Посилання на зовнішні розділи сайту (напр. "Договори про практику") на кіоску не потрібні
  doc.querySelectorAll("a, script, style").forEach((el) => el.remove());
  doc.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  doc.querySelectorAll("p, li").forEach((block) => block.append("\n"));
  return doc.body.textContent || "";
};

const capitalizeFirstLetter = (text) => {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const normalizeTitleAndCodes = (rawTitle) => {
  let title = String(rawTitle || "").replace(/\s+/g, " ").trim();
  const oldCodes = [];

  // Витягуємо й прибираємо старий числовий код у дужках: "(192 Будівництво...)"
  const oldSuffixMatch = title.match(/\s*\((\d{2,3})\s+[^)]+\)\s*$/);
  if (oldSuffixMatch) {
    oldCodes.push(oldSuffixMatch[1]);
    title = title.slice(0, oldSuffixMatch.index).trim();
  }

  const codeMatch = title.match(/^([A-ZА-ЯІЇЄҐ]+\d+)\s+(.+)$/);
  const code = codeMatch ? codeMatch[1] : "";
  const shortTitle = codeMatch ? codeMatch[2].trim() : title;

  return { cleanTitle: title, code, shortTitle, oldCodes };
};

const normalizeBranch = (rawBranch) => {
  if (!rawBranch) return "";
  let cleaned = String(rawBranch)
    // Прибираємо старі числові префікси галузей (напр. "19 ", "20 ", "10 ")
    .replace(/^\d+\s+/, "")
    .replace(/\s+/g, " ")
    .trim();

  // Прибираємо зайві зовнішні лапки ("Природничі науки" -> Природничі науки)
  if (/^["«].+["»]$/.test(cleaned)) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned;
};

const normalizeParagraphs = (rawDescription, code, oldCodes) => {
  let text = stripLinksAndHtmlToText(rawDescription);
  if (code && oldCodes.length > 0) {
    for (const oldCode of oldCodes) {
      text = text.replace(new RegExp(`\\b${oldCode}\\b`, "g"), code);
    }
  }

  const lines = text
    .split(/\r?\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return ["Інформація про спеціальність уточнюється у приймальній комісії."];
  }

  lines[0] = capitalizeFirstLetter(lines[0]);
  return lines;
};

const normalizeDisciplines = (rawDisc) => {
  if (!rawDisc) return [];
  return String(rawDisc)
    .split(/[;\r\n]+/)
    .map((item) => item.replace(/\s+/g, " ").trim().replace(/[.,;]+$/, ""))
    .filter(Boolean);
};

const normalizeProfessions = (rawProf) => {
  if (!rawProf) return [];

  // 1. Зшиваємо випадкові переноси всередині речення (напр. "газонаповнюючої\nстанції;")
  const rawLines = String(rawProf)
    .split(/\r?\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const joinedLines = [];
  for (const line of rawLines) {
    const prev = joinedLines[joinedLines.length - 1];
    if (prev && !/[;.:,]$/.test(prev) && /^[a-zа-яіїєґ]/u.test(line)) {
      joinedLines[joinedLines.length - 1] = `${prev} ${line}`;
    } else {
      joinedLines.push(line);
    }
  }

  // 2. Розділяємо за ";" та перед новим кодом класифікатора (напр. "...Таксидерміст 3211-Технік...")
  const chunks = joinedLines
    .flatMap((line) => line.split(";"))
    .flatMap((part) => part.split(/\s+(?=\d{4}(?:\.\d+)?\s*-|\d\s+\d{3}\s*-)/))
    .map((part) =>
      part
        .replace(/^\s*[-•]\s*/, "")
        .replace(/^(\d)\s+(\d{3})\s*-/, "$1$2-")
        .replace(/\s+([,.:;])/g, "$1")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter(Boolean);

  const sections = [];
  let current = { heading: "", items: [] };

  const pushCurrent = () => {
    if (current.heading || current.items.length > 0) {
      sections.push(current);
      current = { heading: "", items: [] };
    }
  };

  for (const rawChunk of chunks) {
    const cleaned = rawChunk.replace(/[;,]+$/, "").trim();
    if (!cleaned) continue;

    const isProseStart = /^(?:згідно з|відповідно до|випускники можуть|фахівець спроможний|молодші фахівці)/i.test(cleaned);
    const isCodeLine = /^(?:\d{1,2}\.|[A-ZА-ЯІЇЄҐ]\s|\d{2}\.\d{2})/.test(cleaned);

    if (isProseStart || (cleaned.endsWith(":") && !isCodeLine && !/^[A-Z]\d/.test(cleaned))) {
      pushCurrent();
      current.heading = cleaned;
      continue;
    }

    current.items.push(cleaned.replace(/[.:]+$/, "").trim());
  }

  pushCurrent();
  return sections;
};

const normalizeSpecialties = (rawList) =>
  rawList.map((item) => {
    const rawTitle = item?.title || item?.name || "";
    const { cleanTitle, code, shortTitle, oldCodes } = normalizeTitleAndCodes(rawTitle);

    return {
      ...item,
      cleanTitle,
      code,
      shortTitle,
      duration: String(item?.l || item?.duration || item?.term || "Згідно з освітньою програмою").trim(),
      branch: normalizeBranch(item?.g),
      paragraphs: normalizeParagraphs(item?.description, code, oldCodes),
      disciplines: normalizeDisciplines(item?.disc),
      professionsSections: normalizeProfessions(item?.profesi),
    };
  });

const markThumbnailBroken = (id) => {
  const next = new Set(brokenThumbnails.value);
  next.add(id);
  brokenThumbnails.value = next;
};

const fetchSpecialties = async (forceRefresh = false) => {
  const url = getApiUrl("/wp-json/spa/v1/specialties");
  try {
    loading.value = true;
    error.value = null;

    if (!forceRefresh) {
      const cached = getCachedData(url, true);
      if (cached && Array.isArray(cached) && cached.length > 0) {
        specialties.value = normalizeSpecialties(cached);
      }
    }

    const data = await fetchWithCache(url, {}, 1000 * 60 * 60 * 24);
    if (Array.isArray(data)) {
      specialties.value = normalizeSpecialties(data);
    }
  } catch (err) {
    if (specialties.value.length === 0) {
      error.value = "Не вдалося завантажити перелік спеціальностей.";
    }
    console.error("[Speciality] Помилка завантаження:", err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchSpecialties();
});

defineExpose({
  closeModal,
  isReadingModalOpen,
});
</script>

<style scoped>
/* ==========================================================================
   Блок: specialties (Каталог спеціальностей)
   Методологія: БЕМ
   ========================================================================== */

.specialties {
  padding: 10px 6px 24px;
  width: 100%;
}

.specialties__grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  align-items: stretch;
  max-width: 1260px;
  margin: 0 auto;
}

.specialty-card {
  width: 280px;
  min-height: 365px;
  padding: 0;
  font: inherit;
  text-align: left;
  background: #ffffff;
  border-radius: 22px;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  touch-action: manipulation;
  overflow: hidden;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.06);
  border: 2px solid #e2e8f0;
  transition: transform 0.2s ease, border-color 0.2s ease;
  contain: layout style paint;
}

.specialty-card:active {
  transform: scale(0.97);
  border-color: #16a34a;
}

.specialty-card__media {
  width: 100%;
  height: 175px;
  padding: 10px;
  background-color: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.specialty-card__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 10px;
}

.specialty-card__placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
}

.specialty-card__content {
  padding: 18px 20px 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  flex: 1;
  gap: 10px;
}

.specialty-card__badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.specialty-card__code-pill {
  font-size: 0.9rem;
  font-weight: 800;
  color: #ffffff;
  background-color: #166534;
  padding: 4px 11px;
  border-radius: 10px;
  letter-spacing: 0.3px;
}

.specialty-card__duration-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.85rem;
  font-weight: 700;
  color: #15803d;
  background-color: #dcfce7;
  padding: 4px 10px;
  border-radius: 10px;
}

.specialty-card__title {
  font-size: 1.32rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.3;
  margin: 0;
}

.specialty-card__branch {
  font-size: 0.92rem;
  font-weight: 600;
  color: #64748b;
  line-height: 1.35;
  margin: 0;
}

.specialty-card__cta {
  margin-top: auto;
  padding-top: 6px;
  font-size: 1rem;
  font-weight: 700;
  color: #166534;
}

/* ==========================================================================
   Блок: specialty-modal (Модальне вікно опису спеціальності)
   ========================================================================== */

.specialty-modal__header {
  margin-bottom: 22px;
  padding-right: 60px;
}

.specialty-modal__title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
}

.specialty-modal__code-badge {
  font-size: 1.3rem;
  font-weight: 900;
  color: #ffffff;
  background: #166534;
  padding: 6px 16px;
  border-radius: 14px;
  letter-spacing: 0.5px;
}

.specialty-modal__title {
  font-size: 2.15rem;
  font-weight: 800;
  color: #166534;
  line-height: 1.2;
  margin: 0;
}

.specialty-modal__body {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.specialty-modal__meta-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
}

.specialty-modal__meta {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #f0fdf4;
  padding: 14px 18px;
  border-radius: 16px;
  border: 1px solid #bbf7d0;
}

.specialty-modal__meta-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.specialty-modal__meta-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 700;
  color: #166534;
  text-transform: uppercase;
  margin-bottom: 2px;
}

.specialty-modal__meta-value {
  font-size: 1.15rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.3;
}

.specialty-modal__booklet {
  width: 100%;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  padding: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.specialty-modal__booklet-img {
  width: 100%;
  max-height: 320px;
  object-fit: contain;
  border-radius: 10px;
  display: block;
}

.specialty-modal__section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.specialty-modal__section-title {
  font-size: 1.3rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0;
  padding-bottom: 6px;
  border-bottom: 2px solid #e2e8f0;
}

.specialty-modal__paragraphs {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.specialty-modal__desc-text {
  font-size: 1.15rem;
  color: #334155;
  line-height: 1.65;
  margin: 0;
}

.specialty-modal__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.specialty-modal__chip {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
  border-radius: 12px;
  padding: 8px 14px;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.3;
}

.specialty-modal__prof-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.specialty-modal__prof-intro {
  font-size: 1.1rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.specialty-modal__prof-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 8px 20px;
  list-style: none;
  padding: 0;
  margin: 0;
}

.specialty-modal__prof-item {
  position: relative;
  padding-left: 18px;
  font-size: 1.05rem;
  color: #334155;
  line-height: 1.45;
}

.specialty-modal__prof-item::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.55em;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #16a34a;
}
</style>
