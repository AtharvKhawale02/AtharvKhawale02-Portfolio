// server/routes/contact.js
const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
const { validateContactForm } = require('../middleware/validation');

// ─── Contact-Specific Rate Limiter ────────────────────────────────────────────
const contactLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      'Too many contact requests from this IP. Please wait 15 minutes before trying again.',
  },
});

// ─── Nodemailer Transporter ───────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify transporter on startup (non-fatal)
transporter.verify((error) => {
  if (error) {
    console.warn(
      '[Mailer] ⚠️  Transporter verification failed (email not configured or credentials invalid):',
      error.message
    );
  } else {
    console.log('[Mailer] SMTP transporter is ready to send emails.');
  }
});

// ─── Helper: Escape HTML for display inside HTML email body ──────────────────
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
    .replace(/\n/g, '<br>');
}

// ─── Helper: Format timestamp ────────────────────────────────────────────────
function formatTimestamp() {
  return new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'long',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }) + ' IST';
}

// ─── Email Template: Notification to Atharv ───────────────────────────────────
function buildNotificationEmail({ fullName, email, subject, message }) {
  const timestamp = formatTimestamp();
  const safeMessage = escapeHtml(message);
  const safeName = escapeHtml(fullName);
  const safeSubject = escapeHtml(subject);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>New Contact Form Message</title>
</head>
<body style="margin:0;padding:0;background:#f4f1ee;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ee;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0"
               style="background:#ffffff;border-radius:12px;overflow:hidden;
                      box-shadow:0 4px 24px rgba(0,0,0,0.10);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#722f37 0%,#4a1a20 100%);
                       padding:36px 40px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;
                         letter-spacing:1px;">New Portfolio Message</h1>
              <p style="margin:8px 0 0;color:#f0d6d9;font-size:14px;">
                Someone reached out through your portfolio website
              </p>
            </td>
          </tr>

          <!-- Sender Info Bar -->
          <tr>
            <td style="background:#faf5f5;padding:20px 40px;border-bottom:2px solid #e8d5d7;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="color:#722f37;font-size:13px;font-weight:600;
                             text-transform:uppercase;letter-spacing:0.5px;">
                    From
                  </td>
                  <td align="right" style="color:#555;font-size:14px;">
                    <strong style="color:#2c2c2c;">${safeName}</strong>
                    &nbsp;·&nbsp;
                    <a href="mailto:${email}" style="color:#722f37;text-decoration:none;">${email}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Subject -->
          <tr>
            <td style="padding:28px 40px 0;">
              <p style="margin:0 0 6px;color:#722f37;font-size:12px;font-weight:600;
                         text-transform:uppercase;letter-spacing:0.5px;">Subject</p>
              <p style="margin:0;color:#2c2c2c;font-size:20px;font-weight:600;
                         line-height:1.4;">${safeSubject}</p>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding:20px 40px 0;">
              <hr style="border:none;border-top:1px solid #e8d5d7;margin:0;">
            </td>
          </tr>

          <!-- Message Body -->
          <tr>
            <td style="padding:24px 40px;">
              <p style="margin:0 0 10px;color:#722f37;font-size:12px;font-weight:600;
                         text-transform:uppercase;letter-spacing:0.5px;">Message</p>
              <div style="background:#faf5f5;border-left:4px solid #722f37;
                          border-radius:0 8px 8px 0;padding:20px 24px;
                          color:#333;font-size:15px;line-height:1.75;">
                ${safeMessage}
              </div>
            </td>
          </tr>

          <!-- Action Button -->
          <tr>
            <td style="padding:0 40px 28px;text-align:center;">
              <a href="mailto:${email}?subject=Re: ${encodeURIComponent(subject)}"
                 style="display:inline-block;background:#722f37;color:#ffffff;
                        text-decoration:none;padding:13px 32px;border-radius:6px;
                        font-size:15px;font-weight:600;letter-spacing:0.3px;">
                Reply to ${safeName}
              </a>
            </td>
          </tr>

          <!-- Metadata -->
          <tr>
            <td style="background:#faf5f5;padding:16px 40px;border-top:1px solid #e8d5d7;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="color:#999;font-size:12px;">
                    Received at <strong>${timestamp}</strong>
                  </td>
                  <td align="right" style="color:#999;font-size:12px;">
                    via <em>atharvkhawale.me</em>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#2c2c2c;padding:20px 40px;text-align:center;">
              <p style="margin:0;color:#aaa;font-size:12px;">
                This message was sent from the contact form on
                <strong style="color:#e8b4b8;">Atharv Khawale's Portfolio</strong>.
              </p>
              <p style="margin:6px 0 0;color:#666;font-size:11px;">
                © ${new Date().getFullYear()} Atharv Khawale · Full-Stack Developer
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Email Template: Auto-reply to Submitter ─────────────────────────────────
function buildAutoReplyEmail({ fullName, subject }) {
  const safeName = escapeHtml(fullName);
  const safeSubject = escapeHtml(subject);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Message Received — Atharv Khawale</title>
</head>
<body style="margin:0;padding:0;background:#f4f1ee;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ee;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0"
               style="background:#ffffff;border-radius:12px;overflow:hidden;
                      box-shadow:0 4px 24px rgba(0,0,0,0.10);">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#722f37 0%,#4a1a20 100%);
                       padding:40px 40px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;">
                Message received
              </h1>
              <p style="margin:10px 0 0;color:#f0d6d9;font-size:15px;">
                Thank you for reaching out, ${safeName}.
              </p>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding:36px 40px;">
              <p style="margin:0 0 18px;color:#2c2c2c;font-size:16px;line-height:1.7;">
                Hi <strong>${safeName}</strong>,
              </p>
              <p style="margin:0 0 18px;color:#555;font-size:15px;line-height:1.7;">
                I’ve received your message regarding
                <strong style="color:#722f37;">"${safeSubject}"</strong>
                and I really appreciate you taking the time to write.
              </p>
              <p style="margin:0 0 18px;color:#555;font-size:15px;line-height:1.7;">
                I personally read every message and will follow up as soon as I can.
              </p>

              <!-- Info Cards -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;">
                <tr>
                  <td style="background:#faf5f5;border:1px solid #e8d5d7;
                             border-radius:8px;padding:18px 20px;width:48%;
                             vertical-align:top;">
                    <p style="margin:0 0 6px;color:#722f37;font-size:12px;
                               font-weight:600;text-transform:uppercase;
                               letter-spacing:0.5px;">Email</p>
                    <a href="mailto:${process.env.CONTACT_EMAIL || 'atharv@example.com'}"
                       style="color:#2c2c2c;text-decoration:none;font-size:14px;">
                      ${process.env.CONTACT_EMAIL || 'atharv@example.com'}
                    </a>
                  </td>
                  <td style="width:4%;"></td>
                  <td style="background:#faf5f5;border:1px solid #e8d5d7;
                             border-radius:8px;padding:18px 20px;width:48%;
                             vertical-align:top;">
                    <p style="margin:0 0 6px;color:#722f37;font-size:12px;
                               font-weight:600;text-transform:uppercase;
                               letter-spacing:0.5px;">GitHub</p>
                    <a href="https://github.com/AtharvKhawale02"
                       style="color:#2c2c2c;text-decoration:none;font-size:14px;">
                      github.com/AtharvKhawale02
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px;color:#555;font-size:15px;line-height:1.7;">
                In the meantime, feel free to explore my work:
              </p>
              <ul style="margin:0 0 24px;padding-left:20px;color:#555;
                          font-size:15px;line-height:1.9;">
                <li>Explore my projects on
                  <a href="https://github.com/AtharvKhawale02" style="color:#722f37;">GitHub</a>
                </li>
                <li>Browse my portfolio for project details</li>
              </ul>

              <p style="margin:0;color:#555;font-size:15px;line-height:1.7;">
                Looking forward to connecting with you!
              </p>
              <p style="margin:12px 0 0;color:#2c2c2c;font-size:15px;font-weight:600;">
                — Atharv Khawale
              </p>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="padding:0 40px 36px;text-align:center;">
              <a href="https://github.com/AtharvKhawale02"
                 style="display:inline-block;background:#722f37;color:#ffffff;
                        text-decoration:none;padding:13px 32px;border-radius:6px;
                        font-size:15px;font-weight:600;letter-spacing:0.3px;">
                View My GitHub
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#2c2c2c;padding:20px 40px;text-align:center;">
              <p style="margin:0;color:#aaa;font-size:12px;">
                You're receiving this because you submitted the contact form on
                <strong style="color:#e8b4b8;">Atharv Khawale's Portfolio</strong>.
              </p>
              <p style="margin:6px 0 0;color:#666;font-size:11px;">
                © ${new Date().getFullYear()} Atharv Khawale · Full-Stack Developer
                &nbsp;·&nbsp;
                <em>This is an automated response — please do not reply to this email.</em>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── POST / ───────────────────────────────────────────────────────────────────
router.post('/', contactLimiter, validateContactForm, async (req, res) => {
  const { fullName, email, subject, message } = req.validatedBody;

  const notificationMailOptions = {
    from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
    to: process.env.CONTACT_EMAIL,
    replyTo: email,
    subject: `[Portfolio] ${subject}`,
    text: `From: ${fullName} <${email}>\n\nSubject: ${subject}\n\n${message}\n\n---\nReceived: ${new Date().toISOString()}`,
    html: buildNotificationEmail({ fullName, email, subject, message }),
  };

  const autoReplyMailOptions = {
    from: `"Atharv Khawale" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Thanks for reaching out, ${fullName}! — Atharv Khawale`,
    text: `Hi ${fullName},\n\nThank you for your message regarding "${subject}". I've received it and will follow up as soon as I can.\n\nBest regards,\nAtharv Khawale`,
    html: buildAutoReplyEmail({ fullName, subject }),
  };

  try {
    await transporter.sendMail(notificationMailOptions);
    await transporter.sendMail(autoReplyMailOptions);

    return res.status(200).json({
      success: true,
      message: 'Your message has been sent successfully.',
    });
  } catch (err) {
    console.error('[Mailer] Failed to send email:', err.message);
    return res.status(500).json({
      success: false,
      message:
        'We were unable to send your message due to a server error. Please try again later or contact directly via email.',
    });
  }
});

module.exports = router;
