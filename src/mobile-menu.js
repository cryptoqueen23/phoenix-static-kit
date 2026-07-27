/**
 * Phoenix Static Kit — Mobile Menu
 * Accessible, dependency-free responsive nav toggle.
 *
 * Markup contract (you choose the selectors, these are just defaults):
 *   <button data-menu-toggle aria-expanded="false" aria-controls="site-menu">Menu</button>
 *   <nav id="site-menu" data-menu>...</nav>
 */

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * @param {Object} [options]
 * @param {string} [options.toggleSelector] - Selector for the toggle button.
 * @param {string} [options.menuSelector] - Selector for the menu/nav element.
 * @param {string} [options.openClass] - Class applied to <html> and the menu while open.
 * @param {boolean} [options.closeOnLinkClick] - Close the menu when a menu link is clicked.
 * @param {boolean} [options.closeOnOutsideClick] - Close the menu when clicking outside it.
 * @param {boolean} [options.lockScroll] - Prevent body scroll while the menu is open.
 * @returns {{ open: Function, close: Function, toggle: Function, destroy: Function, isOpen: Function }}
 */
export function initMobileMenu({
  toggleSelector = '[data-menu-toggle]',
  menuSelector = '[data-menu]',
  openClass = 'is-open',
  closeOnLinkClick = true,
  closeOnOutsideClick = true,
  lockScroll = true,
} = {}) {
  const toggle = document.querySelector(toggleSelector);
  const menu = document.querySelector(menuSelector);

  if (!toggle || !menu) {
    console.warn(
      '[phoenix-static-kit] initMobileMenu: toggle or menu element not found.'
    );
    return { open() {}, close() {}, toggle() {}, destroy() {}, isOpen: () => false };
  }

  let open = false;
  let lastFocused = null;

  function setOpen(next) {
    open = next;
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle(openClass, open);
    document.documentElement.classList.toggle(openClass, open);

    if (lockScroll) {
      document.body.style.overflow = open ? 'hidden' : '';
    }

    if (open) {
      lastFocused = document.activeElement;
      const firstFocusable = menu.querySelector(FOCUSABLE_SELECTOR);
      if (firstFocusable) firstFocusable.focus();
    } else if (lastFocused instanceof HTMLElement) {
      lastFocused.focus();
    }
  }

  function onToggleClick() {
    setOpen(!open);
  }

  function onKeydown(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false);
    }
  }

  function onDocumentClick(event) {
    if (!open || !closeOnOutsideClick) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (menu.contains(target) || toggle.contains(target)) return;
    setOpen(false);
  }

  function onMenuClick(event) {
    if (!closeOnLinkClick) return;
    const target = event.target;
    if (target instanceof Element && target.closest('a[href]')) {
      setOpen(false);
    }
  }

  toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', onToggleClick);
  document.addEventListener('keydown', onKeydown);
  document.addEventListener('click', onDocumentClick);
  menu.addEventListener('click', onMenuClick);

  return {
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!open),
    isOpen: () => open,
    destroy() {
      toggle.removeEventListener('click', onToggleClick);
      document.removeEventListener('keydown', onKeydown);
      document.removeEventListener('click', onDocumentClick);
      menu.removeEventListener('click', onMenuClick);
      if (lockScroll) document.body.style.overflow = '';
    },
  };
}
