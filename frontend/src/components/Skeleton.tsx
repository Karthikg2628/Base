'use client';

import React from 'react';

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="aspect-square skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-3 skeleton rounded w-1/3" />
        <div className="h-5 skeleton rounded w-3/4" />
        <div className="h-6 skeleton rounded w-1/2" />
        <div className="flex gap-2">
          <div className="h-10 skeleton rounded flex-1" />
          <div className="h-10 skeleton rounded w-12" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function BannerSkeleton() {
  return (
    <div className="aspect-[21/9] skeleton rounded-xl" />
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="aspect-square skeleton" />
      <div className="p-4">
        <div className="h-5 skeleton rounded w-2/3 mx-auto" />
      </div>
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-4">
        <div className="aspect-square skeleton rounded-xl" />
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square skeleton rounded-lg" />
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <div className="h-4 skeleton rounded w-1/4" />
        <div className="h-8 skeleton rounded w-3/4" />
        <div className="h-10 skeleton rounded w-1/3" />
        <div className="h-24 skeleton rounded" />
        <div className="h-12 skeleton rounded w-full" />
        <div className="h-12 skeleton rounded w-full" />
      </div>
    </div>
  );
}
