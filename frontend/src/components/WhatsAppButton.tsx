'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useConfig } from '@/context/ConfigContext';

export default function WhatsAppButton() {
  const { config } = useConfig();

  const handleClick = () => {
    const message = 'Hello SG Traders, I would like to know more about your products.';
    const whatsappUrl = `https://wa.me/${config?.whatsappNumber?.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <button
      onClick={handleClick}
      className="whatsapp-btn"
      aria-label="Contact on WhatsApp"
    >
      <MessageCircle className="h-6 w-6" />
    </button>
  );
}
