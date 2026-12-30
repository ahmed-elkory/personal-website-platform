# MyPortfolio Frontend

The frontend application for MyPortfolio, built with Next.js. It provides the public portfolio website and a protected administration interface.

## Technology

- Next.js 16.4.6
- React 19.2.8
- TypeScript
- Tailwind CSS 4

## Application Areas

### Public Website

- English and Arabic language support
- Right-to-left layout support for Arabic
- Responsive portfolio pages
- Public profile information
- Experience and project content
- Public contact information
- Visitor message submission
- Light and dark themes

### Admin Interface

- Protected administration routes
- Session-based authentication
- Dashboard
- Profile management
- Experience management
- Project management
- Contact information management
- Visitor message inbox

The dashboard derives its portfolio statistics from the existing profile, project, and experience APIs. It does not use a dedicated dashboard aggregation endpoint.

The contact card currently provides navigation and does not display a live unread-message count or activity summary.

## API Integration

The frontend uses the relative `/api` path as its API boundary.

### Local Development

During development, Next.js rewrites `/api` requests to the Spring Boot backend.

Configure the backend URL through `BACKEND_API_URL`.

Example:

```env
BACKEND_API_URL=http://localhost:8080
```

The example environment file is provided as `.env.example`.

Create your local environment file:

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS or Linux:

```bash
cp .env.example .env.local
```

Update the backend URL if your Spring Boot application runs on a different address.

### Environment Variables

| Variable | Purpose |
|---|---|
| `BACKEND_API_URL` | Backend URL used by server-side Next.js code and the development API rewrite |
| `NEXT_PUBLIC_API_URL` | Optional browser-side API URL; currently not required by the application |

Do not commit `.env.local` or other environment-specific configuration files.

### Production Integration

In production, the deployment's reverse proxy must route `/api` requests to the Spring Boot backend.

Production reverse-proxy routing, HTTPS configuration, and deployment behavior have not yet been implemented or verified.

Authentication uses server-side sessions and CSRF protection. Backend authorization is the security boundary; frontend route protection alone is not sufficient to secure administrator resources.

## Development

### Prerequisites

- Node.js
- npm
- A configured and running Spring Boot backend for API-backed functionality

### Install Dependencies

From the frontend directory:

```bash
npm install
```

### Start the Development Server

```bash
npm run dev
```

The development server runs at:

```text
http://localhost:3000
```

## Validation

Run the available frontend checks from this directory.

### Tests

```bash
npm test
```

### Lint

```bash
npm run lint
```

### TypeScript

```bash
npx tsc --noEmit
```

### Production Build

```bash
npm run build
```

## Project Structure

The frontend is organized around Next.js application routes, reusable components, API integration, internationalization, and shared utilities.

Main directories include:

- `app/` — application routes and layouts
- `components/` — reusable UI components
- `lib/` — API integration, internationalization, and utilities
- `public/` — static assets

## Project Status

Implemented functionality includes:

- Public website and API integration
- English and Arabic localization
- Responsive layouts and themes
- Administrator authentication integration
- Admin profile, experience, project, and contact management
- Visitor-message inbox integration

Production reverse-proxy configuration, HTTPS, deployment, and production validation remain part of Release & Deployment Readiness.
