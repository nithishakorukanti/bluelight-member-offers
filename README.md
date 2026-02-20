# Blue Light Member Offers Platform

A serverless, full-stack member discount and offers platform built with Next.js, TypeScript, and AWS serverless technologies. Designed to deliver personalised offers to verified members of emergency services, NHS, and armed forces communities.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Next.js 14 Frontend                          │
│              (TypeScript + Tailwind CSS + SSR)                  │
├─────────────────────────────────────────────────────────────────┤
│                  Amazon API Gateway (REST)                      │
├──────────────────┬──────────────────┬───────────────────────────┤
│  Offers Lambda   │  Members Lambda  │  Categories Lambda        │
│  (Node.js 20)    │  (Node.js 20)    │  (Node.js 20)             │
├──────────────────┼──────────────────┼───────────────────────────┤
│              Amazon DynamoDB (Single-Table Design)              │
├─────────────────────────────────────────────────────────────────┤
│              AWS CDK (Infrastructure as Code)                   │
└─────────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14, TypeScript, Tailwind CSS, React 18, Axios |
| **Backend** | AWS Lambda (Node.js 20), API Gateway, TypeScript |
| **Database** | Amazon DynamoDB (single-table design) |
| **Infrastructure** | AWS CDK v2, CloudFormation |
| **CI/CD** | GitHub Actions |
| **Testing** | Jest, React Testing Library, Vitest |
| **Observability** | AWS CloudWatch, X-Ray tracing |

## Project Structure

```
bluelight-member-offers/
├── frontend/                       # Next.js 14 frontend application
│   ├── src/
│   │   ├── app/                    # App Router pages & layouts
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx            # Home / offers listing
│   │   │   ├── offers/
│   │   │   │   └── [id]/page.tsx   # Offer detail page
│   │   │   └── categories/
│   │   │       └── page.tsx        # Browse by category
│   │   ├── components/             # Reusable UI components
│   │   │   ├── Header.tsx
│   │   │   ├── OfferCard.tsx
│   │   │   ├── CategoryFilter.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   └── FeaturedBanner.tsx
│   │   ├── lib/                    # API client & utilities
│   │   │   └── api.ts
│   │   ├── types/                  # TypeScript interfaces
│   │   │   └── index.ts
│   │   └── __tests__/              # Frontend tests
│   │       └── OfferCard.test.tsx
│   ├── tailwind.config.ts
│   ├── next.config.js
│   ├── tsconfig.json
│   └── package.json
├── backend/                        # AWS Lambda serverless backend
│   ├── src/
│   │   ├── handlers/               # Lambda function handlers
│   │   │   ├── offers.ts
│   │   │   ├── members.ts
│   │   │   └── categories.ts
│   │   ├── services/               # Business logic layer
│   │   │   ├── offerService.ts
│   │   │   └── memberService.ts
│   │   ├── models/                 # DynamoDB data models
│   │   │   └── schema.ts
│   │   ├── middleware/             # Middleware (auth, validation)
│   │   │   └── auth.ts
│   │   └── __tests__/              # Backend tests
│   │       └── offerService.test.ts
│   ├── tsconfig.json
│   └── package.json
├── infra/                          # AWS CDK infrastructure
│   ├── lib/
│   │   └── bluelight-stack.ts      # CDK stack definition
│   ├── bin/
│   │   └── app.ts                  # CDK app entry point
│   ├── cdk.json
│   ├── tsconfig.json
│   └── package.json
├── .github/workflows/
│   └── ci-cd.yml                   # GitHub Actions pipeline
├── .gitignore
└── README.md
```

## Features

- **Personalised Offers**: Browse and search member-exclusive discounts from hundreds of retailers
- **Category Browsing**: Filter offers by category (Dining, Travel, Entertainment, Retail, Health & Wellness)
- **Offer Detail Pages**: Full offer details with redemption instructions and validity dates
- **Member Verification**: JWT-based authentication for verified Blue Light Card members
- **Serverless Architecture**: Zero-ops, auto-scaling backend with AWS Lambda
- **Infrastructure as Code**: Fully reproducible infrastructure using AWS CDK
- **Server-Side Rendering**: Next.js SSR for fast initial page loads and SEO

## Quick Start

### Prerequisites
- Node.js 20+
- AWS CLI configured with valid credentials
- AWS CDK CLI (`npm install -g aws-cdk`)

### Local Development

```bash
# Install all dependencies
cd frontend && npm install
cd ../backend && npm install
cd ../infra && npm install

# Run frontend locally
cd frontend
npm run dev
# Open http://localhost:3000

# Run backend tests
cd backend
npm test

# Run frontend tests
cd frontend
npm test
```

### Deploy to AWS

```bash
# Bootstrap CDK (first time only)
cd infra
cdk bootstrap

# Deploy the full stack
cdk deploy --all

# The output will show your API Gateway URL and CloudFront distribution
```

## API Endpoints

### Offers API
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/offers` | List all active offers with pagination |
| GET | `/api/offers/{id}` | Get offer details by ID |
| GET | `/api/offers/search?q={term}` | Search offers by keyword |
| GET | `/api/offers/category/{slug}` | Get offers by category |
| GET | `/api/offers/featured` | Get featured/promoted offers |

### Members API
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/members/verify` | Verify member eligibility |
| GET | `/api/members/{id}/saved` | Get member's saved offers |
| POST | `/api/members/{id}/saved` | Save an offer to favourites |

### Categories API
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List all offer categories |
| GET | `/api/categories/{slug}` | Get category with offer count |

## Testing

```bash
# Run all backend tests
cd backend && npm test

# Run all frontend tests
cd frontend && npm test

# Run with coverage
cd backend && npm run test:coverage
cd frontend && npm run test:coverage
```

## CI/CD Pipeline

The GitHub Actions pipeline automates:
1. **Lint**: ESLint and TypeScript type checking
2. **Test**: Unit and integration tests with coverage reporting
3. **Build**: Next.js production build and Lambda bundling
4. **Infrastructure**: CDK diff and deploy
5. **Deploy**: Update Lambda functions and invalidate CloudFront cache

## License

MIT
