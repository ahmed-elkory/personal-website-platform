# Phase 5.3 — Domain Model and Persistence Decisions

**Project:** MyPortfolio  
**Phase:** 5 — Spring Boot Backend  
**Sub-phase:** 5.3 — Domain Model and Persistence  
**Status:** Design approved; database schema and persistence implementation completed.

## 1. Purpose and scope

This document is the source of truth for the initial MyPortfolio database design. The application uses a simple layered monolith:

```text
Next.js public/admin frontend
          |
          v
Spring Boot REST API
          |
          v
        MySQL
```

The initial domain model defined seven application tables. The implemented schema has since evolved through eight Flyway migrations and currently contains eight application tables:

- `users`
- `profiles`
- `experiences`
- `experience_technologies`
- `projects`
- `project_technologies`
- `contacts`
- `contact_messages`

The database schema is managed through Flyway. JPA entities and repositories implement the persistence model, with Hibernate configured to validate rather than generate schema changes.

The `flyway_schema_history` table is maintained by Flyway and is not an application domain table.

## 2. Finalized domain schemas

### 2.1 `users`

| Column | MySQL type | Nullability | Default / constraint |
|---|---|---|---|
| `id` | BIGINT | NOT NULL | AUTO_INCREMENT, primary key |
| `email` | VARCHAR(254) | NOT NULL | UNIQUE |
| `password_hash` | VARCHAR(255) | NOT NULL | Store BCrypt hash only |
| `enabled` | BOOLEAN | NOT NULL | DEFAULT TRUE |
| `role` | VARCHAR(20) | NOT NULL | Java enum stored as string; ADMIN |
| `created_at` | TIMESTAMP | NOT NULL | DEFAULT CURRENT_TIMESTAMP |
| `updated_at` | TIMESTAMP | NOT NULL | Automatic update timestamp |

Decisions:
- Admin login uses email; no username and no public registration.
- Normalize email in the service layer: trim and lowercase using `Locale.ROOT`.
- Never store plaintext passwords.
- Provision the initial admin through a controlled process, not a hard-coded migration.
- The persisted role identifies the administrator through explicit `ROLE_ADMIN` authorization.
- The database enforces the supported ADMIN role and the single-admin account constraint.
- The “Persist session” checkbox is authentication behavior, not a database column.
- Additional index: unique email only.

### 2.2 `profiles`

| Column | MySQL type | Nullability | Default / constraint |
|---|---|---|---|
| `id` | BIGINT | NOT NULL | AUTO_INCREMENT, primary key |
| `singleton_id` | TINYINT | NOT NULL | DEFAULT 1, UNIQUE |
| `full_name_en` | VARCHAR(150) | NOT NULL | |
| `full_name_ar` | VARCHAR(150) | NULL | |
| `eyebrow_en` | VARCHAR(200) | NULL | |
| `eyebrow_ar` | VARCHAR(200) | NULL | |
| `headline_en` | VARCHAR(255) | NOT NULL | |
| `headline_ar` | VARCHAR(255) | NULL | |
| `bio_en` | VARCHAR(300) | NULL | |
| `bio_ar` | VARCHAR(300) | NULL | |
| `editorial_headline_en` | VARCHAR(255) | NULL | |
| `editorial_headline_ar` | VARCHAR(255) | NULL | |
| `philosophy_en` | TEXT | NULL | |
| `philosophy_ar` | TEXT | NULL | |
| `primary_cta_label_en` | VARCHAR(100) | NULL | |
| `primary_cta_label_ar` | VARCHAR(100) | NULL | |
| `primary_cta_target` | VARCHAR(500) | NULL | Shared between locales |
| `resume_label_en` | VARCHAR(100) | NULL | |
| `resume_label_ar` | VARCHAR(100) | NULL | |
| `resume_file_path` | VARCHAR(500) | NULL | Relative file reference |
| `profile_image_path` | VARCHAR(500) | NULL | Relative file reference |
| `created_at` | TIMESTAMP | NOT NULL | DEFAULT CURRENT_TIMESTAMP |
| `updated_at` | TIMESTAMP | NOT NULL | Automatic update timestamp |

Decisions:
- One profile only; unique `singleton_id` enforces this at database level.
- English full name and headline are required; Arabic versions are optional.
- English and Arabic bios are limited to 300 characters for now.
- CTA labels are bilingual; target is shared.
- Store relative file references, not binary file contents.
- Resume files use the `/cv/resume.pdf` path, and profile images use the `/images/profile/default-avatar.svg` path.
- Runtime uploads must not write to Next.js `public`, because it is part of frontend build/deployment assets.
- Future uploads are planned outside frontend source, e.g. `storage/profile/images`, `storage/profile/resumes`, and `storage/projects`.
- For replacement: upload and validate the new file, update the database reference only after success, and retain the old file for recovery. Cleanup is a separate maintenance process.
- Cloudflare Free is the preferred production CDN direction, subject to plan limits and actual configuration. Use versioned filenames for cache busting. CDN delivery is a production concern, not a database entity.
- Additional index: unique singleton constraint only.

### 2.3 `experiences`

| Column | MySQL type | Nullability | Default / constraint |
|---|---|---|---|
| `id` | BIGINT | NOT NULL | AUTO_INCREMENT, primary key |
| `title_en` | VARCHAR(200) | NOT NULL | |
| `title_ar` | VARCHAR(200) | NULL | |
| `company_en` | VARCHAR(200) | NOT NULL | |
| `company_ar` | VARCHAR(200) | NULL | |
| `company_url` | VARCHAR(2048) | NULL | Backend validates HTTP/HTTPS |
| `start_date` | VARCHAR(100) | NOT NULL | Display text, e.g. `May 2024` |
| `end_date` | VARCHAR(100) | NULL | |
| `is_current` | BOOLEAN | NOT NULL | |
| `achievements_en` | TEXT | NULL | |
| `achievements_ar` | TEXT | NULL | |
| `display_order` | INT | NOT NULL | DEFAULT 0 |
| `created_at` | TIMESTAMP | NOT NULL | DEFAULT CURRENT_TIMESTAMP |
| `updated_at` | TIMESTAMP | NOT NULL | Automatic update timestamp |

Decisions:
- English title and company are required; Arabic versions are optional.
- Company name is bilingual.
- Dates are display strings, not SQL DATE values.
- `is_current = TRUE` requires `end_date IS NULL`; `is_current = FALSE` requires `end_date IS NOT NULL`.
- Enforce date-state consistency in the service layer and with a database CHECK constraint.
- Achievements are optional, one TEXT field per language.
- `company_url` is optional; backend validates HTTP/HTTPS.
- Order by `display_order` ascending.
- Additional index: `display_order`.
- No unique constraint on company or title.

### 2.4 `experience_technologies`

| Column | MySQL type | Nullability | Default / constraint |
|---|---|---|---|
| `id` | BIGINT | NOT NULL | AUTO_INCREMENT, primary key |
| `experience_id` | BIGINT | NOT NULL | FK to `experiences.id` |
| `technology` | VARCHAR(100) | NOT NULL | Case-insensitive uniqueness per experience |
| `display_order` | INT | NOT NULL | DEFAULT 0 |
| `created_at` | TIMESTAMP | NOT NULL | DEFAULT CURRENT_TIMESTAMP |
| `updated_at` | TIMESTAMP | NOT NULL | Automatic update timestamp |

Decisions:
- One experience has many technology entries.
- Parent deletion cascades to its technology rows.
- No duplicate technology within the same experience.
- `React`, `react`, and `REACT` count as duplicates.
- Trim technology values before saving.
- Composite unique constraint: `(experience_id, technology)`.
- The composite index supports FK lookups; no separate `experience_id` index is needed.
- Preserve order using `display_order` ascending.

### 2.5 `projects`

| Column | MySQL type | Nullability | Default / constraint |
|---|---|---|---|
| `id` | BIGINT | NOT NULL | AUTO_INCREMENT, primary key |
| `title` | VARCHAR(200) | NOT NULL | |
| `title_ar` | VARCHAR(200) | NULL | |
| `slug` | VARCHAR(200) | NOT NULL | UNIQUE |
| `category` | VARCHAR(120) | NULL | |
| `category_ar` | VARCHAR(120) | NULL | |
| `description` | TEXT | NOT NULL | |
| `description_ar` | TEXT | NULL | |
| `problem_solved` | TEXT | NULL | |
| `problem_solved_ar` | TEXT | NULL | |
| `architecture_strategy` | TEXT | NULL | |
| `architecture_strategy_ar` | TEXT | NULL | |
| `repository_url` | VARCHAR(2048) | NULL | |
| `demo_url` | VARCHAR(2048) | NULL | |
| `image_url` | VARCHAR(2048) | NULL | |
| `status` | VARCHAR(20) | NOT NULL | Java enum stored as VARCHAR |
| `featured` | BOOLEAN | NOT NULL | DEFAULT FALSE |
| `published` | BOOLEAN | NOT NULL | DEFAULT FALSE |
| `display_order` | INT | NOT NULL | DEFAULT 0 |
| `created_at` | TIMESTAMP | NOT NULL | DEFAULT CURRENT_TIMESTAMP |
| `updated_at` | TIMESTAMP | NOT NULL | Automatic update timestamp |

Decisions:
- English title and description are required; Arabic versions are optional.
- Category, problem solved, and architecture strategy are bilingual.
- URLs are optional.
- Java enum values: `COMPLETED`, `IN_PROGRESS`, `PLANNED`; store as `VARCHAR(20)`, not MySQL ENUM.
- `featured` and `published` are independent. Any status may be intentionally published.
- New projects default to unpublished and not featured.
- Public API must filter `published = TRUE`; frontend hiding alone is not sufficient.
- Technologies are stored in a child table.
- Normalize slugs in the service: trim, lowercase, replace spaces with hyphens, validate format, and enforce database uniqueness.
- Slugs remain stable when titles change; they can be changed manually.
- Additional index: composite `(published, display_order)` for public filtering and ordering.

### 2.6 `project_technologies`

| Column | MySQL type | Nullability | Default / constraint |
|---|---|---|---|
| `id` | BIGINT | NOT NULL | AUTO_INCREMENT, primary key |
| `project_id` | BIGINT | NOT NULL | FK to `projects.id` |
| `technology` | VARCHAR(100) | NOT NULL | Case-insensitive uniqueness per project |
| `display_order` | INT | NOT NULL | DEFAULT 0 |
| `created_at` | TIMESTAMP | NOT NULL | DEFAULT CURRENT_TIMESTAMP |
| `updated_at` | TIMESTAMP | NOT NULL | Automatic update timestamp |

Decisions:
- One project has many technology entries.
- Parent deletion cascades to its technology rows.
- No duplicate technology within the same project; uniqueness is case-insensitive.
- Trim technology values before saving.
- Composite unique constraint: `(project_id, technology)`.
- The composite index supports FK lookups; no separate `project_id` index is needed.
- Preserve order using `display_order` ascending.

### 2.7 `contacts`

| Column | MySQL type | Nullability | Default / constraint |
|---|---|---|---|
| `id` | BIGINT | NOT NULL | AUTO_INCREMENT, primary key |
| `singleton_id` | TINYINT | NOT NULL | DEFAULT 1, UNIQUE |
| `email` | VARCHAR(254) | NOT NULL | Normalized public contact email |
| `location` | VARCHAR(200) | NULL | |
| `github_url` | VARCHAR(2048) | NULL | |
| `linkedin_url` | VARCHAR(2048) | NULL | |
| `x_url` | VARCHAR(2048) | NULL | |
| `form_headline_en` | VARCHAR(200) | NULL | |
| `form_headline_ar` | VARCHAR(200) | NULL | |
| `form_description_en` | TEXT | NULL | |
| `form_description_ar` | TEXT | NULL | |
| `form_headline_accent_en` | VARCHAR(200) | NULL | |
| `form_headline_accent_ar` | VARCHAR(200) | NULL | |
| `created_at` | TIMESTAMP | NOT NULL | DEFAULT CURRENT_TIMESTAMP |
| `updated_at` | TIMESTAMP | NOT NULL | Automatic update timestamp |

Decisions:
- One primary contact record, enforced by unique `singleton_id`.
- Public contact email is independent of the admin login email.
- Normalize email by trimming and lowercasing with `Locale.ROOT`; validate format.
- Location and social links are optional; provided social URLs must use HTTP/HTTPS.
- Contact headline and description support English and Arabic.
- Map-style preview is visual only, not a live map.
- Visitor-submitted messages are stored separately in `contact_messages`.
- Contact configuration and visitor message management are separate domain responsibilities.
- Additional index: unique singleton constraint only.

### 2.8 `contact_messages`

| Column | MySQL type | Nullability | Default / constraint |
|---|---|---|---|
| `id` | BIGINT | NOT NULL | AUTO_INCREMENT, primary key |
| `name` | VARCHAR(100) | NOT NULL | |
| `email` | VARCHAR(254) | NOT NULL | |
| `subject` | VARCHAR(150) | NOT NULL | |
| `message` | TEXT | NOT NULL | |
| `status` | VARCHAR(20) | NOT NULL | Java enum stored as string |
| `created_at` | TIMESTAMP | NOT NULL | |
| `updated_at` | TIMESTAMP | NOT NULL | |

Decisions:
- Public visitors can submit contact messages.
- Messages are managed through protected administrative endpoints.
- Supported statuses are `UNREAD`, `READ`, `ARCHIVED`, and `TRASHED`.
- Messages are ordered by creation time, newest first.
- Unread-message count is available to the administrative interface.
- Messages can be moved to Trash and restored.
- Permanent deletion is restricted to messages already in Trash.
- No foreign key to the administrator user is required.

## 3. Relationships and foreign keys

```text
users       (independent)
profiles    (single record enforced by singleton_id)
contacts    (single record enforced by singleton_id)
contact_messages (independent)

experiences 1 ---- * experience_technologies
projects    1 ---- * project_technologies
```

Foreign keys:
- `experience_technologies.experience_id` references `experiences.id` with `ON DELETE CASCADE`.
- `project_technologies.project_id` references `projects.id` with `ON DELETE CASCADE`.

No extra relationships are planned between users, profiles, and contacts. The public contact email is not a foreign key to the admin user's email. `contact_messages` is independent of the `contacts` configuration record. It stores visitor submissions and does not require a relationship with the administrator account. No global technology catalog is needed.

## 4. Unique constraints and indexes

| Table | Primary / unique constraints | Additional index |
|---|---|---|
| `users` | PK `id`; UNIQUE `email` | None |
| `profiles` | PK `id`; UNIQUE `singleton_id` | None |
| `experiences` | PK `id` | `display_order` |
| `experience_technologies` | PK `id`; UNIQUE `(experience_id, technology)` | Composite unique index supports FK lookup |
| `projects` | PK `id`; UNIQUE `slug` | `(published, display_order)` |
| `project_technologies` | PK `id`; UNIQUE `(project_id, technology)` | Composite unique index supports FK lookup |
| `contacts` | PK `id`; UNIQUE `singleton_id` | None |
| `contact_messages` | PK `id` | None |

Technology columns use a case-insensitive collation so the composite unique constraints enforce case-insensitive uniqueness.

## 5. Database-wide standards

- Storage engine: InnoDB.
- Character set: `utf8mb4`.
- Technology-column collation: `utf8mb4_0900_ai_ci`.
- Primary keys: `BIGINT AUTO_INCREMENT`; foreign keys use matching BIGINT types.
- Table and column naming: plural `snake_case` tables and `snake_case` columns; Java uses camelCase.
- Audit fields: `TIMESTAMP`.
- `created_at`: `NOT NULL DEFAULT CURRENT_TIMESTAMP`.
- `updated_at`: `NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`.
- Use UTC in Java and database connections; use `Instant` where appropriate.
- Flyway owns schema creation and changes.
- Hibernate uses `spring.jpa.hibernate.ddl-auto=validate`; it must not create or alter the schema.

Defaults:
- `users.enabled`: TRUE.
- `profiles.singleton_id`: 1.
- `experiences.display_order`: 0.
- `experience_technologies.display_order`: 0.
- `projects.featured`: FALSE.
- `projects.published`: FALSE.
- `projects.display_order`: 0.
- `project_technologies.display_order`: 0.
- `contacts.singleton_id`: 1.

## 6. Historical MySQL 9.6 compatibility verification (pre-migration inspection)

**Historical snapshot — not the current database state.** The observations below were recorded before the application schema was created through Flyway migrations. In particular, the statement that `myportfolio` contained only `flyway_schema_history` describes that earlier inspection point; it does not describe the current implemented database, which contains eight application tables in addition to Flyway's schema-history table.

Observed during the original local MySQL Workbench inspection:

| Check | Observed result | Assessment |
|---|---|---|
| Server version | `9.6.0` | Confirmed |
| Server character set | `utf8mb4` | Suitable for Arabic and Unicode |
| Server collation | `utf8mb4_0900_ai_ci` | Available |
| InnoDB | `DEFAULT` | Available and default |
| InnoDB transactions | `YES` | Supported |
| Global/session timezone | `SYSTEM` | Investigated below |
| `NOW()` and `UTC_TIMESTAMP()` | Same displayed value | System timezone matched UTC at time checked |
| Existing application CHECK constraints | Zero rows | Expected; application tables do not exist yet |
| Tables in `myportfolio` | Only `flyway_schema_history` | Clean starting state |

Important qualifications:
- The attempted variable `@@check_constraint_checks` was not recognized. Do not use it as a compatibility check.
- The empty CHECK metadata query only confirms no application CHECK constraints exist yet. Actual enforcement must be tested after migration creates the experience constraint.
- The selected collation exists on this server. Apply it explicitly to both technology columns and verify the unique constraints.
- Historical next step at the time: execute the initial migration against MySQL 9.6 and verify the resulting schema before implementing entities. This step was subsequently completed through the Flyway migration sequence documented in Section 7.
- The timestamp comparison matched UTC at the time checked. Still configure Java/JDBC/database sessions explicitly for UTC rather than relying on the operating system's `SYSTEM` timezone.
- No schema-changing SQL was executed during the inspection steps.

## 7. Flyway migration strategy

Migrations are maintained in:

`backend/src/main/resources/db/migration/`

The current migration sequence is:

1. `V1__create_initial_schema.sql`
2. `V2__insert_initial_profile.sql`
3. `V3__insert_initial_contact.sql`
4. `V4__add_user_role.sql`
5. `V5__enforce_single_admin_account.sql`
6. `V6__add_contact_headline_accent_fields.sql`
7. `V7__create_contact_messages.sql`
8. `V8__add_trashed_contact_message_status.sql`

Flyway owns all database schema changes.

Rules:
- Never modify an already-applied versioned migration.
- Introduce a new versioned migration for future schema changes.
- Hibernate validates entity mappings using `ddl-auto=validate`.
- Flyway records migration versions and checksums in `flyway_schema_history`.

Existing relevant configuration:

```properties
spring.jpa.hibernate.ddl-auto=validate
spring.flyway.enabled=true
```

## 8. Implementation sequence

The original implementation sequence has been completed. The initial schema
was introduced through V1, and subsequent schema changes were delivered
through additional versioned migrations. JPA entities, repositories, and
persistence tests have since been implemented.

## 9. Phase 5.3 status

**Design and technical review:** Completed.  
**Database implementation:** Completed.  
**JPA entities and persistence mappings:** Implemented.  
**Flyway migration sequence:** V1–V8 implemented.

| Review | Status |
|---|---|
| Initial domain relationships | Implemented |
| Database tables and constraints | Implemented |
| Administrator role persistence | Implemented |
| Single-admin database constraint | Implemented |
| Contact configuration extensions | Implemented |
| Visitor message persistence | Implemented |
| Flyway migration strategy | Implemented |
| JPA entity mappings | Implemented |

The original seven-table design was extended with administrator role
persistence and visitor contact-message management.

These extensions were introduced through subsequent versioned migrations,
without modifying the original V1 migration.

Phase 5.3 is complete.
