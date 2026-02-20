#!/usr/bin/env node
/**
 * CDK App entry point for the Blue Light Member Offers Platform.
 *
 * Instantiates the main stack containing all serverless resources:
 * DynamoDB, Lambda functions, API Gateway, and CloudFront.
 */

import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { BluelightStack } from '../lib/bluelight-stack';

const app = new cdk.App();

new BluelightStack(app, 'BluelightMemberOffersStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'eu-west-2',
  },
  description: 'Blue Light Member Offers Platform - Serverless Full Stack Application',
});
