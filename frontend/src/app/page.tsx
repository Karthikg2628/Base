'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Shield, Truck, Award, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { useConfig } from '@/context/ConfigContext';
import { productsAPI, categoriesAPI, enquiryAPI } from '@/lib/api';
import { Product, Category } from '@/types';
import ProductCard from '@/components/ProductCard';
import { ProductGridSkeleton, BannerSkeleton, CategoryCardSkeleton } from '@/components/Skeleton';

export default function HomePage() {
  const { config } = useConfig();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentBanner, setCurrentBanner] = useState(0);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyStatus, setNotifyStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          productsAPI.getFeatured(8),
          categoriesAPI.getAll(),
        ]);
        setFeaturedProducts(productsRes.data.products);
        setCategories(categoriesRes.data.categories);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Auto-rotate banners
  useEffect(() => {
    if (config?.banners && config.banners.length > 1) {
      const interval = setInterval(() => {
        setCurrentBanner((prev) => (prev + 1) % config.banners.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [config?.banners]);

  const handleNotifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotifyStatus('loading');
    try {
      await enquiryAPI.subscribeNotify(notifyEmail);
      setNotifyStatus('success');
      setNotifyEmail('');
    } catch (error) {
      setNotifyStatus('error');
    }
  };

  const banners = config?.banners || [];

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative">
        {isLoading ? (
          <div className="max-w-7xl mx-auto px-4 py-8">
            <BannerSkeleton />
          </div>
        ) : banners.length > 0 ? (
          <div className="relative h-[400px] md:h-[500px] lg:h-[600px] overflow-hidden">
            {banners.map((banner, index) => (
              <div
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-500 ${
                  index === currentBanner ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary-900/80 to-transparent z-10" />
                <Image
                  src={banner.image || '/images/banners/default-banner.jpg'}
                  alt={banner.title || 'Banner'}
                  fill
                  className="object-cover"
                  priority={index === 0}
                />
                <div className="absolute inset-0 z-20 flex items-center">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                    <div className="max-w-xl">
                      <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
                        {banner.title || 'Premium Quality Products'}
                      </h1>
                      <p className="text-lg md:text-xl text-gray-200 mb-8">
                        {banner.subtitle || 'Discover our curated collection'}
                      </p>
                      <Link href={banner.link || '/products'} className="btn-accent inline-flex items-center gap-2">
                        Explore Products
                        <ArrowRight className="h-5 w-5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Banner Navigation */}
            {banners.length > 1 && (
              <>
                <button
                  onClick={() => setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2 bg-white/20 hover:bg-white/40 rounded-full transition-colors"
                >
                  <ChevronLeft className="h-6 w-6 text-white" />
                </button>
                <button
                  onClick={() => setCurrentBanner((prev) => (prev + 1) % banners.length)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2 bg-white/20 hover:bg-white/40 rounded-full transition-colors"
                >
                  <ChevronRight className="h-6 w-6 text-white" />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2">
                  {banners.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentBanner(index)}
                      className={`w-3 h-3 rounded-full transition-colors ${
                        index === currentBanner ? 'bg-white' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="bg-gradient-to-r from-primary-800 to-primary-900 py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
                Premium Quality Products
              </h1>
              <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto">
                Discover our curated collection of finest spices, dry fruits, and gourmet products
              </p>
              <Link href="/products" className="btn-accent inline-flex items-center gap-2">
                Explore Products
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop by Category</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Explore our wide range of premium quality products across various categories
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <CategoryCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  className="group bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="aspect-square relative bg-gray-100 overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-t from-primary-800/60 to-transparent z-10" />
                    <Image
                      src={category.image || '/images/categories/default.jpg'}
                      alt={category.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
                      <h3 className="text-white font-semibold text-center">{category.name}</h3>
                      {category.product_count !== undefined && (
                        <p className="text-white/80 text-sm text-center">{category.product_count} products</p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Featured Products</h2>
              <p className="text-gray-600">Handpicked products just for you</p>
            </div>
            <Link href="/products?featured=true" className="btn-secondary hidden md:inline-flex items-center gap-2">
              View All
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>

          {isLoading ? (
            <ProductGridSkeleton count={8} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <div className="text-center mt-8 md:hidden">
            <Link href="/products?featured=true" className="btn-secondary inline-flex items-center gap-2">
              View All Products
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 bg-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose SG Traders?</h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              We are committed to providing you with the best quality products and exceptional service
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Quality Assured</h3>
              <p className="text-gray-300">
                All products are carefully sourced and quality checked
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Premium Selection</h3>
              <p className="text-gray-300">
                Curated collection of the finest products
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Fast Delivery</h3>
              <p className="text-gray-300">
                Quick and reliable delivery to your doorstep
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">24/7 Support</h3>
              <p className="text-gray-300">
                Always here to help with your queries
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Notify Me Section */}
      {config?.featureFlags.ENABLE_NOTIFY_ME && (
        <section id="notify" className="py-16 bg-accent-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Online Orders Coming Soon!
              </h2>
              <p className="text-gray-600 mb-8">
                Be the first to know when we launch online ordering. Subscribe to get notified and receive exclusive launch offers!
              </p>

              {notifyStatus === 'success' ? (
                <div className="bg-green-100 text-green-800 p-4 rounded-lg">
                  Thank you! We'll notify you when online orders go live.
                </div>
              ) : (
                <form onSubmit={handleNotifySubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                  <input
                    type="email"
                    required
                    value={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="input-field flex-1"
                  />
                  <button
                    type="submit"
                    disabled={notifyStatus === 'loading'}
                    className="btn-accent whitespace-nowrap"
                  >
                    {notifyStatus === 'loading' ? 'Subscribing...' : 'Notify Me'}
                  </button>
                </form>
              )}

              {notifyStatus === 'error' && (
                <p className="text-red-600 mt-4">Something went wrong. Please try again.</p>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
