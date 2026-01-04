const db = require('./database');

const getFeatureFlag = (key) => {
  const flag = db.prepare('SELECT value FROM feature_flags WHERE key = ?').get(key);
  return flag ? flag.value === 'true' : false;
};

const setFeatureFlag = (key, value) => {
  db.prepare('UPDATE feature_flags SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?').run(value.toString(), key);
};

const getAllFeatureFlags = () => {
  return db.prepare('SELECT * FROM feature_flags').all();
};

const featureFlags = {
  isLoginEnabled: () => getFeatureFlag('ENABLE_LOGIN'),
  isWishlistEnabled: () => getFeatureFlag('ENABLE_WISHLIST'),
  isEnquiryEnabled: () => getFeatureFlag('ENABLE_ENQUIRY'),
  isOrdersEnabled: () => getFeatureFlag('ENABLE_ORDERS'),
  isNotifyMeEnabled: () => getFeatureFlag('ENABLE_NOTIFY_ME'),
  isCallbackEnabled: () => getFeatureFlag('ENABLE_CALLBACK'),
  get: getFeatureFlag,
  set: setFeatureFlag,
  getAll: getAllFeatureFlags
};

module.exports = featureFlags;
