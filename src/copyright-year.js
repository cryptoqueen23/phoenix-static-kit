/**
 * Phoenix Static Kit — Copyright Year
 * Keeps a footer copyright year current without manual edits.
 *
 * Markup contract:
 *   <span data-copyright-year></span>
 *   → renders "2026" or, with startYear, "2020–2026"
 */

/**
 * @param {Object|string} [options] - A selector string, or an options object.
 * @param {string} [options.selector] - Selector for element(s) to update.
 * @param {number} [options.startYear] - If provided and earlier than the current
 *   year, renders a "startYear–currentYear" range instead of just the year.
 */
export function initCopyrightYear(options = {}) {
  const { selector = '[data-copyright-year]', startYear } =
    typeof options === 'string' ? { selector: options } : options;

  const currentYear = new Date().getFullYear();
  const text =
    typeof startYear === 'number' && startYear < currentYear
      ? `${startYear}–${currentYear}`
      : String(currentYear);

  document.querySelectorAll(selector).forEach((el) => {
    el.textContent = text;
  });
}
