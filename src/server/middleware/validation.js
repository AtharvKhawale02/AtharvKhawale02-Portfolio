// server/middleware/validation.js
const validator = require('validator');

/**
 * validateContactForm
 *
 * Express middleware that validates and sanitises the contact form payload.
 * On success it sets `req.validatedBody` and calls `next()`.
 * On failure it responds with 400 and a structured errors object.
 *
 * Fields expected in req.body:
 *   fullName  — string, 2–100 chars
 *   email     — valid email address
 *   subject   — string, 3–200 chars
 *   message   — string, 10–2000 chars
 *   website   — honeypot field (must be empty)
 */
function validateContactForm(req, res, next) {
  const errors = {};

  // ── Extract raw values (treat missing as empty string) ───────────────────
  const rawFullName = String(req.body.fullName ?? '').trim();
  const rawEmail    = String(req.body.email    ?? '').trim();
  const rawSubject  = String(req.body.subject  ?? '').trim();
  const rawMessage  = String(req.body.message  ?? '').trim();
  const honeypot    = String(req.body.website  ?? '').trim();

  // ── Honeypot: silently reject if the hidden field is filled ──────────────
  if (honeypot.length > 0) {
    // Return success to fool bots — but don't actually process
    return res.status(200).json({
      success: true,
      message: 'Your message has been sent successfully.',
    });
  }

  // ── Validate: fullName ────────────────────────────────────────────────────
  if (!rawFullName) {
    errors.fullName = 'Full name is required.';
  } else if (rawFullName.length < 2 || rawFullName.length > 100) {
    errors.fullName = 'Full name must be between 2 and 100 characters.';
  } else if (/<[^>]*>/.test(rawFullName)) {
    errors.fullName = 'Full name must not contain HTML tags.';
  }

  // ── Validate: email ───────────────────────────────────────────────────────
  if (!rawEmail) {
    errors.email = 'Email address is required.';
  } else if (!validator.isEmail(rawEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  // ── Validate: subject ─────────────────────────────────────────────────────
  if (!rawSubject) {
    errors.subject = 'Subject is required.';
  } else if (rawSubject.length < 3 || rawSubject.length > 200) {
    errors.subject = 'Subject must be between 3 and 200 characters.';
  }

  // ── Validate: message ─────────────────────────────────────────────────────
  if (!rawMessage) {
    errors.message = 'Message is required.';
  } else if (rawMessage.length < 10 || rawMessage.length > 2000) {
    errors.message = 'Message must be between 10 and 2000 characters.';
  }

  // ── If there are validation errors, respond immediately ──────────────────
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      errors,
    });
  }

  // ── Sanitise ─────────────────────────────────────────────────────────────
  const sanitisedFullName = validator.escape(rawFullName);
  const sanitisedEmail    = validator.normalizeEmail(rawEmail) || rawEmail;
  const sanitisedSubject  = validator.escape(rawSubject);
  const sanitisedMessage  = validator.escape(rawMessage);

  // Attach sanitised values to the request for the route handler
  req.validatedBody = {
    fullName : sanitisedFullName,
    email    : sanitisedEmail,
    subject  : sanitisedSubject,
    message  : sanitisedMessage,
  };

  next();
}

module.exports = { validateContactForm };
