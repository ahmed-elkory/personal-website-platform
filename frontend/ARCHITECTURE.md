# Frontend Architecture

## 1. Purpose

This document describes the architecture and implementation standards of the MyPortfolio frontend.

The frontend is responsible for the public portfolio experience and the administrative interface. It communicates with the Spring Boot backend through the approved same-origin API architecture.

The architecture intentionally remains simple and maintainable. It avoids speculative abstractions and keeps client-side behavior limited to places where it is genuinely required.

## 2. Frontend Technology

The current frontend is built with:

- Next.js 16.4.6
- React 19.2.8
- TypeScript
- Tailwind CSS 4

The application uses the Next.js App Router.

The frontend has two logical areas: the Public Frontend and the Admin Frontend. Public portfolio data integration, session-based authentication, and persistent admin content-management integration are implemented. Release and production deployment verification remain outstanding.

## 3. Application Areas

### Public Frontend

The public frontend is the currently implemented portfolio experience.

It contains:

- Home
- About
- Experience
- Projects
- Contact
- Footer
- Professional profile links
- CV access
- Language switching
- Theme switching
- Responsive behavior
- Accessibility support
- Section animations

Public locale routes:

- `/en` — English / LTR
- `/ar` — Arabic / RTL

### Admin Frontend

The Admin frontend UI is implemented within the same Next.js application as the public portfolio.

It provides the interface for managing portfolio content through the following screens:

- Dashboard (`/admin`)
- Login UI (`/admin/login`)
- Profile (`/admin/profile`)
- Experience (`/admin/experience`)
- Projects (`/admin/projects`)
- Contact (`/admin/contact`)

The Admin UI includes its own navigation shell, English/Arabic locale support, RTL support, theme support, and page animations.

The login page is integrated with the Spring Boot session-based authentication API. The protected admin panel validates the current session through the backend.

The admin content-management screens are integrated with the approved `/api/admin/**` endpoints. They support persistent management of profile, experience, projects, and contact settings, as well as the visitor-message inbox. The backend remains the security boundary and enforces authentication and authorization independently of frontend route handling.

## 4. Directory Responsibilities

- `app/` — routing and page-level composition.
- `components/` — reusable UI, structural components, and client-side behavioral components.
- `lib/` — shared non-UI application logic and utilities.
- `public/` — static assets served directly by the application.

Keep the directory structure intentionally minimal. Add directories only when an actual requirement justifies them.

## 5. Current App Router Structure

```text
app/
├── admin/
│   ├── (panel)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── contact/page.tsx
│   │   ├── experience/page.tsx
│   │   ├── profile/page.tsx
│   │   └── projects/page.tsx
│   └── login/
│       ├── layout.tsx
│       ├── LoginLocaleProvider.tsx
│       └── page.tsx
├── [locale]/
│   ├── layout.tsx
│   └── page.tsx
├── favicon.ico
├── globals.css
├── layout.tsx
└── page.tsx
```
The `(panel)` directory is a Next.js route group and does not appear in the URL. The admin panel layout is shared by the dashboard and management pages, while the login page has a separate layout.

The root route redirects to `/en`. Invalid locales are rejected.

The locale layout sets `html lang` and `html dir`.

The Admin UI is implemented within the same Next.js application. Its route group separates the administrative panel layout from the login page. This organizational separation does not provide authentication or authorization by itself.

## 6. Internationalization and RTL

Internationalization is implemented and approved.

Supported locales:

- English (`/en`)
- Arabic (`/ar`)

Direction:

- English → `ltr`
- Arabic → `rtl`

Translation files:

```text
lib/i18n/
├── config.ts
├── en.ts
├── ar.ts
└── getTranslations.ts
```

Translations cover:

- locale
- navigation
- accessibility
- home
- about
- experience
- projects
- contact
- footer

The language switcher is implemented as part of the global navigation.

Do not redesign the i18n architecture unless a real requirement or bug requires it.

## 7. Server and Client Components

Server Components are the default.

Use Client Components only when a component genuinely requires:

- React state
- client-side event handling
- browser APIs
- effects
- client-only libraries

Do not add `"use client"` without a real client-side requirement.

Current client-side behavior includes interactive navigation, theme switching, and animation controllers.

Do not casually rewrite existing client/server boundaries or the animation architecture.

## 8. Component Architecture

Principles:

- Pages compose sections and components.
- Reusable UI belongs in `components/`.
- Complex or independently behavioral UI should have its own component.
- Create abstractions only when there is a genuine reuse or architectural need.
- Avoid speculative design-system layers.
- Avoid unnecessary barrel exports and directories.

Component files use `PascalCase`; component directories use lowercase.

## 9. Animation Architecture

Current animation controllers include:

```text
components/animation/
├── ExperienceAnimationController.tsx
├── FooterAnimationController.tsx
├── HeroAnimationController.tsx
├── ProjectsAnimationController.tsx
└── TechnologyAnimationController.tsx
```

The animation system supports the approved portfolio visual direction and section-based entrance behavior.

Previous client/server and IntersectionObserver issues have been resolved.

Do not replace the animation architecture without a concrete requirement.

## 10. Navigation and Site Shell

The public shell contains:

- Header
- Main content
- Footer

The header includes:

- primary navigation
- language switcher
- theme toggle
- responsive/mobile navigation

Public navigation covers:

- Home
- About
- Experience
- Projects
- Contact

The global shell uses semantic `header`, `nav`, `main`, and `footer` elements.

The Admin frontend uses a separate navigation structure implemented through its AdminShell, AdminHeader, and AdminSidebar components. Session-based authentication and protected admin route handling are integrated with the backend. Frontend route handling improves the user experience but does not replace backend authorization.

## 11. Design System

Visual direction:

**Clean Editorial Engineering Portfolio / Technical Editorial Portfolio**

Typography:

- Hanken Grotesk → headings
- Inter → body text
- JetBrains Mono → technical labels and code-style content

Primary brand color:

- `#1D4ED8`

Supported themes:

- Light
- Dark

The approved UI reference is the visual source of truth.

Do not redesign approved sections or replace the visual direction without discussion and approval.

## 12. Theme Architecture

The theme system supports:

- Light mode
- Dark mode
- persistence
- server-readable theme state
- no intentional white flash during initialization

Do not rebuild the theme system unless a real bug or architectural requirement is identified.

## 13. Responsive and Layout Strategy

The frontend is responsive across desktop and mobile layouts.

Principles:

- Prefer responsive composition over simply shrinking desktop layouts.
- Use Tailwind's standard responsive utilities and breakpoints.
- Use a primary site-wide content container.
- The primary content container is limited to a maximum width of 1280px.
- Use responsive gutters appropriate to the viewport.
- Avoid intentional horizontal page scrolling.
- Preserve the approved visual composition at each breakpoint.

## 14. Accessibility

Accessibility is part of the frontend implementation.

Current principles include:

- semantic HTML
- logical heading hierarchy
- keyboard-accessible navigation
- accessible names for interactive controls
- meaningful interactive states
- correct document language
- correct LTR/RTL direction
- minimal ARIA when native HTML semantics are sufficient
- Escape-to-close for interactive mobile navigation

The public frontend has already undergone an accessibility/i18n audit.

The Admin UI must follow the same accessibility standards.

## 15. Assets, SEO, and Metadata

Static assets live in `public/`.

Current asset categories include:

```text
public/
├── cv/
├── icons/
│   └── technologies/
└── images/
    └── profile/
```

Site metadata uses Next.js Metadata capabilities.

Do not add placeholder or speculative assets.

## 16. Data and API Integration

The frontend is integrated with the Spring Boot backend through REST APIs using JSON. Public portfolio pages consume backend-backed profile, experience, project, and contact data. Resilient public data access includes the existing fallback behavior where configured.

The Admin UI manages:

- Profile information and profile assets
- Experience entries
- Projects and project ordering
- Contact settings
- Visitor contact messages and their inbox lifecycle

The frontend communicates with the backend through the existing API client modules and the same-origin `/api` path. The browser-facing API boundary remains relative; local development uses the Next.js rewrite to the Spring Boot backend. Production same-origin reverse-proxy routing remains a deployment verification task.

The backend is the source of truth for persistent data, authentication, authorization, validation, business rules, and database persistence. The frontend must not be treated as the authority for these concerns.

### API routing and dashboard data

The frontend uses relative `/api` requests as its browser-facing API
boundary. In local development, the Next.js configuration rewrites
`/api/:path*` to the Spring Boot backend. Server-side public data access
uses the backend API URL configuration. Do not document the local rewrite
as proof that production reverse-proxy routing is configured or verified.

The Admin Dashboard derives its displayed portfolio information from
existing admin endpoints, including the profile, projects, and experience
APIs. It derives project and experience summaries in the frontend and
handles partial API failures with retry behavior. There is no dedicated
dashboard aggregation endpoint. The contact card is informational and
navigational; it does not show a live unread-message count or activity
summary.

## 17. Admin Frontend Boundary

The Admin frontend belongs to the same Next.js application but is a separate application area from the public portfolio.

```text
Next.js Application
│
├── Public Frontend
│   └── Recruiter / visitor experience
│
└── Admin Frontend
    └── Portfolio owner experience
```

The Admin frontend depends on backend authentication and authorization. Authentication uses Spring Security server-side HTTP sessions, an HttpOnly `JSESSIONID` cookie, and CSRF protection. JWT is not used for MyPortfolio admin authentication.

The backend remains responsible for:

- credential verification
- password hashing
- server-side session management
- role-based authorization
- validation
- business rules
- persistence

The Admin frontend must not become the source of truth for security or business rules.

The Admin UI screens, session-based authentication, protected route handling, and admin content CRUD API integration are implemented. The dashboard consumes existing admin APIs rather than requiring a dedicated dashboard aggregation endpoint.

## 18. Frontend / Backend Boundary

```text
Public UI
   │
   │ REST / JSON
   ▼
Spring Boot API
   │
   ▼
Database

Admin UI
   │
   │ REST / JSON + authentication
   ▼
Spring Boot API
   │
   ▼
Database
```

The frontend is responsible for presentation and user interaction.

The backend is responsible for application rules, security, and persistence.

## 19. Naming and Import Conventions

- Components → `PascalCase`
- Component directories → lowercase
- Variables/functions → `camelCase`
- Constants → `camelCase` unless a true constant convention is required
- Types/interfaces → `PascalCase`

Prefer the `@/` alias for project-internal imports. Relative imports are acceptable when clearer within the same component area.

Do not create barrel files solely to shorten import paths.

## 20. Environment Variables

- Local frontend variables belong in `.env.local`.
- `.env.example` documents required variables when introduced.
- Only intentionally browser-exposed values use `NEXT_PUBLIC_`.
- Secrets must never use `NEXT_PUBLIC_`.
- `.env.local` must never be committed.

## 21. Loading and Error Handling

Use Next.js route-level loading and error mechanisms when a real requirement exists.

Introduce loading or error UI when asynchronous features require it.

Avoid speculative global loading or error abstractions.

The Admin UI uses backend APIs for asynchronous content-management operations. Loading, success, empty, retry, and API error states are handled by the relevant screens and API flows. Existing form validation is preserved and complemented by backend validation; frontend validation is not a substitute for server-side validation.

## 22. Architecture Principles

1. Keep the architecture simple.
2. Prefer framework capabilities over custom abstractions.
3. Keep Server Components as the default.
4. Use Client Components only when required.
5. Keep public and Admin frontend responsibilities separated.
6. Keep backend responsibilities out of the frontend.
7. Avoid premature API abstractions.
8. Avoid unnecessary dependencies.
9. Preserve the approved UI reference.
10. Optimize for maintainability and explainability.

## 23. Current vs Planned State

### Implemented

- Next.js frontend foundation
- Public portfolio UI
- Responsive layout
- Header and navigation
- Home
- About
- Experience
- Projects
- Contact
- Footer
- Animations
- English / Arabic i18n
- Arabic RTL
- Language switcher
- Accessibility audit
- Light / dark theme
- Static portfolio assets

- Admin dashboard UI
- Admin login UI
- Admin profile management UI
- Admin experience management UI
- Admin projects management UI
- Admin contact management UI
- Admin navigation shell
- Admin English / Arabic locale support
- Admin RTL support
- Admin page animations

### Implemented integration

- Public portfolio data integration with the Spring Boot API
- Public profile, experience, projects, project detail, and contact data access
- Existing resilient public API fallback behavior
- Spring Boot authentication API integration
- Server-side session authentication using `JSESSIONID`
- CSRF token acquisition and submission for state-changing requests
- Protected admin route handling through backend session validation
- Login, current-session validation, and logout integration
- Persistent admin profile, experience, project, and contact settings integration
- Admin visitor-message inbox integration
- Dashboard data derived from existing admin APIs

### Remaining release / deployment work

- Docker and Docker Compose release setup
- CI/CD pipeline
- Production environment configuration and secrets
- Production same-origin reverse-proxy routing
- HTTPS and production cookie verification
- Deployment and production smoke testing

Admin authentication, authorization, API integration, and persistent portfolio content management are implemented. The remaining work is release and deployment readiness, not another admin CRUD integration phase.
