# Role-Based Approval & Workflow Management System

A full-stack role-based approval workflow management system built with **React**, **Spring Boot**, **Spring Security**, **JWT Authentication**, **Spring Data JPA**, and **MySQL**.

This project was developed as a remote interview task for a React Developer role. It demonstrates frontend UI/UX, backend API design, authentication, role-based authorization, request workflow handling, database operations, dashboard summaries, filtering, pagination, and action logs.

---

## Tech Stack

### Frontend

- React
- Vite
- React Router DOM
- Axios
- Lucide React
- CSS

### Backend

- Java 21
- Spring Boot
- Spring Security
- JWT Authentication
- Spring Data JPA
- MySQL
- Maven

---

## Core Features

### Authentication

- Email and password login
- JWT-based authentication
- Protected frontend routes
- Token stored in localStorage
- Role-based page access

### User Role

- Login as User
- Create approval requests
- View own requests
- Resubmit request when clarification is needed

### Manager Role

- Login as Manager
- View submitted requests
- Approve requests
- Reject requests
- Mark requests as Needs Clarification

### Admin Role

- Login as Admin
- View all requests
- Close approved requests
- Reopen closed requests

### Workflow Engine

- Backend validates allowed status transitions
- Backend validates role permissions
- Invalid transitions are blocked
- Every valid status change creates an action log
- Frontend shows action buttons based on role and request status

---

## Workflow Rules

| From | To | Allowed Role |
|---|---|---|
| Submitted | Approved | Manager |
| Submitted | Rejected | Manager |
| Submitted | Needs Clarification | Manager |
| Needs Clarification | Submitted | User |
| Approved | Closed | Admin |
| Closed | Reopened | Admin |

---

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| User | user@example.com | 123456 |
| Manager | manager@example.com | 123456 |
| Admin | admin@example.com | 123456 |

---

## Project Structure

```txt
role-approval-workflow/
  backend/
    src/
      main/
        java/com/workflow/approval/
          config/
          controller/
          dto/
          entity/
          enums/
          exception/
          mapper/
          repository/
          security/
          service/
        resources/
          application.properties
      test/
    pom.xml
    mvnw
    mvnw.cmd

  frontend/
    src/
      api/
      components/
      context/
      hooks/
      pages/
      utils/
      App.jsx
      main.jsx
      index.css
    package.json
    vite.config.js

  README.md
  .gitignore
```

---

## Backend Setup

### Requirements

- Java 21
- Maven
- MySQL

### Database Setup

Create a MySQL database:

```sql
CREATE DATABASE approval_workflow_db;
```

The backend uses Spring Data JPA with:

```properties
spring.jpa.hibernate.ddl-auto=update
```

So tables will be created automatically when the backend starts.

---

## Backend Environment Variables

Before running the backend, set these environment variables.

### Windows PowerShell

```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="THIS_IS_DEMO_SECRET_CHANGE_FOR_PRODUCTION_123456789"
```

Do not commit your real MySQL password or real JWT secret into GitHub.

---

## Backend Configuration

The backend reads database credentials and JWT secret from environment variables.

Example `application.properties`:

```properties
spring.application.name=approval

server.port=8080

spring.datasource.url=jdbc:mysql://localhost:3306/approval_workflow_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=${DB_USERNAME:root}
spring.datasource.password=${DB_PASSWORD:}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=false
spring.jpa.open-in-view=false

app.jwt.secret=${JWT_SECRET:THIS_IS_DEMO_SECRET_CHANGE_FOR_PRODUCTION_123456789}
app.jwt.expiration-ms=86400000
```

---

## Run Backend

From the root project folder:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Backend runs at:

```txt
http://localhost:8080
```

Health check endpoint:

```txt
http://localhost:8080/api/health
```

Expected response:

```json
{
  "status": "UP"
}
```

---

## Frontend Setup

### Requirements

- Node.js
- npm

### Install Dependencies

From the root project folder:

```powershell
cd frontend
npm install
```

### Run Frontend

```powershell
npm run dev
```

Frontend runs at:

```txt
http://localhost:5173
```

---

## API Endpoints

### Authentication

```txt
POST /api/auth/login
```

### Requests

```txt
POST /api/requests
GET /api/requests
GET /api/my-requests
GET /api/requests/{id}
PATCH /api/requests/{id}/status
GET /api/requests/{id}/logs
```

### Dashboard

```txt
GET /api/dashboard/summary
```

### Health Check

```txt
GET /api/health
```

---

## Sample API Requests

### Login

```json
{
  "email": "user@example.com",
  "password": "123456"
}
```

### Create Request

```json
{
  "title": "Need laptop approval",
  "description": "Requesting approval for a development laptop",
  "category": "IT",
  "priority": "High"
}
```

### Update Status

```json
{
  "status": "Approved"
}
```

---

## Frontend Pages

### Login Page

- Login form
- Demo account selector
- Redirect after successful login

### Dashboard Page

- Dashboard summary cards
- Request list
- Status filter
- Category filter
- Date range filter
- Pagination
- Refresh option

### New Request Page

- User-only request creation form
- Title, category, priority, and description fields

### Request Detail Page

- Request details
- Current status
- Available actions based on role
- Status change timeline

---

## Role-Based UI Behavior

### User

- Can access Dashboard
- Can access New Request page
- Can create requests
- Can resubmit requests only when status is Needs Clarification
- Cannot approve, reject, close, or reopen requests

### Manager

- Can access Dashboard
- Can view submitted requests
- Can approve submitted requests
- Can reject submitted requests
- Can mark submitted requests as Needs Clarification
- Cannot create requests
- Cannot close or reopen requests

### Admin

- Can access Dashboard
- Can view all requests
- Can close approved requests
- Can reopen closed requests
- Cannot create requests
- Cannot approve or reject submitted requests

---

## Backend Validation

The backend enforces:

- JWT authentication
- Role-based access control
- Request visibility rules
- Valid workflow transitions
- Invalid transition blocking
- Action log creation for every valid status update

Example invalid transition:

```txt
Closed → Approved
```

Expected response:

```json
{
  "timestamp": "...",
  "status": 400,
  "message": "Invalid transition from Closed to Approved"
}
```

---

## Build Commands

### Frontend Production Build

```powershell
cd frontend
npm run build
```

Expected output:

```txt
built successfully
```

### Backend Build

```powershell
cd backend
.\mvnw.cmd clean install
```

Expected output:

```txt
BUILD SUCCESS
```

---

## Testing Completed

The following flows were tested successfully:

- User login
- Manager login
- Admin login
- User request creation
- User dashboard
- Manager dashboard
- Manager approval
- Manager rejection
- Manager needs clarification flow
- User resubmission after clarification
- Admin close request
- Admin reopen request
- Action timeline logs
- Dashboard summary cards
- Request filters
- Pagination
- Frontend production build
- Backend Maven build
- Backend health check

---

## Security Notes

- Real MySQL credentials are not committed.
- JWT secret is loaded through environment variables.
- Invalid workflow actions are blocked by the backend.
- Frontend role checks are only for UI behavior.
- Backend authorization is the source of truth.

---

## Submission

The complete project includes:

- React frontend
- Spring Boot backend
- MySQL database integration
- JWT authentication
- Role-based workflow system
- Action logs
- Dashboard summary
- Request filtering
- Pagination
- Clean responsive UI
- README setup documentation