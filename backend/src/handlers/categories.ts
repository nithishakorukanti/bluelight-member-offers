/**
 * AWS Lambda handler for the Categories API.
 *
 * Routes:
 *   GET /api/categories         → List all categories
 *   GET /api/categories/{slug}  → Get category by slug with offer count
 */

import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  ScanCommand,
  QueryCommand,
} from '@aws-sdk/lib-dynamodb';
import { Category, Keys, TABLE_NAME } from '../models/schema';

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const { httpMethod, pathParameters } = event;

  try {
    // GET /api/categories/{slug}
    if (httpMethod === 'GET' && pathParameters?.slug) {
      const result = await docClient.send(
        new GetCommand({
          TableName: TABLE_NAME,
          Key: Keys.category(pathParameters.slug),
        })
      );

      if (!result.Item) {
        return response(404, { error: 'Category not found' });
      }

      // Get offer count for this category
      const offersResult = await docClient.send(
        new QueryCommand({
          TableName: TABLE_NAME,
          KeyConditionExpression: 'PK = :pk AND begins_with(SK, :skPrefix)',
          ExpressionAttributeValues: {
            ':pk': `CATEGORY#${pathParameters.slug}`,
            ':skPrefix': 'OFFER#',
          },
          Select: 'COUNT',
        })
      );

      const category: Category = {
        slug: result.Item.slug as string,
        name: result.Item.name as string,
        description: result.Item.description as string,
        iconName: result.Item.iconName as string,
        offerCount: offersResult.Count || 0,
        displayOrder: result.Item.displayOrder as number,
      };

      return response(200, category);
    }

    // GET /api/categories
    if (httpMethod === 'GET') {
      const result = await docClient.send(
        new ScanCommand({
          TableName: TABLE_NAME,
          FilterExpression: 'begins_with(PK, :prefix) AND SK = :sk',
          ExpressionAttributeValues: {
            ':prefix': 'CATEGORY#',
            ':sk': 'METADATA',
          },
        })
      );

      const categories = (result.Items || [])
        .map((item) => ({
          slug: item.slug as string,
          name: item.name as string,
          description: item.description as string,
          iconName: item.iconName as string,
          offerCount: item.offerCount as number,
          displayOrder: item.displayOrder as number,
        }))
        .sort((a, b) => a.displayOrder - b.displayOrder);

      return response(200, { categories, count: categories.length });
    }

    return response(405, { error: 'Method not allowed' });
  } catch (error) {
    console.error('Categories handler error:', error);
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
