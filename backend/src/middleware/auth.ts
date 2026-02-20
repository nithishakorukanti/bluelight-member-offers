/**
 * JWT authentication middleware for Lambda handlers.
 *
 * Verifies the Bearer token from the Authorization header,
 * extracts the member identity, and attaches it to the event context.
 */

import { APIGatewayProxyEvent } from 'aws-lambda';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'bluelight-dev-secret';

export interface AuthContext {
  memberId: string;
  email: string;
  serviceType: string;
  isVerified: boolean;
}

export function extractAuthContext(event: APIGatewayProxyEvent): AuthContext | null {
  const authHeader = event.headers?.Authorization || event.headers?.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthContext;
    return {
      memberId: decoded.memberId,
      email: decoded.email,
      serviceType: decoded.serviceType,
      isVerified: decoded.isVerified,
    };
  } catch {
    return null;
  }
}

export function generateToken(payload: AuthContext): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
}

export function requireAuth(event: APIGatewayProxyEvent): AuthContext {
  const context = extractAuthContext(event);
  if (!context) {
    throw new UnauthorizedError('Valid authentication token required');
  }
  if (!context.isVerified) {
    throw new UnauthorizedError('Member verification required');
  }
  return context;
}

export class UnauthorizedError extends Error {
  public readonly statusCode = 401;
  constructor(message: string) {
    super(message);
    this.name = 'UnauthorizedError';
  }
}
