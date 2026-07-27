/**
 * Phoenix Static Kit — Accessible Form Validation
 * Zero-config, data-attribute driven validation with proper aria-invalid /
 * aria-describedby wiring so error messages are announced by screen readers.
 *
 * Markup contract:
 *   <label for="email">Email</label>
 *   <input id="email" name="email" data-validate="required|email" />
 *   <span id="email-error" class="field-error" aria-live="polite"></span>
 *
 * Built-in rules: required, email, minlength:N, maxlength:N, pattern:REGEX, match:#selector
 * Rules are separated by "|" in data-validate, e.g. data-validate="required|minlength:8"
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const builtInRules = {
  required: (value) => value.trim().length > 0 || 'This field is required.',
  email: (value) => value.trim() === '' || EMAIL_RE.test(value) || 'Enter a valid email address.',
  minlength: (value, arg) =>
    value.trim() === '' || value.length >= Number(arg) || `Must be at least ${arg} characters.`,
  maxlength: (value, arg) =>
    value.length <= Number(arg) || `Must be no more than ${arg} characters.`,
  pattern: (value, arg) =>
    value.trim() === '' || new RegExp(arg).test(value) || 'Value is not in the expected format.',
  match: (value, arg, field, form) => {
    const other = form.querySelector(arg);
    return !other || value === other.value || 'Values do not match.';
  },
};

function parseRules(attr) {
  return attr
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [name, arg] = part.split(':');
      return { name, arg };
    });
}

function getErrorElement(field) {
  const describedBy = field.getAttribute('aria-describedby');
  if (describedBy) {
    const el = document.getElementById(describedBy);
    if (el) return el;
  }
  const byId = document.getElementById(`${field.id}-error`);
  if (byId) return byId;

  const el = document.createElement('span');
  el.id = `${field.id || `field-${Math.random().toString(36).slice(2)}`}-error`;
  el.className = 'field-error';
  el.setAttribute('aria-live', 'polite');
  field.insertAdjacentElement('afterend', el);
  field.setAttribute('aria-describedby', el.id);
  return el;
}

function validateField(field, form, customRules) {
  const attr = field.getAttribute('data-validate');
  if (!attr) return true;

  const errorEl = getErrorElement(field);
  const rules = parseRules(attr);

  for (const { name, arg } of rules) {
    const rule = customRules[name] || builtInRules[name];
    if (!rule) continue;
    const result = rule(field.value, arg, field, form);
    if (result !== true) {
      field.setAttribute('aria-invalid', 'true');
      errorEl.textContent = typeof result === 'string' ? result : 'Invalid value.';
      return false;
    }
  }

  field.removeAttribute('aria-invalid');
  errorEl.textContent = '';
  return true;
}

/**
 * @param {string|HTMLFormElement} formOrSelector
 * @param {Object} [options]
 * @param {Object<string, Function>} [options.rules] - Extra/override validation rules.
 * @param {boolean} [options.validateOnBlur] - Validate each field as the user leaves it.
 * @param {(form: HTMLFormElement) => void} [options.onValid] - Called on successful submit
 *   instead of letting the form submit normally (useful to intercept for fetch()).
 * @returns {{ validate: () => boolean, destroy: Function }}
 */
export function initFormValidation(formOrSelector, {
  rules: customRules = {},
  validateOnBlur = true,
  onValid,
} = {}) {
  const form =
    typeof formOrSelector === 'string'
      ? document.querySelector(formOrSelector)
      : formOrSelector;

  if (!form) {
    console.warn('[phoenix-static-kit] initFormValidation: form not found.');
    return { validate: () => false, destroy() {} };
  }

  const fields = Array.from(form.querySelectorAll('[data-validate]'));

  function validate() {
    let allValid = true;
    let firstInvalid = null;
    for (const field of fields) {
      const isValid = validateField(field, form, customRules);
      if (!isValid) {
        allValid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    }
    if (firstInvalid) firstInvalid.focus();
    return allValid;
  }

  function onSubmit(event) {
    const valid = validate();
    if (!valid) {
      event.preventDefault();
      return;
    }
    if (onValid) {
      event.preventDefault();
      onValid(form);
    }
  }

  function onBlur(event) {
    if (event.target instanceof Element && event.target.hasAttribute('data-validate')) {
      validateField(event.target, form, customRules);
    }
  }

  form.addEventListener('submit', onSubmit);
  if (validateOnBlur) {
    form.addEventListener('blur', onBlur, true);
  }

  return {
    validate,
    destroy() {
      form.removeEventListener('submit', onSubmit);
      form.removeEventListener('blur', onBlur, true);
    },
  };
}
