import Link from 'next/link';
import { Offer } from '@/types';

interface FeaturedBannerProps {
  offers: Offer[];
}

export default function FeaturedBanner({ offers }: FeaturedBannerProps) {
  if (offers.length === 0) return null;

  const topOffer = offers[0];

  return (
    <div className="bg-gradient-to-r from-bluelight-500 via-bluelight-600 to-bluelight-700 rounded-2xl p-8 text-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="relative z-10">
        <span className="inline-block bg-accent-gold text-bluelight-800 text-xs font-bold px-3 py-1 rounded-full mb-4">
          FEATURED OFFER
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold mb-2">{topOffer.title}</h2>
        <p className="text-blue-200 mb-1 text-sm">{topOffer.merchantName}</p>
        <p className="text-blue-100 text-sm max-w-xl mb-6">{topOffer.description}</p>

        <div className="flex items-center space-x-4">
          <Link
            href={`/offers/${topOffer.offerId}`}
            className="inline-block bg-white text-bluelight-600 px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-50 transition-colors"
          >
            View Offer
          </Link>
          <span className="text-3xl font-bold text-accent-gold">{topOffer.discountValue}</span>
        </div>
      </div>

      {/* Other featured offers */}
      {offers.length > 1 && (
        <div className="relative z-10 mt-6 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {offers.slice(1, 5).map((offer) => (
            <Link
              key={offer.offerId}
              href={`/offers/${offer.offerId}`}
              className="bg-white/10 rounded-lg p-3 hover:bg-white/15 transition-colors"
            >
              <p className="text-xs text-blue-200">{offer.merchantName}</p>
              <p className="text-sm font-semibold mt-0.5 line-clamp-1">{offer.title}</p>
              <p className="text-accent-gold font-bold text-sm mt-1">{offer.discountValue}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
