'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Offer } from '@/types';
import { getOfferById } from '@/lib/api';

export default function OfferDetailPage() {
  const params = useParams();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOffer() {
      try {
        const data = await getOfferById(params.id as string);
        setOffer(data);
      } catch (error) {
        console.error('Failed to load offer:', error);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) loadOffer();
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bluelight-500" />
      </div>
    );
  }

  if (!offer) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-semibold text-gray-900">Offer not found</h2>
        <Link href="/" className="text-bluelight-500 hover:underline mt-2 inline-block">
          Back to offers
        </Link>
      </div>
    );
  }

  const validUntil = new Date(offer.validUntil).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="max-w-3xl mx-auto">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-bluelight-500">
          Offers
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900">{offer.title}</span>
      </nav>

      {/* Offer Header */}
      <div className="bg-gradient-to-r from-bluelight-500 to-bluelight-600 rounded-2xl p-8 text-white mb-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-blue-200 text-sm font-medium">{offer.merchantName}</p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">{offer.title}</h1>
          </div>
          <div className="text-right">
            <span className="text-4xl font-bold text-accent-gold">{offer.discountValue}</span>
            <p className="text-blue-200 text-xs uppercase mt-1">{offer.discountType}</p>
          </div>
        </div>
      </div>

      {/* Offer Details */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
        <div>
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">About this offer</h2>
          <p className="mt-2 text-gray-600">{offer.description}</p>
        </div>

        {offer.redemptionCode && (
          <div>
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Discount Code</h2>
            <div className="mt-2 inline-block bg-gray-100 border-2 border-dashed border-gray-300 px-6 py-3 rounded-lg">
              <span className="text-xl font-mono font-bold text-bluelight-500">
                {offer.redemptionCode}
              </span>
            </div>
          </div>
        )}

        <div>
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Availability</h2>
          <div className="mt-2 flex gap-2">
            {offer.isOnline && (
              <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                Online
              </span>
            )}
            {offer.isInStore && (
              <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                In-store
              </span>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Valid until</h2>
          <p className="mt-2 text-gray-600">{validUntil}</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Terms & Conditions</h2>
          <p className="mt-2 text-gray-500 text-sm">{offer.terms}</p>
        </div>

        {/* CTA */}
        <div className="pt-4 border-t border-gray-100">
          <a
            href={offer.redemptionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-bluelight-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-bluelight-600 transition-colors"
          >
            Redeem Offer
          </a>
        </div>
      </div>
    </div>
  );
}
