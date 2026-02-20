/**
 * AWS Lambda handler for the Offers API.
 *
 * Routes:
 *   GET  /api/offers              → List all offers (paginated)
 *   GET  /api/offers/{id}         → Get offer by ID
 *   GET  /api/offers/search?q=    → Search offers
 *   GET  /api/offers/category/{s} → Get offers by category
 *   GET  /api/offers/featured     → Get featured offers
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import * as offerService from '../services/offerService';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const { httpMethod, path, pathParameters, queryStringParameters } = event;

  try {
    // GET /api/offers/featured
    if (httpMethod === 'GET' && path.endsWith('/featured')) {
      const offers = await offerService.getFeaturedOffers();
      return response(200, { offers, count: offers.length });
    }

    // GET /api/offers/search?q={term}
    if (httpMethod === 'GET' && path.endsWith('/search')) {
      const query = queryStringParameters?.q;
      if (!query) {
        return response(400, { error: 'Query parameter "q" is required' });
      }
      const limit = parseInt(queryStringParameters?.limit || '20', 10);
      const result = await offerService.searchOffers(query, limit);
      return response(200, result);
    }

    // GET /api/offers/category/{slug}
    if (httpMethod === 'GET' && path.includes('/category/')) {
      const slug = path.split('/category/')[1];
      if (!slug) {
        return response(400, { error: 'Category slug is required' });
      }
      const limit = parseInt(queryStringParameters?.limit || '20', 10);
      const result = await offerService.getOffersByCategory(slug, limit);
      return response(200, result);
    }

    // GET /api/offers/{id}
    if (httpMethod === 'GET' && pathParameters?.id) {
      const offer = await offerService.getOfferById(pathParameters.id);
      if (!offer) {
        return response(404, { error: 'Offer not found' });
      }
      return response(200, offer);
    }

    // GET /api/offers
    if (httpMethod === 'GET') {
      const limit = parseInt(queryStringParameters?.limit || '20', 10);
      const result = await offerService.listOffers(limit);
      return response(200, result);
    }

    return response(405, { error: 'Method not allowed' });
  } catch (error) {
    console.error('Offers handler error:', error);
    return response(500, { error: 'Internal server error' });
  }
};

function response(statusCode: number, body: unknown): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      'Access-Control-Allow-Methods': 'GET,OPTIONS',
    },
    body: JSON.stringify(body),
  };
}
