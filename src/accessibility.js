/**
 * Phoenix Static Kit — Accessibility Helpers
 * Skip-to-content link, screen-reader live-region announcer, and an
 * accessible modal dialog with focus trapping.
 */

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Ensures a "Skip to content" link exists as the first focusable element
 * on the page, pointing at the given main-content target.
 *
 * @param {Object} [options]
 * @param {string} [options.targetSelector] - Selector for the main content landmark.
 * @param {string} [options.label] - Visible link text.
 */
export function injectSkipLink({ targetSelector = 'main, [role="main"]', label = 'Skip to content' } = {}) {
  if (document.querySelector('[data-skip-link]')) return;

  const target = document.querySelector(targetSelector);
  if (!target) {
    console.warn('[phoenix-static-kit] injectSkipLink: no main landmark found.');
    return;
  }
  if (!target.id) target.id = 'main-content';

  const link = document.createElement('a');
  link.href = `#${target.id}`;
  link.textContent = label;
  link.setAttribute('data-skip-link', '');
  link.className = 'phoenix-skip-link';
  document.body.insertBefore(link, document.body.firstChild);
}

let liveRegion = null;

/**
 * Announces a message to screen reader users via a visually-hidden live region.
 * @param {string} message
 * @param {'polite'|'assertive'} [politeness]
 */
export function announce(message, politeness = 'polite') {
  if (!liveRegion) {
    liveRegion = document.createElement('div');
    liveRegion.className = 'phoenix-sr-only';
    liveRegion.setAttribute('aria-live', politeness);
    liveRegion.setAttribute('aria-atomic', 'true');
    document.body.appendChild(liveRegion);
  }
  liveRegion.setAttribute('aria-live', politeness);
  // Clear then set so repeated identical messages are still announced.
  liveRegion.textContent = '';
  window.setTimeout(() => {
    liveRegion.textContent = message;
  }, 50);
}

/**
 * Traps Tab/Shift+Tab focus inside a container until released.
 * @param {HTMLElement} container
 * @returns {() => void} release - call to stop trapping focus.
 */
export function trapFocus(container) {
  function onKeydown(event) {
    if (event.key !== 'Tab') return;
    const focusable = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => el.offsetParent !== null
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  container.addEventListener('keydown', onKeydown);
  return () => container.removeEventListener('keydown', onKeydown);
}

/**
 * Wires up an accessible modal: traps focus while open, closes on Escape or
 * backdrop click, and returns focus to the trigger element on close.
 *
 * Markup contract:
 *   <button data-modal-open="my-modal">Open</button>
 *   <div id="my-modal" data-modal role="dialog" aria-modal="true" aria-labelledby="my-modal-title" hidden>
 *     <h2 id="my-modal-title">Title</h2>
 *     <button data-modal-close>Close</button>
 *   </div>
 *
 * @param {string} modalSelector
 * @returns {{ open: Function, close: Function, isOpen: Function, destroy: Function }}
 */
export function initModal(modalSelector) {
  const modal = document.querySelector(modalSelector);
  if (!modal) {
    console.warn('[phoenix-static-kit] initModal: modal element not found.');
    return { open() {}, close() {}, isOpen: () => false, destroy() {} };
  }

  let open = false;
  let lastFocused = null;
  let releaseFocusTrap = null;

  const openTriggers = Array.from(
    document.querySelectorAll(`[data-modal-open="${modal.id}"]`)
  );
  const closeTriggers = Array.from(modal.querySelectorAll('[data-modal-close]'));

  function show() {
    open = true;
    lastFocused = document.activeElement;
    modal.hidden = false;
    modal.setAttribute('role', modal.getAttribute('role') || 'dialog');
    modal.setAttribute('aria-modal', 'true');
    releaseFocusTrap = trapFocus(modal);

    const firstFocusable = modal.querySelector(FOCUSABLE_SELECTOR);
    if (firstFocusable) firstFocusable.focus();
  }

  function hide() {
    open = false;
    modal.hidden = true;
    if (releaseFocusTrap) releaseFocusTrap();
    if (lastFocused instanceof HTMLElement) lastFocused.focus();
  }

  function onKeydown(event) {
    if (event.key === 'Escape' && open) hide();
  }

  function onBackdropClick(event) {
    if (event.target === modal) hide();
  }

  for (const trigger of openTriggers) trigger.addEventListener('click', show);
  for (const trigger of closeTriggers) trigger.addEventListener('click', hide);
  document.addEventListener('keydown', onKeydown);
  modal.addEventListener('click', onBackdropClick);

  return {
    open: show,
    close: hide,
    isOpen: () => open,
    destroy() {
      for (const trigger of openTriggers) trigger.removeEventListener('click', show);
      for (const trigger of closeTriggers) trigger.removeEventListener('click', hide);
      document.removeEventListener('keydown', onKeydown);
      modal.removeEventListener('click', onBackdropClick);
      if (releaseFocusTrap) releaseFocusTrap();
    },
  };
}
