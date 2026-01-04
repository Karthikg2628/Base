'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Search, 
  User, 
  Heart, 
  ShoppingCart, 
  Menu, 
  X, 
  ChevronDown,
  LogOut,
  Settings
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useConfig } from '@/context/ConfigContext';
import { categoriesAPI, wishlistAPI } from '@/lib/api';
import { Category } from '@/types';

export default function Header() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { config } = useConfig();
  const [categories, setCategories] = useState<Category[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoriesAPI.getAll();
        setCategories(response.data.categories);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchWishlistCount = async () => {
      if (isAuthenticated && config?.featureFlags.ENABLE_WISHLIST) {
        try {
          const response = await wishlistAPI.count();
          setWishlistCount(response.data.count);
        } catch (error) {
          console.error('Failed to fetch wishlist count:', error);
        }
      }
    };
    fetchWishlistCount();
  }, [isAuthenticated, config]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    router.push('/');
  };

  return (
    <>
      {/* Announcement Bar */}
      {config?.announcementText && (
        <div className="bg-primary-800 text-white text-center py-2 px-4 text-sm">
          {config.announcementText}
        </div>
      )}

      {/* Main Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-primary-800">SG Traders</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-8">
              <Link href="/" className="text-gray-700 hover:text-primary-800 font-medium">
                Home
              </Link>
              
              {/* Categories Mega Menu */}
              <div 
                className="relative mega-menu-trigger"
                onMouseEnter={() => setIsMegaMenuOpen(true)}
                onMouseLeave={() => setIsMegaMenuOpen(false)}
              >
                <button className="flex items-center text-gray-700 hover:text-primary-800 font-medium">
                  Categories
                  <ChevronDown className="ml-1 h-4 w-4" />
                </button>
                
                {isMegaMenuOpen && (
                  <div className="absolute top-full left-0 w-64 bg-white shadow-lg rounded-lg py-2 mt-2 mega-menu">
                    {categories.map((category) => (
                      <Link
                        key={category.id}
                        href={`/products?category=${category.slug}`}
                        className="block px-4 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-800"
                      >
                        {category.name}
                        {category.product_count !== undefined && (
                          <span className="text-gray-400 text-sm ml-2">({category.product_count})</span>
                        )}
                      </Link>
                    ))}
                    <div className="border-t mt-2 pt-2">
                      <Link
                        href="/products"
                        className="block px-4 py-2 text-primary-800 font-medium hover:bg-primary-50"
                      >
                        View All Products
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link href="/products" className="text-gray-700 hover:text-primary-800 font-medium">
                All Products
              </Link>
              
              <Link href="/contact" className="text-gray-700 hover:text-primary-800 font-medium">
                Contact
              </Link>
            </nav>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </form>

            {/* Right Icons */}
            <div className="flex items-center space-x-4">
              {/* User Menu */}
              {config?.featureFlags.ENABLE_LOGIN && (
                <div className="relative">
                  {isAuthenticated ? (
                    <>
                      <button
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                        className="flex items-center space-x-2 text-gray-700 hover:text-primary-800"
                      >
                        <User className="h-6 w-6" />
                        <span className="hidden lg:inline text-sm font-medium">
                          {user?.name || 'Account'}
                        </span>
                      </button>
                      
                      {isUserMenuOpen && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-white shadow-lg rounded-lg py-2 z-50">
                          <Link
                            href="/account"
                            className="flex items-center px-4 py-2 text-gray-700 hover:bg-primary-50"
                            onClick={() => setIsUserMenuOpen(false)}
                          >
                            <User className="h-4 w-4 mr-2" />
                            My Account
                          </Link>
                          {config?.featureFlags.ENABLE_WISHLIST && (
                            <Link
                              href="/wishlist"
                              className="flex items-center px-4 py-2 text-gray-700 hover:bg-primary-50"
                              onClick={() => setIsUserMenuOpen(false)}
                            >
                              <Heart className="h-4 w-4 mr-2" />
                              Wishlist
                            </Link>
                          )}
                          {user?.is_admin === 1 && (
                            <Link
                              href="/admin"
                              className="flex items-center px-4 py-2 text-gray-700 hover:bg-primary-50"
                              onClick={() => setIsUserMenuOpen(false)}
                            >
                              <Settings className="h-4 w-4 mr-2" />
                              Admin Panel
                            </Link>
                          )}
                          <button
                            onClick={handleLogout}
                            className="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-primary-50"
                          >
                            <LogOut className="h-4 w-4 mr-2" />
                            Logout
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      href="/login"
                      className="flex items-center space-x-2 text-gray-700 hover:text-primary-800"
                    >
                      <User className="h-6 w-6" />
                      <span className="hidden lg:inline text-sm font-medium">Login</span>
                    </Link>
                  )}
                </div>
              )}

              {/* Wishlist */}
              {config?.featureFlags.ENABLE_WISHLIST && isAuthenticated && (
                <Link href="/wishlist" className="relative text-gray-700 hover:text-primary-800">
                  <Heart className="h-6 w-6" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-accent-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
              )}

              {/* Cart (Disabled) */}
              <button
                onClick={() => setShowCartModal(true)}
                className="relative text-gray-400 cursor-pointer"
              >
                <ShoppingCart className="h-6 w-6" />
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden text-gray-700"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t">
            <div className="px-4 py-4 space-y-4">
              {/* Mobile Search */}
              <form onSubmit={handleSearch}>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg"
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
              </form>

              {/* Mobile Navigation */}
              <nav className="space-y-2">
                <Link
                  href="/"
                  className="block py-2 text-gray-700 font-medium"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Home
                </Link>
                <Link
                  href="/products"
                  className="block py-2 text-gray-700 font-medium"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  All Products
                </Link>
                
                {/* Mobile Categories */}
                <div className="py-2">
                  <p className="text-gray-500 text-sm mb-2">Categories</p>
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/products?category=${category.slug}`}
                      className="block py-1 pl-4 text-gray-600"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>

                <Link
                  href="/contact"
                  className="block py-2 text-gray-700 font-medium"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Contact
                </Link>
              </nav>
            </div>
          </div>
        )}
      </header>

      {/* Cart Modal */}
      {showCartModal && (
        <div className="modal-backdrop" onClick={() => setShowCartModal(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Online Orders Coming Soon!
              </h3>
              <p className="text-gray-600 mb-6">
                We're working hard to bring you a seamless online shopping experience. 
                Stay tuned for exciting updates!
              </p>
              {config?.featureFlags.ENABLE_NOTIFY_ME && (
                <Link
                  href="/#notify"
                  className="btn-primary inline-block"
                  onClick={() => setShowCartModal(false)}
                >
                  Notify Me When Available
                </Link>
              )}
              <button
                onClick={() => setShowCartModal(false)}
                className="block w-full mt-4 text-gray-500 hover:text-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
