# MyPortfolio — Personal Portfolio Platform — System Design & Architecture

**Document status:** Reconciled with the implemented frontend, backend,
authentication, administration, and database state as of 27 December 2026.
This document describes the current system while preserving the original
architectural decisions and the remaining release/deployment work.

## 1. System Overview

MyPortfolio is a personal portfolio platform that presents professional
profile information, projects, skills, experience, and learning progress
in an interactive and structured way.

- Primary users: recruiters, hiring managers, and engineers.
- Admin user: the portfolio owner.
- MVP-scale, low-traffic, read-heavy platform.
- Single controlled administrator and many anonymous visitors.
- No real-time features or high-availability requirements.
- Keep the system simple, explainable, and free of unnecessary
  microservices or cloud complexity.

## 2. Current System State

- Public and admin frontend interfaces: implemented.
- Spring Boot backend foundation: implemented.
- MySQL database integration and Flyway migrations: implemented.
- Public REST API foundation: implemented.
- Public frontend and backend integration: implemented.
- Admin authentication and authorization: implemented.
- Admin frontend/backend integration: implemented.
- Contact-message submission and administration: implemented.
- MySQL persistence and Flyway migrations V1–V8: implemented.
- Docker, CI/CD, production reverse-proxy configuration, and deployment:
  remain release/deployment work and require verification.

The backend exposes public portfolio endpoints, session-based
authentication endpoints, protected administrative APIs, profile file
endpoints, and visitor contact-message endpoints. The production
deployment path—including HTTPS, reverse-proxy routing, and production
cookie behavior—has not yet been verified.

## 3. High-Level Architecture

The system follows a layered architecture with one Next.js application,
one Spring Boot REST API, and one MySQL database.

```
┌───────────────────────────────┐
│            Browser            │
│       Recruiter / Admin       │
└───────────────┬───────────────┘
                │ HTTPS in production
                ▼
┌───────────────────────────────┐
│       Next.js Application     │
│  ┌────────────┐ ┌───────────┐ │
│  │   Public   │ │   Admin   │ │
│  │    Area    │ │    Area   │ │
│  └────────────┘ └───────────┘ │
└───────────────┬───────────────┘
                │ REST / JSON
                ▼
┌───────────────────────────────┐
│        Spring Boot API        │
│ Controllers / Services        │
│ Repositories / Spring Security│
└───────────────┬───────────────┘
                │ JPA
                ▼
┌───────────────────────────────┐
│            MySQL              │
└───────────────────────────────┘
```

The intended production deployment uses NGINX as a reverse proxy on the
same domain. NGINX routes `/api/**` to Spring Boot and frontend routes
to Next.js.

## 4. Frontend Architecture

The frontend is implemented with Next.js, React, TypeScript, and
Tailwind CSS.

- Locale-based public routing: `/en` and `/ar`.
- English uses LTR; Arabic uses RTL.
- Light and dark themes are supported.
- Responsive desktop and mobile layouts are implemented.
- Public experience includes Home, About, Experience, Projects, Contact,
  and Footer.
- Animations, accessibility, and language switching are implemented.
- The Admin frontend is part of the same Next.js application, with
  separate routes and layouts.
- Admin UI routes include the dashboard, login, profile, experience,
  projects, and contact screens.
- The login screen is a frontend interface; authentication must be
  enforced by the backend.

## 5. Backend Architecture

The backend is a Spring Boot REST API using Java 21, Spring Web MVC,
Spring Data JPA, Hibernate, MySQL, and Flyway.

The backend uses a layered monolithic architecture:

```
Controller
    |
    v
Service
    |
    v
Repository
    |
    v
MySQL
```

Feature-oriented packages group authentication, profile, experience,
project, contact settings, contact messages, and user functionality.
Shared exception handling, security configuration, and common
infrastructure are kept separate.

The backend also provides separate public and administrative controllers,
request/response DTOs, profile image and résumé storage, and contact
message lifecycle operations.

Backend responsibilities:

- Serve public portfolio data.
- Authenticate the administrator.
- Protect administrative operations.
- Validate requests and enforce business rules.
- Persist data in MySQL.
- Return consistent API responses.

The backend must not expose JPA entities or sensitive internal fields
directly as public API responses.

## 6. Security Architecture

### 6.1 Security requirements

- One controlled administrator.
- Email and password authentication.
- Public registration disabled.
- Passwords stored using BCrypt password hashing.
- Public portfolio read endpoints remain anonymous.
- Administrative operations require authenticated administrator access.
- Authentication and authorization are enforced by Spring Security on
  the backend.
- HTTPS is mandatory in production.
- CSRF protection remains enabled.

### 6.2 Selected authentication mechanism: server-side sessions

The selected approach is **Spring Security server-side session
authentication using an HttpOnly session cookie**.

This choice fits the MVP because the application has one administrator,
one Next.js frontend, one Spring Boot backend, no public registration,
and a same-domain deployment target. JWT is not required for these
needs.

The browser stores an opaque session identifier in a cookie. The actual
authenticated session state is maintained on the server.

### 6.3 Session authentication flow

```
Administrator
     |
     | POST /api/auth/login
     | email + password
     v
Next.js Admin Frontend
     |
     v
Spring Boot API / Spring Security
     |
     | Verify credentials
     v
Existing User account + BCrypt password hash
     |
     | Successful authentication
     v
Create server-side HTTP session
     |
     | Set HttpOnly session cookie
     v
Browser stores session identifier
     |
     | Sends cookie with subsequent requests
     v
Spring Security resolves session
     |
     | Verify authenticated administrator
     v
Protected administrative endpoint
```

Logout invalidates the server-side session and clears the session
cookie.

### 6.4 Session and browser protections

| Control          | Requirement                                         |
|:-----------------|:----------------------------------------------------|
| HttpOnly         | Enabled for the session cookie                      |
| Secure           | Enabled in production over HTTPS                    |
| SameSite         | `Lax` initially; defense in depth                   |
| CSRF             | Enabled; unsafe requests require a valid CSRF token |
| Session fixation | Rotate session identifier after authentication      |
| Expiration       | Configure a reasonable session timeout              |
| Logout           | Invalidate the server-side session                  |
| HTTPS            | Mandatory in production                             |

HttpOnly prevents frontend JavaScript from reading the session cookie.
It does not protect an active session from a stolen cookie. HTTPS, CSRF
protection, XSS prevention, appropriate expiration, and secure device
practices remain necessary.

The CSRF token is separate from the authentication session cookie.
SameSite is not a substitute for CSRF protection.

### 6.5 Session storage

Initially, the application may use the servlet container’s in-process
session storage for a single backend instance. Restarting the backend
instance will invalidate its in-memory sessions.

If multiple backend instances are introduced in the future, a shared
session store or deliberate routing strategy will be needed. Distributed
session infrastructure is not required for the current MVP.

### 6.6 Authorization and account provisioning

- Public portfolio read endpoints do not require authentication.
- Admin operations require the single provisioned administrator.
- No public registration endpoint exists.
- The existing `User` entity and `users` table are reused.
- The `users` table includes a persisted role, and the controlled
  administrator is provisioned with the `ADMIN` role.
- The database enforces the single-administrator account constraint.
- Protected `/api/admin/**` operations require `ROLE_ADMIN`; arbitrary
  authenticated users are not granted administrative authority.
- Frontend route protection is a user-experience feature, not a security
  boundary.

## 7. Data Model — Current MVP

The existing backend domain includes:

- `User`: administrator identity and authentication-related data.
- `Profile`: professional profile information.
- `Experience`: employment and internship entries.
- `Project`: portfolio projects and their technologies/status.
- `Contact`: public contact information.

The `users` table contains the administrator identity, password hash,
enabled state, persisted role, and timestamps. The existing user entity
and table are reused; no duplicate user table is introduced.

The current domain also includes contact-message records. The database
contains eight application tables: `users`, `profiles`, `experiences`,
`experience_technologies`, `projects`, `project_technologies`,
`contacts`, and `contact_messages`. Flyway manages schema changes through
migrations V1–V8. Applied migrations must not be edited; future schema
changes require a new migration.

### Current integration boundary

The frontend uses same-origin `/api` requests. In local development,
Next.js rewrites API requests to the Spring Boot backend. The intended
production arrangement is a same-origin reverse proxy, but production
NGINX routing, HTTPS, and secure-cookie behavior still require release
verification. Do not treat the local rewrite as proof of production
deployment.

The dashboard derives its displayed portfolio statistics from the
existing admin profile, project, and experience APIs. It does not depend
on a dedicated dashboard aggregation endpoint. Its contact card is
informational/navigation only; it does not display a live unread-message
count or activity summary.

## 8. Public Request Flow

Implemented public routes:

```
GET /api/public/profile
GET /api/public/experience
GET /api/public/projects
GET /api/public/projects/{slug}
GET /api/public/contact
```

Example request flow:

```
Browser
   |
   | GET /api/public/projects
   v
Spring Boot PublicProjectController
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
JSON response
   |
   v
Next.js Public Frontend renders the project UI
```

Public reads are anonymous and do not require an administrator session.

## 9. Admin Authentication API

The implemented authentication endpoints are:

```
GET  /api/auth/csrf
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

The CSRF endpoint provides the token required for unsafe requests.
Successful login establishes a server-side session and returns the
session identifier in an HttpOnly cookie. The current administrator
endpoint reports the authenticated principal. Logout invalidates the
server-side session.

Public registration is disabled. The single administrator is created
through controlled provisioning. Session fixation protection rotates
the session identifier after authentication, and the CSRF token is
rotated after successful authentication.

## 10. Admin Project Management Flow

```
Admin UI
   |
   | REST request + session cookie
   | CSRF token for unsafe requests
   v
Spring Security
   |
   | Verify session and admin authority
   v
Admin Controller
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

The Admin UI is integrated with protected backend endpoints. The
backend validates requests, enforces authorization and business rules,
and persists accepted changes. The implemented administrative areas
include dashboard, profile, experience, projects, and contact settings
and inbox.

The backend remains responsible for authorization, data integrity, and
business rules.

## 11. API Design — MVP

### Authentication

```
POST /api/auth/login
```

Establishes an authenticated server-side session after valid credentials
are verified. The browser receives an HttpOnly session cookie.

Logout is implemented at `POST /api/auth/logout` and invalidates the
server-side session.

### Implemented public APIs

```
GET /api/public/profile
GET /api/public/experience
GET /api/public/projects
GET /api/public/projects/{slug}
GET /api/public/contact
```

Administrative endpoints are implemented under `/api/admin/**` and
require the authenticated administrator session and `ROLE_ADMIN`.
The implemented API surface includes profile read/update and file
management; experience list/read/create/update/delete; project
list/read/create/update/delete and reorder; contact settings read/update;
and contact-message inbox listing, filtering, status changes, restore,
trash, and permanent deletion subject to the message lifecycle rules.

Visitor messages are submitted separately through
`POST /api/public/messages`. They are not mixed with the public contact
settings resource.

## 12. Frontend / Backend Boundary

```
Public Frontend
      |
      | REST / JSON (anonymous)
      v
Spring Boot API
      |
      v
MySQL

Admin Frontend
      |
      | REST / JSON
      | HttpOnly session cookie
      | CSRF token for unsafe requests
      v
Spring Boot API / Spring Security
      |
      v
MySQL
```

The frontend is responsible for presentation and user interaction. The
backend must enforce authentication, authorization, validation, business
rules, and persistence.

## 13. DevOps & Tooling

- Frontend: Next.js / React / TypeScript.
- Backend: Spring Boot / Java 21.
- Database: MySQL.
- Database migrations: Flyway.
- Version control: Git + GitHub.
- Containerization: Docker and Docker Compose remain planned release
  work.
- CI: GitHub Actions remains planned release work.
- Reverse proxy: NGINX is the intended production routing component;
  production configuration and verification remain pending.
- Environments: local development is implemented; staging and production
  deployment remain future release work.

The intended CI/CD stages include build, test, Docker image build, and
deployment. The pipeline remains planned until implemented and verified.

## 14. MVP vs Future Scope

### MVP scope

- Public portfolio UI — implemented.
- Admin frontend UI — implemented.
- Spring Boot backend foundation — implemented.
- MySQL persistence and Flyway migrations — implemented.
- Public read API — implemented.
- Admin authentication and authorization — implemented.
- Admin frontend/backend integration — implemented.
- Visitor contact-message submission and admin inbox — implemented.
- Backend request validation and authorization — implemented.
- Dockerized release setup — pending.
- CI pipeline — pending.
- Production reverse-proxy/HTTPS/cookie verification — pending.
- Production deployment — pending.

### Intentionally excluded

- Full CMS.
- Microservices.
- Cloud-native infrastructure.
- Advanced AI features.
- High-scale optimizations.
- Unnecessary real-time infrastructure.
- JWT authentication for this single-admin web application.
- Distributed session infrastructure before it is required.

## 15. Architectural Principles

- Keep the system simple and explainable.
- Keep public and admin responsibilities clearly separated.
- Keep security and business rules in the backend.
- Avoid premature scaling and unnecessary infrastructure.
- Build only abstractions justified by real requirements.
- Allow gradual growth without requiring a rewrite.
- Keep implementation status accurate in all project documentation.

## 16. Implementation Sequence

The official project roadmap remains authoritative. The application
foundation, portfolio UI, backend, security, authentication, and
frontend/backend integration phases are complete. The remaining
objective is Phase 8 — Release & Deployment Readiness.

```
Project Control
      ↓
Design & Planning
      ↓
Repository & Initialization
      ↓
Next.js Foundation
      ↓
Portfolio UI
      ↓
Spring Boot Backend
      ↓
Security & Authentication
      ↓
Frontend / Backend Integration
      ↓
Testing & Quality
      ↓
Release & Deployment Readiness   ← NEXT PHASE
      ↓
Docker / Production Configuration
      ↓
CI/CD
      ↓
Production Deployment
      ↓
Optional AI (only if justified)
```

The security architecture uses server-side sessions, not JWT. Release
readiness must verify the complete repository and test state, production
configuration, database and secret provisioning, domain and HTTPS,
reverse-proxy routing, deployment, and production behavior.

## 17. Final Notes

MyPortfolio is intentionally designed as a small, read-heavy personal
portfolio with one controlled administrator. The selected server-side
session architecture meets the current requirements without introducing
JWT infrastructure. The application remains a layered monolith; no
microservices, BFF, Redis, generalized CMS, or speculative infrastructure
is required for the current scope.

The core application and its public/admin integrations are implemented.
The remaining work is release and deployment readiness, not another
feature-development phase. The architecture should change only when a
real requirement or technical constraint justifies the change. The
project roadmap and verified implementation state take precedence over
outdated status statements in older documentation.
