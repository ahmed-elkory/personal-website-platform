# Phase 7.3 — Admin API Design Decisions

**Project:** MyPortfolio  
**Phase:** 7.3 — Admin API Design and Integration  
**Status:** Approved design implemented; implementation status reconciled below  
**Decision date:** 2026-11-19

---

## 1. Purpose and context

This document records the approved design for exposing portfolio-management services through protected administrative REST endpoints and reconciles that design with the implemented backend and frontend.

The original decision approved the Profile, Experience, Projects, and Contact administration APIs. Those controllers, dedicated response DTOs, security enforcement, and frontend integrations have since been implemented. The implementation also includes profile image and résumé uploads, project reordering, and visitor message submission and management. These additions are recorded as implementation extensions; they do not silently replace the original approved design.

## 2. Approved architectural decisions

1. Provide dedicated controllers under `/api/admin/**` for profile, experience, projects, and contact. **Implemented.**
2. Reuse existing service methods, entities, repositories, and request DTOs where they satisfy the requirements. **Implemented.**
3. Use dedicated admin response DTOs; do not serialize JPA entities directly. **Implemented.**
4. Keep Spring Security server-side sessions as the only MyPortfolio admin authentication mechanism. JWT is not used.
5. Keep CSRF protection enabled for all state-changing requests.
6. Require `ROLE_ADMIN` for every `/api/admin/**` endpoint. Backend authorization is authoritative; frontend route protection is supplementary.
7. Preserve the approved admin UI. Change data models and add asynchronous loading/success/error behavior as needed, but do not redesign the screens.
8. Avoid new dependencies, new infrastructure, schema changes, and speculative abstractions unless implementation evidence demonstrates a need.

## 3. Approved endpoint contract

| Resource | Method | Endpoint | Purpose |
|---|---|---|---|
| Profile | GET | `/api/admin/profile` | Retrieve the singleton profile for editing |
| Profile | PUT | `/api/admin/profile` | Update the profile |
| Experience | GET | `/api/admin/experiences` | Retrieve all experiences |
| Experience | GET | `/api/admin/experiences/{id}` | Retrieve one experience |
| Experience | POST | `/api/admin/experiences` | Create an experience |
| Experience | PUT | `/api/admin/experiences/{id}` | Update an experience |
| Experience | DELETE | `/api/admin/experiences/{id}` | Delete an experience |
| Projects | GET | `/api/admin/projects` | Retrieve all projects, including unpublished drafts |
| Projects | GET | `/api/admin/projects/{id}` | Retrieve one project |
| Projects | POST | `/api/admin/projects` | Create a project |
| Projects | PUT | `/api/admin/projects/{id}` | Update a project |
| Projects | PUT | `/api/admin/projects/reorder` | Reorder projects |
| Projects | DELETE | `/api/admin/projects/{id}` | Delete a project |
| Contact | GET | `/api/admin/contact` | Retrieve singleton contact settings |
| Contact | PUT | `/api/admin/contact` | Update contact settings |

The original decision used `displayOrder` fields for ordering and did not approve a bulk-reorder endpoint. The implemented API includes `PUT /api/admin/projects/reorder` as a later implementation extension. This is an explicit deviation from the original approved contract and should be treated as part of the current API, not as an original November 19 decision.

The implemented Experience controller uses the plural route `/api/admin/experiences` (rather than the singular `/api/admin/experience` in the original approved table) and supports retrieval by ID. The Projects controller also supports retrieval by ID.

## 4. Admin response DTO requirements

Response DTOs must expose only fields required by the admin interface and must preserve the backend's domain contract.

- **Profile:** all English and Arabic fields, primary CTA target, résumé path, and profile image path.
- **Experience:** numeric ID, bilingual title/company/achievements, company URL, dates, current flag, technologies, and display order.
- **Project:** numeric ID, bilingual title/category/description/problem/architecture fields, slug, URLs, status, featured flag, published flag, technologies, and display order.
- **Contact:** email, location, social URLs, and bilingual contact-form headline/description fields required by the admin editor.

The implemented response DTOs preserve bilingual content and the fields needed by their corresponding admin screens. The Contact response also includes the bilingual headline accent fields added in the later persistence migration.

Public response DTOs remain separate. In particular, public project responses must not expose drafts or admin-only fields.

## 5. Frontend contract mapping

The existing admin UI and its approved visual design must be preserved. The frontend API layer must map explicitly between UI models and backend DTOs.

- **Profile:** maintain both language values in the frontend model. Updating one language must not erase the other language's values.
- **Experience:** represent company name bilingually as `companyEn` and `companyAr`, matching the backend model.
- **Projects:** map UI status values (`completed`, `in-progress`, `planned`) to backend enum values (`COMPLETED`, `IN_PROGRESS`, `PLANNED`) and map UI `order` to backend `displayOrder`. Use backend numeric IDs; do not create persistent records with frontend-only UUIDs.
- **Projects:** keep `featured` and `published` as independent properties.
- **Contact:** update the existing contact settings through the admin API. Public contact information remains exposed through its separate public response DTO.

The implementation also adds a separate visitor-message feature. Message submission is exposed through `POST /api/public/messages`; message records are managed through the administrative message module and remain separate from Contact settings. This is a later scope extension, not a change to the meaning of the Contact resource.

The browser will use relative same-origin `/api/admin/**` paths. State-changing requests must include credentials and a valid CSRF token obtained through the existing CSRF API/client convention. Do not expose the backend origin or secrets to browser code.

## 6. Security requirements

- Anonymous request: `401 Unauthorized`.
- Authenticated non-admin request: `403 Forbidden`.
- Authenticated administrator: allowed subject to validation and business rules.
- State-changing requests, including POST, PUT, and DELETE: valid CSRF token required.
- Session authentication uses the existing `JSESSIONID` cookie and Spring Security session lifecycle.
- Do not add JWT, bearer-token authentication, or a second authentication mechanism.
- Keep standardized API error responses.

## 7. Testing requirements

Add admin controller/security tests covering:

- Admin success paths for each supported operation.
- Anonymous and non-admin access rejection.
- CSRF rejection for state-changing operations without a token.
- Successful state-changing requests with a valid CSRF token.
- Request validation and not-found behavior.
- Response DTO mapping, including bilingual values and admin-only fields.
- Project admin retrieval includes drafts, while public retrieval continues to exclude unpublished projects.

Use the existing Spring Boot, MockMvc, JUnit, Mockito, and service integration-test conventions. Do not introduce another test framework. At least one integration flow must verify access through a real login-created session, rather than relying exclusively on mocked test users.

## 8. Scope extensions implemented after approval

The following capabilities were outside the original November 19 design but were subsequently implemented:

- **Visitor messages:** public submission through `POST /api/public/messages`, persistence, validation, rate limiting, and administrative inbox management. Message lifecycle statuses include `UNREAD`, `READ`, `ARCHIVED`, and `TRASHED`.
- **Profile file uploads:** authenticated administrative upload operations for the résumé and profile image, with dedicated storage services and public resource paths.
- **Project reordering:** a dedicated `PUT /api/admin/projects/reorder` operation.

These are recorded as later implementation extensions. They do not alter the original decision date or imply that these capabilities were part of the initial approved contract.

The following remain outside this document's implemented scope:

- Map integration or live location services.
- Additional dashboard analytics beyond data available through existing APIs.
- Redis, distributed sessions, or other speculative infrastructure.

## 9. Database content and public integration

The original inspection found placeholder singleton profile/contact records and no experience or project records. That was a historical pre-integration observation, not a statement of the current database contents.

The admin interface now provides the management path for persistent portfolio content. Public integration and fallback behavior must be documented according to the current implementation and verified runtime behavior; this document does not assert that production content has been populated or that production deployment has been verified. Do not silently substitute stale hardcoded content when a required API request fails.

## 10. Implementation status

| Area | Current status |
|---|---|
| Profile admin API and response DTO | Implemented |
| Experience admin API and response DTO | Implemented; route uses `/api/admin/experiences` |
| Projects admin API and response DTO | Implemented, including item retrieval and project reordering |
| Contact settings admin API and response DTO | Implemented |
| Profile résumé and image upload operations | Implemented as later extensions |
| Visitor message submission and persistence | Implemented as a separate public feature |
| Administrative visitor-message management | Implemented as a separate admin feature |
| Admin authorization and CSRF enforcement | Implemented through the existing Spring Security configuration |
| Frontend admin API integration | Implemented for the admin management areas |
| Controller, validation, and security tests | Implemented; see the project test suite and test reports for the current verified results |
| Production reverse-proxy and deployment verification | Deferred |

The original implementation sequence is retained as historical planning context: its planned controller, DTO, security, and frontend integration work has since been completed. Production deployment verification remains a separate task.

## 11. Approval and implementation status

The design in this document is approved as of 2026-11-19. Approval authorizes implementation planning and implementation against these contracts. It does not authorize unreviewed schema changes, visual redesign, scope expansion, or immediate production deployment.

**Current status:** The original design remains the approved architectural baseline. Its core Profile, Experience, Projects, and Contact admin APIs and frontend integrations have been implemented. The current implementation includes the explicitly documented route and scope extensions above. Production deployment verification remains deferred.
