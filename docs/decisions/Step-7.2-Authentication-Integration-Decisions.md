# Phase 7.2 — Authentication Integration Decisions

**Project:** MyPortfolio
**Phase:** 7.2 — Authentication Integration
**Status:** Complete — backend and frontend authentication integration implemented and verified; production deployment verification remains deferred.
**Date:** 2026-11-17

---

## 1. Purpose

This document records the architectural and implementation decisions for integrating authentication into the MyPortfolio application.

The objective is to establish secure administrator authentication while preserving the architecture approved in Phase 7.1.

This phase uses Spring Security's server-side session management rather than JWT-based authentication.

## 2. Authentication Architecture

### 2.1 Authentication Strategy

**Decision:** Use server-side HTTP sessions managed by Spring Security.

Reasons:
- The application has a single administrator interface.
- The frontend and backend use a same-origin deployment architecture.
- Server-side sessions simplify session invalidation and authentication lifecycle management.
- An HttpOnly cookie prevents JavaScript from directly accessing the session identifier.

JWT authentication is not introduced.

### 2.2 Session Management

The backend uses:

- `SessionCreationPolicy.IF_REQUIRED`
- Session fixation protection through session ID rotation.
- Server-side session storage.
- Security context persistence through `SecurityContextRepository`.
- Existing logout behavior that invalidates the session and clears authentication.

### 2.3 Cookie Configuration

The session cookie configuration remains:

- HttpOnly: enabled.
- Secure: enabled in production.
- Secure: disabled in the local development profile.
- SameSite: Lax.
- Path: `/`.

The session timeout is configured as 30 minutes.

## 3. Authentication Endpoints

The following endpoints form the authentication API.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/auth/csrf` | Obtain a CSRF token |
| POST | `/api/auth/login` | Authenticate using JSON credentials |
| GET | `/api/auth/me` | Retrieve the current authenticated administrator |
| POST | `/api/auth/logout` | Invalidate the authenticated session |

### 3.1 Login Request

The login endpoint accepts JSON credentials:

```json
{
  "email": "admin@example.com",
  "password": "password"
}
```

Successful authentication returns:

```json
{
  "authenticated": true
}
```

Invalid credentials return HTTP 401 with a generic error message.

### 3.2 Authentication Status

`GET /api/auth/me` returns the authentication status, email, and role of the current authenticated user.

The `/api/auth/me` and `/api/auth/csrf` responses, along with successful login responses, use `Cache-Control: no-store`.

### 3.3 CSRF Token

`GET /api/auth/csrf` returns the CSRF header name and token.

The client must submit the token in the configured request header for protected state-changing operations.

The CSRF token is rotated after successful authentication.

## 4. Backend Implementation Decisions

### 4.1 JSON Authentication Converter

**Class:** `JsonLoginAuthenticationConverter`

Responsibility:
- Read JSON login credentials.
- Validate required fields.
- Convert credentials into an unauthenticated Spring Security authentication token.
- Reject malformed or incomplete requests.

### 4.2 JSON Authentication Filter

**Class:** `JsonLoginAuthenticationFilter`

Responsibility:
- Match `POST /api/auth/login`.
- Delegate credential verification to `AuthenticationManager`.
- Apply session authentication strategies.
- Rotate the session ID.
- Apply CSRF token rotation.
- Persist the successful authentication through the configured security context repository.
- Return JSON authentication responses.

The filter extends Spring Security's `AbstractAuthenticationProcessingFilter`.

### 4.3 Credential Verification

Existing authentication infrastructure is preserved:

- `DatabaseUserDetailsService`
- `AuthenticationManager`
- `DaoAuthenticationProvider`
- BCrypt password encoding
- Database-backed user accounts
- Existing administrator role authorization

No new authentication mechanism replaces these components.

### 4.4 CSRF Configuration

A shared `HttpSessionCsrfTokenRepository` is configured for Spring Security and supplied to the JSON login filter.

CSRF protection remains enabled.

### 4.5 Exception Handling

`GlobalExceptionHandler` now handles `ResponseStatusException` while preserving the intended HTTP status and the standard `ApiErrorResponse` structure.

Authentication failures use generic messages to avoid exposing whether an account exists.

## 5. Authorization

The existing authorization model remains:

- Public portfolio GET endpoints are accessible without authentication.
- Authentication endpoints are explicitly permitted where appropriate.
- `/api/auth/me` requires authentication.
- `/api/admin/**` requires `ROLE_ADMIN`.
- Unmatched requests remain denied by default.

Spring Security remains the final authorization boundary.

## 6. Verification

The following test classes were executed:

| Test class | Tests | Result |
|---|---:|---|
| `GlobalExceptionHandlerTest` | 8 | Passed |
| `JsonLoginAuthenticationFilterIntegrationTest` | 12 | Passed |
| `SecurityConfigIntegrationTest` | 10 | Passed |
| **Total** | **30** | **Passed** |

Verified behaviors include:

- Successful administrator authentication.
- Invalid password rejection.
- Unknown account rejection.
- Malformed JSON rejection.
- Missing credential rejection.
- CSRF enforcement.
- CSRF token retrieval and rotation.
- Session ID rotation after authentication.
- Authentication status retrieval.
- Session invalidation after logout.
- Public endpoint access and administrator authorization.
- Standard HTTP error responses.

**Verification command:**

```powershell
.\mvnw.cmd "-Dtest=JsonLoginAuthenticationFilterIntegrationTest,SecurityConfigIntegrationTest,GlobalExceptionHandlerTest" test
```

**Result:** BUILD SUCCESS — 30 tests, zero failures, zero errors, zero skipped.

These results verify the tested backend behaviors. They do not constitute end-to-end browser integration testing.

## 7. Deferred Work

The following work remains deferred to deployment or later hardening; it does not block Phase 7.2 completion:

- Production reverse-proxy and cookie verification.
- Production HTTPS and Secure-cookie verification.
- Rate limiting and account lockout review.

Persistent login functionality is excluded from the initial implementation.

## 8. Phase Status

The backend authentication implementation has passed its code review and the recorded integration tests.

Phase 7.2 is **complete**. The frontend login and logout flows, CSRF handling, authentication status retrieval, and protected administrator route handling have been integrated with the backend. Backend integration tests verify session persistence and invalidation after logout.

These results do not establish end-to-end browser verification. Production reverse-proxy, HTTPS, and cookie behavior remain unverified because production deployment has not yet been implemented. These items belong to the deployment verification stage.

---

**Decision:** Retain Spring Security server-side sessions, HttpOnly session cookies, and CSRF protection as the authentication foundation for MyPortfolio.