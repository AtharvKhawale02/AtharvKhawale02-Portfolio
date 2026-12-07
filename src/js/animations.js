/**
 * animations.js — Animations & Scroll Behaviour Module
 * Atharv Khawale Portfolio
 *
 * Covers:
 *  1. Intersection Observer scroll animations
 *  2. Typewriter effect
 *  3. Navbar scroll behaviour
 *  4. Active nav-link highlighting
 *  5. Smooth scroll
 *  6. Custom cursor
 *  7. Back-to-top button
 *  8. Counter animation (data-count)
 *  9. Stagger animation helper
 */

const AnimationsModule = (() => {
  /* ═══════════════════════════════════════════════════════
     1. SCROLL ANIMATIONS — Intersection Observer
  ═══════════════════════════════════════════════════════ */
  function initScrollAnimations() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    if (!elements.length) return;

    let remaining = elements.length;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animated');
            obs.unobserve(entry.target);
            remaining -= 1;
            if (remaining <= 0) obs.disconnect();
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ═══════════════════════════════════════════════════════
     2. TYPEWRITER EFFECT
  ═══════════════════════════════════════════════════════ */
  function initTypewriter() {
    const target = document.getElementById('typed-text');
    if (!target) return;

    const roles = [
      'Software Engineer',
      'AI & GenAI Developer',
      'Backend Developer',
    ];

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target.textContent = roles[0];
      return;
    }

    const TYPING_SPEED   = 100;  // ms per character
    const DELETING_SPEED = 50;   // ms per character
    const PAUSE_AFTER    = 2000; // ms pause after full word
    const PAUSE_BEFORE   = 400;  // ms pause before next word

    let roleIndex   = 0;
    let charIndex   = 0;
    let isDeleting  = false;
    let timer       = null;

    function tick() {
      const current = roles[roleIndex];
      let displayText;

      if (isDeleting) {
        charIndex   -= 1;
        displayText  = current.slice(0, charIndex);
      } else {
        charIndex   += 1;
        displayText  = current.slice(0, charIndex);
      }

      target.textContent = displayText + '|';

      let delay = isDeleting ? DELETING_SPEED : TYPING_SPEED;

      if (!isDeleting && charIndex === current.length) {
        // Finished typing — pause, then start deleting
        delay       = PAUSE_AFTER;
        isDeleting  = true;
      } else if (isDeleting && charIndex === 0) {
        // Finished deleting — move to next role
        isDeleting  = false;
        roleIndex   = (roleIndex + 1) % roles.length;
        delay       = PAUSE_BEFORE;
      }

      timer = setTimeout(tick, delay);
    }

    tick();

    // Expose a cleanup in case the module is torn down
    return () => clearTimeout(timer);
  }

  /* ═══════════════════════════════════════════════════════
     3. NAVBAR SCROLL BEHAVIOUR
  ═══════════════════════════════════════════════════════ */
  function initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    function onScroll() {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run once on load
  }

  /* ═══════════════════════════════════════════════════════
     4. ACTIVE NAV-LINK HIGHLIGHTING
  ═══════════════════════════════════════════════════════ */
  function initActiveNavLinks() {
    const sections  = document.querySelectorAll('section[id]');
    const navLinks  = document.querySelectorAll('nav a[href^="#"], #mobile-menu a[href^="#"]');
    if (!sections.length || !navLinks.length) return;

    function setActive(id) {
      navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        if (href === `#${id}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }

    // Active = last section whose top has passed just under the fixed navbar
    const list = Array.from(sections);
    let ticking = false;
    function update() {
      ticking = false;
      const line = 140;
      let current = list[0].id;
      list.forEach((sec) => {
        if (sec.getBoundingClientRect().top <= line) current = sec.id;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = list[list.length - 1].id;
      }
      setActive(current);
    }
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ═══════════════════════════════════════════════════════
     5. SMOOTH SCROLL
  ═══════════════════════════════════════════════════════ */
  function initSmoothScroll() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const navbar      = document.getElementById('navbar');
      const navHeight   = navbar ? navbar.offsetHeight : 72;
      const targetTop   = target.getBoundingClientRect().top + window.scrollY - navHeight;

      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth';
      window.scrollTo({ top: targetTop, behavior });
    });
  }

  /* ═══════════════════════════════════════════════════════
     6. CUSTOM CURSOR
  ═══════════════════════════════════════════════════════ */
  function initCustomCursor() {
    // Disable on touch devices
    if (window.matchMedia('(pointer: coarse)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const dot  = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    if (!dot || !ring) return;

    let mouseX = 0, mouseY = 0;
    let ringX  = 0, ringY  = 0;
    let rafId  = null;

    const INTERACTIVE = 'a, button, .card, [role="button"], input, textarea, select, label';

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    function animateRing() {
      // Smooth lag for the ring
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
      rafId = requestAnimationFrame(animateRing);
    }
    animateRing();

    // Hover state
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(INTERACTIVE)) {
        dot.classList.add('hovering');
        ring.classList.add('hovering');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(INTERACTIVE)) {
        dot.classList.remove('hovering');
        ring.classList.remove('hovering');
      }
    });

    // Hide cursor when it leaves the window
    document.addEventListener('mouseleave', () => {
      dot.style.opacity  = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity  = '1';
      ring.style.opacity = '1';
    });

    return () => cancelAnimationFrame(rafId);
  }

  /* ═══════════════════════════════════════════════════════
     7. BACK-TO-TOP BUTTON
  ═══════════════════════════════════════════════════════ */
  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    function onScroll() {
      if (window.scrollY > 500) {
        btn.classList.add('visible');
        btn.setAttribute('aria-hidden', 'false');
      } else {
        btn.classList.remove('visible');
        btn.setAttribute('aria-hidden', 'true');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    btn.addEventListener('click', () => {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth';
      window.scrollTo({ top: 0, behavior });
      // Return focus to top of page for accessibility
      const main = document.getElementById('main') || document.querySelector('main');
      if (main) {
        main.setAttribute('tabindex', '-1');
        main.focus();
        main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
      }
    });
  }

  /* ═══════════════════════════════════════════════════════
     8. COUNTER ANIMATION (data-count)
  ═══════════════════════════════════════════════════════ */
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const DURATION = 1800; // ms

    function animateCounter(el) {
      const target   = parseFloat(el.getAttribute('data-count'));
      const decimals = String(target).includes('.') ? String(target).split('.')[1].length : 0;
      const start    = performance.now();

      function step(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / DURATION, 1);
        // Ease-out cubic
        const eased    = 1 - Math.pow(1 - progress, 3);
        const value    = target * eased;

        el.textContent = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();

        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = decimals > 0 ? target.toFixed(decimals) : target.toString();
      }

      requestAnimationFrame(step);
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => observer.observe(el));
  }

  /* ═══════════════════════════════════════════════════════
     9. STAGGER ANIMATION HELPER
  ═══════════════════════════════════════════════════════ */
  /**
   * Applies staggered animation-delay to child elements of a container.
   * @param {string|Element} container  — CSS selector or DOM element
   * @param {string}         childSelector — e.g. '.card', 'li'
   * @param {number}         baseDelay     — ms between each child (default 80)
   */
  function staggerChildren(container, childSelector = '*', baseDelay = 80) {
    const parent = typeof container === 'string'
      ? document.querySelector(container)
      : container;

    if (!parent) return;

    const children = parent.querySelectorAll(childSelector);
    children.forEach((child, i) => {
      child.style.animationDelay       = `${i * baseDelay}ms`;
      child.style.transitionDelay      = `${i * baseDelay}ms`;
    });
  }

  /* ═══════════════════════════════════════════════════════
     INIT
  ═══════════════════════════════════════════════════════ */
  let initialized = false;

  function init() {
    if (initialized) return;
    initialized = true;

    initScrollAnimations();
    initTypewriter();
    initNavbarScroll();
    initActiveNavLinks();
    initSmoothScroll();
    initCustomCursor();
    initBackToTop();
    initCounters();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return {
    init,
    staggerChildren,
    initScrollAnimations,
    initTypewriter,
    initCounters,
  };
})();

window.AnimationsModule = AnimationsModule;
