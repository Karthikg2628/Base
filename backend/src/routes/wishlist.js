const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlistController');
const { authenticate, requireFeature } = require('../middleware/auth');

// All wishlist routes require authentication and feature flag
router.use(authenticate);
router.use(requireFeature('ENABLE_WISHLIST'));

router.get('/', wishlistController.getWishlist);
router.get('/count', wishlistController.getWishlistCount);
router.get('/check/:product_id', wishlistController.checkWishlist);
router.post('/', wishlistController.addToWishlist);
router.delete('/clear', wishlistController.clearWishlist);
router.delete('/:product_id', wishlistController.removeFromWishlist);

module.exports = router;
