# Dream Earth - Admin Dashboard

A modern admin dashboard built with Next.js, Material-UI, Zustand, and NextAuth for managing users and products.

## Features

- **Authentication**: Secure login with NextAuth and DummyJSON API
- **Users Management**: List, search, pagination, and detailed user views
- **Products Management**: List, search, category filter, pagination, and detailed product views
- **Responsive Design**: Works on desktop and mobile devices
- **Performance Optimized**: Caching, memoization, and optimized API calls

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Material-UI (MUI)
- Zustand (State Management)
- NextAuth.js (Authentication)
- Axios (HTTP Client)

## Quick Start

### Prerequisites

- Node.js 18.x or higher
- npm or yarn

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd Dream-earth
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:

   ```env
   NEXTAUTH_SECRET=your-secret-key-here
   NEXTAUTH_URL=http://localhost:3000
   ```

   Generate a secret key:

   ```bash
   openssl rand -base64 32
   ```

4. **Run the development server**

   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

## Login Credentials

Use any valid DummyJSON test credentials:

- **Username**: `emilys`
- **Password**: `emilyspass`

Or visit [DummyJSON Users API](https://dummyjson.com/users) for more test credentials.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Project Structure

```
Dream-earth/
├── src/
│   ├── app/              # Next.js pages
│   ├── components/       # React components
│   ├── lib/             # API utilities
│   ├── store/           # Zustand stores
│   └── types/           # TypeScript types
├── public/              # Static assets
└── .env.local          # Environment variables
```

## Why Zustand?

Zustand was chosen for its simplicity, small bundle size (~1KB), built-in async support, and excellent TypeScript integration. Perfect for small to medium applications.

## Caching Strategy

The app uses in-memory caching with 5-minute expiry to:

- Reduce API calls
- Improve performance
- Provide instant data on navigation
- Better user experience

## API Endpoints

All data comes from [DummyJSON API](https://dummyjson.com/):

- `POST /auth/login` - Authentication
- `GET /users` - List users
- `GET /users/search` - Search users
- `GET /users/{id}` - User details
- `GET /products` - List products
- `GET /products/search` - Search products
- `GET /products/category/{category}` - Filter by category
- `GET /products/{id}` - Product details

## Environment Variables

| Variable          | Description             | Required         |
| ----------------- | ----------------------- | ---------------- |
| `NEXTAUTH_SECRET` | Secret key for NextAuth | Yes              |
| `NEXTAUTH_URL`    | Base URL of application | Yes (production) |

## Troubleshooting

**Login Issues**

- Ensure `.env.local` exists with `NEXTAUTH_SECRET`
- Clear browser localStorage if needed

**Build Errors**

- Delete `.next` folder: `rm -rf .next && npm run build`
- Reinstall dependencies: `npm install`

**Port Already in Use**

- Kill process: `lsof -ti:3000 | xargs kill -9`
- Or use different port: `PORT=3001 npm run dev`

## License

Created for assessment purposes.
