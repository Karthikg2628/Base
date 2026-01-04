export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: number;
  compare_price: number | null;
  sku: string;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  images: string[];
  specifications: Record<string, string>;
  variants: any[];
  is_featured: number;
  is_active: number;
  meta_title: string;
  meta_description: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  parent_id: number | null;
  sort_order: number;
  is_active: number;
  product_count?: number;
  products?: Product[];
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  email: string;
  name: string;
  phone?: string;
  avatar?: string;
  is_admin: number;
}

export interface WishlistItem {
  id: number;
  product_id: number;
  name: string;
  slug: string;
  price: number;
  compare_price: number | null;
  images: string[];
  category_name: string;
  created_at: string;
}

export interface Enquiry {
  id: number;
  user_id: number | null;
  product_id: number | null;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  product_name: string | null;
  product_url: string | null;
  status: 'pending' | 'responded' | 'closed';
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  sort_order: number;
  is_active: number;
}

export interface SiteConfig {
  siteName: string;
  announcementText: string;
  whatsappNumber: string;
  whatsappTemplate: string;
  shareTemplate: string;
  banners: Banner[];
  featureFlags: {
    ENABLE_LOGIN: boolean;
    ENABLE_WISHLIST: boolean;
    ENABLE_ENQUIRY: boolean;
    ENABLE_ORDERS: boolean;
    ENABLE_NOTIFY_ME: boolean;
    ENABLE_CALLBACK: boolean;
  };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}
