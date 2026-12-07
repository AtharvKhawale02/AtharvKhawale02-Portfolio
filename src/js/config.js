/**
 * config.js — Central, easy-to-edit site configuration.
 * Atharv Khawale Portfolio
 *
 * This is a static site (GitHub Pages). Everything here is PUBLIC, so never put
 * passwords, SMTP credentials or API secrets in this file.
 *
 * Leave a value as '' until you have the real URL. Empty links are shown as a
 * clearly labelled "pending" placeholder — they are never rendered as "#".
 */
window.PORTFOLIO_CONFIG = {
  /* ── Contact form ─────────────────────────────────────────
     Full URL of your DEPLOYED contact backend, e.g.
       'https://your-service.onrender.com/api/contact'
     Leave '' while no backend is deployed: the form then falls back to
     opening the visitor's email app with the message pre-filled. */
  contactApiUrl: '',
  contactEmail: 'atharvkhawaleofficial@gmail.com',

  /* ── National-Level Hackathon'25 photo / certificate ──────
     Put your image in assets/images/ and set the relative path,
     e.g. 'assets/images/hackathon-2025.jpg'. '' shows the placeholder. */
  hackathonImage: '',
  hackathonImageAlt: "Third Prize at National-Level Hackathon'25",

  /* ── Project links (one place to update them all) ─────────
     github : repository URL         live  : deployed demo URL (only if one exists)
     paper / book : KrishiMitra publication URLs                              */
  projects: {
    agentos:                { github: '', live: '' },
    krishimitra:            { github: '', live: '', paper: '', book: '' },
    nova:                   { github: '', live: '' },
    'student-prediction':   { github: '', live: '' },
    'placement-automation': { github: '', live: '' },
    'tailored-fitting':     { github: '', live: '' },
  },
};
