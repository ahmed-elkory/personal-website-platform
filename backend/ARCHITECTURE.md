# MyPortfolio Backend Architecture

**Status:** Backend foundation, public and admin APIs, session-based authentication, visitor messaging, and database migrations implemented; release/deployment verification remains pending
**Backend technology:** Java 21, Spring Boot 4.1.2, Spring Web MVC,
Spring Data JPA, MySQL 9.6
**Architecture style:** Layered monolithic application
**API style:** REST / JSON
**Authentication decision:** Spring Security server-side sessions using
an HttpOnly session cookie

---
## 1. Purpose

This document defines the architecture, package organization,
responsibilities, and implementation standards for the MyPortfolio
backend.

The backend provides the API and persistence layer for the existing
Next.js public portfolio and admin interfaces.

The architecture prioritizes:

- Simplicity and maintainability.
- Clear separation of responsibilities.
- Server-side enforcement of security and business rules.
- Reliable database persistence.
- Gradual extension without unnecessary complexity.

This document complements `docs/System-Design-and-Architecture.md`. The
master project roadmap remains authoritative for phase sequencing.

## 2. Scope

The backend is responsible for:

- Serving public portfolio information.
- Managing projects, experience, profile, and contact information.
- Authenticating the administrator.
- Protecting administrative operations.
- Validating incoming requests.
- Enforcing business rules.
- Persisting data in MySQL.

The backend does not implement frontend presentation, styling,
navigation, or animations.

## 3. Technology Stack

| Technology                            | Responsibility                                      |
|:--------------------------------------|:----------------------------------------------------|
| Java 21                               | Backend programming language                        |
| Spring Boot 4.1.2                     | Application framework                               |
| Spring Web MVC                        | REST API and HTTP request handling                  |
| Spring Security                       | Authentication, authorization, and request security |
| Spring Data JPA                       | Persistence abstraction                             |
| Hibernate                             | JPA implementation and entity mapping               |
| MySQL 9.6                             | Relational database                                 |
| Flyway                                | Version-controlled database migrations              |
| Maven Wrapper                         | Build and dependency management                     |
| JUnit and Spring Boot testing support | Automated testing                                   |

Security dependencies must remain compatible with the Spring Boot
version configured in `pom.xml`.

**Authentication architecture:** Spring Security manages server-side
HTTP sessions. The browser receives an opaque session identifier in an
HttpOnly cookie. JWT issuance and Spring Security Resource Server token
validation are not part of the selected design.

## 4. Architecture Style

The backend uses a **layered monolithic architecture**.

The application runs as one Spring Boot application. Its internal layers
have separate responsibilities, but they are not independently deployed
services.

```
Next.js Frontend
       |
       | HTTP / REST / JSON
       v
+---------------------------+
|    Controller Layer       |
| HTTP requests and         |
| responses                 |
+---------------------------+
       |
       v
+---------------------------+
|      Service Layer        |
| Business rules and        |
| application operations    |
+---------------------------+
       |
       v
+---------------------------+
|     Repository Layer      |
| Database access           |
+---------------------------+
       |
       v
+---------------------------+
|       MySQL Database      |
+---------------------------+
```

Cross-cutting components, such as configuration, exception handling, and
security, support the application layers.

### Architectural principles

1.  Controllers must not contain business logic.
2.  Services coordinate application operations and enforce business
    rules.
3.  Repositories handle database persistence.
4.  Entities represent persisted domain data.
5.  DTOs define API request and response structures.
6.  Security must be enforced by the backend.
7.  Database schema changes must be version-controlled.
8.  New abstractions must solve actual requirements rather than
    hypothetical future problems.

## 5. Package Structure

The implemented backend uses a feature-oriented package structure:

```
com.myportfolio
├── auth
│   ├── AuthController.java
│   ├── AuthResponse.java
│   └── CsrfResponse.java
├── common/exception
│   ├── ApiErrorResponse.java
│   └── GlobalExceptionHandler.java
├── config
│   └── Security configuration
├── contact
│   ├── AdminContactController.java
│   ├── Contact.java
│   ├── ContactRepository.java
│   ├── ContactService.java
│   ├── PublicContactController.java
│   └── dto/
├── experience
│   ├── AdminExperienceController.java
│   ├── Experience.java
│   ├── ExperienceRepository.java
│   ├── ExperienceService.java
│   ├── ExperienceTechnology.java
│   ├── PublicExperienceController.java
│   └── dto/
├── message
│   ├── AdminMessageController.java
│   ├── ContactMessage.java
│   ├── ContactMessageRateLimiter.java
│   ├── ContactMessageRepository.java
│   ├── ContactMessageService.java
│   ├── ContactMessageStatus.java
│   ├── PublicMessageController.java
│   └── dto/
├── profile
│   ├── AdminProfileController.java
│   ├── Profile.java
│   ├── ProfileImageStorageService.java
│   ├── ProfileRepository.java
│   ├── ProfileService.java
│   ├── PublicProfileController.java
│   ├── PublicProfileImageController.java
│   ├── PublicResumeController.java
│   └── dto/
├── project
│   ├── AdminProjectController.java
│   ├── Project.java
│   ├── ProjectRepository.java
│   ├── ProjectService.java
│   ├── ProjectStatus.java
│   ├── ProjectTechnology.java
│   ├── PublicProjectController.java
│   └── dto/
├── shared/BaseEntity.java
├── user
│   ├── User.java
│   └── UserRepository.java
└── BackendApplication.java
```

The package tree summarizes the implemented feature organization. Individual DTO and configuration class names are maintained with their feature responsibilities. Do not create speculative abstractions beyond actual requirements.

### Package responsibilities

- Feature packages group the entity, repository, service, controller,
  and DTOs related to a business capability.
- `common/exception` contains shared API error handling.
- `shared` contains genuinely shared domain infrastructure such as
  `BaseEntity`.
- `user` contains the existing administrator identity entity and
  repository.
- Security configuration and authentication code must remain cohesive
  and must not be duplicated across feature packages.

## 6. Request Processing

A typical public API request follows this sequence:

1.  The Next.js frontend sends an HTTP request.
2.  Spring Security evaluates the request access rules.
3.  The controller receives an allowed request.
4.  Request validation is performed.
5.  The controller calls the relevant service.
6.  The service applies application rules.
7.  The service calls a repository when persistence is required.
8.  The repository accesses MySQL through JPA.
9.  The service returns the result.
10. The controller produces the HTTP response.

Requests that do not require database access need not pass through every
layer.

## 7. API Design

The API uses REST conventions and JSON request and response bodies.

### 7.1 Implemented public endpoints

| Method | Endpoint                      | Purpose                             | Access |
|:-------|:------------------------------|:------------------------------------|:-------|
| GET    | `/api/public/profile`         | Retrieve public profile information | Public |
| GET    | `/api/public/experience`      | Retrieve public experience entries  | Public |
| GET    | `/api/public/projects`        | Retrieve public projects            | Public |
| GET    | `/api/public/projects/{slug}` | Retrieve one public project by slug | Public |
| GET    | `/api/public/contact`         | Retrieve public contact information | Public |

These public endpoints remain accessible without administrator
authentication.

### 7.2 Authentication endpoints

| Method | Endpoint | Purpose | Access |
|:-------|:---------|:--------|:-------|
| GET | `/api/auth/csrf` | Obtain a CSRF token | Public |
| POST | `/api/auth/login` | Authenticate the administrator and establish a server-side session | Public endpoint with credential validation |
| GET | `/api/auth/me` | Retrieve the current authenticated administrator/session state | Authenticated |
| POST | `/api/auth/logout` | Invalidate the current server-side session | Authenticated |

CSRF protection applies to unsafe requests. Successful authentication
rotates the session identifier and CSRF token. Logout invalidates the
server-side session.

### 7.3 Administrative endpoints

The Phase 7.3 admin API design is implemented. The approved contracts
and documented extensions are recorded in
`docs/decisions/Step-7.3-Admin-API-Design-Decisions.md`.

Implemented administrative API capabilities include:

- Profile: read and update profile information; upload and manage
  profile image and résumé assets through dedicated endpoints.
- Experience: list, retrieve by ID, create, update, and delete entries.
- Projects: list, retrieve by ID, create, update, delete, and reorder.
- Contact settings: retrieve and update public contact information.
- Contact messages: list/filter messages, retrieve a message, update
  lifecycle status, restore trashed messages, and permanently delete
  messages subject to lifecycle rules.

Visitor message submission is separate from contact settings and is
provided through `POST /api/public/messages`. Admin message lifecycle
statuses are `UNREAD`, `READ`, `ARCHIVED`, and `TRASHED`.

Every administrative endpoint requires an authenticated administrator
session with `ROLE_ADMIN`. State-changing requests remain subject to CSRF
protection. Controllers map request and response DTOs and do not serialize
JPA entities directly.

### 7.4 API conventions

- Use appropriate HTTP methods and status codes.
- Validate request data on the server.
- Return consistent error responses.
- Avoid exposing internal entities unnecessarily.
- Never expose credentials, password hashes, session identifiers, or
  other authentication secrets in API responses.
- Do not treat frontend validation or hidden admin routes as a
  replacement for backend validation and authorization.

Exact DTO fields and detailed request/response schemas will be defined
when the corresponding operations are implemented.

## 8. Database Architecture

MySQL is the relational database and persistent source of truth.

Spring Data JPA provides the persistence abstraction, while Hibernate
handles entity mapping.

Flyway manages version-controlled database schema changes.

### Database principles

1.  Database schema changes must be represented by migrations.
2.  Migrations must be committed to version control.
3.  Migrations V1–V8 define the current application schema. Applied migrations must not be edited. Create a new migration for future schema changes when required.
4.  JPA must validate the expected schema rather than silently creating
    or modifying production tables.
5.  Database credentials must be supplied through environment-specific
    configuration.
6.  Database access must use the dedicated application account rather
    than the MySQL root account.

### Existing user storage

The existing `users` table and `User` entity are the foundation for
administrator authentication. The schema includes the administrator
email, password hash, enabled state, and persisted role. The controlled
administrator is assigned `ROLE_ADMIN`; the database migrations also
enforce the single-administrator account constraint. Reuse this entity
and table; do not create a second administrator table or duplicate user
entity.

Public registration remains disabled. Administrator provisioning is a
controlled operation.

The current database has eight application tables: `users`, `profiles`,
`experiences`, `experience_technologies`, `projects`,
`project_technologies`, `contacts`, and `contact_messages`. Flyway
migrations V1–V8 define the schema. Future schema changes must use a new
migration.

## 9. Security Architecture

### 9.1 Authentication decision

The selected authentication mechanism is **Spring Security server-side
session authentication**.

The system is a small personal portfolio with one controlled
administrator, anonymous public visitors, one Next.js application, and
one Spring Boot API. Server-side sessions meet these requirements
without introducing JWT issuance, signing, parsing, or token-validation
infrastructure.

The browser stores only an opaque session identifier in a cookie.
Authentication state is maintained by the server-side HTTP session.

### 9.2 Authentication flow

1.  The administrator submits an email and password to
    `POST /api/auth/login`.
2.  Spring Security authenticates the credentials using the configured
    authentication provider and password encoder.
3.  On successful authentication, the application establishes a
    server-side HTTP session.
4.  The browser receives the session identifier in a cookie.
5.  The browser automatically sends the cookie with subsequent
    applicable requests.
6.  Spring Security resolves the session and its authenticated security
    context.
7.  Protected administrative endpoints allow only the provisioned
    administrator.
8.  Logout invalidates the server-side session.

The session cookie is not a JWT and does not contain user claims. It is
a random identifier that refers to server-side session state.

### 9.3 Session and cookie protections

The implementation must enforce and test the following:

- **HttpOnly:** the session cookie must not be readable by frontend
  JavaScript.
- **Secure:** the session cookie must be sent only over HTTPS in
  production. Local HTTP development may require a separate local
  setting.
- **SameSite:** use `Lax` initially as defense in depth, while retaining
  explicit CSRF protection.
- **Session fixation protection:** rotate the session identifier after
  successful authentication using Spring Security’s session-fixation
  protection.
- **Expiration:** configure a reasonable session timeout.
- **Logout:** invalidate the server-side session and clear the browser
  cookie.
- **CSRF:** keep CSRF protection enabled because browser cookies are
  sent automatically with requests.
- **HTTPS:** mandatory in production.
- **Secrets:** keep database credentials and other secrets outside
  source control.

HttpOnly prevents JavaScript from reading the session cookie; it does
not make a stolen cookie harmless. A stolen active session identifier
can be used to impersonate the administrator until the session is
invalidated or expires. XSS prevention, HTTPS, CSRF protection, and
secure device practices remain important.

The CSRF token is separate from the authentication session cookie. The
frontend must obtain and submit the CSRF token according to the chosen
Spring Security integration. SameSite is an additional control, not a
replacement for CSRF protection.

### 9.4 Session storage and deployment assumptions

Initially, the application may use the servlet container’s in-process
session storage for a single backend instance. Restarting that instance
will invalidate its in-memory sessions.

If the application later runs multiple backend instances, session
sharing or a deliberate routing strategy will be required. Do not add
Redis or distributed session infrastructure to the current MVP without a
real deployment requirement.

The planned same-domain NGINX deployment simplifies browser cookie and
cross-origin configuration. The reverse proxy must preserve the HTTPS
request context correctly so production security settings are applied.

### 9.5 Authorization

- Public portfolio read endpoints remain anonymous.
- Administrative endpoints require an authenticated administrator.
- The frontend’s admin routes are not a security boundary.
- No public registration endpoint is allowed.
- The administrator account is provisioned through a controlled process.
- - The `User` model includes a persisted role. Administrative endpoints require `ROLE_ADMIN`, and the database enforces the single-admin account constraint.

### 9.6 Security error handling

Authentication failures should return HTTP 401. Authenticated users
without the required authority should receive HTTP 403.

Spring Security’s authentication entry point and access-denied handler
must produce responses consistent with the existing `ApiErrorResponse`
structure where practical. MVC exception handling alone is insufficient
for failures raised in the security filter chain.

JWT generation, JWT cookies, bearer-token validation, and Spring
Security Resource Server are not part of this selected architecture.

## 10. Validation and Error Handling

Validation must be enforced by the backend even when the frontend
performs its own checks.

Validation may include:

- Required fields.
- String length limits.
- Valid URL formats where appropriate.
- Valid identifiers.
- Domain-specific constraints.
- Authentication and authorization requirements.

Error responses should communicate the problem without exposing internal
stack traces, SQL details, credentials, session identifiers, or other
sensitive information.

The existing API error response uses timestamp, status, error, message,
and path fields. Security-specific 401 and 403 responses should follow
this response contract where practical.

## 11. Transaction Management

Transactions should be used where multiple database operations must
succeed or fail together.

Transaction boundaries will generally belong in the service layer when
an application operation requires them.

Read-only transaction optimizations may be introduced where appropriate,
but should not be applied mechanically to every method.

## 12. Testing Strategy

The backend must be tested incrementally.

### Unit tests

Test business rules and service behavior independently where practical.

### Web-layer tests

Test controller behavior, request validation, response status codes, and
API response structures.

### Persistence and integration tests

Verify repository behavior, database mappings, and migrations against a
real or appropriately managed test database.

### Security tests

Verify at minimum that:

- Public endpoints remain accessible anonymously.
- Login rejects invalid credentials.
- Successful login establishes a session.
- The session cookie has the required attributes in the applicable
  environment.
- Protected administrative endpoints reject unauthenticated requests.
- Authenticated non-admin users cannot access administrator operations.
- CSRF protection rejects unsafe requests without a valid token.
- Logout invalidates the session.
- An expired or invalidated session cannot access protected endpoints.
- Session fixation protection changes the session identifier on
  authentication.

Tests must verify actual behavior rather than merely checking that the
application starts.

## 13. Configuration and Secrets

The application uses separate Spring profiles for local development,
integration testing, and production.

### Shared Configuration

`application.properties` contains common application settings
and defines `local` as the default profile.

Database credentials must not be stored in shared configuration.

### Local Development

Profile: `local`

Configuration file:

`src/main/resources/application-local.properties`

Uses the dedicated local development database.

Local configuration files containing credentials must remain
excluded from version control.

### Integration Testing

Profile: `test`

Configuration file:

`src/test/resources/application-test.properties`

Uses the dedicated integration-test database.

The tracked `application-test.example.properties` provides
a template without real credentials.

The actual test configuration must remain excluded from
version control.

### Production

Profile: `prod`

Configuration file:

`src/main/resources/application-prod.properties`

Production database credentials are supplied through runtime
environment variables:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`

Production must not use local database credentials or fallback
database configurations.

### Security Rules

- Never commit real passwords or secrets.
- Never hardcode production credentials.
- Never print secret values in logs.
- Keep development, test, and production databases separate.
- Keep local configuration files containing credentials out
  of version control.
- Use deployment-managed secrets for production.

## 14. Build and Development Workflow

The Maven Wrapper is the standard way to build and test the backend.

From the `backend/` directory, use:

```powershell
.\mvnw.cmd test
```

The backend should compile and pass its tests before a change is
considered complete.

The application should be run locally and its behavior verified as
implementation progresses.

Docker, CI/CD, and production deployment belong to later roadmap stages.

## 15. Out of Scope

The initial backend does not require:

- JWT authentication.
- OAuth2 Authorization Server.
- Microservices.
- Distributed messaging.
- Real-time infrastructure.
- Kubernetes.
- A complex domain-driven design framework.
- A generic repository layer on top of Spring Data JPA.
- Premature caching or high-scale optimizations.
- Public administrator registration.
- Distributed session storage before multiple backend instances are
  actually required.

Additional capabilities must be justified by actual requirements.

## 16. Implementation Status

### Implemented

- Spring Boot application foundation and Maven Wrapper.
- Java 21 development environment.
- MySQL database connection and `myportfolio` database.
- Flyway migrations V1–V8.
- JPA entities and repositories for the current domain model.
- Public REST endpoints for profile, experience, projects, and contact.
- Public visitor-message submission endpoint.
- Admin profile, experience, project, and contact controllers.
- Admin contact-message inbox and lifecycle operations.
- Dedicated request and response DTOs for public and admin APIs.
- Profile image and résumé upload/storage endpoints with file validation.
- Shared API error response and global exception handling.
- Database-backed administrator authentication.
- Persisted `ADMIN` role and single-administrator database constraint.
- Spring Security server-side sessions and `JSESSIONID` cookie configuration.
- CSRF protection, session fixation protection, and logout invalidation.
- Login, current-authentication, CSRF, and logout endpoints.
- Admin endpoint authorization through `ROLE_ADMIN`.
- Contact-message lifecycle statuses: `UNREAD`, `READ`, `ARCHIVED`,
  and `TRASHED`.
- Backend integration and security tests for implemented capabilities.

### Integration status

- Frontend public API integration — implemented.
- Frontend authentication integration — implemented.
- Frontend admin CRUD integration — implemented.
- Dashboard uses existing profile, project, and experience admin APIs;
  no dedicated dashboard aggregation endpoint is implemented or needed
  for the current scope.

### Remaining release / deployment work

- Final repository-wide build and test verification.
- Docker and Docker Compose release setup.
- Production environment and secret provisioning.
- Production database setup and migration verification.
- Domain, HTTPS, and NGINX reverse-proxy configuration.
- Production cookie/security behavior verification.
- Deployment and production smoke testing.

JWT authentication and Spring Security Resource Server token validation
are not part of the selected MyPortfolio authentication architecture.
Verify the actual Maven dependency tree before changing dependencies;
this architecture document alone is not evidence that a dependency is
currently present or unused.

The presence of a planned component in this document does not mean that
component has been implemented or verified.## 17. Implementation Sequence

The backend work follows the existing master roadmap. Backend
initialization, configuration, persistence, public APIs, security,
authentication, and frontend/backend integration are implemented.
The next project objective is Phase 8 — Release & Deployment Readiness:

1. Final repository-wide build and test verification.
2. Docker and Docker Compose release setup.
3. Production configuration, secrets, and database provisioning.
4. Domain, HTTPS, and NGINX reverse-proxy configuration.
5. Deployment and production smoke testing.
6. CI/CD setup and verification.

The master roadmap remains authoritative. This document defines backend
architecture; it does not introduce a separate roadmap or change the
existing phase numbering.

## 18. Architecture Principles Summary

1.  Keep the backend a single, layered Spring Boot application.
2.  Separate HTTP handling, business rules, and persistence.
3.  Keep security enforcement on the server.
4.  Use DTOs to define API contracts.
5.  Manage database schema changes through Flyway.
6.  Validate requests and handle errors consistently.
7.  Test the behavior of each implemented layer.
8.  Keep configuration and secrets environment-specific.
9.  Avoid unnecessary dependencies and speculative abstractions.
10. Keep documentation accurate about what is implemented versus
    planned.
