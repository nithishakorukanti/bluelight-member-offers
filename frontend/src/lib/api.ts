/**
 * API client for the Blue Light Member Offers backend.
 *
 * Centralises all HTTP calls to the serverless API Gateway,
 * with automatic auth header injection and error handling.
 */

import axios, { AxiosInstance } from 'axios';
import { Offer, Category, PaginatedResponse, AuthResponse } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

const apiClient: AxiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Inject auth token if present
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('bluelight_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ========== Offers API ==========

export async function getOffers(limit = 20): Promise<PaginatedResponse<Offer>> {
  const { data } = await apiClient.get('/offers', { params: { limit } });
  return data;
}

export async function getOfferById(id: string): Promise<Offer> {
  const { data } = await apiClient.get(`/offers/${id}`);
  return data;
}

export async function searchOffers(query: string, limit = 20): Promise<PaginatedResponse<Offer>> {
  const { data } = await apiClient.get('/offers/search', { params: { q: query, limit } });
  return data;
}

export async function getOffersByCategory(
  slug: string,
  limit = 20
): Promise<PaginatedResponse<Offer>> {
  const { data } = await apiClient.get(`/offers/category/${slug}`, { params: { limit } });
  return data;
}

export async function getFeaturedOffers(): Promise<{ offers: Offer[]; count: number }> {
  const { data } = await apiClient.get('/offers/featured');
  return data;
}

// ========== Categories API ==========

export async function getCategories(): Promise<{ categories: Category[]; count: number }> {
  const { data } = await apiClient.get('/categories');
  return data;
}

export async function getCategoryBySlug(slug: string): Promise<Category> {
  const { data } = await apiClient.get(`/categories/${slug}`);
  return data;
}

// ========== Members API ==========

export async function verifyMember(cardNumber: string, email: string): Promise<AuthResponse> {
  const { data } = await apiClient.post('/members/verify', { cardNumber, email });
  return data;
}

export async function getSavedOffers(memberId: string): Promise<{ savedOffers: unknown[] }> {
  const { data } = await apiClient.get(`/members/${memberId}/saved`);
  return data;
}

export async function saveOffer(memberId: string, offerId: string): Promise<void> {
  await apiClient.post(`/members/${memberId}/saved`, { offerId });
}
