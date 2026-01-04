const nodemailer = require('nodemailer');
const db = require('../config/database');

const getConfig = (key) => {
  const config = db.prepare('SELECT value FROM business_config WHERE key = ?').get(key);
  return config ? config.value : null;
};

// Create transporter (configure with real SMTP in production)
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

const sendEmail = async (to, subject, html) => {
  try {
    const transporter = createTransporter();
    const siteName = getConfig('SITE_NAME') || 'SG Traders';
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || `${siteName} <noreply@sgtraders.com>`,
      to,
      subject: `${siteName} - ${subject}`,
      html: wrapEmailTemplate(html, siteName)
    };

    // In development, log email instead of sending
    if (process.env.NODE_ENV !== 'production') {
      console.log('📧 Email would be sent:');
      console.log('To:', to);
      console.log('Subject:', mailOptions.subject);
      console.log('---');
      return { success: true, message: 'Email logged (dev mode)' };
    }

    await transporter.sendMail(mailOptions);
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    console.error('Email error:', error);
    return { success: false, message: error.message };
  }
};

const wrapEmailTemplate = (content, siteName) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${siteName}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background-color: #1a365d; color: white; padding: 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; color: #333; line-height: 1.6; }
        .footer { background-color: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #666; }
        .button { display: inline-block; padding: 12px 24px; background-color: #1a365d; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
        .button:hover { background-color: #2d4a7c; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${siteName}</h1>
        </div>
        <div class="content">
          ${content}
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} ${siteName}. All rights reserved.</p>
          <p>This is an automated email. Please do not reply directly.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Email templates
const emailTemplates = {
  welcome: (name) => ({
    subject: 'Welcome to SG Traders!',
    html: `
      <h2>Welcome, ${name}!</h2>
      <p>Thank you for creating an account with SG Traders.</p>
      <p>You can now:</p>
      <ul>
        <li>Save products to your wishlist</li>
        <li>Submit enquiries about products</li>
        <li>Get notified when online ordering launches</li>
      </ul>
      <p>Start exploring our premium collection of spices, dry fruits, and more!</p>
      <a href="${process.env.FRONTEND_URL}/products" class="button">Browse Products</a>
    `
  }),

  passwordReset: (name, resetLink) => ({
    subject: 'Password Reset Request',
    html: `
      <h2>Password Reset Request</h2>
      <p>Hi ${name},</p>
      <p>We received a request to reset your password. Click the button below to create a new password:</p>
      <a href="${resetLink}" class="button">Reset Password</a>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `
  }),

  passwordResetConfirmation: (name) => ({
    subject: 'Password Reset Successful',
    html: `
      <h2>Password Reset Successful</h2>
      <p>Hi ${name},</p>
      <p>Your password has been successfully reset.</p>
      <p>If you didn't make this change, please contact us immediately.</p>
      <a href="${process.env.FRONTEND_URL}/login" class="button">Login Now</a>
    `
  }),

  enquiryConfirmation: (name, productName, productUrl) => ({
    subject: 'Enquiry Received',
    html: `
      <h2>Thank You for Your Enquiry!</h2>
      <p>Hi ${name},</p>
      <p>We have received your enquiry${productName ? ` about <strong>${productName}</strong>` : ''}.</p>
      <p>Our team will review your message and get back to you shortly.</p>
      ${productUrl ? `<a href="${productUrl}" class="button">View Product</a>` : ''}
      <p>Thank you for your interest in SG Traders!</p>
    `
  }),

  enquiryNotificationAdmin: (enquiry) => ({
    subject: `New Enquiry: ${enquiry.product_name || 'General'}`,
    html: `
      <h2>New Product Enquiry</h2>
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Name:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${enquiry.name}</td></tr>
        <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Email:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${enquiry.email}</td></tr>
        <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Phone:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${enquiry.phone || 'Not provided'}</td></tr>
        ${enquiry.product_name ? `<tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Product:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${enquiry.product_name}</td></tr>` : ''}
        ${enquiry.product_url ? `<tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Product URL:</strong></td><td style="padding: 8px; border: 1px solid #ddd;"><a href="${enquiry.product_url}">${enquiry.product_url}</a></td></tr>` : ''}
        <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Message:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${enquiry.message}</td></tr>
      </table>
      <p style="margin-top: 20px;">Please respond to this enquiry promptly.</p>
    `
  }),

  callbackRequest: (phone, preferredTime) => ({
    subject: 'New Callback Request',
    html: `
      <h2>New Callback Request</h2>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>Preferred Time:</strong> ${preferredTime || 'Not specified'}</p>
      <p>Please call back at the earliest convenience.</p>
    `
  }),

  otpEmail: (name, otp) => ({
    subject: 'Your Login OTP',
    html: `
      <h2>Your One-Time Password</h2>
      <p>Hi ${name || 'there'},</p>
      <p>Your OTP for login is:</p>
      <div style="background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
        ${otp}
      </div>
      <p>This OTP is valid for 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `
  })
};

module.exports = {
  sendEmail,
  emailTemplates,
  getConfig
};
