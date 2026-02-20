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

export interface PaginatedResponse<T> {
  items: T[];
  count: number;
  lastEvaluatedKey?: Record<string, unknown>;
}

export interface Member {
  memberId: string;
  firstName: string;
  lastName: string;
  serviceType: string;
}

export interface AuthResponse {
  token: string;
  member: Member;
}
