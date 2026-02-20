/**
 * DynamoDB single-table design schema for the Blue Light Member Offers Platform.
 *
 * Single-table pattern enables efficient access patterns with minimal
 * read capacity usage across offers, categories, and member data.
 *
 * Table: BluelightOffersTable
 * PK (Partition Key) | SK (Sort Key) pattern:
 *   OFFER#{offerId}     | METADATA              → Offer details
 *   CATEGORY#{slug}     | METADATA              → Category details
 *   CATEGORY#{slug}     | OFFER#{offerId}       → Offers within a category (GSI)
 *   MEMBER#{memberId}   | SAVED#OFFER#{offerId} → Member saved offers
 *   FEATURED            | OFFER#{offerId}       → Featured offers list
 */

export interface Offer {
  offerId: string;
  title: string;
  description: string;
  merchantName: string;
  merchantLogo: string;
  categorySlug: string;
  categoryName: string;
  discountType: 'percentage' | 'fixed' | 'bogo' | 'freebie';
  discountValue: string;
  originalPrice?: number;
  discountedPrice?: number;
  redemptionUrl: string;
  redemptionCode?: string;
  terms: string;
  validFrom: string;
  validUntil: string;
  isFeatured: boolean;
  isOnline: boolean;
  isInStore: boolean;
  tags: string[];
  popularity: number;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  iconName: string;
  offerCount: number;
  displayOrder: number;
}

export interface Member {
  memberId: string;
  email: string;
  firstName: string;
  lastName: string;
  cardNumber: string;
  serviceType: 'NHS' | 'Police' | 'Fire' | 'Ambulance' | 'Armed Forces' | 'RNLI' | 'Search & Rescue';
  isVerified: boolean;
  savedOfferIds: string[];
  createdAt: string;
}

export interface SavedOffer {
  memberId: string;
  offerId: string;
  savedAt: string;
}

// DynamoDB key patterns
export const Keys = {
  offer: (offerId: string) => ({
    PK: `OFFER#${offerId}`,
    SK: 'METADATA',
  }),
  category: (slug: string) => ({
    PK: `CATEGORY#${slug}`,
    SK: 'METADATA',
  }),
  categoryOffer: (slug: string, offerId: string) => ({
    PK: `CATEGORY#${slug}`,
    SK: `OFFER#${offerId}`,
  }),
  member: (memberId: string) => ({
    PK: `MEMBER#${memberId}`,
    SK: 'METADATA',
  }),
  memberSavedOffer: (memberId: string, offerId: string) => ({
    PK: `MEMBER#${memberId}`,
    SK: `SAVED#OFFER#${offerId}`,
  }),
  featured: (offerId: string) => ({
    PK: 'FEATURED',
    SK: `OFFER#${offerId}`,
  }),
};

// GSI for querying offers by category
export const GSI_CATEGORY_INDEX = 'GSI-CategoryIndex';

// Table name from environment
export const TABLE_NAME = process.env.TABLE_NAME || 'BluelightOffersTable';
