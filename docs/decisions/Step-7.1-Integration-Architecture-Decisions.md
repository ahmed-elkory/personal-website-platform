# Step 7.1 — Integration Architecture Decisions

## 1. Status

Accepted — November 2026.

This document records the approved integration architecture for the MyPortfolio frontend and backend.

It builds upon the decisions established in:

`Step-6.1-Authentication-and-Security-Architecture-Decisions.md`

## 2. Context

MyPortfolio consists of:

- A Next.js public frontend.
- A Next.js administrative frontend.
- A Spring Boot backend.
- A MySQL database.

The public and administrative frontend interfaces, backend APIs, authentication, and the core frontend/backend integrations have been implemented. The application now uses persistent backend data for the portfolio management areas and provides an administrative interface for managing portfolio content and visitor messages.

The architecture described here remains the approved baseline. The implementation status and later scope extensions are recorded in the sections below. Production deployment and reverse-proxy behavior remain subject to deployment verification.

The integration architecture must establish a clear boundary between the frontend and backend while preserving the existing user interface, security architecture, and maintainability of the application.

The implementation must avoid unnecessary infrastructure and premature architectural complexity.

## 3. Frontend and Backend Communication

### 3.1 Selected Architecture

The application will use a same-origin API architecture through a reverse proxy.

NGINX will route requests according to the existing deployment decision established in Step 6.1.

Example:

`https://portfolio.example.com`

| Request path | Destination |
|---|---|
| `/api/**` | Spring Boot backend |
| Other application routes | Next.js frontend |

The browser will communicate with both applications through the same public origin.

### 3.2 Backend Communication

- The frontend will communicate with Spring Boot through REST APIs.
- JSON will be used for request and response bodies where appropriate.
- The browser will use relative, same-origin API paths.
- The reverse proxy will route API requests to Spring Boot.
- API communication must not expose backend secrets to browser code.

A separate Next.js Backend-for-Frontend (BFF) layer will not be introduced initially.

### 3.3 Alternatives Considered

**Direct cross-origin browser communication**

This approach requires additional CORS, cookie, and cross-origin credential configuration. It is unnecessary for the selected same-origin deployment architecture.

**Separate Next.js BFF**

A BFF could provide additional server-side orchestration and abstraction. However, the current application does not demonstrate a requirement that justifies another application layer.

**Same-origin API through reverse proxy — selected**

This approach reuses the deployment architecture already established in Step 6.1 and keeps browser communication straightforward.

## 4. Authentication Integration

The authentication architecture defined in Step 6.1 remains authoritative.

- Authentication will use Spring Security server-side sessions.
- The browser will receive an opaque session identifier through an HTTP-only cookie.
- JWT authentication will not be introduced.
- CSRF protection must remain enabled.
- Authentication and authorization will be enforced by Spring Security.
- The frontend must not treat route protection as a replacement for backend authorization.

### 4.1 Authentication Integration Requirements

The integration must provide:

- HTTP login functionality.
- Session creation and validation.
- Authentication status retrieval.
- CSRF token acquisition and submission.
- Secure logout and session invalidation.
- Consistent authentication error handling.
- Protected administrative API access.

The existing backend logout configuration will be reused.

The authentication integration is implemented. The API provides `GET /api/auth/csrf`, `POST /api/auth/login`, `GET /api/auth/me`, and `POST /api/auth/logout`. The frontend uses the established CSRF token flow and server-side session cookie.

The authentication integration decisions and implementation details are recorded in `Step-7.2-Authentication-Integration-Decisions.md`. Production HTTPS, reverse-proxy, and cookie behavior still require deployment verification.

### 4.2 Authorization

- Public API endpoints remain accessible without authentication.
- Administrative API endpoints require explicit administrator authority.
- The backend remains responsible for authorization.
- Frontend route protection is supplementary.
- Unauthorized requests must return consistent 401 responses.
- Authenticated users without the required authority must receive consistent 403 responses.

## 5. Public API Integration

The existing public API endpoints will be reused.

| Resource | HTTP method | Endpoint |
|---|---|---|
| Profile | GET | `/api/public/profile` |
| Experience | GET | `/api/public/experience` |
| Projects | GET | `/api/public/projects` |
| Project details | GET | `/api/public/projects/{slug}` |
| Contact information | GET | `/api/public/contact` |

The public frontend is integrated with the backend for portfolio content. English and Arabic interface translations remain frontend responsibilities, while editable portfolio content is supplied by the backend. Public API fallback and resilience behavior should be described in the frontend implementation documentation rather than inferred from this architecture decision.

### 5.1 Frontend Responsibilities

The frontend remains responsible for:

- Page composition.
- UI components and presentation.
- Animations.
- English and Arabic interface translations.
- Responsive behavior.
- Accessibility.
- Static engineering and presentation content.

The backend remains responsible for:

- Persistent portfolio content.
- Data validation.
- Business rules.
- Authentication and authorization.
- Database operations.

Existing UI components should be preserved wherever practical.

## 6. Administrative API Integration

The administrative interface is connected to persistent backend operations. Dedicated controllers and response DTOs are implemented for Profile, Experience, Projects, and Contact settings. The frontend admin management screens use the backend integration while preserving the approved UI.

### 6.1 Approved API Design Contracts

| Resource | HTTP method | Proposed endpoint |
|---|---|---|
| Profile | GET | `/api/admin/profile` |
| Profile | PUT | `/api/admin/profile` |
| Experience | GET | `/api/admin/experiences` |
| Experience | GET | `/api/admin/experiences/{id}` |
| Experience | POST | `/api/admin/experiences` |
| Experience | PUT | `/api/admin/experiences/{id}` |
| Experience | DELETE | `/api/admin/experiences/{id}` |
| Projects | GET | `/api/admin/projects` |
| Projects | GET | `/api/admin/projects/{id}` |
| Projects | POST | `/api/admin/projects` |
| Projects | PUT | `/api/admin/projects/{id}` |
| Projects | PUT | `/api/admin/projects/reorder` |
| Projects | DELETE | `/api/admin/projects/{id}` |
| Contact | GET | `/api/admin/contact` |
| Contact | PUT | `/api/admin/contact` |

The implemented Experience route uses the plural path `/api/admin/experiences`, which differs from the singular path in the original approved design. The implementation also includes item retrieval and project reordering. These are implementation-level route/feature extensions and are documented in `Step-7.3-Admin-API-Design-Decisions.md`.

Profile administration also supports résumé and profile-image uploads through dedicated multipart endpoints. Visitor message submission and inbox management are separate features and are not part of the Contact settings resource.

All administrative endpoints must require administrator authority (`ROLE_ADMIN`). State-changing requests must also pass the existing Spring Security CSRF protection. Controllers must use dedicated response DTOs and must not serialize JPA entities directly.

### 6.2 Existing UI Preservation

The existing administrative interface is integrated with backend persistence while preserving its established UI and interaction patterns.

This includes:

- Creating records.
- Editing records.
- Deleting records.
- Managing publication and featured status.
- Managing display order.
- English and Arabic content editing.
- Existing validation and confirmation interfaces.

Asynchronous loading, success, and error states must be introduced where necessary.

## 7. Frontend and Backend Data Mapping

Frontend models and backend DTOs do not always use identical property names or structures.

An explicit mapping layer will be used where necessary.

Examples:

| Frontend property | Backend concept |
|---|---|
| `isCurrent` | `current` |
| `order` | `displayOrder` |
| `title.en` / `title.ar` | `titleEn` / `titleAr` |
| `achievements.en` / `achievements.ar` | `achievementsEn` / `achievementsAr` |

The frontend UI model does not need to duplicate the backend DTO structure.

Mapping should preserve the existing component interfaces wherever practical.

### 7.1 Bilingual Content

The backend supports English and Arabic content for relevant portfolio resources.

The administrative interface must support editing both language versions independently.

Changing the administrative interface language must not overwrite or unintentionally modify content belonging to the other language.

The profile editor requires particular attention because its current local state is based on the selected interface language.

## 8. Caching and Cache Invalidation

Caching must distinguish between public portfolio information and administrative or authenticated information.

### 8.1 Public Data

Public portfolio data may use controlled caching because it changes relatively infrequently.

The caching strategy must account for:

- Next.js data-fetching behavior.
- HTTP cache headers.
- Revalidation after successful administrative updates.
- Avoiding unnecessarily stale public content.

### 8.2 Administrative Data

- Authenticated administrative responses must not be placed in shared public caches.
- Authentication-related responses must use appropriate private/no-store cache directives.
- Administrative mutations must not leave stale public content indefinitely.

Cache invalidation and revalidation behavior must be tested during integration.

## 9. Rate Limiting and Abuse Protection

Rate limiting must be applied according to endpoint risk.

Authentication is a priority because login attempts may be abused for password guessing or brute-force attacks.

Public submission endpoints must also receive appropriate abuse protection if introduced.

The implementation avoids unnecessary distributed infrastructure. Public visitor-message submission has endpoint-level rate limiting. Authentication and other sensitive endpoints should continue to be assessed against the actual threat model; this document does not claim that a comprehensive distributed rate-limiting system exists.

## 10. Idempotency and Concurrency

### 10.1 Idempotency

Idempotency mechanisms will be introduced selectively.

The application will not implement a blanket idempotency framework without a demonstrated requirement.

Operations that may produce duplicate records following retries must be evaluated individually.

### 10.2 Concurrency

The backend must preserve data integrity through:

- Database constraints.
- Appropriate transaction boundaries.
- Existing unique constraints.
- Service-layer validation.

Optimistic or pessimistic locking will only be introduced if actual concurrent-editing requirements justify it.

Unnecessary locking mechanisms must be avoided.

## 11. Scalability and Infrastructure

The initial application will remain a straightforward deployment consisting of:

- One Next.js frontend application.
- One Spring Boot backend instance.
- One MySQL database.
- NGINX as the reverse proxy.

The existing session architecture uses in-process sessions initially.

Redis, distributed locks, and distributed session infrastructure will not be introduced without a demonstrated operational requirement.

If the application later requires multiple backend instances, shared session storage or a deliberately designed session-routing strategy must be evaluated.

The architecture must not introduce infrastructure solely for hypothetical future scalability.

## 12. Visitor Messaging Scope

The Contact settings resource manages portfolio contact information and public contact-form presentation fields. Visitor messaging was not part of the original integration decision, but it has since been implemented as a separate feature.

The public submission API is `POST /api/public/messages`. Submitted messages are persisted separately from Contact settings, and the administrative interface provides message inbox management. The public submission path includes input validation and rate limiting.

The message feature includes:

- Message persistence.
- Submission endpoint.
- Input validation.
- Abuse protection.
- Rate limiting.
- Retention and deletion policy.
- Administrative management functionality.

It must not be confused with the existing Contact configuration resource.

## 13. Administrative Dashboard Data Strategy

The administrative dashboard is integrated with persistent backend data. It derives its portfolio summary from the existing administrative APIs:

- `getAdminProjects()`
- `getAdminExperiences()`
- `getAdminProfile()`

The dashboard derives the published project count, featured project, experience count, latest experience, and profile details from the returned data. It also handles partial API failures and provides retry behavior.

A dedicated dashboard aggregation endpoint has not been introduced. This preserves the original decision to reuse existing administrative APIs rather than add a separate backend endpoint without a demonstrated need.

The Contact dashboard card is informational/navigation only. It does not currently display a live unread-message count or message activity summary.

Dashboard information therefore reflects persistent backend data where the corresponding APIs succeed; it is not based on the hardcoded statistics and example records described in the earlier implementation plan.

## 14. Integration Implementation Sequence

The original implementation sequence has been completed:

| Order | Work | Status |
|---|---|---|
| 1 | API communication foundation and environment configuration | Completed |
| 2 | Backend HTTP authentication and session integration | Completed |
| 3 | CSRF token integration | Completed |
| 4 | Authentication status and authorization verification | Completed |
| 5 | Frontend login and logout integration | Completed |
| 6 | Public Profile integration | Completed |
| 7 | Public Experience integration | Completed |
| 8 | Public Projects integration | Completed |
| 9 | Public Contact integration | Completed |
| 10 | Administrative Profile integration | Completed |
| 11 | Administrative Experience integration | Completed |
| 12 | Administrative Projects integration | Completed |
| 13 | Administrative Contact integration | Completed |
| 14 | Integration verification | Completed for the implemented application scope; production deployment verification remains pending |

Visitor messaging was added after the original implementation sequence as a separate scope extension and has been implemented.

Production reverse-proxy, HTTPS, cookie behavior, and end-to-end production deployment verification remain part of Release & Deployment Readiness. Their pending status does not mean that the application-level frontend/backend integration sequence remains incomplete.

## 15. Consequences and Future Considerations

The selected architecture provides a clear separation of responsibilities between Next.js and Spring Boot.

It preserves the existing UI and backend domain services while establishing a consistent API integration strategy.

The main consequences are:

- The browser communicates through a single public origin.
- NGINX remains the reverse proxy.
- A separate BFF is not initially required.
- Server-side sessions remain the authentication mechanism.
- CSRF protection remains mandatory.
- Administrative operations require backend authorization.
- Existing public APIs are reused by the frontend.
- Administrative controllers and response DTOs are implemented.
- Explicit frontend/backend data mapping is used where models differ.
- Public caching and revalidation must remain coordinated with administrative mutations.
- Visitor messaging is implemented as a separate feature from Contact settings.
- Profile résumé and image upload operations are implemented.
- Project reordering is implemented as an extension to the original API contract.
- Production reverse-proxy, HTTPS, and cookie behavior still require deployment verification.
- Additional infrastructure will only be introduced when justified.

The integration must be verified through automated tests and actual frontend/backend interaction.

This decision applies to the current MyPortfolio scope. Revisit it only when requirements materially change.


## 16. Implementation status and scope reconciliation

The approved architecture remains unchanged. The following table records the current implementation state without rewriting the historical decisions above.

| Area | Status |
|---|---|
| Same-origin relative API communication in the application | Implemented |
| NGINX production reverse-proxy deployment | Pending deployment verification |
| Session-based authentication and CSRF integration | Implemented; production cookie/proxy behavior pending |
| Public Profile, Experience, Projects, and Contact integration | Implemented |
| Admin Profile, Experience, Projects, and Contact settings integration | Implemented |
| Admin Experience route | Implemented at `/api/admin/experiences` (plural) |
| Project item retrieval and reordering | Implemented |
| Profile résumé and image upload | Implemented |
| Public visitor-message submission and rate limiting | Implemented as a separate feature |
| Administrative visitor-message inbox | Implemented as a separate feature |
| Production HTTPS and end-to-end deployment verification | Pending |

The original decision date and approved architectural intent are preserved. Later implementation extensions—including visitor messaging, file uploads, and project reordering—must not be interpreted as part of the original approval unless separately recorded.

For detailed authentication and admin API contracts, refer to `Step-7.2-Authentication-Integration-Decisions.md` and `Step-7.3-Admin-API-Design-Decisions.md`.
