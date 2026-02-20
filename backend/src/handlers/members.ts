/**
 * AWS Lambda handler for the Members API.
 *
 * Routes:
 *   POST /api/members/verify          → Verify member eligibility
 *   GET  /api/members/{id}/saved      → Get saved offers
 *   POST /api/members/{id}/saved      → Save an offer
 *   DELETE /api/members/{id}/saved/{o} → Remove a saved offer
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import * as memberService from '../services/memberService';
import { requireAuth, generateToken, UnauthorizedError } from '../middleware/auth';

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const { httpMethod, path, pathParameters } = event;

  try {
    // POST /api/members/verify
    if (httpMethod === 'POST' && path.endsWith('/verify')) {
      const body = JSON.parse(event.body || '{}');
      const { cardNumber, email } = body;

      if (!cardNumber || !email) {
        return response(400, { error: 'cardNumber and email are required' });
      }

      const result = await memberService.verifyMember(cardNumber, email);
      if (!result.isValid || !result.member) {
        return response(401, { error: 'Invalid card number or email' });
      }

      const token = generateToken({
        memberId: result.member.memberId,
        email: result.member.email,
        serviceType: result.member.serviceType,
        isVerified: result.member.isVerified,
      });

      return response(200, {
        token,
        member: {
          memberId: result.member.memberId,
          firstName: result.member.firstName,
          lastName: result.member.lastName,
          serviceType: result.member.serviceType,
        },
      });
    }

    // GET /api/members/{id}/saved
    if (httpMethod === 'GET' && path.endsWith('/saved')) {
      const auth = requireAuth(event);
      const memberId = pathParameters?.id;

      if (memberId !== auth.memberId) {
        return response(403, { error: 'Access denied' });
      }

      const savedOffers = await memberService.getSavedOffers(memberId);
      return response(200, { savedOffers, count: savedOffers.length });
    }

    // POST /api/members/{id}/saved
    if (httpMethod === 'POST' && path.endsWith('/saved')) {
      const auth = requireAuth(event);
      const memberId = pathParameters?.id;

      if (memberId !== auth.memberId) {
        return response(403, { error: 'Access denied' });
      }

      const body = JSON.parse(event.body || '{}');
      if (!body.offerId) {
        return response(400, { error: 'offerId is required' });
      }

      const savedOffer = await memberService.saveOffer(memberId, body.offerId);
      return response(201, savedOffer);
    }

    // DELETE /api/members/{id}/saved/{offerId}
    if (httpMethod === 'DELETE' && path.includes('/saved/')) {
      const auth = requireAuth(event);
      const memberId = pathParameters?.id;
      const offerId = path.split('/saved/')[1];

      if (memberId !== auth.memberId) {
        return response(403, { error: 'Access denied' });
      }

      await memberService.removeSavedOffer(memberId, offerId);
      return response(204, null);
    }

    return response(405, { error: 'Method not allowed' });
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return response(error.statusCode, { error: error.message });
    }
    console.error('Members handler error:', error);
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
      'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    },
    body: body ? JSON.stringify(body) : '',
  };
}
