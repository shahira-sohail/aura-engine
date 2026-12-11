# Aura Engine – Inventory Management API

A backend inventory management system built with Node.js, Express.js, and MongoDB. Aura Engine provides REST APIs for product management, inventory filtering, pagination, sorting, and category-based inventory analytics.

## Tech Stack

- **Runtime:** Node.js
- **Backend:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Validation:** Zod
- **Data Generation:** Faker.js
- **Security:** Helmet, CORS, Express Rate Limit

## Features

- Product creation and updating through REST APIs.
- Unique SKU validation.
- Inventory listing with pagination and sorting.
- Product name and SKU search.
- Category-based filtering.
- MongoDB aggregation-based inventory analytics.
- Input validation and business-rule enforcement.
- Duplicate SKU conflict handling.
- Database indexing for frequently queried fields.
- Bulk product seeding with Faker.js.

## Project Structure

```text
aura-engine/
├── config/
│   └── db.js
├── controllers/
│   ├── analyticsController.js
│   └── inventoryController.js
├── middleware/
│   └── validateRequest.js
├── models/
│   └── Product.js
├── routes/
│   ├── analyticsRoutes.js
│   └── inventoryRoutes.js
├── scripts/
│   ├── checkQueryPlans.js
│   ├── createIndexes.js
│   └── seedProducts.js
├── services/
│   └── analyticsService.js
├── validators/
│   └── productValidator.js
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB database

### 1. Clone the repository

```bash
git clone https://github.com/shahira-sohail/aura-engine.git
cd aura-engine
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
FRONTEND_URL=http://localhost:5173
```

Never commit your `.env` file or expose database credentials.

### 4. Start the server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The API runs at:

`http://localhost:5000`

## Database Setup

### Create database indexes

```bash
npm run indexes
```

The application uses indexes for:

- Unique SKU lookups.
- Category filtering.
- Product name lookups.
- Newest-first inventory listing using a compound `lastUpdated` and `_id` index.

### Seed products

```bash
npm run seed
```

The standalone Faker.js seeder generates 50,000 realistic product records in batches.

The seeder uses deterministic SKUs and upsert operations to avoid creating duplicate products when rerun.

## API Documentation

### Health Check

**GET** `/api/health`

Checks whether the API server is running.

### Inventory

**GET** `/api/inventory`

Retrieves inventory records with pagination, filtering, search, and sorting.

Supported query parameters:

| Parameter | Description | Default |
|---|---|---|
| `page` | Page number | `1` |
| `limit` | Records per page (maximum 100) | `50` |
| `search` | Search product name or SKU | Empty |
| `category` | Filter by category | None |
| `sort` | Sort field; prefix with `-` for descending order | `-lastUpdated` |

Example:

```http
GET /api/inventory?page=1&limit=10&category=Electronics&sort=-price
```

The response includes:

- `data`
- `totalRecords`
- `totalPages`
- `currentPage`
- `hasNextPage`

### Create Product

**POST** `/api/inventory`

Example request:

```json
{
  "productName": "Wireless Headphones",
  "sku": "AUR-NEW-001",
  "category": "Electronics",
  "price": 1500,
  "cost": 1000,
  "stockQuantity": 25,
  "reorderLevel": 5
}
```

### Update Product

**PUT** `/api/inventory/:id`

Updates an existing product using its MongoDB ObjectId.

Example:

```json
{
  "stockQuantity": 30
}
```

### Inventory Analytics

**GET** `/api/analytics`

Returns category-wise inventory analytics using MongoDB aggregation.

Metrics include:

- Total products.
- Total stock units.
- Inventory value.
- Cost value.
- Potential profit.
- Low-stock product count.

Inventory value is calculated as:

`price × stockQuantity`

Potential profit is an estimated value based on the difference between selling price and cost across current stock. It is not realized profit.

## Validation and Business Rules

- Product SKU must be unique.
- Product name, SKU, and category are required.
- Price and cost must be non-negative.
- Price must be greater than or equal to cost.
- Stock quantity and reorder level must be non-negative integers.
- Empty update requests are rejected.
- Invalid requests return HTTP 400 with validation details.
- Duplicate SKUs return HTTP 409.
- Missing products return HTTP 404.

## Performance and Query Diagnostics

The project includes a diagnostic script to inspect MongoDB query execution plans:

```bash
node scripts/checkQueryPlans.js
```

The script reports:

- Winning query plan.
- Index usage.
- Documents examined.
- Index keys examined.
- Query execution time.

A compound index on `lastUpdated` and `_id` was added and verified for newest-first inventory listing.

Further query optimization and systematic load testing remain part of performance verification.

## Security

- Environment variables are used for database configuration.
- Helmet provides HTTP security headers.
- CORS restricts permitted origins.
- Express Rate Limit limits API request frequency.
- Request body size is restricted.
- Zod validates incoming product data.

## Project Status

Backend API implementation includes product CRUD operations, inventory filtering, pagination, analytics, validation, and database indexing.

Performance optimization and final documentation review are ongoing.

## License

This project is available for educational and portfolio demonstration purposes.