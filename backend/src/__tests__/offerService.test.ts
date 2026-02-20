/**
 * Unit tests for the Offer Service.
 *
 * Uses vitest with mocked DynamoDB Document Client to test
 * business logic in isolation from AWS infrastructure.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the DynamoDB Document Client
const mockSend = vi.fn();
vi.mock('@aws-sdk/client-dynamodb', () => ({
  DynamoDBClient: vi.fn(() => ({})),
}));
vi.mock('@aws-sdk/lib-dynamodb', () => ({
  DynamoDBDocumentClient: {
    from: vi.fn(() => ({ send: mockSend })),
  },
  GetCommand: vi.fn((params) => ({ type: 'Get', ...params })),
  QueryCommand: vi.fn((params) => ({ type: 'Query', ...params })),
  ScanCommand: vi.fn((params) => ({ type: 'Scan', ...params })),
  PutCommand: vi.fn((params) => ({ type: 'Put', ...params })),
}));

import {
  getOfferById,
  listOffers,
  getOffersByCategory,
  getFeaturedOffers,
  searchOffers,
} from '../services/offerService';

const sampleOffer = {
  offerId: 'offer-001',
  title: '20% Off All Meals',
  description: 'Enjoy 20% off at participating restaurants',
  merchantName: 'Pizza Express',
  merchantLogo: '/logos/pizza-express.png',
  categorySlug: 'dining',
  categoryName: 'Dining',
  discountType: 'percentage',
  discountValue: '20%',
  redemptionUrl: 'https://example.com/redeem',
  terms: 'Valid Monday to Thursday. Cannot be combined with other offers.',
  validFrom: '2026-01-01T00:00:00Z',
  validUntil: '2026-12-31T23:59:59Z',
  isFeatured: true,
  isOnline: false,
  isInStore: true,
  tags: ['food', 'restaurant', 'dining'],
  popularity: 95,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-15T12:00:00Z',
};

describe('OfferService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getOfferById', () => {
    it('should return an offer when found', async () => {
      mockSend.mockResolvedValueOnce({ Item: sampleOffer });

      const result = await getOfferById('offer-001');

      expect(result).not.toBeNull();
      expect(result?.offerId).toBe('offer-001');
      expect(result?.title).toBe('20% Off All Meals');
      expect(result?.merchantName).toBe('Pizza Express');
    });

    it('should return null when offer is not found', async () => {
      mockSend.mockResolvedValueOnce({ Item: undefined });

      const result = await getOfferById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('listOffers', () => {
    it('should return paginated offers', async () => {
      mockSend.mockResolvedValueOnce({
        Items: [sampleOffer],
        Count: 1,
        LastEvaluatedKey: undefined,
      });

      const result = await listOffers(20);

      expect(result.items).toHaveLength(1);
      expect(result.count).toBe(1);
      expect(result.items[0].offerId).toBe('offer-001');
    });

    it('should handle empty results', async () => {
      mockSend.mockResolvedValueOnce({
        Items: [],
        Count: 0,
      });

      const result = await listOffers(20);

      expect(result.items).toHaveLength(0);
      expect(result.count).toBe(0);
    });
  });

  describe('getOffersByCategory', () => {
    it('should return offers filtered by category', async () => {
      mockSend.mockResolvedValueOnce({
        Items: [sampleOffer],
        Count: 1,
      });

      const result = await getOffersByCategory('dining', 20);

      expect(result.items).toHaveLength(1);
      expect(result.items[0].categorySlug).toBe('dining');
    });
  });

  describe('getFeaturedOffers', () => {
    it('should return featured offers', async () => {
      mockSend.mockResolvedValueOnce({
        Items: [sampleOffer],
      });

      const result = await getFeaturedOffers();

      expect(result).toHaveLength(1);
      expect(result[0].isFeatured).toBe(true);
    });
  });

  describe('searchOffers', () => {
    it('should search offers by keyword', async () => {
      mockSend.mockResolvedValueOnce({
        Items: [sampleOffer],
        Count: 1,
      });

      const result = await searchOffers('pizza');

      expect(result.items).toHaveLength(1);
      expect(result.count).toBe(1);
    });

    it('should return empty results for no matches', async () => {
      mockSend.mockResolvedValueOnce({
        Items: [],
        Count: 0,
      });

      const result = await searchOffers('nonexistent');

      expect(result.items).toHaveLength(0);
    });
  });
});
