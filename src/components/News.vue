<template>
  <div class="news">
    <header class="kiosk-section-header">
      <h2 class="kiosk-section-title">Останні новини коледжу</h2>
    </header>

    <!-- Стан завантаження -->
    <div v-if="loading && news.length === 0" class="kiosk-state kiosk-state--loading">
      <div class="kiosk-spinner"></div>
      <p>Завантаження новин...</p>
    </div>

    <!-- Стан помилки -->
    <div v-else-if="error && news.length === 0" class="kiosk-state kiosk-state--error">
      <svg class="news__error-svg" viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="#dc2626" stroke-width="2">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <p>{{ error }}</p>
      <button type="button" class="kiosk-retry-btn" @click="fetchNews(true)">Спробувати знову</button>
    </div>

    <!-- Сітка новин -->
    <div v-else class="news__grid">
      <button
        v-for="post in news"
        :key="post.id"
        type="button"
        class="news-card"
        @click="openModal(post)"
      >
        <div class="news-card__media">
          <img
            :src="getFeaturedImage(post)"
            :alt="post.plainTitle"
            class="news-card__image"
            decoding="async"
            @error="handleImageError"
          />
          <div class="news-card__overlay"></div>
        </div>

        <div class="news-card__content">
          <div class="news-card__date">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>{{ formatDate(post.date) }}</span>
          </div>
          <h3 class="news-card__title" v-html="post.safeTitleHtml"></h3>
          <span class="news-card__cta">Читати далі →</span>
        </div>
      </button>
    </div>

    <!-- Модальне вікно новини -->
    <Teleport to="body">
      <Transition name="fade">
        <div
          v-if="isModalOpen && selectedPost"
          class="kiosk-modal__overlay kiosk-modal__overlay--nested notranslate"
          translate="no"
          @click.self="closeModal"
        >
          <div class="kiosk-modal__dialog kiosk-modal__dialog--reading">
            <button type="button" class="kiosk-modal__close-btn" aria-label="Закрити" @click="closeModal">&times;</button>

            <div class="kiosk-modal__content kiosk-modal__content--padded">
              <div class="news-modal__date">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>{{ formatDate(selectedPost.date) }}</span>
              </div>

              <div class="news-modal__header">
                <img
                  v-if="getFeaturedImage(selectedPost)"
                  :src="getFeaturedImage(selectedPost)"
                  :alt="selectedPost.plainTitle"
                  class="news-modal__image"
                  @error="handleImageError"
                />
                <h3 class="news-modal__title" v-html="selectedPost.safeTitleHtml"></h3>
              </div>

              <div class="news-modal__body">
                <div
                  class="news-modal__text"
                  v-html="selectedPost.safeBodyHtml"
                ></div>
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
import { applyImageFallback } from "../utils/format";
import { useDelayedModal } from "../composables/useDelayedModal";

const news = ref([]);
const loading = ref(true);
const error = ref(null);
const {
  isOpen: isModalOpen,
  activeItem: selectedPost,
  open: openModal,
  close: closeModal,
} = useDelayedModal();
const isReadingModalOpen = computed(() => Boolean(isModalOpen.value));

// Локальний вбудований SVG-плейсхолдер замість ненадійного via.placeholder.com
const defaultPlaceholder =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250" viewBox="0 0 400 250"><rect fill="%23e2e8f0" width="400" height="250"/><text fill="%2364748b" font-family="sans-serif" font-size="22" font-weight="bold" x="50%" y="50%" text-anchor="middle" dominant-baseline="middle">ОКСНАУ Новини</text></svg>';

const NEWS_PATH = "/wp-json/wp/v2/news?_embed=true&per_page=6&order=desc";

const fetchNews = async (forceRefresh = false) => {
  const endpoint = getApiUrl(NEWS_PATH);
  try {
    loading.value = true;
    error.value = null;

    // Швидке завантаження з кешу
    if (!forceRefresh) {
      const cached = getCachedData(endpoint, true);
      if (cached && Array.isArray(cached) && cached.length > 0) {
        news.value = normalizePosts(cached);
      }
    }

    // Запит з TTL 30 хвилин та автоматичним офлайн-кешем
    const data = await fetchWithCache(endpoint, {}, 1000 * 60 * 30);
    if (Array.isArray(data)) {
      news.value = normalizePosts(data);
    }
  } catch (err) {
    if (news.value.length === 0) {
      error.value = "Не вдалося завантажити новини. Будь ласка, перевірте зв'язок з сервером.";
    }
    console.error("[News] Помилка завантаження:", err);
  } finally {
    loading.value = false;
  }
};

const getFeaturedImage = (post) => {
  if (
    post?._embedded &&
    post._embedded["wp:featuredmedia"] &&
    post._embedded["wp:featuredmedia"][0]
  ) {
    const media = post._embedded["wp:featuredmedia"][0];
    if (media.media_details && media.media_details.sizes) {
      if (media.media_details.sizes.medium_large)
        return media.media_details.sizes.medium_large.source_url;
      if (media.media_details.sizes.large)
        return media.media_details.sizes.large.source_url;
    }
    return media.source_url || defaultPlaceholder;
  }
  return defaultPlaceholder;
};

const handleImageError = (e) => {
  applyImageFallback(e, defaultPlaceholder);
};

let domParser = null;
const getDomParser = () => (domParser ??= new DOMParser());

const FORBIDDEN_TAGS_SELECTOR =
  'script, style, iframe, object, embed, form, input, button, textarea, select, svg, noscript, meta, link';

const SAFE_URL_RE = /^(?:https?:\/\/|\/|\.\/|\.\.\/)/i;

const sanitizeHtml = (rawHtml) => {
  if (!rawHtml) return '';
  const doc = getDomParser().parseFromString(String(rawHtml), 'text/html');

  doc.querySelectorAll(FORBIDDEN_TAGS_SELECTOR).forEach(el => el.remove());

  doc.querySelectorAll('a').forEach(anchor => {
    const span = doc.createElement('span');
    span.append(...anchor.childNodes);
    anchor.replaceWith(span);
  });

  doc.body.querySelectorAll('*').forEach(el => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      if (
        name.startsWith('on') ||
        name === 'style' ||
        name === 'class' ||
        name === 'id' ||
        name === 'srcset' ||
        name === 'sizes' ||
        name === 'loading'
      ) {
        el.removeAttribute(attr.name);
        continue;
      }
      if ((name === 'src' || name === 'href') && !SAFE_URL_RE.test(attr.value.trim())) {
        el.removeAttribute(attr.name);
      }
    }
  });

  // Прибираємо порожні абзаци й контейнери (включно з &nbsp;), які часто додає WordPress
  Array.from(doc.body.querySelectorAll('p, div, span')).reverse().forEach(el => {
    const hasMediaOrBreak = el.querySelector('img, br, hr');
    const text = (el.textContent || '').replace(/\u00A0/g, '').trim();
    if (!hasMediaOrBreak && !text) {
      el.remove();
    }
  });

  return doc.body.innerHTML;
};

const stripHtml = (html) => {
  if (!html) return '';
  const doc = getDomParser().parseFromString(String(html), 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
};

const normalizePosts = (posts) =>
  posts.map(post => {
    const rawTitle = post?.title?.rendered || '';
    const rawBody = post?.content?.rendered || post?.excerpt?.rendered || '';
    return {
      ...post,
      plainTitle: stripHtml(rawTitle),
      safeTitleHtml: sanitizeHtml(rawTitle),
      safeBodyHtml: sanitizeHtml(rawBody),
    };
  });

const formatDate = (dateString) => {
  if (!dateString) return "";
  const options = { year: "numeric", month: "long", day: "numeric" };
  const date = new Date(dateString);
  return date.toLocaleDateString("uk-UA", options);
};

onMounted(() => {
  fetchNews();
});

defineExpose({
  closeModal,
  isReadingModalOpen,
});
</script>

<style scoped>
/* ==========================================================================
   Блок: news (Секція новин коледжу)
   Методологія: БЕМ
   ========================================================================== */

.news {
  width: 100%;
  max-width: 1350px;
  margin: 0 auto;
  padding: 20px;
}

/* Сітка новин */
.news__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 30px;
}

@media (max-width: 1024px) {
  .news__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

/* ==========================================================================
   Блок: news-card (Картка новини)
   ========================================================================== */

.news-card {
  width: 100%;
  background: #ffffff;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
  border: 1px solid #e2e8f0;
  font: inherit;
  text-align: left;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  touch-action: manipulation;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  contain: layout style paint;
}

.news-card:active {
  transform: scale(0.98);
}

.news-card__media {
  width: 100%;
  height: 200px;
  position: relative;
  background-color: #f1f5f9;
  overflow: hidden;
}

.news-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.news-card__overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, transparent 65%, rgba(0, 0, 0, 0.15) 100%);
}

.news-card__content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.news-card__date {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.95rem;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 10px;
}

.news-card__title {
  font-size: 1.3rem;
  font-weight: 800;
  color: #1e293b;
  line-height: 1.35;
  margin-bottom: 15px;
  flex-grow: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.news-card__cta {
  font-size: 1.05rem;
  font-weight: 700;
  color: #166534;
  margin-top: auto;
}

/* ==========================================================================
   Блок: news-modal (Модальне вікно новини)
   ========================================================================== */

.news-modal__date {
  font-size: 1.1rem;
  font-weight: 700;
  color: #64748b;
  margin-bottom: 15px;
  padding-right: 60px;
}

.news-modal__header {
  margin-bottom: 25px;
}

.news-modal__image {
  width: 100%;
  max-height: 420px;
  object-fit: cover;
  border-radius: 16px;
  margin-bottom: 20px;
}

.news-modal__title {
  font-size: 2.4rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.25;
}

.news-modal__body {
  font-size: 1.25rem;
  color: #334155;
  line-height: 1.7;
}

.news-modal__text :deep(p) {
  margin-bottom: 1.2rem;
}

.news-modal__text :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 12px;
  margin: 15px 0;
}
</style>
