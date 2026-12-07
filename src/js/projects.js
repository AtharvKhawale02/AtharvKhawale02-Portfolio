/**
 * projects.js — Projects Module
 * Atharv Khawale Portfolio
 *
 * Covers:
 *  - Project data store
 *  - Modal system (open / close / keyboard)
 *  - Dynamic modal HTML builder
 *  - Project card event listeners
 *  - Category filter functionality
 */

const ProjectsModule = (() => {
  /* ═══════════════════════════════════════════════════════
     PROJECT DATA
  ═══════════════════════════════════════════════════════ */
  const projects = [
    {
      id: 'agentos',
      title: 'AGENTOS',
      subtitle: 'Agentic AI System',
      category: 'Generative AI | AI Agents | Multi-Agent Systems',
      featured: true,
      technologies: [],
      description:
        'An AI-powered agentic system that demonstrates practical AI agent workflows and ' +
        'intelligent automation.',
      highlights: [
        'Focuses on practical AI agent workflows',
        'Demonstrates intelligent automation with agents',
      ],
      sections: {
        'Architecture':             '[Add confirmed architecture overview]',
        'Implemented capabilities': '[Add only capabilities that are implemented today]',
        'Planned capabilities':     '[Add roadmap items, clearly marked as planned]',
        'Real-world use cases':     '[Add confirmed use cases]',
        'Technology stack':         '[Add confirmed technologies]',
      },
      note: 'Detailed architecture, capabilities and screenshots will be added once the repository details are confirmed.',
    },
    {
      id: 'krishimitra',
      title: 'KrishiMitra',
      subtitle: 'AI-Powered Plant Disease Detection System',
      category: 'AI | Machine Learning | Deep Learning',
      featured: false,
      technologies: [
        'Python', 'Deep Learning', 'CNN', 'Transformer Attention',
        'Django', 'FastAPI', 'Azure', 'Docker', 'GitHub Actions',
      ],
      description:
        'An AI-powered plant disease detection system that uses a hybrid deep-learning architecture ' +
        'combining CNN and Transformer Attention to identify plant diseases from leaf images and ' +
        'provide treatment recommendations.',
      highlights: [
        'Hybrid CNN and Transformer Attention deep-learning architecture',
        'Plant disease classification from leaf images',
        'Treatment recommendation functionality',
        'Image preprocessing, segmentation, training, and evaluation',
        'Backend APIs to serve model predictions',
        'Research paper published in JoANNLS, Volume 3, 2026',
      ],
      research:     true,
      publication:  true,
    },
    {
      id: 'nova',
      title: 'NOVA',
      subtitle: 'Local Multi-Agent AI Assistant',
      category: 'Generative AI | Multi-Agent Systems | RAG',
      featured: false,
      technologies: [
        'Python', 'Go', 'Ollama', 'Llama 3.1', 'ChromaDB', 'SQLite', 'Gemini API',
      ],
      description:
        'A custom local multi-agent AI assistant designed to orchestrate specialized agents ' +
        'and support intelligent workflows.',
      highlights: [
        'Custom native Go orchestration layer',
        'Specialized agents for different responsibilities (Brain, Job, Voice, Dashboard)',
        'Local LLM execution through Ollama with Llama 3.1',
        'Retrieval-Augmented Generation using ChromaDB',
        'Persistent data management using SQLite',
        'Gemini API integration',
      ],
    },
    {
      id: 'student-prediction',
      title: 'Student Performance Prediction System',
      subtitle: 'ML-Powered Academic Analysis',
      category: 'Machine Learning | Web Development',
      featured: false,
      technologies: ['Python', 'Django', 'Scikit-learn', 'Render', 'HTML', 'CSS', 'JavaScript'],
      description:
        'A machine learning-powered web application designed to analyze student-related inputs ' +
        'and predict academic performance.',
      highlights: [
        'Developed a Django web application',
        'Integrated Scikit-learn models',
        'Implemented prediction functionality',
        'Deployed on Render',
        'Configured HTTPS, TLS/SSL, and DNS',
      ],
    },
    {
      id: 'placement-automation',
      title: 'Placement Automation & Report Management',
      subtitle: 'Centralized Placement Workflow',
      category: 'Full Stack Development | Workflow Automation',
      featured: false,
      technologies: ['[Add tech stack]'],
      description:
        'An application focused on simplifying placement-related operations and organizing ' +
        'placement information and reporting through a centralized digital workflow.',
      highlights: [
        'Centralized placement information management',
        'Student and placement record organization',
        'Report generation and management',
        'Structured data handling',
        'Administrative workflow management',
        'Simplified access to placement information',
      ],
      note: 'Technology stack and additional details to be updated upon complete implementation.',
    },
    {
      id: 'tailored-fitting',
      title: 'Tailored Fitting',
      subtitle: 'Custom Tailoring Business Application',
      category: 'Application Development | Software Engineering',
      featured: false,
      technologies: ['[Add tech stack]'],
      description:
        'A tailoring-related business application. Its confirmed purpose, workflows, modules, data model, and technical implementation have not yet been supplied.',
      sections: {
        'Core Purpose':             '[Add confirmed purpose]',
        'Business Problem':         '[Add confirmed problem]',
        'Functional Modules':       '[Add confirmed modules]',
        'User Workflow':            '[Add confirmed workflow]',
        'Data Management':          '[Add confirmed data details]',
        'Technical Implementation': '[Add confirmed implementation]',
        'Engineering Contribution': '[Add confirmed contribution]',
      },
      note: 'Project details are placeholders until the implementation is confirmed.',
    },
  ];

  /* ═══════════════════════════════════════════════════════
     HELPERS
  ═══════════════════════════════════════════════════════ */

  /** Escape HTML special characters to prevent XSS */
  function esc(str) {
    if (typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Links for a project, read from the central config (js/config.js) */
  function linksFor(id) {
    const cfg = (window.PORTFOLIO_CONFIG && window.PORTFOLIO_CONFIG.projects) || {};
    return cfg[id] || {};
  }

  /** A usable URL is a non-empty http(s) string — never '#' */
  function isUrl(u) {
    return typeof u === 'string' && /^https?:\/\//i.test(u.trim());
  }

  /** Find project object by id */
  function findProject(id) {
    return projects.find((p) => p.id === id) || null;
  }

  /* ═══════════════════════════════════════════════════════
     MODAL HTML BUILDER
  ═══════════════════════════════════════════════════════ */
  function buildModalHTML(project) {
    /* ── Achievement badge ── */
    const achievementHTML = project.achievement
      ? `<div class="modal-achievement">
           <span class="achievement-badge">
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                  stroke-linejoin="round" aria-hidden="true">
               <circle cx="12" cy="8" r="6"/>
               <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
             </svg>
             ${esc(project.achievement)}
           </span>
         </div>`
      : '';

    /* ── Research / publication badges ── */
    const researchBadges = [];
    if (project.research)    researchBadges.push('<span class="badge badge--research">Research</span>');
    if (project.publication) researchBadges.push('<span class="badge badge--publication">Publication</span>');
    const badgesHTML = researchBadges.length
      ? `<div class="modal-badges">${researchBadges.join('')}</div>`
      : '';

    /* ── Technology stack ── */
    const techHTML = project.technologies && project.technologies.length
      ? `<div class="modal-section">
           <h4 class="modal-section-title">Technologies</h4>
           <div class="tech-badges">
             ${project.technologies.map((t) => `<span class="tech-badge">${esc(t)}</span>`).join('')}
           </div>
         </div>`
      : '';

    /* ── Highlights list ── */
    const highlightsHTML = project.highlights && project.highlights.length
      ? `<div class="modal-section">
           <h4 class="modal-section-title">Key Highlights</h4>
           <ul class="highlights-list">
             ${project.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
           </ul>
         </div>`
      : '';

    /* ── Sections (for Tailored Fitting style projects) ── */
    let sectionsHTML = '';
    if (project.sections) {
      const rows = Object.entries(project.sections)
        .map(([heading, content]) => {
          const isPlaceholder = content.startsWith('[');
          return `<div class="modal-section-row">
                    <span class="section-row-label">${esc(heading)}</span>
                    <span class="section-row-value${isPlaceholder ? ' placeholder' : ''}">
                      ${isPlaceholder ? `<em>${esc(content)}</em>` : esc(content)}
                    </span>
                  </div>`;
        })
        .join('');
      sectionsHTML = `<div class="modal-section modal-section--grid">${rows}</div>`;
    }

    /* ── Note ── */
    const noteHTML = project.note
      ? `<p class="modal-note"><em>${esc(project.note)}</em></p>`
      : '';

    /* ── Links ── */
    const linkButtons = [];
    project = Object.assign({}, project, { links: linksFor(project.id) });
    if (project.links) {
      if (isUrl(project.links.github)) {
        linkButtons.push(
          `<a href="${esc(project.links.github)}" target="_blank" rel="noopener noreferrer"
              class="modal-link modal-link--github">
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
                  fill="currentColor" aria-hidden="true">
               <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303
                        3.438 9.8 8.205 11.385.6.113.82-.258.82-.577
                        0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61
                        C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729
                        1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998
                        .108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93
                        0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176
                        0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405
                        1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23
                        .645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22
                        0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22
                        0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57
                        C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
             </svg>
             GitHub
           </a>`
        );
      } else {
        linkButtons.push(
          `<span class="modal-link modal-link--github modal-link--placeholder" title="Repository link not added yet">
             GitHub repository link pending
           </span>`
        );
      }

      if (isUrl(project.links.live)) {
        linkButtons.push(
          `<a href="${esc(project.links.live)}" target="_blank" rel="noopener noreferrer"
              class="modal-link modal-link--live">
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                  stroke-linejoin="round" aria-hidden="true">
               <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8
                        a2 2 0 0 1 2-2h6"/>
               <polyline points="15 3 21 3 21 9"/>
               <line x1="10" y1="14" x2="21" y2="3"/>
             </svg>
             Live Demo
           </a>`
        );
      }

      if (isUrl(project.links.paper)) {
        linkButtons.push(
          `<a href="${esc(project.links.paper)}" target="_blank" rel="noopener noreferrer"
              class="modal-link modal-link--paper">
             Research paper
           </a>`
        );
      }

      if (isUrl(project.links.book)) {
        linkButtons.push(
          `<a href="${esc(project.links.book)}" target="_blank" rel="noopener noreferrer"
              class="modal-link modal-link--book">
             Published book
           </a>`
        );
      }
    }

    const linksHTML = linkButtons.length
      ? `<div class="modal-links">${linkButtons.join('')}</div>`
      : '';

    /* ── Assemble full modal ── */
    return `
      <div class="modal-overlay" id="modal-overlay" role="dialog" aria-modal="true"
           aria-labelledby="modal-title">
        <div class="modal-panel" id="modal-panel">

          <!-- Close button -->
          <button class="modal-close" id="modal-close-btn" aria-label="Close project details">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                 stroke-linejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>

          <!-- Header -->
          <div class="modal-header">
            ${badgesHTML}
            <h2 class="modal-title" id="modal-title">${esc(project.title)}</h2>
            <p class="modal-subtitle">${esc(project.subtitle)}</p>
            <p class="modal-category">${esc(project.category)}</p>
            ${achievementHTML}
          </div>

          <!-- Body -->
          <div class="modal-body">
            <div class="modal-section">
              <h4 class="modal-section-title">About</h4>
              <p class="modal-description">${esc(project.description)}</p>
            </div>

            ${highlightsHTML}
            ${sectionsHTML}
            ${techHTML}
            ${noteHTML}
          </div>

          <!-- Footer -->
          <div class="modal-footer">
            ${linksHTML}
          </div>

        </div>
      </div>`;
  }

  /* ═══════════════════════════════════════════════════════
     MODAL SYSTEM
  ═══════════════════════════════════════════════════════ */
  let modalContainer  = null;
  let previouslyFocused = null;

  /** Returns all focusable elements inside the modal panel */
  function getFocusableElements() {
    const panel = document.getElementById('modal-panel');
    if (!panel) return [];
    return Array.from(
      panel.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      )
    );
  }

  /** Trap Tab focus within the modal */
  function trapFocus(e) {
    if (e.key !== 'Tab') return;
    const focusable = getFocusableElements();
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

  /** Open the modal for a given project id */
  function openModal(projectId) {
    const project = findProject(projectId);
    if (!project) {
      console.warn('[ProjectsModule] No project found with id:', projectId);
      return;
    }

    previouslyFocused = document.activeElement;

    // Build and inject HTML
    if (!modalContainer) {
      modalContainer = document.getElementById('project-modal-container');
    }
    if (!modalContainer) {
      modalContainer = document.createElement('div');
      modalContainer.id = 'project-modal-container';
      document.body.appendChild(modalContainer);
    }

    modalContainer.innerHTML = buildModalHTML(project);
    modalContainer.setAttribute('aria-hidden', 'false');

    // Prevent body scroll
    document.body.classList.add('modal-open');

    // Animate in (next frame so CSS transition fires)
    requestAnimationFrame(() => {
      const overlay = document.getElementById('modal-overlay');
      const panel   = document.getElementById('modal-panel');
      if (overlay) overlay.classList.add('modal-visible');
      if (panel)   panel.classList.add('modal-visible');

      // Focus the close button
      const closeBtn = document.getElementById('modal-close-btn');
      if (closeBtn) closeBtn.focus();
    });

    // Event listeners for this modal instance
    const overlay  = modalContainer.querySelector('#modal-overlay');
    const closeBtn = modalContainer.querySelector('#modal-close-btn');

    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    document.addEventListener('keydown', handleModalKeydown);
    document.addEventListener('keydown', trapFocus);
  }

  /** Keyboard handler while modal is open */
  function handleModalKeydown(e) {
    if (e.key === 'Escape') closeModal();
  }

  /** Close and tear down the modal */
  function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    const panel   = document.getElementById('modal-panel');

    if (overlay) overlay.classList.remove('modal-visible');
    if (panel)   panel.classList.remove('modal-visible');

    document.removeEventListener('keydown', handleModalKeydown);
    document.removeEventListener('keydown', trapFocus);

    // Wait for transition to end, then clear innerHTML
    const TRANSITION_MS = 300;
    setTimeout(() => {
      if (modalContainer) {
        modalContainer.innerHTML = '';
        modalContainer.setAttribute('aria-hidden', 'true');
      }
      document.body.classList.remove('modal-open');

      // Restore focus
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
      previouslyFocused = null;
    }, TRANSITION_MS);
  }

  /* ═══════════════════════════════════════════════════════
     PROJECT CARD EVENT LISTENERS
  ═══════════════════════════════════════════════════════ */
  function attachCardListeners() {
    // Cards or buttons with data-project="<id>"
    document.querySelectorAll('[data-project]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const id = el.getAttribute('data-project');
        if (id) openModal(id);
      });

      // Keyboard: Enter or Space
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const id = el.getAttribute('data-project');
          if (id) openModal(id);
        }
      });

      // Ensure focusable if not naturally
      if (!el.getAttribute('tabindex') && el.tagName !== 'BUTTON' && el.tagName !== 'A') {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
      }
    });
  }

  /* Fill every [data-project-links] container on the cards from config */
  const GH_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.75-1.32-3.75-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.01-.7.08-.69.08-.69 1.12.08 1.72 1.15 1.72 1.15 1 1.71 2.62 1.22 3.26.93.1-.73.39-1.22.71-1.5-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.13-1.45 3.07-1.15 3.07-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3.01 0 4.28-2.62 5.23-5.11 5.5.4.35.76 1.03.76 2.08v3.11c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z"/></svg>';
  const EXT_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';

  function renderCardLinks() {
    document.querySelectorAll('[data-project-links]').forEach((box) => {
      const links = linksFor(box.getAttribute('data-project-links'));
      const onDark = box.hasAttribute('data-on-dark');
      const parts = [];
      if (isUrl(links.github)) {
        parts.push(`<a class="project-link" href="${esc(links.github)}" target="_blank" rel="noopener noreferrer">${GH_ICON} GitHub repository</a>`);
      } else {
        parts.push(`<span class="project-link project-link--pending" title="Repository link not added yet">${GH_ICON} Repository link pending</span>`);
      }
      if (isUrl(links.live)) {
        parts.push(`<a class="project-link" href="${esc(links.live)}" target="_blank" rel="noopener noreferrer">Live demo ${EXT_ICON}</a>`);
      }
      box.className = 'project-links' + (onDark ? ' project-links--dark' : '');
      box.innerHTML = parts.join('');
    });
  }

  /* ═══════════════════════════════════════════════════════
     FILTER FUNCTIONALITY
  ═══════════════════════════════════════════════════════ */
  function initFilters() {
    const filterBtns  = document.querySelectorAll('[data-filter]');
    const projectCards = document.querySelectorAll('[data-category]');
    if (!filterBtns.length || !projectCards.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        // Update active state
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        // Show / hide cards
        projectCards.forEach((card) => {
          const categories = card.getAttribute('data-category') || '';
          const show = filter === 'all' || categories.toLowerCase().includes(filter.toLowerCase());

          if (show) {
            card.style.display = '';
            card.classList.remove('hidden');
            requestAnimationFrame(() => card.classList.add('visible'));
          } else {
            card.classList.remove('visible');
            card.classList.add('hidden');
            // Hide after transition
            card.addEventListener(
              'transitionend',
              () => { if (card.classList.contains('hidden')) card.style.display = 'none'; },
              { once: true }
            );
          }
        });
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     INIT
  ═══════════════════════════════════════════════════════ */
  let initialized = false;

  function init() {
    if (initialized) return;
    initialized = true;

    modalContainer = document.getElementById('project-modal-container');
    renderCardLinks();
    attachCardListeners();
    initFilters();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  return { init, openModal, closeModal, projects };
})();

window.ProjectsModule = ProjectsModule;
