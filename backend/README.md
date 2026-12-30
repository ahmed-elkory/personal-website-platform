# MyPortfolio Backend

The backend application for MyPortfolio. It provides REST APIs, persistence, administrator authentication and authorization, and visitor-message management.

## Technology

- Java 21
- Spring Boot 4.1.2
- Maven (Maven Wrapper)
- Spring Security
- MySQL
- Flyway

## Architecture

The backend follows a layered monolithic architecture with feature-oriented packages.

Main application modules:

- `auth` — administrator login, session identity, and CSRF endpoint
- `profile` — public profile data and administrator profile management, including image and résumé handling
- `experience` — public experience data and administrator CRUD operations
- `project` — public project data and administrator CRUD and ordering operations
- `contact` — public contact information and administrator contact settings
- `message` — visitor message submission and administrator inbox lifecycle
- `user` — persisted administrator identity and role
- `shared` — shared persistence and application components

MySQL stores application data, while Flyway manages database schema changes. The current migration history is V1–V8.

## API Responsibilities

The backend exposes:

- Public endpoints for portfolio profile, experience, projects, contact information, and visitor message submission.
- Authentication endpoints for CSRF token retrieval, login, current administrator identity, and logout.
- Protected administrator endpoints for profile, experience, project, contact settings, and visitor-message management.

Administrator access is enforced through Spring Security and the persisted `ADMIN` role.

Authentication uses server-side sessions and CSRF protection.

Visitor messages are stored separately from editable public contact settings. The administrator inbox supports the following statuses:

- `UNREAD`
- `READ`
- `ARCHIVED`
- `TRASHED`

## Prerequisites

- Java 21
- MySQL
- Git

The Maven Wrapper is included, so a separate Maven installation is not required.

## Local Development

### 1. Create the Database

Create a local MySQL database and dedicated application user.

Example:

```sql
CREATE DATABASE myportfolio
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

CREATE USER 'myportfolio_app'@'localhost'
IDENTIFIED BY 'CHANGE_ME_LOCALLY';

GRANT ALL PRIVILEGES ON myportfolio.*
TO 'myportfolio_app'@'localhost';

FLUSH PRIVILEGES;
```

Replace the placeholder password with your own secure local password.

### 2. Configure the Local Profile

Copy the example configuration file.

Windows PowerShell:

```powershell
Copy-Item .\src\main\resources\application-local.example.properties `
  .\src\main\resources\application-local.properties
```

macOS or Linux:

```bash
cp src/main/resources/application-local.example.properties \
   src/main/resources/application-local.properties
```

Update the database username and password in `application-local.properties`.

This file contains local credentials and must not be committed.

### 3. Start the Backend

Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

macOS or Linux:

```bash
./mvnw spring-boot:run
```

The application uses the local profile by default.

Flyway automatically applies pending database migrations during application startup.

The backend runs on port `8080` by default.

## Administrator Provisioning

The backend includes an interactive application for creating the initial administrator account.

Run from the backend directory:

Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.main-class=com.myportfolio.AdminProvisioningApplication"
```

macOS or Linux:

```bash
./mvnw spring-boot:run \
  "-Dspring-boot.run.main-class=com.myportfolio.AdminProvisioningApplication"
```

Follow the terminal prompts to enter the administrator email and password.

The provisioning process prevents the creation of a second administrator when one already exists.

Run this command from an interactive terminal because it requires secure console input.

### Administrator Password Reset

The backend also provides an interactive password-reset application.

Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.main-class=com.myportfolio.AdminPasswordResetApplication"
```

macOS or Linux:

```bash
./mvnw spring-boot:run \
  "-Dspring-boot.run.main-class=com.myportfolio.AdminPasswordResetApplication"
```

Follow the prompts to enter the administrator email and new password.

Run this operation only when an administrator password reset is required.

## Production Configuration

Production configuration is provided through environment variables.

The production profile expects:

| Variable | Description |
|---|---|
| `DB_URL` | JDBC connection URL for the production MySQL database |
| `DB_USERNAME` | Production database username |
| `DB_PASSWORD` | Production database password |

Example:

```properties
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
```

Activate the production profile using:

```text
SPRING_PROFILES_ACTIVE=prod
```

Production credentials must be supplied through a secure environment or secrets-management system.

The production configuration enables secure session cookies. HTTPS and reverse-proxy configuration must also be implemented and verified before public deployment.

## File Storage

The backend manages uploaded profile images and résumé files.

The upload directory is configurable through:

```text
APP_UPLOAD_DIR
```

If not specified, the application uses its configured default upload directory.

Uploaded files must be stored in persistent storage in production. Ensure that the deployment environment provides appropriate file permissions, backups, and access restrictions.

## Testing

Run the backend test suite using the Maven Wrapper.

Windows PowerShell:

```powershell
.\mvnw.cmd test
```

macOS or Linux:

```bash
./mvnw test
```

To run the full Maven verification lifecycle:

Windows:

```powershell
.\mvnw.cmd verify
```

macOS or Linux:

```bash
./mvnw verify
```

Database-dependent tests require the appropriate test database configuration.

## Project Status

Implemented backend functionality includes:

- Public REST APIs
- Administrator REST APIs
- Database persistence and Flyway migrations
- Session-based authentication
- Role-based authorization
- CSRF protection
- Profile file handling
- Visitor-message management

Production database provisioning, secrets management, persistent file storage, reverse-proxy and HTTPS configuration, deployment, and production verification remain part of Release & Deployment Readiness.