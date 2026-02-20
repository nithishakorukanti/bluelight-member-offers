'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Category } from '@/types';
import { getCategories } from '@/lib/api';

const categoryIcons: Record<string, string> = {
  dining: '🍽️',
  travel: '✈️',
  entertainment: '🎬',
  retail: '🛍️',
  health: '💪',
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories();
        setCategories(data.categories);
      } catch (error) {
        console.error('Failed to load categories:', error);
      } finally {
        setLoading(false);
      }
    }
    loadCategories();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bluelight-500" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Browse by Category</h1>
      <p className="text-gray-500 mb-8">
        Explore exclusive offers across all categories available to Blue Light Card members.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <Link key={category.slug} href={`/?category=${category.slug}`}>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md hover:border-bluelight-200 transition-all duration-200 cursor-pointer">
              <div className="text-4xl mb-4">
                {categoryIcons[category.slug] || '🏷️'}
              </div>
              <h2 className="text-lg font-semibold text-gray-900">{category.name}</h2>
              <p className="text-sm text-gray-500 mt-1">{category.description}</p>
              <p className="text-sm text-bluelight-500 font-medium mt-3">
                {category.offerCount} offers available
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
