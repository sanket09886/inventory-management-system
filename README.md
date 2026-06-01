# StockPilot Inventory & Order Management

StockPilot is a full-stack inventory and order management system for maintaining a product catalogue, customer records, transactional orders, and current stock levels. It includes a FastAPI backend, a responsive React dashboard, PostgreSQL persistence, Alembic migrations, Docker development services, and deployment configuration for Render, Vercel, and Neon.

## Features

- Product CRUD with unique SKU, positive pricing, and non-negative stock validation
- Customer CRUD with unique, validated email addresses
- Atomic order creation with row locking, stock checks, inventory reduction, and rollback
- Order responses with customer, product, quantity, line price, total, and order date
- Dashboard metrics for product count, customer count, order count, and inventory value
- Responsive stock chart built with Recharts
- Interactive Swagger UI and ReDoc API documentation
- PostgreSQL migration and local Docker Compose workflow
- Pytest coverage for CRUD, uniqueness, invalid emails, stock validation, orders, and dashboard stats

## Architecture

```mermaid
flowchart LR
    Browser["React + Vite UI"] -->|Axios / REST| API["FastAPI API"]
    API --> Services["Service layer"]
    Services --> ORM["SQLAlchemy ORM"]
    ORM --> DB[("PostgreSQL")]
    Migrations["Alembic"] --> DB
```

The backend keeps HTTP routing, request validation, business rules, and persistence concerns separate. Order creation is handled in a database transaction and locks selected products before checking stock to prevent overselling under concurrent requests.

## Folder Structure

```text
inventory-management/
|-- backend/
|   |-- alembic/
|   |-- app/
|   |   |-- api/
|   |   |-- core/
|   |   |-- database/
|   |   |-- models/
|   |   |-- schemas/
|   |   `-- services/
|   |-- tests/
|   |-- Dockerfile
|   |-- alembic.ini
|   `-- requirements.txt
|-- frontend/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- layouts/
|   |   `-- pages/
|   |-- Dockerfile
|   |-- nginx.conf
|   |-- package.json
|   `-- vercel.json
|-- .env.example
|-- docker-compose.yml
|-- render.yaml
`-- README.md
```

## API Documentation

After starting the backend:

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- Health check: `http://localhost:8000/health`

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/products` | Create product |
| `GET` | `/api/v1/products` | List products |
| `GET` | `/api/v1/products/{id}` | Get product |
| `PUT` | `/api/v1/products/{id}` | Update product |
| `DELETE` | `/api/v1/products/{id}` | Delete product |
| `POST` | `/api/v1/customers` | Create customer |
| `GET` | `/api/v1/customers` | List customers |
| `GET` | `/api/v1/customers/{id}` | Get customer |
| `PUT` | `/api/v1/customers/{id}` | Update customer |
| `DELETE` | `/api/v1/customers/{id}` | Delete customer |
| `POST` | `/api/v1/orders` | Create transactional order |
| `GET` | `/api/v1/orders` | List orders |
| `GET` | `/api/v1/orders/{id}` | Get order details |
| `GET` | `/api/v1/dashboard/stats` | Get dashboard metrics |

Example order request:

```json
{
  "customer_id": 1,
  "items": [
    {
      "product_id": 1,
      "quantity": 2
    }
  ]
}
```

## Local Setup

### Prerequisites

- Python 3.12+
- Node.js 20+
- PostgreSQL 16+

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate # Windows PowerShell: .venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

## Docker Setup

Copy `.env.example` to `.env`, then run:

```bash
docker compose up --build
```

The UI runs at `http://localhost:5173`, the API at `http://localhost:8000`, and PostgreSQL on port `5432`. The `postgres_data` Docker volume persists database data.

## Environment Variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Backend | SQLAlchemy PostgreSQL URL, using the `postgresql+psycopg://` driver |
| `POSTGRES_USER` | Docker PostgreSQL | Local database user |
| `POSTGRES_PASSWORD` | Docker PostgreSQL | Local database password |
| `POSTGRES_DB` | Docker PostgreSQL | Local database name |
| `POSTGRES_HOST` | Reference | PostgreSQL host name |
| `POSTGRES_PORT` | Docker PostgreSQL | Local PostgreSQL port |
| `FRONTEND_URL` | Backend | Allowed CORS frontend origin |
| `BACKEND_URL` | Backend | Public backend URL reference |
| `VITE_API_URL` | Frontend build | Public API base URL ending in `/api/v1` |

Never commit production `.env` files or secrets.

## Testing

Backend tests use an isolated SQLite database for fast API-level verification:

```bash
cd backend
pytest
```

Build the frontend before deployment:

```bash
cd frontend
npm run build
```

## Deployment Guide

### Neon PostgreSQL

1. Create a Neon project and copy its pooled connection string.
2. Change the scheme to `postgresql+psycopg://` if Neon provides `postgresql://`.
3. Keep SSL query parameters supplied by Neon.

### Render Backend

The root `render.yaml` defines the backend Docker service.

1. Push the repository to GitHub.
2. In Render, create a Blueprint from the repository or create a Docker web service with root directory `backend`.
3. Set `DATABASE_URL` to the Neon URL.
4. Set `FRONTEND_URL` to the deployed Vercel origin, such as `https://stockpilot.vercel.app`.
5. Set `BACKEND_URL` to the Render origin.

The backend image starts with:

```bash
alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}
```

### Vercel Frontend

1. Import the GitHub repository into Vercel.
2. Set the root directory to `frontend`.
3. Use build command `npm run build`.
4. Use output directory `dist`.
5. Set `VITE_API_URL` to the deployed Render API URL ending in `/api/v1`.

The included `vercel.json` sends client-side routes to `index.html`.

## Production Notes

- Alembic migrations run before the backend server starts.
- CORS is restricted to `FRONTEND_URL`.
- Database secrets are provided only through environment variables.
- Product row locks protect order inventory updates from concurrent overselling.
- API errors return meaningful details and appropriate HTTP status codes.

## Future Improvements

- Authentication and role-based access control
- Search, pagination, and filtering for large catalogues
- Audit logs for inventory adjustments
- Low-stock alerts and reorder thresholds
- Order statuses, fulfilment workflows, and invoice exports
- PostgreSQL integration tests in CI alongside the fast SQLite suite

