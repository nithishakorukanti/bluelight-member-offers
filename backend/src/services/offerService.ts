/**
 * Offer Service — business logic layer for managing member offers.
 *
 * Encapsulates DynamoDB operations behind a clean service interface.
 * Handles querying, searching, filtering, and pagination of offers.
 */

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  QueryCommand,
  ScanCommand,
  PutCommand,
} from '@aws-sdk/lib-dynamodb';
import { Offer, Keys, TABLE_NAME, GSI_CATEGORY_INDEX } from '../models/schema';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: { removeUndefinedValues: true },
});

export interface PaginatedResult<T> {
  items: T[];
  count: number;
  lastEvaluatedKey?: Record<string, unknown>;
}

export async function getOfferById(offerId: string): Promise<Offer | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: Keys.offer(offerId),
    })
  );

  if (!result.Item) return null;
  return mapToOffer(result.Item);
}

export async function listOffers(
  limit: number = 20,
  lastKey?: Record<string, unknown>
): Promise<PaginatedResult<Offer>> {
  const result = await docClient.send(
    new ScanCommand({
      TableName: TABLE_NAME,
      FilterExpression: 'begins_with(PK, :prefix) AND SK = :sk',
      ExpressionAttributeValues: {
        ':prefix': 'OFFER#',
        ':sk': 'METADATA',
      },
      Limit: limit,
      ExclusiveStartKey: lastKey,
    })
  );

  return {
    items: (result.Items || []).map(mapToOffer),
    count: result.Count || 0,
    lastEvaluatedKey: result.LastEvaluatedKey,
  };
}

export async function getOffersByCategory(
  categorySlug: string,
  limit: number = 20,
  lastKey?: Record<string, unknown>
): Promise<PaginatedResult<Offer>> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :skPrefix)',
      ExpressionAttributeValues: {
        ':pk': `CATEGORY#${categorySlug}`,
        ':skPrefix': 'OFFER#',
      },
      Limit: limit,
      ExclusiveStartKey: lastKey,
    })
  );

  return {
    items: (result.Items || []).map(mapToOffer),
    count: result.Count || 0,
    lastEvaluatedKey: result.LastEvaluatedKey,
  };
}

export async function getFeaturedOffers(): Promise<Offer[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :pk',
      ExpressionAttributeValues: {
        ':pk': 'FEATURED',
      },
    })
  );

  return (result.Items || []).map(mapToOffer);
}

export async function searchOffers(
  query: string,
  limit: number = 20
): Promise<PaginatedResult<Offer>> {
  const lowerQuery = query.toLowerCase();

  const result = await docClient.send(
    new ScanCommand({
      TableName: TABLE_NAME,
      FilterExpression:
        'begins_with(PK, :prefix) AND SK = :sk AND (' +
        'contains(searchTitle, :q) OR contains(searchMerchant, :q) OR contains(searchTags, :q))',
      ExpressionAttributeValues: {
        ':prefix': 'OFFER#',
        ':sk': 'METADATA',
        ':q': lowerQuery,
      },
      Limit: limit,
    })
  );

  return {
    items: (result.Items || []).map(mapToOffer),
    count: result.Count || 0,
    lastEvaluatedKey: result.LastEvaluatedKey,
  };
}

export async function createOffer(offer: Offer): Promise<Offer> {
  const item = {
    ...Keys.offer(offer.offerId),
    ...offer,
    searchTitle: offer.title.toLowerCase(),
    searchMerchant: offer.merchantName.toLowerCase(),
    searchTags: offer.tags.join(' ').toLowerCase(),
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: item,
    })
  );

  // Also add to category index
  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        ...Keys.categoryOffer(offer.categorySlug, offer.offerId),
        ...offer,
      },
    })
  );

  // If featured, add to featured partition
  if (offer.isFeatured) {
    await docClient.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          ...Keys.featured(offer.offerId),
          ...offer,
        },
      })
    );
  }

  return offer;
}

function mapToOffer(item: Record<string, unknown>): Offer {
  return {
    offerId: item.offerId as string,
    title: item.title as string,
    description: item.description as string,
    merchantName: item.merchantName as string,
    merchantLogo: item.merchantLogo as string,
    categorySlug: item.categorySlug as string,
    categoryName: item.categoryName as string,
    discountType: item.discountType as Offer['discountType'],
    discountValue: item.discountValue as string,
    originalPrice: item.originalPrice as number | undefined,
    discountedPrice: item.discountedPrice as number | undefined,
    redemptionUrl: item.redemptionUrl as string,
    redemptionCode: item.redemptionCode as string | undefined,
    terms: item.terms as string,
    validFrom: item.validFrom as string,
    validUntil: item.validUntil as string,
    isFeatured: item.isFeatured as boolean,
    isOnline: item.isOnline as boolean,
    isInStore: item.isInStore as boolean,
    tags: item.tags as string[],
    popularity: item.popularity as number,
    createdAt: item.createdAt as string,
    updatedAt: item.updatedAt as string,
  };
}
