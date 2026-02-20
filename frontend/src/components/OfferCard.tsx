import Link from 'next/link';
import { Offer } from '@/types';
import clsx from 'clsx';

interface OfferCardProps {
  offer: Offer;
}

export default function OfferCard({ offer }: OfferCardProps) {
  const isExpiringSoon = () => {
    const daysLeft = Math.ceil(
      (new Date(offer.validUntil).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    return daysLeft <= 7 && daysLeft > 0;
  };

  return (
    <Link href={`/offers/${offer.offerId}`}>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-bluelight-200 transition-all duration-200 overflow-hidden group cursor-pointer h-full flex flex-col">
        {/* Discount Badge */}
        <div className="relative bg-gradient-to-r from-bluelight-500 to-bluelight-600 px-4 py-3">
          <span className="text-2xl font-bold text-white">{offer.discountValue}</span>
          <span className="ml-2 text-sm text-blue-200 uppercase">{offer.discountType}</span>
          {offer.isFeatured && (
            <span className="absolute top-2 right-2 bg-accent-gold text-bluelight-800 text-[0.65rem] font-bold px-2 py-0.5 rounded-full">
              FEATURED
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
            {offer.merchantName}
          </p>
          <h3 className="mt-1 text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-bluelight-500 transition-colors">
            {offer.title}
          </h3>
          <p className="mt-2 text-xs text-gray-500 line-clamp-2 flex-1">{offer.description}</p>

          {/* Footer */}
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
            <span
              className={clsx(
                'text-[0.65rem] font-medium px-2 py-0.5 rounded-full',
                offer.categorySlug === 'dining' && 'bg-orange-100 text-orange-700',
                offer.categorySlug === 'travel' && 'bg-sky-100 text-sky-700',
                offer.categorySlug === 'entertainment' && 'bg-purple-100 text-purple-700',
                offer.categorySlug === 'retail' && 'bg-green-100 text-green-700',
                offer.categorySlug === 'health' && 'bg-pink-100 text-pink-700'
              )}
            >
              {offer.categoryName}
            </span>
            <div className="flex items-center space-x-2 text-[0.65rem] text-gray-400">
              {offer.isOnline && <span>Online</span>}
              {offer.isInStore && <span>In-store</span>}
              {isExpiringSoon() && (
                <span className="text-red-500 font-medium">Ending soon</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
