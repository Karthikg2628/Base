'use client';

import React, { useState } from 'react';
import { X, Copy, Check, MessageCircle, Share2 } from 'lucide-react';
import { useConfig } from '@/context/ConfigContext';
import { Product } from '@/types';

interface ShareModalProps {
  product: Product;
  productUrl: string;
  onClose: () => void;
}

export default function ShareModal({ product, productUrl, onClose }: ShareModalProps) {
  const { config } = useConfig();
  const [copied, setCopied] = useState(false);

  const shareMessage = config?.shareTemplate
    ?.replace('{{product_name}}', product.name)
    .replace('{{product_url}}', productUrl) ||
    `Check out ${product.name} from SG Traders: ${productUrl}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(productUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleWhatsAppShare = () => {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: shareMessage,
          url: productUrl,
        });
      } catch (error) {
        console.error('Share failed:', error);
      }
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Share Product</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Product Preview */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
              {product.images?.[0] && (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div>
              <p className="font-medium text-gray-800">{product.name}</p>
              <p className="text-primary-800 font-semibold">₹{product.price.toLocaleString()}</p>
            </div>
          </div>

          {/* Share Options */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={handleWhatsAppShare}
              className="flex flex-col items-center gap-2 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
            >
              <MessageCircle className="h-8 w-8 text-green-600" />
              <span className="text-sm text-gray-700">WhatsApp</span>
            </button>

            {typeof navigator !== 'undefined' && navigator.share && (
              <button
                onClick={handleNativeShare}
                className="flex flex-col items-center gap-2 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <Share2 className="h-8 w-8 text-blue-600" />
                <span className="text-sm text-gray-700">Share</span>
              </button>
            )}

            <button
              onClick={handleCopyLink}
              className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {copied ? (
                <Check className="h-8 w-8 text-green-600" />
              ) : (
                <Copy className="h-8 w-8 text-gray-600" />
              )}
              <span className="text-sm text-gray-700">{copied ? 'Copied!' : 'Copy Link'}</span>
            </button>
          </div>

          {/* URL Display */}
          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
            <input
              type="text"
              value={productUrl}
              readOnly
              className="flex-1 bg-transparent text-sm text-gray-600 outline-none"
            />
            <button
              onClick={handleCopyLink}
              className="text-primary-800 hover:text-primary-900 text-sm font-medium"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
