/**
 * Phoenix Static Kit — Dark Mode
 * Persists a light/dark preference, respects system preference on first visit,
 * and keeps a toggle button's aria-pressed state in sync.
 *
 * Markup contract:
 *   <button data-theme-toggle aria-pressed="false">Toggle theme</button>
 *
 * CSS hook (default): [data-theme="dark"] on <html>
 *   :root[data-theme="dark"] { ... }
 */

const EVENT_NAME = 'phoenix:theme-change';

/**
 * @param {Object} [options]
 * @param {string} [options.toggleSelector] - Selector for the theme toggle button(s).
 * @param {string} [options.storageKey] - localStorage key used to persist the choice.
 * @param {string} [options.attribute] - Attribute set on <html> to reflect the theme.
 * @param {string} [options.darkValue] - Attribute value for dark mode.
 * @param {string} [options.lightValue] - Attribute value for light mode.
 * @returns {{ get: Function, set: Function, toggle: Function }}
 */
export function initDarkMode({
  toggleSelector = '[data-theme-toggle]',
  storageKey = 'phoenix-theme',
  attribute = 'data-theme',
  darkValue = 'dark',
  lightValue = 'light',
} = {}) {
  const root = document.documentElement;
  const toggles = Array.from(document.querySelectorAll(toggleSelector));

  function getStored() {
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  }

  function storeValue(value) {
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // localStorage unavailable (private mode, disabled cookies, etc.) — theme
      // still applies for this session, it just won't persist across reloads.
    }
  }

  function systemPrefersDark() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    );
  }

  function apply(value) {
    root.setAttribute(attribute, value);
    for (const btn of toggles) {
      btn.setAttribute('aria-pressed', String(value === darkValue));
    }
    document.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { theme: value } }));
  }

  function set(value) {
    apply(value);
    storeValue(value);
  }

  function toggle() {
    const current = root.getAttribute(attribute) === darkValue ? darkValue : lightValue;
    set(current === darkValue ? lightValue : darkValue);
  }

  const stored = getStored();
  const initial = stored === darkValue || stored === lightValue
    ? stored
    : systemPrefersDark()
      ? darkValue
      : lightValue;

  apply(initial);

  for (const btn of toggles) {
    btn.addEventListener('click', toggle);
  }

  return { get: () => root.getAttribute(attribute), set, toggle };
}
