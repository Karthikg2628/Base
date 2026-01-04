const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '../../data/sgtraders.db');
const dataDir = path.dirname(dbPath);

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// Initialize database schema
const initSchema = () => {
  db.exec(`
    -- Feature Flags Table
    CREATE TABLE IF NOT EXISTS feature_flags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      value TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Business Configuration Table
    CREATE TABLE IF NOT EXISTS business_config (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      value TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Categories Table
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      image TEXT,
      parent_id INTEGER,
      sort_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parent_id) REFERENCES categories(id)
    );

    -- Products Table
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      short_description TEXT,
      price REAL NOT NULL,
      compare_price REAL,
      sku TEXT,
      category_id INTEGER,
      images TEXT,
      specifications TEXT,
      variants TEXT,
      is_featured INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      meta_title TEXT,
      meta_description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    -- Users Table
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT,
      name TEXT,
      phone TEXT,
      avatar TEXT,
      provider TEXT DEFAULT 'email',
      provider_id TEXT,
      is_verified INTEGER DEFAULT 0,
      is_admin INTEGER DEFAULT 0,
      otp TEXT,
      otp_expires DATETIME,
      reset_token TEXT,
      reset_token_expires DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Wishlist Table
    CREATE TABLE IF NOT EXISTS wishlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(user_id, product_id)
    );

    -- Enquiries Table
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      product_id INTEGER,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      message TEXT NOT NULL,
      product_name TEXT,
      product_url TEXT,
      status TEXT DEFAULT 'pending',
      admin_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );

    -- Callback Requests Table
    CREATE TABLE IF NOT EXISTS callback_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      phone TEXT NOT NULL,
      preferred_time TEXT,
      status TEXT DEFAULT 'pending',
      admin_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Notify Me Subscribers Table
    CREATE TABLE IF NOT EXISTS notify_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      is_subscribed INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Homepage Banners Table
    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      subtitle TEXT,
      image TEXT NOT NULL,
      link TEXT,
      sort_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Create indexes
    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
    CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured);
    CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist(user_id);
    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
  `);
};

// Seed initial data
const seedData = () => {
  // Check if data already exists
  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get();
  if (categoryCount.count > 0) return;

  // Insert feature flags
  const insertFlag = db.prepare('INSERT OR IGNORE INTO feature_flags (key, value, description) VALUES (?, ?, ?)');
  insertFlag.run('ENABLE_LOGIN', 'true', 'Enable user login functionality');
  insertFlag.run('ENABLE_WISHLIST', 'true', 'Enable wishlist feature');
  insertFlag.run('ENABLE_ENQUIRY', 'true', 'Enable product enquiry');
  insertFlag.run('ENABLE_ORDERS', 'false', 'Enable online ordering');
  insertFlag.run('ENABLE_NOTIFY_ME', 'true', 'Enable notify me for launch');
  insertFlag.run('ENABLE_CALLBACK', 'true', 'Enable callback requests');

  // Insert business config
  const insertConfig = db.prepare('INSERT OR IGNORE INTO business_config (key, value, description) VALUES (?, ?, ?)');
  insertConfig.run('SITE_NAME', 'SG Traders', 'Website name');
  insertConfig.run('ADMIN_EMAIL', 'admin@sgtraders.com', 'Admin email for notifications');
  insertConfig.run('WHATSAPP_NUMBER', '+919876543210', 'WhatsApp contact number');
  insertConfig.run('ANNOUNCEMENT_TEXT', '🎉 Online orders launching soon! Stay tuned for exciting offers.', 'Announcement bar text');
  insertConfig.run('WHATSAPP_TEMPLATE', 'Hello SG Traders,\nI am interested in the product:\n{{product_name}}\n{{product_url}}\nPlease share more details.', 'WhatsApp message template');
  insertConfig.run('SHARE_TEMPLATE', 'Check out this product from SG Traders:\n{{product_name}}\n{{product_url}}', 'Share message template');

  // Insert categories
  const insertCategory = db.prepare('INSERT INTO categories (name, slug, description, image, sort_order) VALUES (?, ?, ?, ?, ?)');
  insertCategory.run('Spices', 'spices', 'Premium quality spices from around the world', '/images/categories/spices.jpg', 1);
  insertCategory.run('Dry Fruits', 'dry-fruits', 'Fresh and nutritious dry fruits', '/images/categories/dry-fruits.jpg', 2);
  insertCategory.run('Herbs', 'herbs', 'Organic herbs for cooking and wellness', '/images/categories/herbs.jpg', 3);
  insertCategory.run('Grains', 'grains', 'Wholesome grains and cereals', '/images/categories/grains.jpg', 4);
  insertCategory.run('Oils', 'oils', 'Pure and natural cooking oils', '/images/categories/oils.jpg', 5);
  insertCategory.run('Sweeteners', 'sweeteners', 'Natural sweeteners and honey', '/images/categories/sweeteners.jpg', 6);

  // Insert sample products
  const insertProduct = db.prepare(`
    INSERT INTO products (name, slug, description, short_description, price, compare_price, sku, category_id, images, specifications, is_featured)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const products = [
    {
      name: 'Premium Kashmir Saffron',
      slug: 'premium-kashmir-saffron',
      description: 'Authentic Kashmiri saffron known for its rich aroma and deep color. Hand-picked from the valleys of Kashmir, this premium saffron adds a luxurious touch to your dishes.',
      short_description: 'Hand-picked authentic Kashmiri saffron',
      price: 599,
      compare_price: 799,
      sku: 'SPF-001',
      category_id: 1,
      images: JSON.stringify(['/images/products/saffron-1.jpg', '/images/products/saffron-2.jpg']),
      specifications: JSON.stringify({ Weight: '1g', Origin: 'Kashmir, India', Grade: 'A+' }),
      is_featured: 1
    },
    {
      name: 'Organic Turmeric Powder',
      slug: 'organic-turmeric-powder',
      description: 'Pure organic turmeric powder with high curcumin content. Perfect for cooking and health benefits.',
      short_description: 'High curcumin organic turmeric',
      price: 149,
      compare_price: 199,
      sku: 'SPF-002',
      category_id: 1,
      images: JSON.stringify(['/images/products/turmeric-1.jpg']),
      specifications: JSON.stringify({ Weight: '200g', Origin: 'Erode, India', Type: 'Organic' }),
      is_featured: 1
    },
    {
      name: 'California Almonds',
      slug: 'california-almonds',
      description: 'Premium quality California almonds, rich in nutrients and perfect for snacking or cooking.',
      short_description: 'Premium California almonds',
      price: 449,
      compare_price: 549,
      sku: 'DRF-001',
      category_id: 2,
      images: JSON.stringify(['/images/products/almonds-1.jpg']),
      specifications: JSON.stringify({ Weight: '500g', Origin: 'California, USA', Type: 'Raw' }),
      is_featured: 1
    },
    {
      name: 'Iranian Pistachios',
      slug: 'iranian-pistachios',
      description: 'Authentic Iranian pistachios with a rich, buttery flavor. Lightly salted and roasted to perfection.',
      short_description: 'Authentic roasted Iranian pistachios',
      price: 699,
      compare_price: 899,
      sku: 'DRF-002',
      category_id: 2,
      images: JSON.stringify(['/images/products/pistachios-1.jpg']),
      specifications: JSON.stringify({ Weight: '250g', Origin: 'Iran', Type: 'Roasted & Salted' }),
      is_featured: 1
    },
    {
      name: 'Dried Basil Leaves',
      slug: 'dried-basil-leaves',
      description: 'Aromatic dried basil leaves perfect for Italian cuisine and herbal teas.',
      short_description: 'Aromatic dried basil',
      price: 99,
      compare_price: 129,
      sku: 'HRB-001',
      category_id: 3,
      images: JSON.stringify(['/images/products/basil-1.jpg']),
      specifications: JSON.stringify({ Weight: '50g', Origin: 'Mediterranean', Type: 'Dried' }),
      is_featured: 0
    },
    {
      name: 'Organic Quinoa',
      slug: 'organic-quinoa',
      description: 'Premium organic quinoa, a complete protein source perfect for healthy meals.',
      short_description: 'Premium organic quinoa',
      price: 349,
      compare_price: 449,
      sku: 'GRN-001',
      category_id: 4,
      images: JSON.stringify(['/images/products/quinoa-1.jpg']),
      specifications: JSON.stringify({ Weight: '500g', Origin: 'Peru', Type: 'White Quinoa' }),
      is_featured: 1
    },
    {
      name: 'Extra Virgin Olive Oil',
      slug: 'extra-virgin-olive-oil',
      description: 'Cold-pressed extra virgin olive oil from the finest olives. Perfect for cooking and dressing.',
      short_description: 'Cold-pressed premium olive oil',
      price: 599,
      compare_price: 749,
      sku: 'OIL-001',
      category_id: 5,
      images: JSON.stringify(['/images/products/olive-oil-1.jpg']),
      specifications: JSON.stringify({ Volume: '500ml', Origin: 'Spain', Type: 'Extra Virgin' }),
      is_featured: 1
    },
    {
      name: 'Raw Honey',
      slug: 'raw-honey',
      description: 'Pure unprocessed raw honey with natural enzymes and antioxidants intact.',
      short_description: 'Pure unprocessed raw honey',
      price: 399,
      compare_price: 499,
      sku: 'SWT-001',
      category_id: 6,
      images: JSON.stringify(['/images/products/honey-1.jpg']),
      specifications: JSON.stringify({ Weight: '500g', Origin: 'Himalayas', Type: 'Raw & Unfiltered' }),
      is_featured: 1
    },
    {
      name: 'Black Pepper Whole',
      slug: 'black-pepper-whole',
      description: 'Premium whole black pepper from Kerala. Known as the king of spices.',
      short_description: 'Premium Kerala black pepper',
      price: 199,
      compare_price: 249,
      sku: 'SPF-003',
      category_id: 1,
      images: JSON.stringify(['/images/products/black-pepper-1.jpg']),
      specifications: JSON.stringify({ Weight: '100g', Origin: 'Kerala, India', Type: 'Whole' }),
      is_featured: 0
    },
    {
      name: 'Medjool Dates',
      slug: 'medjool-dates',
      description: 'Premium Medjool dates, naturally sweet and perfect for healthy snacking.',
      short_description: 'Premium Medjool dates',
      price: 549,
      compare_price: 699,
      sku: 'DRF-003',
      category_id: 2,
      images: JSON.stringify(['/images/products/dates-1.jpg']),
      specifications: JSON.stringify({ Weight: '400g', Origin: 'Jordan', Type: 'Medjool' }),
      is_featured: 1
    },
    {
      name: 'Cardamom Green',
      slug: 'cardamom-green',
      description: 'Aromatic green cardamom pods from Guatemala. Perfect for desserts and chai.',
      short_description: 'Aromatic green cardamom',
      price: 449,
      compare_price: 549,
      sku: 'SPF-004',
      category_id: 1,
      images: JSON.stringify(['/images/products/cardamom-1.jpg']),
      specifications: JSON.stringify({ Weight: '50g', Origin: 'Guatemala', Grade: 'Premium' }),
      is_featured: 0
    },
    {
      name: 'Cashew Nuts Premium',
      slug: 'cashew-nuts-premium',
      description: 'Premium whole cashew nuts, perfect for snacking and cooking.',
      short_description: 'Premium whole cashews',
      price: 549,
      compare_price: 649,
      sku: 'DRF-004',
      category_id: 2,
      images: JSON.stringify(['/images/products/cashews-1.jpg']),
      specifications: JSON.stringify({ Weight: '500g', Origin: 'Goa, India', Grade: 'W240' }),
      is_featured: 0
    }
  ];

  products.forEach(p => {
    insertProduct.run(p.name, p.slug, p.description, p.short_description, p.price, p.compare_price, p.sku, p.category_id, p.images, p.specifications, p.is_featured);
  });

  // Insert sample banners
  const insertBanner = db.prepare('INSERT INTO banners (title, subtitle, image, link, sort_order) VALUES (?, ?, ?, ?, ?)');
  insertBanner.run('Premium Quality Products', 'Discover our curated collection of finest spices and dry fruits', '/images/banners/banner-1.jpg', '/products', 1);
  insertBanner.run('Fresh Arrivals', 'Check out our latest additions to the catalog', '/images/banners/banner-2.jpg', '/products?sort=newest', 2);

  // Create admin user
  const bcrypt = require('bcryptjs');
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  const insertUser = db.prepare('INSERT INTO users (email, password, name, is_verified, is_admin) VALUES (?, ?, ?, ?, ?)');
  insertUser.run('admin@sgtraders.com', hashedPassword, 'Admin', 1, 1);

  console.log('Database seeded successfully!');
};

initSchema();
seedData();

module.exports = db;
