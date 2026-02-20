'use client';

import { useState, useEffect } from 'react';
import { Offer, Category } from '@/types';
import { getOffers, getFeaturedOffers, getCategories, searchOffers } from '@/lib/api';
import OfferCard from '@/components/OfferCard';
import FeaturedBanner from '@/components/FeaturedBanner';
import CategoryFilter from '@/components/CategoryFilter';
import SearchBar from '@/components/SearchBar';

export default function HomePage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [featuredOffers, setFeaturedOffers] = useState<Offer[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [offersRes, featuredRes, categoriesRes] = await Promise.all([
          getOffers(),
          getFeaturedOffers(),
          getCategories(),
        ]);
        setOffers(offersRes.items);
        setFeaturedOffers(featuredRes.offers);
        setCategories(categoriesRes.categories);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      const result = await getOffers();
      setOffers(result.items);
      return;
    }
    const result = await searchOffers(query);
    setOffers(result.items);
  };

  const handleCategorySelect = (slug: string | null) => {
    setSelectedCategory(slug);
  };

  const filteredOffers = selectedCategory
    ? offers.filter((o) => o.categorySlug === selectedCategory)
    : offers;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bluelight-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Featured Offers Banner */}
      {featuredOffers.length > 0 && <FeaturedBanner offers={featuredOffers} />}

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
        <SearchBar onSearch={handleSearch} />
        <CategoryFilter
          categories={categories}
          selected={selectedCategory}
          onSelect={handleCategorySelect}
        />
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        {searchQuery && (
          <span>
            Showing results for &ldquo;<strong>{searchQuery}</strong>&rdquo; &mdash;{' '}
          </span>
        )}
        <span>{filteredOffers.length} offers found</span>
      </div>

      {/* Offers Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredOffers.map((offer) => (
          <OfferCard key={offer.offerId} offer={offer} />
        ))}
      </div>

      {filteredOffers.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg">No offers found</p>
          <p className="text-sm mt-2">Try adjusting your search or filter criteria</p>
        </div>
      )}
    </div>
  );
}
