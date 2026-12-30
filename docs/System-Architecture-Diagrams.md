# MyPortfolio — System Architecture Diagrams

## 1. High-Level System Architecture

```
┌────────────────────────────────┐
│             Browser            │
│        Recruiter / Admin       │
└───────────────┬────────────────┘
                │ HTTPS (production)
                ▼
┌────────────────────────────────┐
│        Next.js Application     │
│  ┌────────────┐ ┌────────────┐ │
│  │   Public   │ │   Admin    │ │
│  │    Area    │ │    Area    │ │
│  └────────────┘ └────────────┘ │
└───────────────┬────────────────┘
                │ REST / JSON
                ▼
┌────────────────────────────────┐
│         Spring Boot API        │
│ Controllers / Services         │
│ Repositories / Spring Security │
└───────────────┬────────────────┘
                │ JPA
                ▼
┌────────────────────────────────┐
│           MySQL                │
└────────────────────────────────┘
```

- Current state: The public and admin frontend UIs, Spring Boot backend,
  MySQL persistence, public APIs, admin authentication/authorization,
  and frontend/backend integration are implemented. The remaining work
  is release and production deployment verification.
- Public portfolio requests are anonymous. Administrative operations
  are protected by Spring Security and require the provisioned
  administrator with `ROLE_ADMIN`.

## 2. Backend Layered Architecture

```
┌────────────────────┐
│ Controller Layer   │
│ REST endpoints     │
└─────────┬──────────┘
          v
┌────────────────────┐
│ Service Layer      │
│ Business logic     │
└─────────┬──────────┘
          v
┌────────────────────┐
│ Repository Layer   │
│ JPA persistence    │
└─────────┬──────────┘
          v
┌────────────────────┐
│ MySQL Database     │
└────────────────────┘

Cross-cutting support:
Spring Security | Configuration | Exception Handling
```

- Implemented backend structure: feature-oriented packages for
  authentication, profile, experience, project, contact settings,
  contact messages, user, shared exception handling, and security
  configuration.
- Public and administrative controllers, services, repositories, and
  request/response DTOs are implemented for the supported capabilities.
- Flyway migrations V1–V8 define the current database schema.

## 3. Public Request Flow

```
Browser
   |
   | GET /api/public/projects
   v
Spring Boot API
   |
   | Public access; no admin session required
   v
PublicProjectController
   |
   v
ProjectService
   |
   v
ProjectRepository
   |
   v
MySQL
   |
   v
JSON Response
   |
   v
Next.js Public Frontend renders the UI
```

Implemented public API routes:

```
GET /api/public/profile
GET /api/public/experience
GET /api/public/projects
GET /api/public/projects/{slug}
GET /api/public/contact
```

All public read routes remain accessible without administrator
authentication.

## 4. Admin Authentication — Server-Side Session Flow

**Selected and implemented architecture: Spring Security server-side
sessions with an HttpOnly session cookie.**

Implemented authentication endpoints:

```
GET  /api/auth/csrf
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

```
Administrator
     |
     | GET /api/auth/csrf
     v
Next.js Admin Frontend
     |
     | CSRF token
     | POST /api/auth/login + credentials + CSRF token
     v
Spring Boot API / Spring Security
     |
     | Verify credentials and persisted ADMIN role
     v
Existing User + Password Hash + ADMIN Role
     |
     | Authentication successful
     | Rotate session identifier and CSRF token
     v
Create Server-Side HTTP Session
     |
     | Set-Cookie: JSESSIONID
     | HttpOnly; SameSite=Lax
     | Secure in production over HTTPS
     v
Browser stores session cookie
     |
     | Subsequent API requests
     | Cookie sent automatically
     v
Spring Security resolves session
     |
     | Require ROLE_ADMIN for /api/admin/**
     v
Protected Admin Controller
```

### Logout flow

```
Admin Frontend
     |
     | POST /api/auth/logout + valid CSRF token
     v
Spring Security
     |
     | Invalidate server-side session
     | Clear session cookie
     v
Unauthenticated browser
```

Security requirements and implemented controls:

- Session cookie is HttpOnly.
- Secure is enabled for production HTTPS; local development uses the
  appropriate non-HTTPS setting.
- SameSite=Lax is used as defense in depth.
- CSRF protection remains enabled for unsafe requests.
- Session ID is rotated after authentication to protect against session
  fixation.
- Session expiration is configured.
- Logout invalidates the server-side session.
- Public API routes remain anonymous.
- `/api/admin/**` requires `ROLE_ADMIN`; the database enforces the
  single-administrator account constraint.

The browser stores an opaque `JSESSIONID`, not a JWT. The session state
is maintained by the backend.

## 5. Admin Project Management Flow

```
Admin UI
   |
   | Authenticated request + valid CSRF token
   v
Spring Security
   |
   | Verify session and ROLE_ADMIN authority
   v
AdminProjectController
   |
   v
ProjectService
   |
   | Validation + business rules
   v
ProjectRepository
   |
   v
MySQL
```

- Admin project management is integrated with the protected backend API.
- The same layered flow applies to profile, experience, contact settings,
  and contact-message administration.
- Project ordering is supported through the admin reorder operation.
- The backend enforces authorization, validation, and data integrity
  regardless of frontend route protection.

## 6. Frontend Areas

```
Next.js Application (single application)
│
├── Public Area
│   ├── Home
│   ├── About
│   ├── Experience
│   ├── Projects
│   ├── Contact
│   ├── English / Arabic (i18n)
│   ├── RTL support
│   ├── Light / dark theme
│   └── Responsive UI
│
└── Admin Area (implemented and integrated)
    ├── Dashboard
    ├── Login (session authentication integrated)
    ├── Profile (persistent API integration)
    ├── Experience (persistent API integration)
    ├── Projects (persistent API integration)
    └── Contact (settings and visitor-message inbox)

The Admin frontend uses the backend session for authentication and
protected route handling. Admin data changes are persisted through the
implemented `/api/admin/**` endpoints.

## 7. Frontend / Backend Boundary

```
Public UI
   |
   | REST / JSON (anonymous)
   v
Next.js same-origin /api boundary
   |
   v
Spring Boot Public API
   |
   v
Services / Repositories
   |
   v
MySQL

Admin UI
   |
   | REST / JSON + HttpOnly JSESSIONID
   | CSRF token for unsafe requests
   v
Next.js same-origin /api boundary
   |
   v
Spring Security (session + ROLE_ADMIN)
   |
   v
Admin Controllers / Services / Repositories
   |
   v
MySQL
```

The frontend uses relative `/api` requests. In local development, the
Next.js rewrite routes `/api/:path*` to the Spring Boot backend. The
browser does not read the HttpOnly session cookie.

Production same-origin routing is intended to use NGINX. The local
Next.js rewrite must not be mistaken for verified production reverse
proxy configuration.

## 9. Contact Message and Dashboard Data Flow

### Visitor message submission and administration

```
Public Contact Form
       |
       | POST /api/public/messages
       v
PublicMessageController
       |
       v
ContactMessageService
       |
       | Validation / submission controls
       v
ContactMessageRepository
       |
       v
MySQL (contact_messages)

Admin Contact Inbox
       |
       | Authenticated /api/admin/messages requests
       v
Spring Security (ROLE_ADMIN + CSRF)
       |
       v
AdminMessageController
       |
       v
ContactMessageService
       |
       v
ContactMessageRepository
       |
       v
MySQL
```

Message lifecycle statuses are `UNREAD`, `READ`, `ARCHIVED`, and
`TRASHED`. The admin inbox supports listing/filtering, status updates,
restore from trash, and permanent deletion subject to lifecycle rules.
Visitor messages are separate from public contact settings.

### Dashboard data

The dashboard derives portfolio summaries from existing admin profile,
project, and experience APIs. It does not use a dedicated dashboard
aggregation endpoint. Its contact card is informational/navigation only;
it does not show a live unread-message count or activity summary.

## 9. Deployment / DevOps Architecture

### Target same-domain deployment

```
                 Browser
                    |
                 HTTPS
                    |
                    v
             ┌────────────┐
             │   NGINX    │
             │ Reverse    │
             │ Proxy      │
             └─────┬──────┘
                   |
          ┌────────┴─────────┐
          |                  |
          v                  v
   Next.js Application   Spring Boot API
          |                  |
          |                  v
          |               MySQL
          |
       HTML / UI
```

- Intended routing: NGINX routes frontend requests to Next.js and
  `/api/**` requests to Spring Boot.
- HTTPS is mandatory in production.
- The reverse proxy must forward the original HTTPS request context
  correctly so secure cookie behavior is applied.
- The same-origin API boundary is implemented locally through Next.js
  rewrites. Production NGINX configuration, HTTPS, cookie behavior, and
  hosting have not yet been verified.
- Docker and Docker Compose release setup remain pending.

### CI/CD target

```
GitHub Repository
       |
       | push / pull request
       v
GitHub Actions
       |
       | build + test
       v
Docker Images
       |
       v
Future Deployment Environment
```

GitHub Actions CI, Docker image building, and deployment remain planned
until implemented and verified. They are release-readiness tasks, not
completed infrastructure.

## 10. Architectural Principle

Public presentation, admin interaction, backend business rules/security,
and database persistence are separate responsibilities. The architecture
is intentionally simple, layered, and extensible.

Authentication uses server-side sessions because the application has one
controlled administrator and one same-domain web frontend/API. JWT and
distributed authentication infrastructure are intentionally excluded
from the current MVP.
