import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import OfferCard from '../components/OfferCard';
import { Offer } from '@/types';

// Mock next/link
jest.mock('next/link', () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
});

const mockOffer: Offer = {
  offerId: 'offer-001',
  title: '20% Off All Meals',
  description: 'Enjoy 20% off at participating restaurants nationwide',
  merchantName: 'Pizza Express',
  merchantLogo: '/logos/pizza-express.png',
  categorySlug: 'dining',
  categoryName: 'Dining',
  discountType: 'percentage',
  discountValue: '20%',
  redemptionUrl: 'https://example.com/redeem',
  terms: 'Valid Monday to Thursday',
  validFrom: '2026-01-01T00:00:00Z',
  validUntil: '2026-12-31T23:59:59Z',
  isFeatured: false,
  isOnline: true,
  isInStore: true,
  tags: ['food', 'restaurant'],
  popularity: 95,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-15T12:00:00Z',
};

describe('OfferCard', () => {
  it('renders the offer title', () => {
    render(<OfferCard offer={mockOffer} />);
    expect(screen.getByText('20% Off All Meals')).toBeInTheDocument();
  });

  it('renders the merchant name', () => {
    render(<OfferCard offer={mockOffer} />);
    expect(screen.getByText('Pizza Express')).toBeInTheDocument();
  });

  it('renders the discount value', () => {
    render(<OfferCard offer={mockOffer} />);
    expect(screen.getByText('20%')).toBeInTheDocument();
  });

  it('renders the category name', () => {
    render(<OfferCard offer={mockOffer} />);
    expect(screen.getByText('Dining')).toBeInTheDocument();
  });

  it('shows Online and In-store badges when applicable', () => {
    render(<OfferCard offer={mockOffer} />);
    expect(screen.getByText('Online')).toBeInTheDocument();
    expect(screen.getByText('In-store')).toBeInTheDocument();
  });

  it('shows FEATURED badge for featured offers', () => {
    const featuredOffer = { ...mockOffer, isFeatured: true };
    render(<OfferCard offer={featuredOffer} />);
    expect(screen.getByText('FEATURED')).toBeInTheDocument();
  });

  it('does not show FEATURED badge for non-featured offers', () => {
    render(<OfferCard offer={mockOffer} />);
    expect(screen.queryByText('FEATURED')).not.toBeInTheDocument();
  });

  it('links to the offer detail page', () => {
    render(<OfferCard offer={mockOffer} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/offers/offer-001');
  });
});
