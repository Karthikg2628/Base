const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticate, adminOnly } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(adminOnly);

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);

// Products
router.get('/products', adminController.getAdminProducts);
router.post('/products', adminController.createProduct);
router.put('/products/:id', adminController.updateProduct);
router.delete('/products/:id', adminController.deleteProduct);

// Categories
router.get('/categories', adminController.getAdminCategories);
router.post('/categories', adminController.createCategory);
router.put('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

// Enquiries
router.get('/enquiries', adminController.getEnquiries);
router.put('/enquiries/:id', adminController.updateEnquiry);

// Callbacks
router.get('/callbacks', adminController.getCallbacks);
router.put('/callbacks/:id', adminController.updateCallback);

// Subscribers
router.get('/subscribers', adminController.getSubscribers);

// Banners
router.get('/banners', adminController.getBanners);
router.post('/banners', adminController.createBanner);
router.put('/banners/:id', adminController.updateBanner);
router.delete('/banners/:id', adminController.deleteBanner);

// Config
router.get('/config', adminController.getBusinessConfig);
router.put('/config', adminController.updateBusinessConfig);

// Feature flags
router.get('/feature-flags', adminController.getFeatureFlags);
router.put('/feature-flags', adminController.updateFeatureFlag);

// Wishlist insights
router.get('/wishlist-insights', adminController.getWishlistInsights);

module.exports = router;
