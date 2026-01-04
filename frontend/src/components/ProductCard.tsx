'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, Share2, MessageCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useConfig } from '@/context/ConfigContext';
import { wishlistAPI } from '@/lib/api';
import { Product } from '@/types';
import ShareModal from './ShareModal';
import EnquiryModal from './EnquiryModal';

interface ProductCardProps {
  product: Product;
  onWishlistChange?: () => void;
  isInWishlist?: boolean;
}

export default function ProductCard({ product, onWishlistChange, isInWishlist = false }: ProductCardProps) {
  const { isAuthenticated } = useAuth();
  const { config } = useConfig();
  const [inWishlist, setInWishlist] = useState(isInWishlist);
  const [isLoading, setIsLoading] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);

  const productUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/products/${product.slug}` 
    : `/products/${product.slug}`;

  const imageUrl = product.images?.[0] || '/images/placeholder-product.jpg';
  const discount = product.compare_price 
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100) 
    : 0;

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
      return;
    }

    setIsLoading(true);
    try {
      if (inWishlist) {
        await wishlistAPI.remove(product.id);
        setInWishlist(false);
      } else {
        await wishlistAPI.add(product.id);
        setInWishlist(true);
      }
      onWishlistChange?.();
    } catch (error) {
      console.error('Wishlist error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const message = config?.whatsappTemplate
      ?.replace('{{product_name}}', product.name)
      .replace('{{product_url}}', productUrl) || 
      `Hello, I'm interested in ${product.name}. ${productUrl}`;
    
    const whatsappUrl = `https://wa.me/${config?.whatsappNumber?.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <>
      <div className="product-card bg-white rounded-xl shadow-md overflow-hidden group">
        <Link href={`/products/${product.slug}`}>
          <div className="relative aspect-square overflow-hidden bg-gray-100">
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-cover image-zoom"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            
            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              {discount > 0 && (
                <span className="badge badge-sale">{discount}% OFF</span>
              )}
              {product.is_featured === 1 && (
                <span className="badge badge-new">Featured</span>
              )}
            </div>

            {/* Quick Actions */}
            <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              {config?.featureFlags.ENABLE_WISHLIST && (
                <button
                  onClick={handleWishlistToggle}
                  disabled={isLoading}
                  className={`p-2 rounded-full shadow-md transition-colors ${
                    inWishlist 
                      ? 'bg-red-500 text-white' 
                      : 'bg-white text-gray-600 hover:bg-red-50 hover:text-red-500'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${inWishlist ? 'fill-current' : ''}`} />
                </button>
              )}
              <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowShareModal(true); }}
                className="p-2 bg-white rounded-full shadow-md text-gray-600 hover:bg-primary-50 hover:text-primary-800 transition-colors"
              >
                <Share2 className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="p-4">
            {/* Category */}
            {product.category_name && (
              <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                {product.category_name}
              </p>
            )}

            {/* Name */}
            <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2 group-hover:text-primary-800 transition-colors">
              {product.name}
            </h3>

            {/* Price */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg font-bold text-primary-800">
                ₹{product.price.toLocaleString()}
              </span>
              {product.compare_price && (
                <span className="text-sm text-gray-400 line-through">
                  ₹{product.compare_price.toLocaleString()}
                </span>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {config?.featureFlags.ENABLE_ENQUIRY && (
                <button
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowEnquiryModal(true); }}
                  className="flex-1 btn-secondary text-sm py-2"
                >
                  Enquire
                </button>
              )}
              <button
                onClick={handleWhatsApp}
                className="flex items-center justify-center px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                <MessageCircle className="h-5 w-5" />
              </button>
            </div>
          </div>
        </Link>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <ShareModal
          product={product}
          productUrl={productUrl}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {/* Enquiry Modal */}
      {showEnquiryModal && (
        <EnquiryModal
          product={product}
          productUrl={productUrl}
          onClose={() => setShowEnquiryModal(false)}
        />
      )}
    </>
  );
}
