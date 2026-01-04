const express = require('express');
const router = express.Router();
const db = require('../config/database');
const featureFlags = require('../config/featureFlags');

// Get public config (for frontend)
router.get('/', (req, res) => {
  try {
    const config = db.prepare('SELECT key, value FROM business_config').all();
    const configObj = {};
    config.forEach(c => { configObj[c.key] = c.value; });

    // Get active banners
    const banners = db.prepare('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC').all();

    // Get feature flags (public ones)
    const flags = {
      ENABLE_LOGIN: featureFlags.isLoginEnabled(),
      ENABLE_WISHLIST: featureFlags.isWishlistEnabled(),
      ENABLE_ENQUIRY: featureFlags.isEnquiryEnabled(),
      ENABLE_ORDERS: featureFlags.isOrdersEnabled(),
      ENABLE_NOTIFY_ME: featureFlags.isNotifyMeEnabled(),
      ENABLE_CALLBACK: featureFlags.isCallbackEnabled()
    };

    res.json({
      siteName: configObj.SITE_NAME || 'SG Traders',
      announcementText: configObj.ANNOUNCEMENT_TEXT || '',
      whatsappNumber: configObj.WHATSAPP_NUMBER || '',
      whatsappTemplate: configObj.WHATSAPP_TEMPLATE || '',
      shareTemplate: configObj.SHARE_TEMPLATE || '',
      banners,
      featureFlags: flags
    });
  } catch (error) {
    console.error('Get config error:', error);
    res.status(500).json({ error: 'Failed to fetch config' });
  }
});

module.exports = router;
