import { ref, shallowRef, onUnmounted } from "vue";

/**
 * Керує станом модального вікна з затримкою очищення вибраного елемента
 * після завершення CSS-анімації закриття (.fade-leave-active).
 */
export function useDelayedModal<T = unknown>(leaveDurationMs = 250) {
  const isOpen = ref(false);
  const activeItem = shallowRef<T | null>(null);
  let closeTimer: ReturnType<typeof setTimeout> | null = null;

  const cancelPendingClear = () => {
    if (closeTimer !== null) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  const open = (item: T | null = null) => {
    cancelPendingClear();
    activeItem.value = item;
    isOpen.value = true;
  };

  const close = () => {
    cancelPendingClear();
    isOpen.value = false;
    closeTimer = setTimeout(() => {
      activeItem.value = null;
      closeTimer = null;
    }, leaveDurationMs);
  };

  onUnmounted(cancelPendingClear);

  return {
    isOpen,
    activeItem,
    open,
    close,
  };
}
