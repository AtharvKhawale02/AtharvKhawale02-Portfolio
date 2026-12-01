# Atharv Khawale — Premium Portfolio

> **A sophisticated, premium personal portfolio** for Atharv Khawale — Software Engineer, Full Stack Developer, AI/ML Enthusiast.

Built with **HTML5, CSS3, Vanilla JavaScript** (frontend) and **Node.js + Express.js** (backend), this portfolio features a distinctive cream × deep wine × saffron brand identity, fully functional contact form, dark/light theme, and smooth interactive animations.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Email | Nodemailer (SMTP) |
| Icons | Inline SVG |
| Fonts | Google Fonts (Playfair Display, Space Grotesk, Inter) |
| Security | Helmet.js, express-rate-limit |
| Validation | validator.js |

---

## Project Structure

```
atharv-portfolio/
├── index.html              # Main HTML file (all sections)
├── package.json
├── server.js               # Express server entry point
├── .env                    # Environment variables (create from .env.example)
├── .env.example            # Environment variable template
├── .gitignore
├── favicon.svg             # Custom SVG favicon
├── README.md
│
├── assets/
│   ├── images/             # Profile and other images
│   ├── icons/              # Custom icons
│   ├── projects/           # Project screenshots
│   ├── publications/       # Publication covers
│   └── resume/
│       └── Atharv_Khawale_Resume.pdf   ← Place resume here
│
├── css/
│   ├── style.css           # Main stylesheet
│   ├── animations.css      # Animation keyframes and classes
│   ├── responsive.css      # Responsive / mobile styles
│   └── portfolio.css       # Portfolio-specific visual refinements
│
├── js/
│   ├── theme.js            # Dark/light theme manager
│   ├── animations.js       # Scroll animations, typewriter, cursor
│   ├── projects.js         # Project data, modals, filters
│   ├── contact.js          # Contact form validation and submission
│   └── main.js             # Main orchestration, mobile nav, skills filter
│
└── server/
    ├── routes/
    │   └── contact.js      # Contact form API route
    └── middleware/
        └── validation.js   # Input validation and sanitization
```

---

## Quick Start — Local Development

### Prerequisites
- Node.js 18+ ([nodejs.org](https://nodejs.org))
- npm 9+

### 1. Install dependencies

```bash
cd "d:\Fortune Cloud\Atharv_Khawale_Portfolio"
npm install
```

### 2. Configure environment variables

```bash
# Copy the example file
cp .env.example .env

# Edit .env with your actual values
```

### 3. Configure email (required for contact form)

Open `.env` and set:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=atharvkhawaleofficial@gmail.com
EMAIL_PASS=your_gmail_app_password_here
CONTACT_EMAIL=atharvkhawaleofficial@gmail.com
```

**How to get a Gmail App Password:**
1. Go to your Google Account → Security
2. Enable 2-Step Verification (required)
3. Go to Security → App Passwords
4. Create a new App Password for "Mail"
5. Copy the 16-character password into `EMAIL_PASS`

### 4. Start the development server

```bash
npm run dev       # With auto-reload (nodemon)
# or
npm start         # Production start
```

Visit: **http://localhost:3000**

---

## Email Configuration

The contact form sends two emails when a visitor submits a message:

1. **Notification email** → `atharvkhawaleofficial@gmail.com` (you receive the message)
2. **Auto-reply** → visitor's email (confirms receipt)

### Alternative: SendGrid (recommended for production)

```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=your_sendgrid_api_key
```

---

## Customization Guide

### Add a Resume PDF

No resume PDF was supplied with this project. The navigation and hero currently offer
an email link to request a copy instead of linking to a file that does not exist.
When a verified PDF is available, place it at
`assets/resume/Atharv_Khawale_Resume.pdf` and update those links in `index.html`.

### Add Project Images

Project visuals currently use inline SVG illustrations. Add real screenshots only
when available, and update the corresponding project markup in `index.html`.

### Add Publication and Project Links

Only add verified publication and repository URLs. KrishiMitra paper and book links
are intentionally omitted until their real destinations are available. Project details
and technology lists live in `js/projects.js`; publication copy and missing bibliographic
information are in `index.html`.

### Update Placement Automation & Tailored Fitting Projects

These projects have placeholder content. Update in `js/projects.js`:
```javascript
{
  id: 'placement-automation',
  technologies: ['Add', 'Your', 'Stack'],  // ← Add real tech
  sections: { ... }                         // ← Add real details
}
```

### Add Book Cover Image

Place book cover at:
```
assets/publications/krishimitra-book-cover.jpg
```

Then update the publications section in `index.html`.

---

## Production Deployment

### Option 1: Deploy on Render (Recommended — Free Tier)

1. Push your code to GitHub (make sure `.env` is in `.gitignore`)
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Set:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
5. Add all environment variables from `.env` in the Render dashboard
6. Deploy

### Option 2: Deploy on Railway

```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway init
railway add
railway deploy
```

### Option 3: Deploy on a VPS (DigitalOcean, Linode, etc.)

```bash
# On your server
git clone https://github.com/AtharvKhawale02/portfolio.git
cd portfolio
npm install
cp .env.example .env
# Edit .env with production values
npm install -g pm2
pm2 start server.js --name atharv-portfolio
pm2 startup
pm2 save
```

---

## Custom Domain Configuration (atharvkhawale.me)

### Step 1: Configure DNS

In your domain registrar (e.g., Namecheap, GoDaddy):

| Type | Host | Value |
|------|------|-------|
| A | @ | Your server IP |
| A | www | Your server IP |
| CNAME | www | your-render-app.onrender.com (if using Render) |

### Step 2: Enable HTTPS

**On Render:** HTTPS is automatic — just add your custom domain in the Render dashboard.

**On VPS with Nginx + Certbot:**
```bash
sudo apt install nginx certbot python3-certbot-nginx
sudo certbot --nginx -d atharvkhawale.me -d www.atharvkhawale.me
```

Nginx config:
```nginx
server {
    server_name atharvkhawale.me www.atharvkhawale.me;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Step 3: Update CORS Origin

```env
CORS_ORIGIN=https://atharvkhawale.me
```

---

## Development Notes

- **No frontend framework** — pure HTML/CSS/JavaScript for performance and simplicity
- **Modular CSS** — style.css (design), animations.css (motion), responsive.css (layout)
- **Modular JS** — each JS file handles one concern
- **Security** — Helmet.js headers, rate limiting, input validation, no exposed credentials
- **Accessibility** — ARIA labels, keyboard navigation, skip links, reduced-motion support
- **Performance** — Lazy loading, minimal dependencies, optimized fonts

---

## Contact Form Testing

After configuring SMTP credentials, test the contact form:

1. Start the server: `npm run dev`
2. Open http://localhost:3000
3. Scroll to the Contact section
4. Submit the form with real data
5. Check `atharvkhawaleofficial@gmail.com` for the notification email
6. Check the submitter's email for the auto-reply

If email fails, check the server console for Nodemailer error messages.

---

## Placeholder Items to Update

| Item | Location | Action Required |
|------|----------|----------------|
| Resume PDF | `assets/resume/` | Add verified `Atharv_Khawale_Resume.pdf` and update the email links |
| Research Paper URL | `index.html` → publications section | Add the actual paper URL |
| Published Book URL | `index.html` → publications section | Add the actual book URL |
| Book Title | `index.html` → publications section | Add the confirmed title |
| Book ISBN / Publisher | `index.html` → publications section | Add only confirmed details |
| Project GitHub URLs | `js/projects.js` → project data | Add actual repository URLs |
| Placement Automation tech stack | `js/projects.js` → placement-automation | Add actual stack |
| Tailored Fitting details | `js/projects.js` → tailored-fitting | Add actual details |
| Project screenshots | `assets/projects/` | Add actual images |
| Book cover image | `assets/publications/` | Add actual cover when available |

---

## License

MIT License — Atharv Khawale, 2026
