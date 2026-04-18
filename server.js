require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const path       = require('path');
const nodemailer = require('nodemailer');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ─── Nodemailer Transporter ───────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST || 'smtp.gmail.com',
  port:   parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  tls: { rejectUnauthorized: false }
});

transporter.verify((err) => {
  if (err) console.warn('SMTP not ready - emails will be logged only:', err.message);
  else     console.log('SMTP connected - emails are live');
});

async function sendEmail({ to, subject, html, replyTo }) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('[EMAIL SKIPPED - SMTP not configured]', { to, subject });
    return;
  }
  await transporter.sendMail({
    from:    `"Vikram Logistics Tanzania" <${process.env.SMTP_USER}>`,
    to,
    replyTo: replyTo || process.env.SMTP_USER,
    subject,
    html
  });
}

// ─── Email Templates ──────────────────────────────────────────────────────────

function buildInternalContactEmail({ name, email, phone, company, service, message, refId }) {
  const rows = [
    ['Reference', refId],
    ['Full Name',  name],
    ['Email',      '<a href="mailto:' + email + '" style="color:#e8a325">' + email + '</a>'],
    ['Phone',      phone || '---'],
    ['Company',    company || '---'],
    ['Service',    service || 'General Inquiry']
  ].map(function(r) {
    return '<tr><td style="padding:10px 14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);color:#7a90ab;font-size:12px;text-transform:uppercase;letter-spacing:1px;width:30%;vertical-align:top">' + r[0] + '</td><td style="padding:10px 14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);color:#f0f4fa;font-size:14px">' + r[1] + '</td></tr>';
  }).join('');

  return '<!DOCTYPE html><html><body style="margin:0;padding:0;background:#060d1a;font-family:Arial,sans-serif"><div style="max-width:600px;margin:0 auto;padding:32px 16px"><div style="background:linear-gradient(135deg,#e8a325,#19c6b5);border-radius:12px 12px 0 0;padding:28px 32px"><div style="color:#fff;font-weight:700;font-size:18px">VLT - New Website Inquiry</div><div style="color:rgba(255,255,255,.8);font-size:13px;margin-top:4px">Ref: ' + refId + '</div></div><div style="background:#0b1929;padding:32px;border-radius:0 0 12px 12px;border:1px solid rgba(255,255,255,.07);border-top:none"><h2 style="color:#f0f4fa;font-size:20px;margin:0 0 24px">New message from ' + name + '</h2><table style="width:100%;border-collapse:collapse">' + rows + '</table><div style="margin-top:20px;padding:20px;background:rgba(232,163,37,.07);border:1px solid rgba(232,163,37,.2);border-radius:8px"><p style="color:#7a90ab;font-size:12px;text-transform:uppercase;letter-spacing:1px;margin:0 0 10px">Message</p><p style="color:#f0f4fa;font-size:15px;line-height:1.7;margin:0">' + message.replace(/\n/g, '<br>') + '</p></div><div style="margin-top:28px;padding-top:20px;border-top:1px solid rgba(255,255,255,.07)"><a href="mailto:' + email + '" style="display:inline-block;background:linear-gradient(135deg,#e8a325,#c97d1a);color:#060d1a;text-decoration:none;padding:12px 24px;border-radius:8px;font-weight:700;font-size:13px">Reply to ' + name + '</a></div><p style="margin-top:24px;color:#7a90ab;font-size:12px">Submitted via VLT website - +255 715 439 843 - vikramlogistics.co.tz</p></div></div></body></html>';
}

function buildAutoReplyEmail({ name, refId }) {
  return '<!DOCTYPE html><html><body style="margin:0;padding:0;background:#060d1a;font-family:Arial,sans-serif"><div style="max-width:600px;margin:0 auto;padding:32px 16px"><div style="background:linear-gradient(135deg,#e8a325,#19c6b5);border-radius:12px 12px 0 0;padding:28px 32px;text-align:center"><div style="display:inline-block;background:rgba(6,13,26,.3);border-radius:8px;padding:8px 16px;font-weight:800;font-size:22px;color:#fff;margin-bottom:10px">VLT</div><div style="color:#fff;font-weight:700;font-size:17px">Vikram Logistics Tanzania Limited</div><div style="color:rgba(255,255,255,.8);font-size:13px;margin-top:4px">Your One-Stop Logistics Provider</div></div><div style="background:#0b1929;padding:40px 32px;border-radius:0 0 12px 12px;border:1px solid rgba(255,255,255,.07);border-top:none;text-align:center"><div style="width:60px;height:60px;background:rgba(52,211,153,.15);border:2px solid rgba(52,211,153,.4);border-radius:50%;margin:0 auto 20px;font-size:28px;line-height:60px">checkmark</div><h2 style="color:#f0f4fa;font-size:22px;margin:0 0 16px">Message Received!</h2><p style="color:#7a90ab;font-size:15px;line-height:1.7;margin:0 0 24px">Dear <strong style="color:#e8a325">' + name + '</strong>,<br><br>Thank you for reaching out to Vikram Logistics Tanzania. We have received your inquiry and will respond within <strong style="color:#f0f4fa">24 hours</strong>.</p><div style="background:rgba(232,163,37,.08);border:1px solid rgba(232,163,37,.2);border-radius:8px;padding:16px 24px;display:inline-block;margin-bottom:28px"><p style="color:#7a90ab;font-size:11px;text-transform:uppercase;letter-spacing:1.5px;margin:0 0 6px">Your Reference Number</p><p style="color:#e8a325;font-size:20px;font-weight:700;margin:0;letter-spacing:1px">' + refId + '</p></div><p style="color:#7a90ab;font-size:14px;line-height:1.8;margin:0 0 28px">For urgent matters:<br><a href="tel:+255715439843" style="color:#e8a325;text-decoration:none">+255 715 439 843</a><br><a href="mailto:md@vikramlogistics.co.tz" style="color:#e8a325;text-decoration:none">md@vikramlogistics.co.tz</a></p><p style="color:rgba(122,144,171,.5);font-size:11px">Urban Rose Tower, Mezzanine Floor, Jamhuri/Asia Street, Dar es Salaam, Tanzania<br>Registered under BRELA - Tanzania Companies Act 2002</p></div></div></body></html>';
}

function buildQuoteEmail({ origin, destination, cargo, weight, service, refId }) {
  const rows = [
    ['Reference', refId], ['Origin', origin], ['Destination', destination],
    ['Cargo Type', cargo], ['Weight/Volume', weight || '---'], ['Service', service || '---']
  ].map(function(r) {
    return '<tr><td style="padding:10px 14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);color:#7a90ab;font-size:12px;text-transform:uppercase;letter-spacing:1px;width:35%">' + r[0] + '</td><td style="padding:10px 14px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);color:#f0f4fa;font-size:14px">' + r[1] + '</td></tr>';
  }).join('');

  return '<!DOCTYPE html><html><body style="margin:0;padding:0;background:#060d1a;font-family:Arial,sans-serif"><div style="max-width:600px;margin:0 auto;padding:32px 16px"><div style="background:linear-gradient(135deg,#19c6b5,#0e8a7e);border-radius:12px 12px 0 0;padding:28px 32px"><div style="color:#fff;font-weight:700;font-size:18px">New Quote Request - VLT</div><div style="color:rgba(255,255,255,.8);font-size:13px;margin-top:4px">Ref: ' + refId + '</div></div><div style="background:#0b1929;padding:32px;border-radius:0 0 12px 12px;border:1px solid rgba(255,255,255,.07);border-top:none"><h2 style="color:#f0f4fa;font-size:20px;margin:0 0 24px">' + origin + ' to ' + destination + '</h2><table style="width:100%;border-collapse:collapse">' + rows + '</table><p style="margin-top:24px;color:#7a90ab;font-size:12px">Submitted via VLT website quote form.</p></div></div></body></html>';
}

// ─── Company Data ─────────────────────────────────────────────────────────────
const companyData = {
  name:         "Vikram Logistics Tanzania Limited",
  abbreviation: "VLT",
  tagline:      "Your One-Stop Logistics Service Provider",
  founded:      "2017",
  headquarters: "Urban Rose Tower, Mezzanine Floor, Jamhuri / Asia Street, Dar es Salaam, Tanzania",
  phone:        "+255 715 439 843",
  email:        { general: "md@vikramlogistics.co.tz", hr: "hr@vikramlogistics.co.tz" },
  website:      "www.vikramlogistics.co.tz",
  registration: "Registered under BRELA (Business Registrations and Licensing Agency), Tanzania Companies Act 2002",
  social: {
    linkedin:  "https://www.linkedin.com/company/vikram-logistics-tanzania-limited",
    facebook:  "https://www.facebook.com/Vikramlogistics.co.tz/",
    instagram: "https://www.instagram.com/_vikram_logistics/",
    youtube:   "https://www.youtube.com/@VikramLogisticsTanzaniaLimited"
  },
  about:   "Vikram Logistics Tanzania Limited (VLT) is a young and dynamic company with an experienced management team which aims to become a leading integrated global logistics and supply chain management company providing business enabling solutions and exceeding customer expectations.",
  mission: "To be a market leader and innovator within the logistics sector in Tanzania and subsequently the globe.",
  vision:  "To deliver customized and unique logistics solutions globally ensuring time effectiveness and cost savings.",
  values:  ["Customer First", "Innovation", "Integrity", "Excellence", "Sustainability"],
  services: [
    { id:1, name:"Port & Customs Clearance",  icon:"anchor",         description:"End-to-end customs documentation and port clearance across Tanzania's major ports." },
    { id:2, name:"Container Storage",          icon:"box",            description:"Secure, strategically located container storage with advanced inventory management." },
    { id:3, name:"Road Transportation",        icon:"truck",          description:"Long-haul road haulage across Tanzania and all East & Central African countries." },
    { id:4, name:"Freight Forwarding",         icon:"package",        description:"Complete freight forwarding for air, sea and road shipments — import and export." },
    { id:5, name:"Hazardous Goods Transport",  icon:"alert-triangle", description:"Specialized handling of hazardous materials in compliance with international regulations." },
    { id:6, name:"Abnormal Transport",         icon:"maximize",       description:"Heavy-lift and over-dimensional cargo transport with specialized equipment." }
  ],
  coverage: ["Tanzania","Kenya","Uganda","Rwanda","Burundi","Democratic Republic of Congo","Zambia","Malawi"],
  stats: [
    { label:"Countries Served",   value:"8"    },
    { label:"Fleet Vehicles",     value:"50+"  },
    { label:"Facebook Followers", value:"10K+" },
    { label:"Years Experience",   value:"7+"   }
  ]
};

// ─── API Routes ───────────────────────────────────────────────────────────────
app.get('/api/company',  (req, res) => res.json({ success:true, data:companyData }));
app.get('/api/services', (req, res) => res.json({ success:true, data:companyData.services }));
app.get('/api/coverage', (req, res) => res.json({ success:true, data:companyData.coverage }));
app.get('/api/stats',    (req, res) => res.json({ success:true, data:companyData.stats }));

// POST /api/contact
app.post('/api/contact', async (req, res) => {
  const { name, email, phone, company, service, message } = req.body;

  if (!name || !email || !message)
    return res.status(400).json({ success:false, error:'Name, email, and message are required.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ success:false, error:'Please provide a valid email address.' });

  const refId        = 'VLT-' + Date.now();
  const contactEmail = process.env.CONTACT_EMAIL || 'md@vikramlogistics.co.tz';

  console.log('New inquiry [' + refId + ']:', { name, email, phone, company, service });

  try {
    // Notify VLT team
    await sendEmail({
      to:      contactEmail,
      subject: '[VLT Website] New Inquiry from ' + name + ' - ' + refId,
      html:    buildInternalContactEmail({ name, email, phone, company, service, message, refId }),
      replyTo: email
    });

    // Auto-reply to sender
    await sendEmail({
      to:      email,
      subject: 'We received your message - Vikram Logistics Tanzania (' + refId + ')',
      html:    buildAutoReplyEmail({ name, refId }),
      replyTo: contactEmail
    });
  } catch(err) {
    console.error('Email error:', err.message);
  }

  res.json({
    success:     true,
    message:     'Thank you for your inquiry! Our team will contact you within 24 hours.',
    referenceId: refId
  });
});

// POST /api/quote
app.post('/api/quote', async (req, res) => {
  const { origin, destination, cargo, weight, service } = req.body;

  if (!origin || !destination || !cargo)
    return res.status(400).json({ success:false, error:'Origin, destination, and cargo type are required.' });

  const refId        = 'VLT-Q-' + Date.now();
  const contactEmail = process.env.CONTACT_EMAIL || 'md@vikramlogistics.co.tz';

  console.log('Quote request [' + refId + ']:', { origin, destination, cargo });

  try {
    await sendEmail({
      to:      contactEmail,
      subject: '[VLT Website] Quote Request - ' + origin + ' to ' + destination + ' (' + refId + ')',
      html:    buildQuoteEmail({ origin, destination, cargo, weight, service, refId })
    });
  } catch(err) {
    console.error('Quote email error:', err.message);
  }

  res.json({
    success:   true,
    message:   'Quote request received. Our team will respond within 2-4 business hours.',
    reference: refId
  });
});

// GET /api/health
app.get('/api/health', (req, res) => {
  res.json({
    status:    'ok',
    company:   'Vikram Logistics Tanzania Limited',
    smtp:      process.env.SMTP_USER ? 'configured' : 'not configured',
    timestamp: new Date().toISOString()
  });
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start
app.listen(PORT, () => {
  console.log('Vikram Logistics Tanzania - http://localhost:' + PORT);
  console.log('SMTP: ' + (process.env.SMTP_USER || 'not configured'));
  console.log('Dar es Salaam, Tanzania | +255 715 439 843');
});