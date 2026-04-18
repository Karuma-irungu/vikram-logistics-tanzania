require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ─── Company Data ───────────────────────────────────────────────────────────

const companyData = {
  name: "Vikram Logistics Tanzania Limited",
  abbreviation: "VLT",
  tagline: "Your One-Stop Logistics Service Provider",
  founded: "2017",
  headquarters: "Urban Rose Tower, Mezzanine Floor, Jamhuri / Asia Street, Dar es Salaam, Tanzania",
  phone: "+255 715 439 843",
  email: {
    general: "md@vikramlogistics.co.tz",
    hr: "hr@vikramlogistics.co.tz"
  },
  website: "www.vikramlogistics.co.tz",
  registration: "Registered under BRELA (Business Registrations and Licensing Agency), Tanzania Companies Act 2002",
  social: {
    linkedin: "https://www.linkedin.com/company/vikram-logistics-tanzania-limited",
    facebook: "https://www.facebook.com/Vikramlogistics.co.tz/",
    instagram: "https://www.instagram.com/_vikram_logistics/",
    youtube: "https://www.youtube.com/@VikramLogisticsTanzaniaLimited"
  },
  about: "Vikram Logistics Tanzania Limited (VLT) is a young and dynamic company with an experienced management team which aims to become a leading integrated global logistics and supply chain management company providing business enabling solutions and exceeding customer expectations. The company values an innovative logistics approach with professional work ethics.",
  mission: "To be a market leader and innovator within the logistics sector in Tanzania and subsequently the globe — adopting an integral and best practice approach with high efficiency and effectiveness to always achieve our goals and meet our deadlines with unprecedented quality.",
  vision: "To deliver customized and unique logistics solutions globally ensuring time effectiveness and cost savings for customers in a responsible and sustainable manner with unprecedented quality of services.",
  values: ["Customer First", "Innovation", "Integrity", "Excellence", "Sustainability"],
  services: [
    {
      id: 1,
      name: "Port & Customs Clearance",
      icon: "anchor",
      description: "End-to-end customs documentation and port clearance services across Tanzania's major ports including Dar es Salaam and Tanga."
    },
    {
      id: 2,
      name: "Container Storage",
      icon: "box",
      description: "Secure and strategically located container storage facilities with advanced inventory management systems."
    },
    {
      id: 3,
      name: "Road Transportation",
      icon: "truck",
      description: "Long-haul road haulage across Tanzania and all East & Central African countries with a large, well-maintained fleet."
    },
    {
      id: 4,
      name: "Freight Forwarding",
      icon: "package",
      description: "Complete freight forwarding solutions covering air, sea and road shipments for import and export cargo."
    },
    {
      id: 5,
      name: "Hazardous Goods Transport",
      icon: "alert-triangle",
      description: "Specialized handling and transportation of hazardous materials with full compliance to international safety regulations."
    },
    {
      id: 6,
      name: "Abnormal Transport",
      icon: "maximize",
      description: "Heavy-lift and over-dimensional cargo transport with specialized equipment and experienced operators."
    }
  ],
  coverage: [
    "Tanzania", "Kenya", "Uganda", "Rwanda",
    "Burundi", "Democratic Republic of Congo",
    "Zambia", "Malawi"
  ],
  stats: [
    { label: "Countries Served", value: "8" },
    { label: "Fleet Vehicles", value: "50+" },
    { label: "Facebook Followers", value: "10K+" },
    { label: "Years Experience", value: "7+" }
  ],
  testimonial: {
    text: "Vikram Logistics Tanzania provides long haul transport solutions that are unparalleled. Once cargo is loaded, delivery is made like clockwork. We receive tracking reports every day and progress is clearly specified. Without question, Vikram Logistics has always been the choice for all our long haulage needs.",
    author: "Tanzania Road Haulage (1980) Ltd.",
    role: "Verified Client"
  }
};

// ─── API Routes ──────────────────────────────────────────────────────────────

// GET company info
app.get('/api/company', (req, res) => {
  res.json({ success: true, data: companyData });
});

// GET services
app.get('/api/services', (req, res) => {
  res.json({ success: true, data: companyData.services });
});

// GET coverage countries
app.get('/api/coverage', (req, res) => {
  res.json({ success: true, data: companyData.coverage });
});

// GET stats
app.get('/api/stats', (req, res) => {
  res.json({ success: true, data: companyData.stats });
});

// POST contact form submission
app.post('/api/contact', (req, res) => {
  const { name, email, phone, company, service, message } = req.body;

  // Validate required fields
  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      error: 'Name, email, and message are required.'
    });
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid email address.'
    });
  }

  // Log inquiry (in production, send via nodemailer to md@vikramlogistics.co.tz)
  const inquiry = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    name,
    email,
    phone: phone || 'N/A',
    company: company || 'N/A',
    service: service || 'General Inquiry',
    message
  };

  console.log('📨 New inquiry received:', inquiry);

  // In production with SMTP configured, you'd send via nodemailer here
  // For now, simulate successful submission
  res.json({
    success: true,
    message: 'Thank you for your inquiry! Our team will contact you within 24 hours.',
    referenceId: `VLT-${inquiry.id}`
  });
});

// GET quote request
app.post('/api/quote', (req, res) => {
  const { origin, destination, cargo, weight, service } = req.body;

  if (!origin || !destination || !cargo) {
    return res.status(400).json({
      success: false,
      error: 'Origin, destination, and cargo type are required.'
    });
  }

  const quoteRef = `VLT-Q-${Date.now()}`;
  console.log('📋 Quote requested:', { origin, destination, cargo, weight, service, ref: quoteRef });

  res.json({
    success: true,
    message: 'Quote request received. Our logistics team will provide a detailed quote within 2–4 business hours.',
    reference: quoteRef
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', company: 'Vikram Logistics Tanzania Limited', timestamp: new Date().toISOString() });
});

// Serve frontend for all other routes (SPA fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚛 Vikram Logistics Tanzania — Server running at http://localhost:${PORT}`);
  console.log(`📍 Dar es Salaam, Tanzania | +255 715 439 843\n`);
});
