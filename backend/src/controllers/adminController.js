const db = require('../config/database');
const featureFlags = require('../config/featureFlags');
const path = require('path');
const fs = require('fs');

// Dashboard stats
const getDashboardStats = (req, res) => {
  try {
    const productsCount = db.prepare('SELECT COUNT(*) as count FROM products WHERE is_active = 1').get();
    const categoriesCount = db.prepare('SELECT COUNT(*) as count FROM categories WHERE is_active = 1').get();
    const usersCount = db.prepare('SELECT COUNT(*) as count FROM users WHERE is_admin = 0').get();
    const enquiriesCount = db.prepare('SELECT COUNT(*) as count FROM enquiries WHERE status = ?').get('pending');
    const callbacksCount = db.prepare('SELECT COUNT(*) as count FROM callback_requests WHERE status = ?').get('pending');
    const subscribersCount = db.prepare('SELECT COUNT(*) as count FROM notify_subscribers WHERE is_subscribed = 1').get();

    const stats = {
      products: productsCount?.count || 0,
      categories: categoriesCount?.count || 0,
      users: usersCount?.count || 0,
      pendingEnquiries: enquiriesCount?.count || 0,
      pendingCallbacks: callbacksCount?.count || 0,
      subscribers: subscribersCount?.count || 0
    };

    const recentEnquiries = db.prepare(`
      SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 5
    `).all();

    res.json({ stats, recentEnquiries });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats', details: error.message });
  }
};

// Products CRUD
const getAdminProducts = (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    let query = `
      SELECT p.*, c.name as category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
    `;
    const params = [];

    if (search) {
      query += ' WHERE p.name LIKE ? OR p.sku LIKE ?';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY p.created_at DESC';

    const countQuery = query.replace(/SELECT p\.\*, c\.name as category_name/, 'SELECT COUNT(*) as total');
    const total = db.prepare(countQuery.split('ORDER BY')[0]).get(...params).total;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const products = db.prepare(query).all(...params);

    res.json({
      products: products.map(p => ({
        ...p,
        images: JSON.parse(p.images || '[]'),
        specifications: JSON.parse(p.specifications || '{}')
      })),
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) }
    });
  } catch (error) {
    console.error('Get admin products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

const createProduct = (req, res) => {
  try {
    const { name, slug, description, short_description, price, compare_price, sku, category_id, images, specifications, variants, is_featured, meta_title, meta_description } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    const productSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const result = db.prepare(`
      INSERT INTO products (name, slug, description, short_description, price, compare_price, sku, category_id, images, specifications, variants, is_featured, meta_title, meta_description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      name, productSlug, description || '', short_description || '', price, compare_price || null, sku || null,
      category_id || null, JSON.stringify(images || []), JSON.stringify(specifications || {}),
      JSON.stringify(variants || []), is_featured ? 1 : 0, meta_title || '', meta_description || ''
    );

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ message: 'Product created', product });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

const updateProduct = (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, description, short_description, price, compare_price, sku, category_id, images, specifications, variants, is_featured, is_active, meta_title, meta_description } = req.body;

    const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }

    db.prepare(`
      UPDATE products SET
        name = COALESCE(?, name),
        slug = COALESCE(?, slug),
        description = COALESCE(?, description),
        short_description = COALESCE(?, short_description),
        price = COALESCE(?, price),
        compare_price = ?,
        sku = ?,
        category_id = ?,
        images = COALESCE(?, images),
        specifications = COALESCE(?, specifications),
        variants = COALESCE(?, variants),
        is_featured = COALESCE(?, is_featured),
        is_active = COALESCE(?, is_active),
        meta_title = COALESCE(?, meta_title),
        meta_description = COALESCE(?, meta_description),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      name, slug, description, short_description, price, compare_price, sku, category_id,
      images ? JSON.stringify(images) : null, specifications ? JSON.stringify(specifications) : null,
      variants ? JSON.stringify(variants) : null, is_featured, is_active, meta_title, meta_description, id
    );

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ message: 'Product updated', product });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
};

const deleteProduct = (req, res) => {
  try {
    const { id } = req.params;
    const result = db.prepare('DELETE FROM products WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};

// Categories CRUD
const getAdminCategories = (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) as product_count
      FROM categories c ORDER BY c.sort_order ASC
    `).all();
    res.json({ categories });
  } catch (error) {
    console.error('Get admin categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

const createCategory = (req, res) => {
  try {
    const { name, slug, description, image, parent_id, sort_order } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const categorySlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const result = db.prepare(`
      INSERT INTO categories (name, slug, description, image, parent_id, sort_order)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, categorySlug, description || '', image || '', parent_id || null, sort_order || 0);

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ message: 'Category created', category });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
};

const updateCategory = (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, description, image, parent_id, sort_order, is_active } = req.body;

    db.prepare(`
      UPDATE categories SET
        name = COALESCE(?, name),
        slug = COALESCE(?, slug),
        description = COALESCE(?, description),
        image = COALESCE(?, image),
        parent_id = ?,
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(name, slug, description, image, parent_id, sort_order, is_active, id);

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    res.json({ message: 'Category updated', category });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
};

const deleteCategory = (req, res) => {
  try {
    const { id } = req.params;
    // Check if category has products
    const productCount = db.prepare('SELECT COUNT(*) as count FROM products WHERE category_id = ?').get(id).count;
    if (productCount > 0) {
      return res.status(400).json({ error: 'Cannot delete category with products' });
    }
    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    res.json({ message: 'Category deleted' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

// Enquiries management
const getEnquiries = (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let query = 'SELECT * FROM enquiries';
    const params = [];

    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';

    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
    const total = db.prepare(countQuery.split('ORDER BY')[0]).get(...params).total;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), offset);

    const enquiries = db.prepare(query).all(...params);
    res.json({ enquiries, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    console.error('Get enquiries error:', error);
    res.status(500).json({ error: 'Failed to fetch enquiries' });
  }
};

const updateEnquiry = (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_notes } = req.body;

    db.prepare(`
      UPDATE enquiries SET status = COALESCE(?, status), admin_notes = COALESCE(?, admin_notes), updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, admin_notes, id);

    const enquiry = db.prepare('SELECT * FROM enquiries WHERE id = ?').get(id);
    res.json({ message: 'Enquiry updated', enquiry });
  } catch (error) {
    console.error('Update enquiry error:', error);
    res.status(500).json({ error: 'Failed to update enquiry' });
  }
};

// Callback requests
const getCallbacks = (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM callback_requests';
    const params = [];

    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';
    const callbacks = db.prepare(query).all(...params);
    res.json({ callbacks });
  } catch (error) {
    console.error('Get callbacks error:', error);
    res.status(500).json({ error: 'Failed to fetch callbacks' });
  }
};

const updateCallback = (req, res) => {
  try {
    const { id } = req.params;
    const { status, admin_notes } = req.body;

    db.prepare(`
      UPDATE callback_requests SET status = COALESCE(?, status), admin_notes = COALESCE(?, admin_notes), updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(status, admin_notes, id);

    res.json({ message: 'Callback updated' });
  } catch (error) {
    console.error('Update callback error:', error);
    res.status(500).json({ error: 'Failed to update callback' });
  }
};

// Notify subscribers
const getSubscribers = (req, res) => {
  try {
    const subscribers = db.prepare('SELECT * FROM notify_subscribers ORDER BY created_at DESC').all();
    res.json({ subscribers });
  } catch (error) {
    console.error('Get subscribers error:', error);
    res.status(500).json({ error: 'Failed to fetch subscribers' });
  }
};

// Banners management
const getBanners = (req, res) => {
  try {
    const banners = db.prepare('SELECT * FROM banners ORDER BY sort_order ASC').all();
    res.json({ banners });
  } catch (error) {
    console.error('Get banners error:', error);
    res.status(500).json({ error: 'Failed to fetch banners' });
  }
};

const createBanner = (req, res) => {
  try {
    const { title, subtitle, image, link, sort_order } = req.body;

    if (!image) {
      return res.status(400).json({ error: 'Image is required' });
    }

    const result = db.prepare(`
      INSERT INTO banners (title, subtitle, image, link, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `).run(title || '', subtitle || '', image, link || '', sort_order || 0);

    const banner = db.prepare('SELECT * FROM banners WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ message: 'Banner created', banner });
  } catch (error) {
    console.error('Create banner error:', error);
    res.status(500).json({ error: 'Failed to create banner' });
  }
};

const updateBanner = (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, image, link, sort_order, is_active } = req.body;

    db.prepare(`
      UPDATE banners SET
        title = COALESCE(?, title),
        subtitle = COALESCE(?, subtitle),
        image = COALESCE(?, image),
        link = COALESCE(?, link),
        sort_order = COALESCE(?, sort_order),
        is_active = COALESCE(?, is_active),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(title, subtitle, image, link, sort_order, is_active, id);

    const banner = db.prepare('SELECT * FROM banners WHERE id = ?').get(id);
    res.json({ message: 'Banner updated', banner });
  } catch (error) {
    console.error('Update banner error:', error);
    res.status(500).json({ error: 'Failed to update banner' });
  }
};

const deleteBanner = (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM banners WHERE id = ?').run(id);
    res.json({ message: 'Banner deleted' });
  } catch (error) {
    console.error('Delete banner error:', error);
    res.status(500).json({ error: 'Failed to delete banner' });
  }
};

// Business config
const getBusinessConfig = (req, res) => {
  try {
    const config = db.prepare('SELECT * FROM business_config').all();
    const configObj = {};
    config.forEach(c => { configObj[c.key] = c.value; });
    res.json({ config: configObj });
  } catch (error) {
    console.error('Get business config error:', error);
    res.status(500).json({ error: 'Failed to fetch config' });
  }
};

const updateBusinessConfig = (req, res) => {
  try {
    const updates = req.body;

    Object.entries(updates).forEach(([key, value]) => {
      db.prepare(`
        INSERT INTO business_config (key, value) VALUES (?, ?)
        ON CONFLICT(key) DO UPDATE SET value = ?, updated_at = CURRENT_TIMESTAMP
      `).run(key, value, value);
    });

    res.json({ message: 'Config updated' });
  } catch (error) {
    console.error('Update business config error:', error);
    res.status(500).json({ error: 'Failed to update config' });
  }
};

// Feature flags
const getFeatureFlags = (req, res) => {
  try {
    const flags = featureFlags.getAll();
    res.json({ flags });
  } catch (error) {
    console.error('Get feature flags error:', error);
    res.status(500).json({ error: 'Failed to fetch feature flags' });
  }
};

const updateFeatureFlag = (req, res) => {
  try {
    const { key, value } = req.body;
    featureFlags.set(key, value);
    res.json({ message: 'Feature flag updated' });
  } catch (error) {
    console.error('Update feature flag error:', error);
    res.status(500).json({ error: 'Failed to update feature flag' });
  }
};

// Wishlist insights (read-only)
const getWishlistInsights = (req, res) => {
  try {
    const popularProducts = db.prepare(`
      SELECT p.id, p.name, p.slug, COUNT(w.id) as wishlist_count
      FROM products p
      JOIN wishlist w ON p.id = w.product_id
      GROUP BY p.id
      ORDER BY wishlist_count DESC
      LIMIT 10
    `).all();

    const totalWishlistItems = db.prepare('SELECT COUNT(*) as count FROM wishlist').get().count;
    const usersWithWishlist = db.prepare('SELECT COUNT(DISTINCT user_id) as count FROM wishlist').get().count;

    res.json({ popularProducts, totalWishlistItems, usersWithWishlist });
  } catch (error) {
    console.error('Get wishlist insights error:', error);
    res.status(500).json({ error: 'Failed to fetch wishlist insights' });
  }
};

module.exports = {
  getDashboardStats,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getEnquiries,
  updateEnquiry,
  getCallbacks,
  updateCallback,
  getSubscribers,
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getBusinessConfig,
  updateBusinessConfig,
  getFeatureFlags,
  updateFeatureFlag,
  getWishlistInsights
};
