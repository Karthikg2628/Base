'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { configAPI } from '@/lib/api';
import { SiteConfig } from '@/types';

interface ConfigContextType {
  config: SiteConfig | null;
  isLoading: boolean;
  refreshConfig: () => Promise<void>;
}

const defaultConfig: SiteConfig = {
  siteName: 'SG Traders',
  announcementText: '🎉 Online orders launching soon! Stay tuned for exciting offers.',
  whatsappNumber: '+919876543210',
  whatsappTemplate: 'Hello SG Traders,\nI am interested in the product:\n{{product_name}}\n{{product_url}}\nPlease share more details.',
  shareTemplate: 'Check out this product from SG Traders:\n{{product_name}}\n{{product_url}}',
  banners: [],
  featureFlags: {
    ENABLE_LOGIN: true,
    ENABLE_WISHLIST: true,
    ENABLE_ENQUIRY: true,
    ENABLE_ORDERS: false,
    ENABLE_NOTIFY_ME: true,
    ENABLE_CALLBACK: true,
  },
};

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<SiteConfig | null>(defaultConfig);
  const [isLoading, setIsLoading] = useState(true);

  const fetchConfig = async () => {
    try {
      const response = await configAPI.get();
      setConfig(response.data);
    } catch (error) {
      console.error('Failed to fetch config:', error);
      setConfig(defaultConfig);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const refreshConfig = async () => {
    await fetchConfig();
  };

  return (
    <ConfigContext.Provider value={{ config, isLoading, refreshConfig }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (context === undefined) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
}
