/**
 * Member Service — business logic for member verification and saved offers.
 */

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  DeleteCommand,
} from '@aws-sdk/lib-dynamodb';
import { Member, SavedOffer, Keys, TABLE_NAME } from '../models/schema';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client, {
  marshallOptions: { removeUndefinedValues: true },
});

export async function getMemberById(memberId: string): Promise<Member | null> {
  const result = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: Keys.member(memberId),
    })
  );

  if (!result.Item) return null;

  return {
    memberId: result.Item.memberId as string,
    email: result.Item.email as string,
    firstName: result.Item.firstName as string,
    lastName: result.Item.lastName as string,
    cardNumber: result.Item.cardNumber as string,
    serviceType: result.Item.serviceType as Member['serviceType'],
    isVerified: result.Item.isVerified as boolean,
    savedOfferIds: result.Item.savedOfferIds as string[],
    createdAt: result.Item.createdAt as string,
  };
}

export async function saveOffer(memberId: string, offerId: string): Promise<SavedOffer> {
  const savedOffer: SavedOffer = {
    memberId,
    offerId,
    savedAt: new Date().toISOString(),
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        ...Keys.memberSavedOffer(memberId, offerId),
        ...savedOffer,
      },
    })
  );

  return savedOffer;
}

export async function removeSavedOffer(memberId: string, offerId: string): Promise<void> {
  await docClient.send(
    new DeleteCommand({
      TableName: TABLE_NAME,
      Key: Keys.memberSavedOffer(memberId, offerId),
    })
  );
}

export async function getSavedOffers(memberId: string): Promise<SavedOffer[]> {
  const result = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'PK = :pk AND begins_with(SK, :skPrefix)',
      ExpressionAttributeValues: {
        ':pk': `MEMBER#${memberId}`,
        ':skPrefix': 'SAVED#OFFER#',
      },
    })
  );

  return (result.Items || []).map((item) => ({
    memberId: item.memberId as string,
    offerId: item.offerId as string,
    savedAt: item.savedAt as string,
  }));
}

export async function verifyMember(
  cardNumber: string,
  email: string
): Promise<{ isValid: boolean; member?: Member }> {
  // In production, this would call an external verification service.
  // For the POC, we validate format and check the database.
  const cardPattern = /^BLC-\d{8}$/;
  if (!cardPattern.test(cardNumber)) {
    return { isValid: false };
  }

  // Query by card number (would use a GSI in production)
  const result = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'GSI-CardNumberIndex',
      KeyConditionExpression: 'cardNumber = :card',
      ExpressionAttributeValues: {
        ':card': cardNumber,
      },
    })
  );

  if (!result.Items || result.Items.length === 0) {
    return { isValid: false };
  }

  const member = result.Items[0] as unknown as Member;
  if (member.email !== email) {
    return { isValid: false };
  }

  return { isValid: true, member };
}
