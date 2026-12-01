/**
 * theme.js — Theme Management Module
 * Atharv Khawale Portfolio
 *
 * Handles dark/light mode toggling, persists preference to localStorage,
 * updates button icons, dispatches 'themechange' custom event.
 */

const ThemeManager = (() => {
  /* ── Constants ─────────────────────────────────────────── */
  const STORAGE_KEY   = 'ak-portfolio-theme';
  const DARK          = 'dark';
  const LIGHT         = 'light';
  const TOGGLE_BTN_ID = 'theme-toggle';

  /* Lucide SVG icon markup ─────────────────────────────── */
  const ICONS = {
    sun: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            aria-hidden="true" class="lucide lucide-sun">
            <circle cx="12" cy="12" r="4"/>
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41
                     M17.66 17.66l1.41 1.41M2 12h2M20 12h2
                     M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
          </svg>`,
    moon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
             viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
             aria-hidden="true" class="lucide lucide-moon">
             <path d="M21 12.79A9 9 0 1 1 11.21 3
                      7 7 0 0 0 21 12.79z"/>
           </svg>`,
  };

  /* ── State ──────────────────────────────────────────────── */
  let currentTheme = LIGHT;
  let initialized = false;

  /* ── Private helpers ────────────────────────────────────── */

  /**
   * Returns the preferred theme in this order:
   *   1. localStorage saved value
   *   2. OS preference (prefers-color-scheme)
   *   3. Default: light
   */
  function getPreferredTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === DARK || saved === LIGHT) return saved;

    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return DARK;
    }
    return LIGHT;
  }

  /**
   * Applies the given theme to the DOM and updates button/aria state.
   * @param {string} theme — 'dark' | 'light'
   */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    currentTheme = theme;

    updateToggleButton(theme);
    dispatchThemeChange(theme);
  }

  /**
   * Updates the toggle button's icon and aria-label to reflect the current theme.
   * @param {string} theme
   */
  function updateToggleButton(theme) {
    const btn = document.getElementById(TOGGLE_BTN_ID);
    if (!btn) return;

    if (theme === DARK) {
      btn.innerHTML          = ICONS.sun;
      btn.setAttribute('aria-label', 'Switch to light mode');
      btn.setAttribute('title',      'Switch to light mode');
    } else {
      btn.innerHTML          = ICONS.moon;
      btn.setAttribute('aria-label', 'Switch to dark mode');
      btn.setAttribute('title',      'Switch to dark mode');
    }
  }

  /**
   * Dispatches a 'themechange' CustomEvent on document with detail.theme.
   * @param {string} theme
   */
  function dispatchThemeChange(theme) {
    document.dispatchEvent(
      new CustomEvent('themechange', {
        bubbles: true,
        detail: { theme },
      })
    );
  }

  /**
   * Saves the current theme to localStorage.
   * @param {string} theme
   */
  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // localStorage unavailable (e.g. private browsing quota exceeded) — silent fail
      console.warn('[ThemeManager] Could not persist theme preference:', e);
    }
  }

  /* ── Public API ─────────────────────────────────────────── */

  /**
   * Toggle between dark and light mode.
   */
  function toggle() {
    const next = currentTheme === DARK ? LIGHT : DARK;
    saveTheme(next);
    applyTheme(next);
  }

  /**
   * Explicitly set a theme.
   * @param {string} theme — 'dark' | 'light'
   */
  function setTheme(theme) {
    if (theme !== DARK && theme !== LIGHT) {
      console.warn('[ThemeManager] Unknown theme:', theme);
      return;
    }
    saveTheme(theme);
    applyTheme(theme);
  }

  /**
   * Returns the currently active theme string.
   * @returns {string}
   */
  function getTheme() {
    return currentTheme;
  }

  /**
   * Initialises the module: reads preference, applies theme, attaches toggle listener,
   * listens for OS colour-scheme changes.
   */
  function init() {
    if (initialized) return;
    initialized = true;

    const preferred = getPreferredTheme();
    applyTheme(preferred);

    /* Attach click listener to toggle button */
    const btn = document.getElementById(TOGGLE_BTN_ID);
    if (btn) {
      btn.addEventListener('click', toggle);
    } else {
      /* Button may not exist yet — wait for it */
      const observer = new MutationObserver(() => {
        const b = document.getElementById(TOGGLE_BTN_ID);
        if (b) {
          b.addEventListener('click', toggle);
          updateToggleButton(currentTheme);
          observer.disconnect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    /* Respond to OS-level preference changes (e.g. user switches system theme) */
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        /* Only honour OS changes if user hasn't explicitly saved a preference */
        if (!localStorage.getItem(STORAGE_KEY)) {
          applyTheme(e.matches ? DARK : LIGHT);
        }
      });
    }
  }

  /* ── Bootstrap ──────────────────────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // DOM already ready (script loaded with defer or at bottom of body)
    init();
  }

  /* Expose public surface */
  return { toggle, setTheme, getTheme, init };
})();

/* Make globally accessible */
window.ThemeManager = ThemeManager;
