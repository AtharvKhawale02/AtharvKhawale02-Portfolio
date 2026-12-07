/**
 * main.js — Main Orchestration Module
 * Atharv Khawale Portfolio
 *
 * Covers:
 *  1. Mobile navigation (hamburger / menu / outside-click / focus trap)
 *  2. Skills filter
 *  3. Resume download tracking
 *  4. Keyboard navigation (Escape, Tab)
 *  5. Performance (lazy images, requestIdleCallback)
 *  6. Init sequence for all modules
 *  7. Global error handler
 *  8. Accessibility (skip link, ARIA live region, focus management)
 */

const MainModule = (() => {
  /* ═══════════════════════════════════════════════════════
     HELPERS
  ═══════════════════════════════════════════════════════ */
  function $(id)        { return document.getElementById(id); }
  function $$(sel, ctx) { return (ctx || document).querySelectorAll(sel); }

  /**
   * Returns all naturally focusable elements within a container.
   * @param {Element} container
   * @returns {Element[]}
   */
  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), ' +
        'select:not([disabled]), textarea:not([disabled]), ' +
        '[tabindex]:not([tabindex="-1"])'
      )
    );
  }

  function initMobileThemeToggle() {
    $$('[data-mobile-theme]').forEach((button) => {
      const updateLabel = () => {
        const nextTheme = window.ThemeManager.getTheme() === 'dark' ? 'light' : 'dark';
        button.textContent = `Switch to ${nextTheme} mode`;
      };

      if (window.ThemeManager) updateLabel();
      button.addEventListener('click', () => {
        if (!window.ThemeManager) return;
        window.ThemeManager.toggle();
        updateLabel();
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     1. MOBILE NAVIGATION
  ═══════════════════════════════════════════════════════ */
  function initMobileNav() {
    const hamburger  = $('hamburger');
    const mobileMenu = $('mobile-menu');
    if (!hamburger || !mobileMenu) return;

    let menuOpen = false;

    function openMenu() {
      menuOpen = true;
      mobileMenu.classList.add('open');
      hamburger.classList.add('open');
      hamburger.setAttribute('aria-expanded', 'true');
      hamburger.setAttribute('aria-label',    'Close navigation menu');
      mobileMenu.setAttribute('aria-hidden',  'false');

      // Move focus to the first focusable element in the menu
      const first = getFocusable(mobileMenu)[0];
      if (first) first.focus();

      document.addEventListener('keydown', handleMenuKeydown);
    }

    function closeMenu() {
      menuOpen = false;
      mobileMenu.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.setAttribute('aria-label',    'Open navigation menu');
      mobileMenu.setAttribute('aria-hidden',  'true');

      hamburger.focus(); // Return focus to trigger
      document.removeEventListener('keydown', handleMenuKeydown);
    }

    function toggleMenu() {
      menuOpen ? closeMenu() : openMenu();
    }

    /* Trap focus within mobile menu while open */
    function handleMenuKeydown(e) {
      if (e.key === 'Escape') {
        closeMenu();
        return;
      }
      if (e.key !== 'Tab') return;

      const focusable = getFocusable(mobileMenu);
      if (!focusable.length) return;

      const first = focusable[0];
      const last  = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    hamburger.addEventListener('click', toggleMenu);

    // Close when any nav link in the mobile menu is clicked
    mobileMenu.querySelectorAll('a[href]').forEach((link) => {
      link.addEventListener('click', () => {
        if (menuOpen) closeMenu();
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (menuOpen && !mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
        closeMenu();
      }
    });
  }

  /* ═══════════════════════════════════════════════════════
     2. SKILLS FILTER
  ═══════════════════════════════════════════════════════ */
  function initSkillsFilter() {
    const filterBtns = $$('[data-filter]');
    const badges     = $$('.skill-badge[data-category]');
    if (!filterBtns.length || !badges.length) return;

    function applyFilter(filterValue) {
      badges.forEach((badge) => {
        const category = (badge.getAttribute('data-category') || '').toLowerCase();
        const show     = filterValue === 'all' || category === filterValue.toLowerCase();

        if (show) {
          badge.classList.remove('skill-hidden');
          badge.classList.add('skill-visible');
        } else {
          badge.classList.add('skill-hidden');
          badge.classList.remove('skill-visible');
        }
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        // Update active state
        filterBtns.forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        const filter = btn.getAttribute('data-filter') || 'all';
        applyFilter(filter);

        // Announce to screen reader via live region
        announceToScreenReader(
          filter === 'all'
            ? 'Showing all skills'
            : `Showing ${filter} skills`
        );
      });
    });

    // Set aria-pressed on all buttons initially
    filterBtns.forEach((btn) => {
      if (!btn.getAttribute('aria-pressed')) {
        btn.setAttribute('aria-pressed', 'false');
      }
    });
    const activeBtn = document.querySelector('[data-filter].active') || filterBtns[0];
    if (activeBtn) activeBtn.setAttribute('aria-pressed', 'true');
  }

  /* ═══════════════════════════════════════════════════════
     3. RESUME DOWNLOAD TRACKING
  ═══════════════════════════════════════════════════════ */
  function initResumeTracking() {
    const resumeLinks = $$('a[download], a[href*="resume"], a[href*="cv"]');
    resumeLinks.forEach((link) => {
      link.addEventListener('click', () => {
        console.info('[Portfolio] Resume downloaded at', new Date().toISOString());
        // Extension point: send to analytics
        // e.g. gtag('event', 'download', { event_category: 'resume' });
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     4. KEYBOARD NAVIGATION
  ═══════════════════════════════════════════════════════ */
  function initKeyboardNav() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        // Close modal if open
        if (window.ProjectsModule && typeof window.ProjectsModule.closeModal === 'function') {
          const modal = document.getElementById('modal-overlay');
          if (modal) window.ProjectsModule.closeModal();
        }

        // Close mobile menu if open
        const mobileMenu = $('mobile-menu');
        if (mobileMenu && mobileMenu.classList.contains('open')) {
          const hamburger = $('hamburger');
          if (hamburger) hamburger.click();
        }
      }
    });
  }

  /* ═══════════════════════════════════════════════════════
     5. PERFORMANCE — LAZY IMAGES & IDLE TASKS
  ═══════════════════════════════════════════════════════ */
  function initLazyImages() {
    // Enforce loading="lazy" on all images that don't already have it
    $$('img:not([loading])').forEach((img) => {
      img.setAttribute('loading', 'lazy');
    });
  }

  function deferIdleTask(fn, timeout = 2000) {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(fn, { timeout });
    } else {
      setTimeout(fn, 1); // fallback for Safari
    }
  }

  /* Hackathon photo/certificate: swap placeholder for the configured image */
  function initHackathonImage() {
    const cfg = window.PORTFOLIO_CONFIG || {};
    const box = document.querySelector('[data-hackathon-media]');
    if (!box || !cfg.hackathonImage) return;
    const img = new Image();
    img.className = 'hackathon-card__img';
    img.alt = cfg.hackathonImageAlt || '';
    img.decoding = 'async';
    img.onload = () => {
      const ph = box.querySelector('.hackathon-card__placeholder');
      if (ph) ph.remove();
      box.insertBefore(img, box.firstChild);
    };
    img.onerror = () => console.warn('[Portfolio] Hackathon image not found:', cfg.hackathonImage);
    img.src = cfg.hackathonImage;
  }

  /* ═══════════════════════════════════════════════════════
     6. INIT SEQUENCE
  ═══════════════════════════════════════════════════════ */
  function runInitSequence() {
    // 1. Theme — highest priority (prevents flash of wrong theme)
    if (window.ThemeManager && typeof window.ThemeManager.init === 'function') {
      window.ThemeManager.init();
    }

    // 2. Animations
    if (window.AnimationsModule && typeof window.AnimationsModule.init === 'function') {
      window.AnimationsModule.init();
    }

    // 3. Projects (modal system)
    if (window.ProjectsModule && typeof window.ProjectsModule.init === 'function') {
      window.ProjectsModule.init();
    }

    // 4. Contact form
    if (window.ContactModule && typeof window.ContactModule.init === 'function') {
      window.ContactModule.init();
    }

    // 5. Main UI features
    initMobileNav();
    initMobileThemeToggle();
    initSkillsFilter();
    initHackathonImage();
    initKeyboardNav();
    initLazyImages();
    initResumeTracking();
    initSkipLink();
    initAriaLiveRegion();

    // 6. Non-critical — defer to idle time
    deferIdleTask(() => {
      initStaggeredGroups();
    });
  }

  /* ═══════════════════════════════════════════════════════
     7. GLOBAL ERROR HANDLER
  ═══════════════════════════════════════════════════════ */
  function initGlobalErrorHandlers() {
    window.addEventListener('unhandledrejection', (event) => {
      console.error('[Portfolio] Unhandled promise rejection:', event.reason);
      // Prevent browser default error UI
      event.preventDefault();
    });

    window.addEventListener('error', (event) => {
      // Only log JS errors, not resource-load failures
      if (event.message) {
        console.error('[Portfolio] Uncaught error:', event.message, 'at', event.filename, event.lineno);
      }
    });
  }

  /* ═══════════════════════════════════════════════════════
     8. ACCESSIBILITY
  ═══════════════════════════════════════════════════════ */

  /** Inject a skip-to-main-content link if not already in HTML */
  function initSkipLink() {
    if (document.getElementById('skip-to-main')) return;

    const skip       = document.createElement('a');
    skip.id          = 'skip-to-main';
    skip.href        = '#main';
    skip.className   = 'skip-link';
    skip.textContent = 'Skip to main content';
    document.body.insertBefore(skip, document.body.firstChild);

    skip.addEventListener('click', (e) => {
      const main = $('main') || document.querySelector('main');
      if (!main) return;
      e.preventDefault();
      if (!main.getAttribute('tabindex')) {
        main.setAttribute('tabindex', '-1');
        main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
      }
      main.focus();
      main.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /** Create an ARIA live region for dynamic announcements */
  let liveRegion = null;

  function initAriaLiveRegion() {
    if (document.getElementById('aria-live-region')) {
      liveRegion = document.getElementById('aria-live-region');
      return;
    }

    liveRegion            = document.createElement('div');
    liveRegion.id         = 'aria-live-region';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    liveRegion.className  = 'sr-only'; // visually hidden
    document.body.appendChild(liveRegion);
  }

  /**
   * Send a message to the ARIA live region (screen readers announce it).
   * @param {string} message
   * @param {number} clearAfterMs — ms before clearing (default 3000)
   */
  function announceToScreenReader(message, clearAfterMs = 3000) {
    if (!liveRegion) return;
    liveRegion.textContent = '';
    // Force re-announcement even if same text
    requestAnimationFrame(() => {
      liveRegion.textContent = message;
      if (clearAfterMs > 0) {
        setTimeout(() => { liveRegion.textContent = ''; }, clearAfterMs);
      }
    });
  }

  /** Trigger stagger animation on predefined container groups */
  function initStaggeredGroups() {
    if (!window.AnimationsModule || typeof window.AnimationsModule.staggerChildren !== 'function') return;

    const groups = [
      { container: '.skills-grid',    child: '.skill-badge', delay: 50 },
      { container: '.projects-grid',  child: '.project-card', delay: 80 },
      { container: '.timeline',       child: '.timeline-item', delay: 100 },
    ];

    groups.forEach(({ container, child, delay }) => {
      const el = document.querySelector(container);
      if (el) window.AnimationsModule.staggerChildren(el, child, delay);
    });
  }

  /* ═══════════════════════════════════════════════════════
     BOOT
  ═══════════════════════════════════════════════════════ */
  function init() {
    initGlobalErrorHandlers();
    runInitSequence();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { init, announceToScreenReader };
})();

window.MainModule = MainModule;
