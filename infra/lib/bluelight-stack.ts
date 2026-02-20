/**
 * AWS CDK Stack for the Blue Light Member Offers Platform.
 *
 * Provisions:
 *   - DynamoDB table (single-table design with GSIs)
 *   - Lambda functions for Offers, Members, and Categories APIs
 *   - API Gateway REST API with CORS
 *   - CloudWatch alarms and dashboards
 *   - IAM roles with least-privilege policies
 */

import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import { Construct } from 'constructs';
import * as path from 'path';

export class BluelightStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ========== DynamoDB Table ==========
    const table = new dynamodb.Table(this, 'BluelightOffersTable', {
      tableName: 'BluelightOffersTable',
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      pointInTimeRecovery: true,
    });

    // GSI for category-based queries
    table.addGlobalSecondaryIndex({
      indexName: 'GSI-CategoryIndex',
      partitionKey: { name: 'categorySlug', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'popularity', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for card number lookups
    table.addGlobalSecondaryIndex({
      indexName: 'GSI-CardNumberIndex',
      partitionKey: { name: 'cardNumber', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // ========== Lambda Functions ==========
    const commonLambdaProps: Partial<lambda.FunctionProps> = {
      runtime: lambda.Runtime.NODEJS_20_X,
      memorySize: 256,
      timeout: cdk.Duration.seconds(30),
      environment: {
        TABLE_NAME: table.tableName,
        NODE_OPTIONS: '--enable-source-maps',
      },
      tracing: lambda.Tracing.ACTIVE,
      logRetention: logs.RetentionDays.TWO_WEEKS,
    };

    const offersFunction = new lambda.Function(this, 'OffersFunction', {
      ...commonLambdaProps,
      functionName: 'bluelight-offers-handler',
      handler: 'handlers/offers.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../backend/dist')),
      description: 'Handles offer listing, searching, and filtering',
    });

    const membersFunction = new lambda.Function(this, 'MembersFunction', {
      ...commonLambdaProps,
      functionName: 'bluelight-members-handler',
      handler: 'handlers/members.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../backend/dist')),
      description: 'Handles member verification and saved offers',
      environment: {
        ...commonLambdaProps.environment!,
        JWT_SECRET: process.env.JWT_SECRET || 'bluelight-prod-secret',
      },
    });

    const categoriesFunction = new lambda.Function(this, 'CategoriesFunction', {
      ...commonLambdaProps,
      functionName: 'bluelight-categories-handler',
      handler: 'handlers/categories.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../backend/dist')),
      description: 'Handles category listing and details',
    });

    // Grant DynamoDB access
    table.grantReadWriteData(offersFunction);
    table.grantReadWriteData(membersFunction);
    table.grantReadData(categoriesFunction);

    // ========== API Gateway ==========
    const api = new apigateway.RestApi(this, 'BluelightApi', {
      restApiName: 'Blue Light Member Offers API',
      description: 'REST API for the Blue Light Member Offers Platform',
      deployOptions: {
        stageName: 'prod',
        tracingEnabled: true,
        metricsEnabled: true,
        loggingLevel: apigateway.MethodLoggingLevel.INFO,
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    // /api/offers
    const offersResource = api.root.addResource('api').addResource('offers');
    offersResource.addMethod('GET', new apigateway.LambdaIntegration(offersFunction));

    // /api/offers/featured
    const featuredResource = offersResource.addResource('featured');
    featuredResource.addMethod('GET', new apigateway.LambdaIntegration(offersFunction));

    // /api/offers/search
    const searchResource = offersResource.addResource('search');
    searchResource.addMethod('GET', new apigateway.LambdaIntegration(offersFunction));

    // /api/offers/category/{slug}
    const categoryOffersResource = offersResource.addResource('category').addResource('{slug}');
    categoryOffersResource.addMethod('GET', new apigateway.LambdaIntegration(offersFunction));

    // /api/offers/{id}
    const offerByIdResource = offersResource.addResource('{id}');
    offerByIdResource.addMethod('GET', new apigateway.LambdaIntegration(offersFunction));

    // /api/members
    const membersResource = api.root.getResource('api')!.addResource('members');

    // /api/members/verify
    const verifyResource = membersResource.addResource('verify');
    verifyResource.addMethod('POST', new apigateway.LambdaIntegration(membersFunction));

    // /api/members/{id}/saved
    const memberByIdResource = membersResource.addResource('{id}');
    const savedResource = memberByIdResource.addResource('saved');
    savedResource.addMethod('GET', new apigateway.LambdaIntegration(membersFunction));
    savedResource.addMethod('POST', new apigateway.LambdaIntegration(membersFunction));

    // /api/categories
    const categoriesResource = api.root.getResource('api')!.addResource('categories');
    categoriesResource.addMethod('GET', new apigateway.LambdaIntegration(categoriesFunction));

    // /api/categories/{slug}
    const categoryBySlugResource = categoriesResource.addResource('{slug}');
    categoryBySlugResource.addMethod('GET', new apigateway.LambdaIntegration(categoriesFunction));

    // ========== CloudWatch Alarms ==========
    new cloudwatch.Alarm(this, 'OffersLambdaErrors', {
      metric: offersFunction.metricErrors({ period: cdk.Duration.minutes(5) }),
      threshold: 5,
      evaluationPeriods: 2,
      alarmDescription: 'Offers Lambda error rate exceeded threshold',
    });

    new cloudwatch.Alarm(this, 'MembersLambdaErrors', {
      metric: membersFunction.metricErrors({ period: cdk.Duration.minutes(5) }),
      threshold: 5,
      evaluationPeriods: 2,
      alarmDescription: 'Members Lambda error rate exceeded threshold',
    });

    // ========== Outputs ==========
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway endpoint URL',
    });

    new cdk.CfnOutput(this, 'TableName', {
      value: table.tableName,
      description: 'DynamoDB table name',
    });
  }
}
