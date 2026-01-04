const db = require('../config/database');
const { sendEmail, emailTemplates, getConfig } = require('../services/emailService');

// Submit product enquiry
const submitEnquiry = async (req, res) => {
  try {
    const { name, email, phone, message, product_id, product_name, product_url } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    const user_id = req.user ? req.user.id : null;

    // Insert enquiry
    const result = db.prepare(`
      INSERT INTO enquiries (user_id, product_id, name, email, phone, message, product_name, product_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(user_id, product_id || null, name, email, phone || null, message, product_name || null, product_url || null);

    const enquiry = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(result.lastInsertRowid);

    // Send confirmation email to user
    const userTemplate = emailTemplates.enquiryConfirmation(name, product_name, product_url);
    await sendEmail(email, userTemplate.subject, userTemplate.html);

    // Send notification to admin
    const adminEmail = getConfig('ADMIN_EMAIL') || process.env.ADMIN_EMAIL;
    if (adminEmail) {
      const adminTemplate = emailTemplates.enquiryNotificationAdmin(enquiry);
      await sendEmail(adminEmail, adminTemplate.subject, adminTemplate.html);
    }

    res.status(201).json({ 
      message: 'Enquiry submitted successfully. We will get back to you soon!',
      enquiry_id: enquiry.id
    });
  } catch (error) {
    console.error('Submit enquiry error:', error);
    res.status(500).json({ error: 'Failed to submit enquiry' });
  }
};

// Request callback
const requestCallback = async (req, res) => {
  try {
    const { name, phone, preferred_time } = req.body;

    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    db.prepare(`
      INSERT INTO callback_requests (name, phone, preferred_time)
      VALUES (?, ?, ?)
    `).run(name || null, phone, preferred_time || null);

    // Send notification to admin
    const adminEmail = getConfig('ADMIN_EMAIL') || process.env.ADMIN_EMAIL;
    if (adminEmail) {
      const template = emailTemplates.callbackRequest(phone, preferred_time);
      await sendEmail(adminEmail, template.subject, template.html);
    }

    res.status(201).json({ message: 'Callback request submitted. We will call you soon!' });
  } catch (error) {
    console.error('Request callback error:', error);
    res.status(500).json({ error: 'Failed to submit callback request' });
  }
};

// Subscribe for launch notification
const subscribeNotify = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Check if already subscribed
    const existing = db.prepare('SELECT id FROM notify_subscribers WHERE email = ?').get(email);
    if (existing) {
      return res.json({ message: 'You are already subscribed!' });
    }

    db.prepare('INSERT INTO notify_subscribers (email) VALUES (?)').run(email);

    res.status(201).json({ message: 'Thank you! We will notify you when online orders go live.' });
  } catch (error) {
    console.error('Subscribe notify error:', error);
    res.status(500).json({ error: 'Failed to subscribe' });
  }
};

// Get user's enquiries (for logged in users)
const getUserEnquiries = (req, res) => {
  try {
    const enquiries = db.prepare(`
      SELECT * FROM enquiries WHERE user_id = ? ORDER BY created_at DESC
    `).all(req.user.id);

    res.json({ enquiries });
  } catch (error) {
    console.error('Get user enquiries error:', error);
    res.status(500).json({ error: 'Failed to fetch enquiries' });
  }
};

module.exports = {
  submitEnquiry,
  requestCallback,
  subscribeNotify,
  getUserEnquiries
};
