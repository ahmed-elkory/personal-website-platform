# Step 6.1 — Authentication and Security Architecture Decisions

## 1. Status

Accepted — November 2026.

## 2. Context

MyPortfolio requires a secure administrative interface that allows one administrator to manage portfolio content.

The application does not require public registration or multiple administrator accounts.

The architecture must protect authentication credentials, administrative operations, and sensitive application configuration while remaining straightforward to operate and maintain.

## 3. Authentication Decisions

- Authentication method: Email and password.
- Administrator accounts: One controlled administrator account.
- Public registration: Not supported.
- Password hashing: BCrypt.
- Authentication mechanism: Spring Security server-side sessions.
- Session creation and validation: Spring Boot.
- Authorization: Explicit administrator authority; authentication alone must not grant administrative access.

The existing `users` table and `User` entity will be reused. A second user table or duplicate user entity must not be introduced.

The administrator account must be provisioned through a controlled backend or operational process. No public endpoint may create administrator accounts.

## 4. Session Transport and Storage

The browser will receive an opaque session identifier in an HTTP-only cookie. Authentication state will be maintained on the backend; the browser will not receive or store a JWT.

Initial cookie requirements:

| Attribute | Decision                                                          |
|-----------|-------------------------------------------------------------------|
| HttpOnly  | true                                                              |
| Secure    | true in production; local development may require false over HTTP |
| SameSite  | Lax initially                                                     |
| Path      | /                                                                 |
| Domain    | Omit the Domain attribute; use a host-only cookie                 |

The session cookie is a bearer credential. Its visibility in browser developer tools is expected; `HttpOnly` prevents JavaScript from reading it, but does not make it invisible to the browser owner or protect an already-stolen active session.

The backend must rotate the session identifier after successful authentication to protect against session fixation.

Session expiration must be configured. Logout must invalidate the server-side session and clear the browser cookie using matching cookie attributes.

## 5. CSRF Protection

CSRF protection must remain enabled because the browser automatically sends the session cookie with eligible requests.

- Use Spring Security’s CSRF protection.
- The frontend must obtain and submit the CSRF token using the mechanism configured by the backend.
- If a cookie-based CSRF token repository is selected, document its cookie and request-header names and ensure the frontend can read only the CSRF token—not the session cookie.
- SameSite=Lax is defense in depth; it is not a replacement for CSRF protection.
- CSRF token initialization, validation, and logout behavior must be covered by automated tests.

## 6. Authorization

- Public endpoints remain accessible without authentication.
- Administrative endpoints require explicit administrator authority.
- Authentication must not automatically grant administrative access to arbitrary users.
- Public registration is disabled.
- Unknown API endpoints must not become publicly accessible by default.
- Unauthorized requests must receive a consistent 401 response; authenticated users without the required authority must receive a consistent 403 response.

## 7. Deployment Architecture

The target deployment uses one public origin.

Example:

`https://portfolio.example.com`

NGINX acts as the reverse proxy:

- `/api/**` routes to Spring Boot.
- Other application routes route to Next.js.

The browser communicates with both applications through the same origin. This simplifies cookie and CORS configuration.

HTTPS is mandatory in production. The session cookie must use the Secure attribute in production.

The initial deployment may use in-process sessions with a single backend instance. A backend restart will invalidate active sessions. If the application later runs multiple backend instances, a shared session store or an explicitly designed session-routing strategy will be required. Do not introduce Redis or distributed session infrastructure in the initial implementation without a demonstrated need.

## 8. Secrets Management

- No passwords, session secrets, or other sensitive configuration may be committed to Git.
- Production secrets must be supplied through environment variables or a secure secret manager.
- Database credentials must remain outside version control.
- Passwords must be stored only as BCrypt hashes.
- Session identifiers must be generated and managed securely by the backend.

## 9. Security Principles

- Least privilege.
- Secure password storage.
- HTTP-only authentication cookie.
- CSRF protection.
- HTTPS in production.
- Explicit authorization rules.
- Session identifier rotation after authentication.
- Configured session expiration.
- Secure logout and server-side session invalidation.
- No sensitive information in API error responses.
- No public registration or unrestricted administrator provisioning.

## 10. Alternatives Considered

### JWT in an HTTP-only cookie

JWT in an HTTP-only cookie was the initial proposal. It can keep the token inaccessible to frontend JavaScript and allows the browser to transmit it automatically. However, it still requires CSRF protection, token expiration and revocation considerations, signing-key management, and additional lifecycle handling.

### Server-side sessions — selected

Server-side sessions fit this application’s single-administrator, same-origin architecture. The backend maintains authentication state, while the browser holds only an opaque session identifier. This avoids introducing JWT issuance, signing, validation, and revocation complexity that is not needed for the current scope.

The session cookie is still a sensitive bearer credential. HttpOnly reduces direct JavaScript access but does not make a stolen session harmless. CSRF protection, HTTPS, session rotation, expiration, and logout invalidation remain required.

## 11. Consequences and Future Considerations

- Spring Security will use server-side session authentication; JWT generation and Resource Server validation are not part of the selected design.
- The `spring-boot-starter-security` dependency is required.
- The OAuth2 Resource Server dependency should be removed if no other implemented feature requires it.
- No JWT signing keys or JWT-specific configuration are required for this session-based design.
- A single backend instance can use the default server-side session mechanism initially.
- Backend restarts invalidate in-process sessions.
- Multiple backend instances will require shared session storage or a deliberate routing strategy.
- The frontend must send the session cookie automatically and include the CSRF token on protected state-changing requests.
- Security filter-chain behavior, cookie attributes, session fixation protection, expiration, logout, 401/403 responses, and authorization boundaries must be verified with automated tests.

This decision applies to the current MyPortfolio scope. Revisit it only if requirements materially change—for example, multiple independent clients, third-party API access, or distributed backend deployment.
