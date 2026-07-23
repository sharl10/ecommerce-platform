# E-Commerce Platform Capstone

Full-stack e-commerce platform built with React, Express, JWT authentication, cart management, admin product management, testing, and Dockerized delivery.

## Features
- Customer and admin authentication
- Role-based admin protection
- Product search, filtering, sorting, and pagination
- Shopping cart add, update, remove, and clear flows
- Admin inventory dashboard with product CRUD
- Product image uploads
- Frontend integration with real APIs and error handling
- Backend unit and integration tests
- Frontend component tests with MSW API mocking
- Dockerfiles for frontend and backend plus root `docker-compose.yml`

## Stack
- Frontend: React 19, Vite, React Router, Axios, Vitest, React Testing Library, MSW
- Backend: Node.js, Express 5, JWT, Bcrypt, Multer, Jest, Supertest, MySQL2
- Infra: Docker, Docker Compose, Nginx, MySQL 8.4

## Run
```bash
docker compose up --build
```

Manual development:

```bash
cd backend && npm install && npm start
cd frontend && npm install && npm run dev
```

## Project URLs
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`
- Backend Health: `http://localhost:5000/health`
- API Metadata: `http://localhost:5000/api/meta`

## Test Accounts
- Admin: `admin@example.com` / `Admin123!`
- Customer: `customer@example.com` / `Customer123!`

## Testing
```bash
cd backend && npm test
cd frontend && npm test
cd frontend && npm run build
```

## Notes
- Local development uses a file-backed store by default.
- Docker Compose wires the backend to MySQL automatically.
- Uploaded images are served from the backend `/uploads` path.
- GitHub publishing still requires a manual authenticated push by the repository owner.
