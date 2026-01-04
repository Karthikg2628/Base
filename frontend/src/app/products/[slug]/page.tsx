'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Heart, 
  Share2, 
  MessageCircle, 
  ChevronRight, 
  ShoppingCart,
  Check,
  Minus,
  Plus,
  ZoomIn
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useConfig } from '@/context/ConfigContext';
import { productsAPI, wishlistAPI } from '@/lib/api';
import { Product } from '@/types';
import ProductCard from '@/components/ProductCard';
import ShareModal from '@/components/ShareModal';
import EnquiryModal from '@/components/EnquiryModal';
import { ProductDetailSkeleton } from '@/components/Skeleton';

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { isAuthenticated } = useAuth();
  const { config } = useConfig();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [inWishlist, setInWishlist] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [showZoom, setShowZoom] = useState(false);

  const productUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/products/${slug}` 
    : `/products/${slug}`;

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      try {
        const response = await productsAPI.getBySlug(slug);
        setProduct(response.data.product);
        setRelatedProducts(response.data.relatedProducts);

        // Check wishlist status
        if (isAuthenticated && config?.featureFlags.ENABLE_WISHLIST) {
          try {
            const wishlistRes = await wishlistAPI.check(response.data.product.id);
            setInWishlist(wishlistRes.data.inWishlist);
          } catch (error) {
            console.error('Failed to check wishlist:', error);
          }
        }
      } catch (error) {
        console.error('Failed to fetch product:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [slug, isAuthenticated, config]);

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
      return;
    }

    if (!product) return;

    try {
      if (inWishlist) {
        await wishlistAPI.remove(product.id);
        setInWishlist(false);
      } else {
        await wishlistAPI.add(product.id);
        setInWishlist(true);
      }
    } catch (error) {
      console.error('Wishlist error:', error);
    }
  };

  const handleWhatsApp = () => {
    if (!product) return;
    const message = config?.whatsappTemplate
      ?.replace('{{product_name}}', product.name)
      .replace('{{product_url}}', productUrl) || 
      `Hello, I'm interested in ${product.name}. ${productUrl}`;
    
    const whatsappUrl = `https://wa.me/${config?.whatsappNumber?.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProductDetailSkeleton />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
        <p className="text-gray-600 mb-8">The product you're looking for doesn't exist.</p>
        <Link href="/products" className="btn-primary">
          Browse Products
        </Link>
      </div>
    );
  }

  const discount = product.compare_price 
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center text-sm text-gray-500">
            <Link href="/" className="hover:text-primary-800">Home</Link>
            <ChevronRight className="h-4 w-4 mx-2" />
            <Link href="/products" className="hover:text-primary-800">Products</Link>
            {product.category_name && (
              <>
                <ChevronRight className="h-4 w-4 mx-2" />
                <Link href={`/products?category=${product.category_slug}`} className="hover:text-primary-800">
                  {product.category_name}
                </Link>
              </>
            )}
            <ChevronRight className="h-4 w-4 mx-2" />
            <span className="text-gray-900">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div 
              className="relative aspect-square bg-white rounded-xl overflow-hidden shadow-sm cursor-zoom-in"
              onClick={() => setShowZoom(true)}
            >
              <Image
                src={product.images?.[selectedImage] || '/images/placeholder-product.jpg'}
                alt={product.name}
                fill
                className="object-contain p-4"
                priority
              />
              {discount > 0 && (
                <span className="absolute top-4 left-4 badge badge-sale text-sm">
                  {discount}% OFF
                </span>
              )}
              <button className="absolute bottom-4 right-4 p-2 bg-white rounded-full shadow-md">
                <ZoomIn className="h-5 w-5 text-gray-600" />
              </button>
            </div>

            {/* Thumbnails */}
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square bg-white rounded-lg overflow-hidden border-2 transition-colors ${
                      selectedImage === index ? 'border-primary-800' : 'border-transparent'
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      width={100}
                      height={100}
                      className="object-contain w-full h-full p-2"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Category */}
            {product.category_name && (
              <Link 
                href={`/products?category=${product.category_slug}`}
                className="text-sm text-primary-800 hover:underline"
              >
                {product.category_name}
              </Link>
            )}

            {/* Name */}
            <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>

            {/* Price */}
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-primary-800">
                ₹{product.price.toLocaleString()}
              </span>
              {product.compare_price && (
                <>
                  <span className="text-xl text-gray-400 line-through">
                    ₹{product.compare_price.toLocaleString()}
                  </span>
                  <span className="badge badge-sale">{discount}% OFF</span>
                </>
              )}
            </div>

            {/* Short Description */}
            {product.short_description && (
              <p className="text-gray-600">{product.short_description}</p>
            )}

            {/* SKU */}
            {product.sku && (
              <p className="text-sm text-gray-500">SKU: {product.sku}</p>
            )}

            {/* Actions */}
            <div className="space-y-4 pt-4 border-t">
              {/* Order Button (Disabled) */}
              <button
                onClick={() => setShowOrderModal(true)}
                className="w-full py-4 bg-gray-200 text-gray-500 rounded-lg font-semibold flex items-center justify-center gap-2 cursor-not-allowed"
              >
                <ShoppingCart className="h-5 w-5" />
                Online Orders Will Be Available Soon
              </button>

              {/* Enquiry & WhatsApp */}
              <div className="grid grid-cols-2 gap-4">
                {config?.featureFlags.ENABLE_ENQUIRY && (
                  <button
                    onClick={() => setShowEnquiryModal(true)}
                    className="btn-primary flex items-center justify-center gap-2"
                  >
                    Enquire Now
                  </button>
                )}
                <button
                  onClick={handleWhatsApp}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors"
                >
                  <MessageCircle className="h-5 w-5" />
                  WhatsApp
                </button>
              </div>

              {/* Wishlist & Share */}
              <div className="flex gap-4">
                {config?.featureFlags.ENABLE_WISHLIST && (
                  <button
                    onClick={handleWishlistToggle}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border-2 font-medium transition-colors ${
                      inWishlist 
                        ? 'border-red-500 text-red-500 bg-red-50' 
                        : 'border-gray-300 text-gray-700 hover:border-primary-800'
                    }`}
                  >
                    <Heart className={`h-5 w-5 ${inWishlist ? 'fill-current' : ''}`} />
                    {inWishlist ? 'In Wishlist' : 'Add to Wishlist'}
                  </button>
                )}
                <button
                  onClick={() => setShowShareModal(true)}
                  className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-300 rounded-lg font-medium hover:border-primary-800 transition-colors"
                >
                  <Share2 className="h-5 w-5" />
                  Share
                </button>
              </div>
            </div>

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="pt-6 border-t">
                <h3 className="text-lg font-semibold mb-4">Specifications</h3>
                <dl className="grid grid-cols-2 gap-4">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="bg-gray-50 p-3 rounded-lg">
                      <dt className="text-sm text-gray-500">{key}</dt>
                      <dd className="font-medium text-gray-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        {product.description && (
          <div className="mt-12 bg-white rounded-xl shadow-sm p-8">
            <h2 className="text-2xl font-bold mb-4">Product Description</h2>
            <div className="prose max-w-none text-gray-600">
              {product.description.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </div>
        )}

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Image Zoom Modal */}
      {showZoom && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setShowZoom(false)}
        >
          <button 
            className="absolute top-4 right-4 text-white"
            onClick={() => setShowZoom(false)}
          >
            <span className="sr-only">Close</span>
            ✕
          </button>
          <Image
            src={product.images?.[selectedImage] || '/images/placeholder-product.jpg'}
            alt={product.name}
            width={800}
            height={800}
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}

      {/* Order Modal */}
      {showOrderModal && (
        <div className="modal-backdrop" onClick={() => setShowOrderModal(false)}>
          <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
            <div className="text-center">
              <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                Online Orders Coming Soon!
              </h3>
              <p className="text-gray-600 mb-6">
                We're working hard to bring you a seamless online shopping experience. 
                In the meantime, you can enquire about this product or contact us on WhatsApp.
              </p>
              <div className="flex gap-4">
                {config?.featureFlags.ENABLE_ENQUIRY && (
                  <button
                    onClick={() => { setShowOrderModal(false); setShowEnquiryModal(true); }}
                    className="flex-1 btn-primary"
                  >
                    Enquire Now
                  </button>
                )}
                <button
                  onClick={() => { setShowOrderModal(false); handleWhatsApp(); }}
                  className="flex-1 bg-green-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-600"
                >
                  WhatsApp
                </button>
              </div>
              <button
                onClick={() => setShowOrderModal(false)}
                className="block w-full mt-4 text-gray-500 hover:text-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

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
    </div>
  );
}
