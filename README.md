# Student Management REST API

A ready-to-run Week 3 internship project built with **Node.js, Express.js and MySQL**. It provides REST endpoints to create, retrieve, update and delete student records, plus input validation, pagination, filtering, database connection verification and a Postman collection.

## 1. Features

- Full CRUD operations for student records.
- MySQL connection pool using `mysql2/promise`.
- Request validation with Zod and clear field-level validation errors.
- Unique email address enforced by the database.
- List pagination (`page`, `limit`) and filters (`status`, `course`, `search`).
- Consistent JSON responses and centralized error handling.
- Basic security middleware: Helmet, CORS and rate limiting.
- Health-check endpoint and a small automated validation test suite.

## 2. Requirements

- Node.js 18.17 or newer and npm.
- MySQL Server 8.x (or a compatible MySQL version).
- Postman (optional, for manually testing the collection).

Check Node/npm:

```bash
node --version
npm --version
```

## 3. Project structure

```text
student-management-rest-api/
├── database/
│   └── schema.sql
├── postman/
│   └── Student-Management-API.postman_collection.json
├── src/
│   ├── config/db.js
│   ├── controllers/studentController.js
│   ├── middleware/errorHandler.js
│   ├── middleware/validate.js
│   ├── routes/studentRoutes.js
│   ├── validators/studentSchemas.js
│   ├── app.js
│   └── server.js
├── test/validation.test.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 4. Setup

### Step 1 — Extract and open the project

Extract the ZIP, open a terminal in the `student-management-rest-api` folder, and install dependencies:

```bash
npm install
```

### Step 2 — Create the MySQL database and table

Start your MySQL server. Import `database/schema.sql` using MySQL Workbench, phpMyAdmin, or the MySQL command line.

Command-line example:

```bash
mysql -u root -p < database/schema.sql
```

Enter your MySQL password when prompted. The script creates the `student_management` database and the `students` table if they do not already exist.

### Step 3 — Configure environment variables

Copy `.env.example` to `.env`.

Windows Command Prompt:

```cmd
copy .env.example .env
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS/Linux:

```bash
cp .env.example .env
```

Edit `.env` and enter the credentials for your local MySQL server:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=student_management
DB_CONNECTION_LIMIT=10
CORS_ORIGIN=*
```

Do not commit `.env` to GitHub. It is excluded by `.gitignore`.

### Step 4 — Start the API

Development mode (automatically restarts when files change):

```bash
npm run dev
```

Or normal mode:

```bash
npm start
```

When successful, the terminal reports that the MySQL connection is established and the API is listening at `http://localhost:5000`.

Verify it in a browser or Postman:

```http
GET http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "Student Management API is running."
}
```

## 5. API reference

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API status |
| POST | `/api/students` | Create a student |
| GET | `/api/students` | List students |
| GET | `/api/students/:id` | Get one student |
| PUT | `/api/students/:id` | Replace/update a student |
| DELETE | `/api/students/:id` | Delete a student |

### Student JSON fields

| Field | Required on create/update | Notes |
|---|---|---|
| `first_name` | Yes | 1–80 characters |
| `last_name` | Yes | 1–80 characters |
| `email` | Yes | Valid email; must be unique |
| `phone` | No | Nullable; max 25 characters |
| `date_of_birth` | No | Nullable; `YYYY-MM-DD` |
| `gender` | No | `male`, `female`, `other`, `prefer_not_to_say`, or null |
| `course` | Yes | 1–120 characters |
| `enrollment_date` | Yes | Valid `YYYY-MM-DD` date |
| `status` | No | `active`, `inactive`, or `graduated`; defaults to `active` |

Example create/update body:

```json
{
  "first_name": "Asha",
  "last_name": "Kumar",
  "email": "asha.kumar@example.com",
  "phone": "+91-9876543210",
  "date_of_birth": "2004-05-12",
  "gender": "female",
  "course": "Computer Science",
  "enrollment_date": "2026-01-15",
  "status": "active"
}
```

### List, pagination and filtering

Examples:

```http
GET /api/students
GET /api/students?page=2&limit=5
GET /api/students?status=active
GET /api/students?course=Computer
GET /api/students?search=asha
GET /api/students?status=active&course=Computer&page=1&limit=20
```

- Default page is `1`; default limit is `10`.
- Maximum page size is `100`.
- `search` checks first name, last name and email.
- `course` performs a partial match.
- `status` accepts `active`, `inactive` or `graduated`.

### Example success responses

Create (HTTP `201 Created`):

```json
{
  "success": true,
  "message": "Student created successfully.",
  "data": {
    "id": 1,
    "first_name": "Asha",
    "last_name": "Kumar",
    "email": "asha.kumar@example.com"
  }
}
```

List (HTTP `200 OK`) also includes a `pagination` object with `page`, `limit`, `total` and `totalPages`. The student objects contain all database columns.

Delete (HTTP `200 OK`):

```json
{
  "success": true,
  "message": "Student deleted successfully."
}
```

## 6. Test with Postman

1. Open Postman.
2. Select **Import** and choose `postman/Student-Management-API.postman_collection.json`.
3. Keep the collection variable `baseUrl` as `http://localhost:5000` unless you changed `PORT`.
4. Send **Health Check** first.
5. Send **Create Student**. A test script stores the returned student ID in the `studentId` collection variable.
6. Run **List Students**, **Get Student by ID**, **Update Student**, and finally **Delete Student**.

The sample create request uses a fixed email. If you run it more than once, change the email or delete the existing record first because email addresses are unique.

## 7. Run automated tests

```bash
npm test
```

The included Node.js test runner checks valid student data, invalid email rejection and invalid calendar date rejection. These tests do not require a running MySQL server.

## 8. Common troubleshooting

**`ECONNREFUSED` / cannot connect to MySQL**
- Confirm the MySQL service is running.
- Check `DB_HOST` and `DB_PORT` in `.env`.
- Confirm the username and password are correct.

**`Unknown database 'student_management'`**
- Import `database/schema.sql` before starting the API.

**`Access denied for user`**
- Check the MySQL account credentials and permissions. Update `.env`; do not put credentials directly in source files.

**`EADDRINUSE`**
- Another process is already using port 5000. Stop that process or change `PORT` in `.env`.

**`409 Conflict` when creating/updating**
- The email address is already used by another student. Use a different email.

**`400 Validation failed`**
- Read the `errors` array in the response. Dates must be valid `YYYY-MM-DD` values and all required fields must be present.

## 9. GitHub submission

From the project folder:

```bash
git init
git add .
git commit -m "Build Student Management REST API"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL. Make sure `.env` is not committed.

## 10. Notes and possible extensions

This project is intended as an internship learning/demo API. Before production deployment, add authentication and role-based authorization, HTTPS, structured logging, database migrations, stronger operational monitoring, and automated integration tests against a dedicated test database. Restrict `CORS_ORIGIN` to your actual frontend domain when deploying.
