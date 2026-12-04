/**
 * Утиліта кешування для інформаційного кіоску.
 * Забезпечує офлайн-роботу та швидке завантаження даних за рахунок збереження
 * останніх успішних відповідей API у localStorage.
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

const CACHE_PREFIX = "kiosk_cache_";
const DEFAULT_TTL = 1000 * 60 * 60; // 1 година за замовчуванням
const DEFAULT_TIMEOUT_MS = 8000; // 8 секунд таймаут мережевого запиту

/**
 * Повертає базову адресу для запитів до ocsnau.net:
 * - у режимі розробки через Vite-проксі (/api-ocsnau);
 * - у продакшені на самому домені ocsnau.net — відносний шлях без CORS;
 * - на зовнішньому хості — повний URL https://ocsnau.net.
 */
export function getApiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (import.meta.env.DEV) {
    return `/api-ocsnau${normalizedPath}`;
  }
  if (typeof window !== "undefined" && /(^|\.)ocsnau\.net$/i.test(window.location.hostname)) {
    return normalizedPath;
  }
  return `https://ocsnau.net${normalizedPath}`;
}

/**
 * Нормалізує ключ кешу, щоб DEV (/api-ocsnau/...) і PROD (https://ocsnau.net/...)
 * читали та писали одні й ті самі записи в localStorage.
 */
function normalizeCacheKey(rawKey: string): string {
  return rawKey
    .replace(/^https?:\/\/[^/]+/i, "")
    .replace(/^\/api-ocsnau/, "");
}

/**
 * Виконує fetch із таймаутом AbortController.
 */
export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Отримати закешовані дані за ключем.
 */
export function getCachedData<T>(key: string, ignoreExpiry = false): T | null {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${normalizeCacheKey(key)}`);
    if (!raw) return null;

    const entry: CacheEntry<T> = JSON.parse(raw);
    const isExpired = Date.now() - entry.timestamp > entry.ttl;

    if (isExpired && !ignoreExpiry) {
      return null;
    }

    return entry.data;
  } catch (err) {
    console.warn(`[Cache] Помилка читання кешу для "${key}":`, err);
    return null;
  }
}

/**
 * Зберегти дані в кеш.
 */
export function setCachedData<T>(key: string, data: T, ttl = DEFAULT_TTL): void {
  try {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl,
    };
    localStorage.setItem(`${CACHE_PREFIX}${normalizeCacheKey(key)}`, JSON.stringify(entry));
  } catch (err) {
    console.warn(`[Cache] Помилка запису в кеш для "${key}":`, err);
  }
}

/**
 * Завантажує JSON-дані з API із кешуванням та автоматичним відновленням з офлайн-кешу.
 */
export async function fetchWithCache<T>(
  url: string,
  options?: RequestInit,
  ttl = DEFAULT_TTL,
): Promise<T> {
  try {
    const response = await fetchWithTimeout(url, options);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data: T = await response.json();
    setCachedData(url, data, ttl);
    return data;
  } catch (networkError) {
    console.warn(
      `[Cache] Мережевий запит до "${url}" не вдався. Спроба завантажити з локального кешу...`,
      networkError,
    );

    const fallbackData = getCachedData<T>(url, true);
    if (fallbackData !== null) {
      console.info(`[Cache] Успішно відновлено дані для "${url}" з офлайн-кешу.`);
      return fallbackData;
    }

    throw networkError;
  }
}
