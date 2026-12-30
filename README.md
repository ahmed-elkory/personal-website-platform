# Personal Website Platform

A customizable full-stack portfolio platform built with Next.js, Spring Boot, and MySQL.

Personal Website Platform provides a public portfolio website and a protected administration interface for managing professional information, projects, experience, contact details, and visitor messages.

The project is designed as a reusable starting point that developers can adapt to their own professional profiles and portfolios.

## Project Structure

```text
personal-website-platform/
├── frontend/       # Next.js application
├── backend/        # Spring Boot REST API
├── docs/           # Architecture and design documentation
├── README.md
└── LICENSE
```

## Technology Stack

### Frontend
- Next.js 16.4.6
- React 19.2.8
- TypeScript
- Tailwind CSS 4

### Backend
- Java 21
- Spring Boot 4.1.2
- Maven
- Spring Security

### Database
- MySQL
- Flyway database migrations

## Features

### Public Website
- English and Arabic language support
- Right-to-left layout support for Arabic
- Responsive portfolio pages
- Public profile information
- Experience and project sections
- Contact information
- Visitor message submission
- Light and dark themes

### Administration
- Database-backed administrator authentication
- Server-side session management
- CSRF protection
- Protected administration routes
- Profile management
- Profile image and résumé management
- Project management
- Experience management
- Contact information management
- Visitor message inbox
- Message status management

## Architecture

The platform uses a layered monolithic architecture.

- **Frontend:** Next.js handles the public website and administration interface.
- **Backend:** Spring Boot provides REST APIs, business logic, authentication, and authorization.
- **Database:** MySQL stores application data.
- **Migrations:** Flyway manages database schema changes.

The frontend uses relative `/api` paths. During local development, Next.js rewrites these requests to the Spring Boot backend.

Production reverse-proxy routing and deployment configuration are not yet implemented.

## Getting Started

### Prerequisites

Install:

- Node.js and npm
- Java 21
- MySQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ahmed-elkory/personal-website-platform.git
cd personal-website-platform
```

### 2. Configure the Database

Create a database and dedicated application user in MySQL.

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

Use your own secure local password.

### 3. Configure the Backend

From the `backend` directory, copy the example configuration.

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

Update the database username and password in `application-local.properties` to match your local MySQL configuration.

Do not commit this file or any real credentials.

> **Development note:** Run the backend and frontend in separate terminal windows. Keep the backend running while starting the frontend.

### 4. Start the Backend

From the `backend` directory:

Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

macOS or Linux:

```bash
./mvnw spring-boot:run
```

Flyway applies the database migrations automatically when the application starts.

### 5. Create the First Administrator

The backend provides an interactive administrator provisioning application.

Run this from the `backend` directory:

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

The provisioning process creates the initial administrator account. It does not create another administrator if one already exists.

Run this command from an interactive terminal so that the application can securely request the credentials.

### 6. Configure the Frontend

From the `frontend` directory, copy the example environment file.

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS or Linux:

```bash
cp .env.example .env.local
```

The default backend URL is:

```env
BACKEND_API_URL=http://localhost:8080
```

Change it if your backend runs on a different address.

### 7. Start the Frontend

From the `frontend` directory:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

The frontend communicates with the backend through the `/api` route.

## Testing

### Backend

From the `backend` directory:

Windows:

```powershell
.\mvnw.cmd verify
```

macOS or Linux:

```bash
./mvnw verify
```

Database-dependent tests require the appropriate test database configuration.

### Frontend

From the `frontend` directory:

```bash
npm install
npm test
npm run lint
npx tsc --noEmit
npm run build
```

## Documentation

Additional technical documentation is available in the `docs/` directory, including system design, architecture diagrams, and architecture decision records.

## Project Status

The core public website, administration interface, backend APIs, database integration, and administrator authentication are implemented.

The next phase is **Release & Deployment Readiness**, covering:

- Final repository and security review
- Production database configuration
- Production secrets management
- Reverse-proxy and HTTPS configuration
- Deployment and infrastructure setup
- CI/CD implementation
- Production testing and verification

Production deployment is not yet complete.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.