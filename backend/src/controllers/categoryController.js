const db = require('../config/database');

// Get all categories
const getCategories = (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) as product_count
      FROM categories c
      WHERE c.is_active = 1
      ORDER BY c.sort_order ASC, c.name ASC
    `).all();

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

// Get category by slug
const getCategoryBySlug = (req, res) => {
  try {
    const { slug } = req.params;

    const category = db.prepare(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) as product_count
      FROM categories c
      WHERE c.slug = ? AND c.is_active = 1
    `).get(slug);

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.json({ category });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ error: 'Failed to fetch category' });
  }
};

// Get categories with products (for mega menu)
const getCategoriesWithProducts = (req, res) => {
  try {
    const categories = db.prepare(`
      SELECT c.*
      FROM categories c
      WHERE c.is_active = 1
      ORDER BY c.sort_order ASC
    `).all();

    const categoriesWithProducts = categories.map(cat => {
      const products = db.prepare(`
        SELECT id, name, slug, price, images
        FROM products
        WHERE category_id = ? AND is_active = 1
        ORDER BY is_featured DESC, created_at DESC
        LIMIT 4
      `).all(cat.id);

      return {
        ...cat,
        products: products.map(p => ({
          ...p,
          images: JSON.parse(p.images || '[]')
        }))
      };
    });

    res.json({ categories: categoriesWithProducts });
  } catch (error) {
    console.error('Get categories with products error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

module.exports = {
  getCategories,
  getCategoryBySlug,
  getCategoriesWithProducts
};
