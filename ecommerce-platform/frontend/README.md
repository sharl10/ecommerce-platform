# Frontend

React frontend for the E-Commerce Platform capstone project.

## Responsibilities
- Product browsing and search experience
- Category filtering, sorting, and pagination
- Customer authentication flows
- Shopping cart interface
- Admin dashboard for product management
- Frontend component testing with MSW API mocking

## Development
```bash
npm install
npm run dev
```

The frontend runs on `http://localhost:3000` by default.

## Build
```bash
npm run build
```

## Test
```bash
npm test
```

## Environment
- `VITE_API_BASE_URL`: overrides the backend API base URL

If `VITE_API_BASE_URL` is not provided, the app uses `http://localhost:5000`.

## Main Areas
- `src/pages/Home.jsx`: product listing, filters, and pagination
- `src/pages/Cart.jsx`: cart summary and quantity management
- `src/pages/Admin.jsx`: admin product CRUD and image upload
- `src/context/AuthContext.jsx`: auth state and token persistence
- `src/context/CartContext.jsx`: cart state and API actions
- `src/test/`: Vitest and MSW setup
