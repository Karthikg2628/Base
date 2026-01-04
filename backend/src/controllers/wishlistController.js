const db = require('../config/database');

// Get user's wishlist
const getWishlist = (req, res) => {
  try {
    const wishlist = db.prepare(`
      SELECT w.id, w.created_at, p.id as product_id, p.name, p.slug, p.price, p.compare_price, p.images, c.name as category_name
      FROM wishlist w
      JOIN products p ON w.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE w.user_id = ? AND p.is_active = 1
      ORDER BY w.created_at DESC
    `).all(req.user.id);

    const parsedWishlist = wishlist.map(item => ({
      ...item,
      images: JSON.parse(item.images || '[]')
    }));

    res.json({ wishlist: parsedWishlist });
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
};

// Add to wishlist
const addToWishlist = (req, res) => {
  try {
    const { product_id } = req.body;

    if (!product_id) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    // Check if product exists
    const product = db.prepare('SELECT id FROM products WHERE id = ? AND is_active = 1').get(product_id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check if already in wishlist
    const existing = db.prepare('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?').get(req.user.id, product_id);
    if (existing) {
      return res.status(400).json({ error: 'Product already in wishlist' });
    }

    db.prepare('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)').run(req.user.id, product_id);

    res.status(201).json({ message: 'Added to wishlist' });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({ error: 'Failed to add to wishlist' });
  }
};

// Remove from wishlist
const removeFromWishlist = (req, res) => {
  try {
    const { product_id } = req.params;

    const result = db.prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?').run(req.user.id, product_id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Item not found in wishlist' });
    }

    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({ error: 'Failed to remove from wishlist' });
  }
};

// Check if product is in wishlist
const checkWishlist = (req, res) => {
  try {
    const { product_id } = req.params;

    const item = db.prepare('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?').get(req.user.id, product_id);

    res.json({ inWishlist: !!item });
  } catch (error) {
    console.error('Check wishlist error:', error);
    res.status(500).json({ error: 'Failed to check wishlist' });
  }
};

// Get wishlist count
const getWishlistCount = (req, res) => {
  try {
    const result = db.prepare('SELECT COUNT(*) as count FROM wishlist WHERE user_id = ?').get(req.user.id);
    res.json({ count: result.count });
  } catch (error) {
    console.error('Get wishlist count error:', error);
    res.status(500).json({ error: 'Failed to get wishlist count' });
  }
};

// Clear wishlist
const clearWishlist = (req, res) => {
  try {
    db.prepare('DELETE FROM wishlist WHERE user_id = ?').run(req.user.id);
    res.json({ message: 'Wishlist cleared' });
  } catch (error) {
    console.error('Clear wishlist error:', error);
    res.status(500).json({ error: 'Failed to clear wishlist' });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  checkWishlist,
  getWishlistCount,
  clearWishlist
};
