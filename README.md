# SG Traders - Premium Product Catalog Platform

A modern, high-performance product catalog website built with Next.js and Node.js/Express. This platform is designed as a catalog-first, lead-driven system with a feature-flagged architecture that allows online ordering to be enabled later without redesign.

## 🌐 Live URLs

- **Frontend**: https://work-1-jdzodzeochdqlmlk.prod-runtime.all-hands.dev
- **Backend API**: https://work-2-jdzodzeochdqlmlk.prod-runtime.all-hands.dev

## 🚀 Features

### Current Features (Enabled)
- ✅ Product catalog with categories
- ✅ User authentication (Email/Password, OTP, Social Login)
- ✅ Wishlist functionality
- ✅ Product enquiry system with email notifications
- ✅ WhatsApp integration (global button + product-specific messages)
- ✅ Product sharing (WhatsApp, native share, copy link)
- ✅ Request callback feature
- ✅ Notify me for launch updates
- ✅ Admin panel for content management
- ✅ Feature flags for controlling functionality

### Disabled Features (Future-Ready)
- 🔒 Cart functionality
- 🔒 Checkout process
- 🔒 Payment integration
- 🔒 Order placement

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **State Management**: React Context

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: SQLite (better-sqlite3)
- **Authentication**: JWT + bcrypt
- **Email**: Nodemailer

## 📁 Project Structure

```
project/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js      # SQLite connection
│   │   │   └── featureFlags.js  # Feature flag configuration
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── enquiryController.js
│   │   │   └── adminController.js
│   │   ├── middleware/
│   │   │   └── auth.js          # JWT authentication
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── products.js
│   │   │   ├── enquiries.js
│   │   │   └── admin.js
│   │   ├── utils/
│   │   │   └── email.js         # Email templates
│   │   └── index.js             # Server entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx         # Homepage
│   │   │   ├── products/
│   │   │   │   ├── page.tsx     # Product listing
│   │   │   │   └── [slug]/page.tsx  # Product detail
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── wishlist/page.tsx
│   │   │   ├── contact/page.tsx
│   │   │   ├── account/page.tsx
│   │   │   └── admin/page.tsx
│   │   ├── components/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── ProductCard.tsx
│   │   │   ├── EnquiryModal.tsx
│   │   │   ├── ShareModal.tsx
│   │   │   └── WhatsAppButton.tsx
│   │   ├── context/
│   │   │   ├── AuthContext.tsx
│   │   │   └── ConfigContext.tsx
│   │   ├── lib/
│   │   │   └── api.ts           # API client
│   │   └── types/
│   │       └── index.ts
│   └── package.json
│
└── README.md
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
node src/index.js
```
Backend runs on port 12001.

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on port 12000.

## 👤 Default Admin Credentials

- **Email**: admin@sgtraders.com
- **Password**: admin123

## 🎛️ Feature Flags

The platform uses a feature flag system to control functionality. Flags can be toggled via the Admin Panel → Settings → Feature Flags.

| Flag | Description | Default |
|------|-------------|---------|
| ENABLE_LOGIN | User authentication | true |
| ENABLE_WISHLIST | Wishlist functionality | true |
| ENABLE_ENQUIRY | Product enquiries | true |
| ENABLE_ORDERS | Online ordering | **false** |
| ENABLE_NOTIFY_ME | Launch notifications | true |
| ENABLE_CALLBACK | Callback requests | true |

## 🛒 Enabling Online Orders (Future)

When ready to enable online ordering, follow these steps:

### 1. Enable the Feature Flag
- Go to Admin Panel → Settings → Feature Flags
- Toggle **ENABLE_ORDERS** to ON

### 2. Backend Changes Required
The order-related database tables and API routes are already stubbed. You'll need to:

1. **Implement Order Controller** (`backend/src/controllers/orderController.js`):
   - Create order
   - Get user orders
   - Update order status
   - Cancel order

2. **Add Payment Integration**:
   - Integrate Razorpay/Stripe/PayU
   - Add payment verification
   - Handle webhooks

3. **Add Shipping Integration**:
   - Integrate shipping providers
   - Calculate shipping costs
   - Generate tracking

### 3. Frontend Changes Required

1. **Enable Cart Component**:
   - The cart icon is already in the header
   - Create `/cart` page
   - Implement cart context

2. **Create Checkout Flow**:
   - Address selection
   - Payment method selection
   - Order confirmation

3. **Update Product Detail Page**:
   - Change "Online Orders Coming Soon" to "Add to Cart"
   - Enable quantity selector

### 4. Database Tables (Already Created)
```sql
-- Orders table exists
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  user_id INTEGER,
  status TEXT DEFAULT 'pending',
  total REAL,
  shipping_address TEXT,
  payment_method TEXT,
  payment_status TEXT DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Order items table exists
CREATE TABLE order_items (
  id INTEGER PRIMARY KEY,
  order_id INTEGER,
  product_id INTEGER,
  quantity INTEGER,
  price REAL
);
```

## 📧 Email Configuration

Configure email settings in `backend/.env`:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=SG Traders <noreply@sgtraders.com>
```

## 📱 WhatsApp Configuration

Configure WhatsApp number in Admin Panel → Settings:
- **WhatsApp Number**: +919876543210 (with country code)

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- CORS protection
- Input validation
- SQL injection prevention (parameterized queries)

## 📊 Admin Panel Features

- **Dashboard**: Overview stats, recent enquiries
- **Products**: CRUD operations, image management
- **Categories**: Manage product categories
- **Enquiries**: View and respond to enquiries
- **Callbacks**: Manage callback requests
- **Subscribers**: View notify-me subscribers
- **Banners**: Manage homepage banners
- **Settings**: Business config, feature flags

## 🎨 UI/UX Features

- Responsive design (mobile-first)
- Clean, premium aesthetic
- Skeleton loaders
- Toast notifications
- Mega menu navigation
- Product image gallery with zoom
- Social sharing integration

## 📝 API Endpoints

### Public
- `GET /api/products` - List products
- `GET /api/products/:slug` - Get product details
- `GET /api/categories` - List categories
- `GET /api/config` - Get site configuration

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `POST /api/auth/request-otp` - Request OTP
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/social-login` - Social login
- `POST /api/auth/forgot-password` - Forgot password
- `POST /api/auth/reset-password` - Reset password

### Protected (Requires Auth)
- `GET /api/wishlist` - Get wishlist
- `POST /api/wishlist` - Add to wishlist
- `DELETE /api/wishlist/:productId` - Remove from wishlist
- `POST /api/enquiries` - Submit enquiry
- `GET /api/enquiries/my` - Get user's enquiries

### Admin (Requires Admin Auth)
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/products` - List all products
- `POST /api/admin/products` - Create product
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product
- `GET /api/admin/enquiries` - List enquiries
- `PUT /api/admin/enquiries/:id` - Update enquiry
- `GET /api/admin/config` - Get config
- `PUT /api/admin/config` - Update config
- `GET /api/admin/feature-flags` - Get flags
- `PUT /api/admin/feature-flags` - Update flag

## 📄 License

ISC License

---

Built with ❤️ for SG Traders
