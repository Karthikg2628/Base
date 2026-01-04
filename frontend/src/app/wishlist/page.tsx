'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Trash2, ShoppingBag, MessageCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useConfig } from '@/context/ConfigContext';
import { wishlistAPI } from '@/lib/api';
import { WishlistItem } from '@/types';
import EnquiryModal from '@/components/EnquiryModal';

export default function WishlistPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { config } = useConfig();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchWishlist();
    } else if (!authLoading && !isAuthenticated) {
      setIsLoading(false);
    }
  }, [authLoading, isAuthenticated]);

  const fetchWishlist = async () => {
    try {
      const response = await wishlistAPI.get();
      setWishlistItems(response.data.items);
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemove = async (productId: number) => {
    try {
      await wishlistAPI.remove(productId);
      setWishlistItems(wishlistItems.filter(item => item.product_id !== productId));
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
    }
  };

  const handleClearAll = async () => {
    if (!confirm('Are you sure you want to clear your wishlist?')) return;
    try {
      await wishlistAPI.clear();
      setWishlistItems([]);
    } catch (error) {
      console.error('Failed to clear wishlist:', error);
    }
  };

  const handleWhatsApp = (item: WishlistItem) => {
    const productUrl = `${window.location.origin}/products/${item.slug}`;
    const message = config?.whatsappTemplate
      ?.replace('{{product_name}}', item.name)
      .replace('{{product_url}}', productUrl) || 
      `Hello, I'm interested in ${item.name}. ${productUrl}`;
    
    const whatsappUrl = `https://wa.me/${config?.whatsappNumber?.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleEnquiry = (item: WishlistItem) => {
    setSelectedProduct({
      id: item.product_id,
      name: item.name,
      slug: item.slug,
      price: item.price,
      images: item.images,
    });
    setShowEnquiryModal(true);
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-800 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Sign in to view your wishlist</h1>
          <p className="text-gray-600 mb-6">Save your favorite products and access them anytime</p>
          <Link href="/login?redirect=/wishlist" className="btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Wishlist</h1>
            <p className="text-gray-600 mt-1">{wishlistItems.length} items</p>
          </div>
          {wishlistItems.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-red-600 hover:text-red-700 text-sm font-medium"
            >
              Clear All
            </button>
          )}
        </div>

        {wishlistItems.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-6">Start adding products you love!</p>
            <Link href="/products" className="btn-primary inline-flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlistItems.map((item) => (
              <div key={item.id} className="bg-white rounded-xl shadow-sm overflow-hidden group">
                <Link href={`/products/${item.slug}`}>
                  <div className="relative aspect-square bg-gray-100">
                    <Image
                      src={item.images?.[0] || '/images/placeholder-product.jpg'}
                      alt={item.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <button
                      onClick={(e) => { e.preventDefault(); handleRemove(item.product_id); }}
                      className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </Link>

                <div className="p-4">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    {item.category_name}
                  </p>
                  <Link href={`/products/${item.slug}`}>
                    <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2 hover:text-primary-800">
                      {item.name}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg font-bold text-primary-800">
                      ₹{item.price.toLocaleString()}
                    </span>
                    {item.compare_price && (
                      <span className="text-sm text-gray-400 line-through">
                        ₹{item.compare_price.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {config?.featureFlags.ENABLE_ENQUIRY && (
                      <button
                        onClick={() => handleEnquiry(item)}
                        className="flex-1 btn-secondary text-sm py-2"
                      >
                        Enquire
                      </button>
                    )}
                    <button
                      onClick={() => handleWhatsApp(item)}
                      className="flex items-center justify-center px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                      <MessageCircle className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Enquiry Modal */}
      {showEnquiryModal && selectedProduct && (
        <EnquiryModal
          product={selectedProduct}
          productUrl={`${typeof window !== 'undefined' ? window.location.origin : ''}/products/${selectedProduct.slug}`}
          onClose={() => { setShowEnquiryModal(false); setSelectedProduct(null); }}
        />
      )}
    </div>
  );
}
