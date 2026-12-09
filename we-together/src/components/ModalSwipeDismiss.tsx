import { useEffect } from 'react';

const SWIPE_DISTANCE = 90;
const INTERACTIVE_SELECTOR = 'button, a, input, textarea, select, [contenteditable="true"], [role="button"], .ant-picker, .ant-select, .ant-switch, .ant-radio-group';

type SwipeStart = {
  identifier: number;
  x: number;
  y: number;
  container: HTMLElement;
};

/** Adds a downward touch gesture to every Ant Design modal, including Modal.confirm. */
export default function ModalSwipeDismiss() {
  useEffect(() => {
    let start: SwipeStart | null = null;

    const onTouchStart = (event: TouchEvent) => {
      start = null;
      if (event.touches.length !== 1) return;

      const target = event.target;
      if (!(target instanceof Element) || target.closest(INTERACTIVE_SELECTOR)) return;

      const container = target.closest<HTMLElement>('.ant-modal-container');
      if (!container) return;

      // Scrolling back to the top of a long modal should not dismiss it.
      for (let element: Element | null = target; element; element = element.parentElement) {
        if (element instanceof HTMLElement && element.scrollTop > 0) return;
        if (element === container) break;
      }

      const touch = event.touches[0];
      start = { identifier: touch.identifier, x: touch.clientX, y: touch.clientY, container };
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (!start) return;
      const swipe = start;
      start = null;

      const touch = Array.from(event.changedTouches).find(item => item.identifier === swipe.identifier);
      if (!touch || event.touches.length || !swipe.container.isConnected) return;

      const distanceY = touch.clientY - swipe.y;
      const distanceX = Math.abs(touch.clientX - swipe.x);
      if (distanceY < SWIPE_DISTANCE || distanceY < distanceX * 1.3) return;

      // Ant Design routes Escape to the topmost modal and calls its onCancel.
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    };

    const onTouchCancel = () => { start = null; };
    document.addEventListener('touchstart', onTouchStart, true);
    document.addEventListener('touchend', onTouchEnd, true);
    document.addEventListener('touchcancel', onTouchCancel, true);
    return () => {
      document.removeEventListener('touchstart', onTouchStart, true);
      document.removeEventListener('touchend', onTouchEnd, true);
      document.removeEventListener('touchcancel', onTouchCancel, true);
    };
  }, []);

  return null;
}
