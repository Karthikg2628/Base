const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const { generateToken } = require('../middleware/auth');
const { sendEmail, emailTemplates } = require('../services/emailService');

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Register with email and password
const register = async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check if user exists
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const result = db.prepare(`
      INSERT INTO users (email, password, name, phone, provider, is_verified)
      VALUES (?, ?, ?, ?, 'email', 1)
    `).run(email, hashedPassword, name || '', phone || '');

    const user = db.prepare('SELECT id, email, name, is_admin FROM users WHERE id = ?').get(result.lastInsertRowid);
    const token = generateToken(user);

    // Send welcome email
    const template = emailTemplates.welcome(name || 'there');
    await sendEmail(email, template.subject, template.html);

    res.status(201).json({
      message: 'Registration successful',
      user: { id: user.id, email: user.email, name: user.name },
      token
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

// Login with email and password
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.password) {
      return res.status(401).json({ error: 'Please use social login for this account' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      user: { id: user.id, email: user.email, name: user.name, is_admin: user.is_admin },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

// Request OTP for login
const requestOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    
    // Create user if doesn't exist
    if (!user) {
      const result = db.prepare(`
        INSERT INTO users (email, provider, is_verified)
        VALUES (?, 'email', 0)
      `).run(email);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    }

    // Generate and save OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes

    db.prepare('UPDATE users SET otp = ?, otp_expires = ? WHERE id = ?').run(otp, otpExpires, user.id);

    // Send OTP email
    const template = emailTemplates.otpEmail(user.name, otp);
    await sendEmail(email, template.subject, template.html);

    res.json({ message: 'OTP sent to your email' });
  } catch (error) {
    console.error('OTP request error:', error);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
};

// Verify OTP and login
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    if (user.otp !== otp) {
      return res.status(401).json({ error: 'Invalid OTP' });
    }

    if (new Date(user.otp_expires) < new Date()) {
      return res.status(401).json({ error: 'OTP expired' });
    }

    // Clear OTP and mark as verified
    db.prepare('UPDATE users SET otp = NULL, otp_expires = NULL, is_verified = 1 WHERE id = ?').run(user.id);

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      user: { id: user.id, email: user.email, name: user.name, is_admin: user.is_admin },
      token
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ error: 'OTP verification failed' });
  }
};

// Social login (Google/Facebook)
const socialLogin = async (req, res) => {
  try {
    const { email, name, avatar, provider, provider_id } = req.body;

    if (!email || !provider) {
      return res.status(400).json({ error: 'Email and provider are required' });
    }

    let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (user) {
      // Update existing user with social info if not already set
      if (!user.provider_id) {
        db.prepare(`
          UPDATE users SET provider = ?, provider_id = ?, avatar = COALESCE(avatar, ?), name = COALESCE(name, ?), is_verified = 1
          WHERE id = ?
        `).run(provider, provider_id, avatar, name, user.id);
      }
    } else {
      // Create new user
      const result = db.prepare(`
        INSERT INTO users (email, name, avatar, provider, provider_id, is_verified)
        VALUES (?, ?, ?, ?, ?, 1)
      `).run(email, name, avatar, provider, provider_id);
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);

      // Send welcome email
      const template = emailTemplates.welcome(name || 'there');
      await sendEmail(email, template.subject, template.html);
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      user: { id: user.id, email: user.email, name: user.name, avatar: user.avatar, is_admin: user.is_admin },
      token
    });
  } catch (error) {
    console.error('Social login error:', error);
    res.status(500).json({ error: 'Social login failed' });
  }
};

// Forgot password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      // Don't reveal if email exists
      return res.json({ message: 'If the email exists, a reset link will be sent' });
    }

    // Generate reset token
    const resetToken = uuidv4();
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

    db.prepare('UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?')
      .run(resetToken, resetExpires, user.id);

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    const template = emailTemplates.passwordReset(user.name || 'there', resetLink);
    await sendEmail(email, template.subject, template.html);

    res.json({ message: 'If the email exists, a reset link will be sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to process request' });
  }
};

// Reset password
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ error: 'Token and password are required' });
    }

    const user = db.prepare('SELECT * FROM users WHERE reset_token = ?').get(token);
    if (!user) {
      return res.status(400).json({ error: 'Invalid reset token' });
    }

    if (new Date(user.reset_token_expires) < new Date()) {
      return res.status(400).json({ error: 'Reset token expired' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    db.prepare(`
      UPDATE users SET password = ?, reset_token = NULL, reset_token_expires = NULL
      WHERE id = ?
    `).run(hashedPassword, user.id);

    // Send confirmation email
    const template = emailTemplates.passwordResetConfirmation(user.name || 'there');
    await sendEmail(user.email, template.subject, template.html);

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
};

// Get current user
const getMe = (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
      is_admin: req.user.is_admin
    }
  });
};

// Update profile
const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    db.prepare('UPDATE users SET name = ?, phone = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(name || '', phone || '', req.user.id);

    const user = db.prepare('SELECT id, email, name, phone FROM users WHERE id = ?').get(req.user.id);

    res.json({ message: 'Profile updated', user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

module.exports = {
  register,
  login,
  requestOTP,
  verifyOTP,
  socialLogin,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile
};
