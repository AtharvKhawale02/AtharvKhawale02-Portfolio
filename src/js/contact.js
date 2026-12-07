/**
 * contact.js — Contact Form Module
 * Atharv Khawale Portfolio
 *
 * Covers:
 *  1. Client-side validation (required, email, min-length)
 *  2. Form submission with loading state & fetch
 *  3. Rate limiting (60-second cooldown via sessionStorage)
 *  4. Character counter for the message field
 *  5. Smooth focus animations
 */

const ContactModule = (() => {
  /* ── Constants ──────────────────────────────────────────── */
  const FORM_ID         = 'contact-form';
  const CFG             = window.PORTFOLIO_CONFIG || {};
  /* Production API URL comes from js/config.js. Empty = no backend deployed,
     so we use the mailto fallback instead of pretending a message was sent. */
  const API_ENDPOINT    = (CFG.contactApiUrl || '').trim();
  const CONTACT_EMAIL   = CFG.contactEmail || 'atharvkhawaleofficial@gmail.com';
  const REQUEST_TIMEOUT = 15_000;
  const RATE_LIMIT_KEY  = 'ak-contact-last-send';
  const RATE_LIMIT_MS   = 60_000; // 60 seconds
  const MSG_MIN_CHARS   = 10;
  const MSG_MAX_CHARS   = 2000;
  const NAME_MIN_CHARS  = 2;

  /* Email regex (RFC-5322 simplified) */
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ── State ──────────────────────────────────────────────── */
  let isSubmitting = false;
  let initialized = false;

  /* ── DOM helpers ────────────────────────────────────────── */
  function $(sel, ctx = document) { return ctx.querySelector(sel); }

  function showFieldError(field, message) {
    clearFieldError(field);
    field.classList.add('field-error');
    field.setAttribute('aria-invalid', 'true');

    const errorEl       = document.createElement('span');
    errorEl.className   = 'field-error-msg';
    errorEl.id          = `${field.id || field.name}-error`;
    errorEl.textContent = message;
    errorEl.setAttribute('role', 'alert');
    errorEl.setAttribute('aria-live', 'polite');

    field.parentNode.insertBefore(errorEl, field.nextSibling);
    field.setAttribute('aria-describedby', errorEl.id);
  }

  function clearFieldError(field) {
    field.classList.remove('field-error');
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');

    const existing = field.parentNode.querySelector('.field-error-msg');
    if (existing) existing.remove();
  }

  function clearAllErrors(form) {
    form.querySelectorAll('.field-error').forEach(clearFieldError);
  }

  /* ── Validation ─────────────────────────────────────────── */
  function validateForm(form) {
    let valid = true;
    clearAllErrors(form);

    /* Full name */
    const nameField = form.elements['fullName'];
    if (nameField) {
      const val = nameField.value.trim();
      if (!val) {
        showFieldError(nameField, 'Full name is required.');
        valid = false;
      } else if (val.length < NAME_MIN_CHARS) {
        showFieldError(nameField, `Name must be at least ${NAME_MIN_CHARS} characters.`);
        valid = false;
      }
    }

    /* Email */
    const emailField = form.elements['email'];
    if (emailField) {
      const val = emailField.value.trim();
      if (!val) {
        showFieldError(emailField, 'Email address is required.');
        valid = false;
      } else if (!EMAIL_REGEX.test(val)) {
        showFieldError(emailField, 'Please enter a valid email address.');
        valid = false;
      }
    }

    /* Subject */
    const subjectField = form.elements['subject'];
    if (subjectField) {
      const val = subjectField.value.trim();
      if (!val) {
        showFieldError(subjectField, 'Subject is required.');
        valid = false;
      }
    }

    /* Message */
    const msgField = form.elements['message'];
    if (msgField) {
      const val = msgField.value.trim();
      if (!val) {
        showFieldError(msgField, 'Message is required.');
        valid = false;
      } else if (val.length < MSG_MIN_CHARS) {
        showFieldError(msgField, `Message must be at least ${MSG_MIN_CHARS} characters.`);
        valid = false;
      }
    }

    return valid;
  }

  /* ── Rate limiting ──────────────────────────────────────── */
  function checkRateLimit() {
    try {
      const last = parseInt(sessionStorage.getItem(RATE_LIMIT_KEY), 10) || 0;
      const now  = Date.now();
      if (now - last < RATE_LIMIT_MS) {
        const remaining = Math.ceil((RATE_LIMIT_MS - (now - last)) / 1000);
        return { limited: true, remaining };
      }
    } catch (e) {
      // sessionStorage unavailable — allow submission
    }
    return { limited: false };
  }

  function markSubmissionTime() {
    try {
      sessionStorage.setItem(RATE_LIMIT_KEY, String(Date.now()));
    } catch (e) { /* silent */ }
  }

  /* ── Loading state ──────────────────────────────────────── */
  function setLoadingState(form, loading) {
    const btn = form.querySelector('[type="submit"]');
    if (!btn) return;

    if (loading) {
      btn._originalText = btn.innerHTML;
      btn.innerHTML = `<span class="spinner" aria-hidden="true"></span> Sending…`;
      btn.disabled  = true;
      btn.setAttribute('aria-busy', 'true');
    } else {
      btn.innerHTML = btn._originalText || 'Send message';
      btn.disabled  = false;
      btn.removeAttribute('aria-busy');
    }
  }

  /* ── Status messages ────────────────────────────────────── */
  function showStatusMessage(form, type, text) {
    removeStatusMessage(form);

    const el      = document.createElement('div');
    el.className  = `form-status form-status--${type}`;
    el.textContent = text;
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');

    form.insertAdjacentElement('afterend', el);

    // Auto-hide success after 5 seconds
    if (type === 'success') {
      setTimeout(() => el.remove(), 5000);
    }
  }

  function removeStatusMessage(form) {
    const existing = form.parentNode && form.parentNode.querySelector('.form-status');
    if (existing) existing.remove();
  }

  /* ── Cooldown message ───────────────────────────────────── */
  function showCooldownMessage(form, secondsRemaining) {
    removeStatusMessage(form);
    const el      = document.createElement('div');
    el.className  = 'form-status form-status--warning';
    el.textContent = `Please wait ${secondsRemaining}s before sending another message.`;
    el.setAttribute('role', 'alert');
    form.insertAdjacentElement('afterend', el);

    // Countdown update
    let remaining = secondsRemaining;
    const interval = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(interval);
        el.remove();
      } else {
        el.textContent = `Please wait ${remaining}s before sending another message.`;
      }
    }, 1000);
  }

  /* ── Email fallback (no backend configured) ─────────────── */
  function buildMailto(payload) {
    const body = `${payload.message}\n\n— ${payload.fullName} (${payload.email})`;
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(payload.subject)}` +
           `&body=${encodeURIComponent(body)}`;
  }

  function showFallback(form, payload) {
    removeStatusMessage(form);
    const el = document.createElement('div');
    el.className = 'form-status form-status--info';
    el.setAttribute('role', 'status');
    const href = buildMailto(payload);
    el.innerHTML = 'Direct sending is not set up yet, so nothing has been sent. ' +
      '<a class="form-status__link" href="' + href.replace(/"/g, '&quot;') + '">Open your email app with this message pre-filled</a>' +
      ' or write to <a class="form-status__link" href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + '</a>.';
    form.insertAdjacentElement('afterend', el);
    // Try to open the mail client directly as well (user gesture = submit)
    window.location.href = href;
  }

  /* ── Form submission ────────────────────────────────────── */
  async function handleSubmit(e) {
    const form = e.currentTarget;
    e.preventDefault();

    if (isSubmitting) return;

    // Client-side validation
    if (!validateForm(form)) {
      // Focus first error field for accessibility
      const firstError = form.querySelector('.field-error');
      if (firstError) firstError.focus();
      return;
    }

    // Rate limit check
    const { limited, remaining } = checkRateLimit();
    if (limited) {
      showCooldownMessage(form, remaining);
      return;
    }

    // Build payload
    const payload = {
      fullName: form.elements['fullName']?.value.trim(),
      email:    form.elements['email']?.value.trim(),
      subject:  form.elements['subject']?.value.trim(),
      message:  form.elements['message']?.value.trim(),
      website:  form.elements['website']?.value.trim(),
    };

    // Honeypot: real visitors never see this field
    if (payload.website) return;

    // No deployed backend configured -> honest fallback, never a fake success
    if (!API_ENDPOINT) {
      showFallback(form, payload);
      return;
    }

    isSubmitting = true;
    setLoadingState(form, true);
    removeStatusMessage(form);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

    try {
      const response = await fetch(API_ENDPOINT, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
        signal:  controller.signal,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || `Server error (${response.status})`);
      }

      // Success
      markSubmissionTime();
      form.reset();
      updateCharCounter(form.elements['message'], 0);
      showStatusMessage(
        form,
        'success',
        'Message sent successfully. I’ll get back to you soon.'
      );
    } catch (err) {
      console.error('[ContactModule] Submission error:', err);
      const network = err.name === 'AbortError' || err instanceof TypeError;
      showStatusMessage(
        form,
        'error',
        network
          ? `Could not reach the server, so your message was not sent. Please try again or email ${CONTACT_EMAIL} directly.`
          : `Failed to send message: ${err.message || 'Please try again later.'}`
      );
    } finally {
      clearTimeout(timer);
      isSubmitting = false;
      setLoadingState(form, false);
    }
  }

  /* ── Character counter ──────────────────────────────────── */
  function updateCharCounter(textarea, count) {
    if (!textarea) return;
    let counter = textarea.parentNode.querySelector('.char-counter');
    if (!counter) return;
    counter.textContent = `${count} / ${MSG_MAX_CHARS}`;
    if (count > MSG_MAX_CHARS * 0.9) {
      counter.classList.add('char-counter--warning');
    } else {
      counter.classList.remove('char-counter--warning');
    }
  }

  function initCharCounter(form) {
    const msgField = form.elements['message'];
    if (!msgField) return;

    // Create counter element if not already in HTML
    if (!msgField.parentNode.querySelector('.char-counter')) {
      const counter = document.createElement('span');
      counter.className   = 'char-counter';
      counter.textContent = `0 / ${MSG_MAX_CHARS}`;
      counter.setAttribute('aria-live', 'polite');
      counter.setAttribute('aria-label', 'Character count');
      msgField.parentNode.appendChild(counter);
    }

    msgField.setAttribute('maxlength', String(MSG_MAX_CHARS));

    msgField.addEventListener('input', () => {
      updateCharCounter(msgField, msgField.value.length);
    });
  }

  /* ── Focus animations ───────────────────────────────────── */
  function initFocusAnimations(form) {
    const inputs = form.querySelectorAll('input, textarea, select');

    inputs.forEach((input) => {
      const wrapper = input.closest('.form-group') || input.parentNode;

      input.addEventListener('focus', () => {
        wrapper.classList.add('field-focused');
        input.classList.add('focused');
      });

      input.addEventListener('blur', () => {
        wrapper.classList.remove('field-focused');
        input.classList.remove('focused');
        // Add filled class if value present
        if (input.value.trim()) {
          wrapper.classList.add('field-filled');
        } else {
          wrapper.classList.remove('field-filled');
        }
      });

      // Clear individual field error on input
      input.addEventListener('input', () => {
        clearFieldError(input);
        // Keep filled state updated
        if (input.value.trim()) {
          const w = input.closest('.form-group') || input.parentNode;
          w.classList.add('field-filled');
        }
      });
    });
  }

  /* ── Init ───────────────────────────────────────────────── */
  function init() {
    if (initialized) return;
    initialized = true;

    const form = document.getElementById(FORM_ID);
    if (!form) return;

    form.addEventListener('submit', handleSubmit);
    initCharCounter(form);
    initFocusAnimations(form);

    // Restore filled state on page load (e.g. browser autofill)
    form.querySelectorAll('input, textarea').forEach((input) => {
      if (input.value.trim()) {
        const wrapper = input.closest('.form-group') || input.parentNode;
        wrapper.classList.add('field-filled');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { init };
})();

window.ContactModule = ContactModule;
