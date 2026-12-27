# TaskFlow — MERN Task Manager

## 1. Project Overview & Features

TaskFlow is a personal task-management web application built with React, Express, MongoDB, and Mongoose. It supports:

- User registration and login
- JWT-protected sessions
- Session restoration through `/api/auth/me`
- Task creation and editing
- Task deletion with browser confirmation
- Task titles, descriptions, priorities, statuses, and optional due dates
- Status updates from the task list
- Search by title or description
- Filtering by status and priority
- Per-user task isolation
- Task counts for all tasks, pending tasks, in-progress tasks, and completed tasks
- API health reporting with database connection state

## 2. Tech Stack & Folder Structure

### Tech stack

**Frontend**

- React 18
- React DOM 18
- Axios
- Vite
- Vanilla CSS

**Backend**

- Node.js
- Express 4
- Mongoose 8
- MongoDB
- JSON Web Tokens
- bcryptjs
- CORS
- dotenv

**Automated testing**

- Vitest
- Supertest
- `mongodb-memory-server`

### Folder structure

```text
taskflow/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── style.css
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── tests/
│   │   └── api.test.js
│   ├── utils/
│   │   └── validation.js
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
├── .gitignore
└── README.md
```

## 3. Architecture & Request Flow

The React application in `client/` sends HTTP requests through the Axios instance in `client/src/api.js`. By default, the instance uses `http://localhost:5000/api`; `VITE_API_URL` can override that base URL.

The Express application in `server/server.js` exposes the API under `/api`, applies JSON request parsing and CORS, mounts authentication routes under `/api/auth`, and mounts task routes under `/api/tasks`.

A typical authenticated request follows this flow:

1. React reads the stored JWT from `localStorage` under `taskflow_token`.
2. Axios adds `Authorization: Bearer <token>` to the request.
3. Express applies `requireAuth` in `server/middleware/auth.js`.
4. The middleware verifies the JWT with `JWT_SECRET`, validates the user ID, and confirms that the referenced user still exists.
5. The route controller performs validation and calls Mongoose.
6. Mongoose reads or writes `User` or `Task` documents in MongoDB.
7. Express returns JSON; React updates local state or displays the API error message.

Task operations are scoped to `req.userId`, so list, update, and delete queries include the authenticated user's MongoDB `_id`.

## 4. Local Setup & Installation

### Prerequisites

- Node.js with npm
- MongoDB, either local or hosted
- Two terminal windows or terminal tabs

The repository uses ES modules in both packages.

### Install dependencies

From the repository root:

```bash
cd server
npm install
```

Then install the frontend dependencies:

```bash
cd ../client
npm install
```

### Server environment variables

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

- `PORT`: Express listening port.
- `MONGO_URI`: MongoDB connection string.
- `JWT_SECRET`: Secret used to sign and verify JWTs.
- `CLIENT_URL`: Allowed frontend origin for CORS.

Do not commit real credentials or use a real secret in documentation.

### Client environment variables

Create `client/.env` from `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

## 5. Running the Application

Start the backend from the repository root:

```bash
cd server
npm run dev
```

The development command starts `server/server.js` with Nodemon. The backend default URL is `http://localhost:5000`.

Start the frontend in a second terminal:

```bash
cd client
npm run dev
```

Vite prints the local frontend URL, normally `http://localhost:5173`.

For a production frontend build:

```bash
cd client
npm run build
```

For the backend without Nodemon:

```bash
cd server
npm start
```

## 6. API Endpoints

Base API URL: `/api`

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| GET | `/api/health` | No | Reports API status and the current MongoDB connection state |
| POST | `/api/auth/register` | No | Creates a user and returns a JWT plus public user details |
| POST | `/api/auth/login` | No | Authenticates credentials and returns a JWT plus public user details |
| GET | `/api/auth/me` | Yes | Returns the authenticated user's profile |
| GET | `/api/tasks` | Yes | Lists the authenticated user's tasks; supports `status`, `priority`, and `search` query parameters |
| POST | `/api/tasks` | Yes | Creates a task owned by the authenticated user |
| PUT | `/api/tasks/:id` | Yes | Updates an owned task |
| DELETE | `/api/tasks/:id` | Yes | Deletes an owned task |

Protected routes expect:

```http
Authorization: Bearer <JWT>
```

Unknown routes return `404` with `{"message":"Route not found"}`. Malformed JSON, invalid JSON values, validation failures, duplicate records, and server errors are handled by the Express error middleware.

## 7. Running Automated Tests

The backend test suite uses Vitest, Supertest, and an isolated `mongodb-memory-server` instance. From the repository root:

```bash
cd server
npm test
```

This runs `vitest run`.

The suite in `server/tests/api.test.js` covers:

- Successful registration and JWT issuance
- Missing registration fields and malformed email addresses
- Duplicate email registration
- Login success and invalid credentials
- Malformed JSON
- Authentication requirement for task routes
- Maximum task title and description lengths
- Task creation, listing, update, and deletion
- Invalid task fields and malformed task IDs
- Cross-user task isolation
- Rejection of tokens whose user has been deleted

The suite does not currently require a separate external MongoDB instance because it creates an in-memory MongoDB server for testing.

## 8. Screenshots

### Application UI

![TaskFlow dashboard](./screenshots/dashboard.png)

![TaskFlow registration and login](./screenshots/auth.png)

![Task creation and editing](./screenshots/task-form.png)

### API Testing

![Thunder Client validation test](./screenshots/api-test-thunder-client.png)

### AI-Assisted Development (Code0) Conversations

#### Architecture Explanation

![Code0 architecture explanation - frontend to Express](./screenshots/code0-architecture-1.png)

![Code0 architecture explanation - JWT authentication flow](./screenshots/code0-architecture-2.png)

![Code0 architecture explanation - routes and controllers](./screenshots/code0-architecture-3.png)

![Code0 architecture explanation - Mongoose and MongoDB](./screenshots/code0-architecture-4.png)

#### API Validation & Automated Testing Plans

![Code0 API validation prompt](./screenshots/code0-validation-prompt.png)

![Code0 API validation plan](./screenshots/code0-validation-plan.png)

![Code0 Vitest and Supertest plan](./screenshots/code0-tests-plan.png)

#### Test Runs & Security Review

![Code0 Vitest suite passing 9 tests](./screenshots/code0-tests-passed-9.png)

![Code0 security review and Vitest suite passing 11 tests](./screenshots/code0-security-review-tests-11.png)

## 9. Known Limitations

- JWTs are stored in browser `localStorage`, so they are vulnerable to theft through client-side script execution.
- There is no password reset, email verification, refresh-token rotation, or role-based authorization.
- The task list has no server-side pagination.
- Search and filters are implemented only against the loaded task list on the frontend and basic title/status/priority filters on the API.
- No automated client-side test suite is configured.
- CORS is configured for one `CLIENT_URL` origin.
- The server is not production-hardened with rate limiting, security headers, or a CSRF protection strategy.
- No deployment configuration or deployment scripts are stored in the repository.

## 10. AI-Assisted Development (Code0) Log

| Task | How Code0 Helped | What I Independently Verified | Outcome |
|---|---|---|---|
| Architecture understanding | Reviewed the React/Axios, Express route, middleware, controller, Mongoose, and MongoDB structure and request flow. | Independently inspected `client/src/App.jsx`, `client/src/api.js`, `server/server.js`, route/controller/model files, and this README. | Verified that the README architecture description matches the checked source files. |
| Backend API validation & error handling | Identified configuration, password, due-date, malformed JSON, and deleted-user session edge cases and applied small source fixes. | Independently ran `cd server && npm test`; the Vitest suite passed with 11 tests. Independently inspected the validation and authentication changes. | Backend validation and API edge handling were updated and covered by automated tests. |
| Automated API tests (Vitest + Supertest) | Added focused tests for password limits, invalid due dates, malformed JSON, and deleted-user tokens. | Independently ran the exact command `cd server && npm test` and reviewed `server/tests/api.test.js`. | The suite was run successfully;  may be added here if the test result changes in a later environment. |
| Frontend UX improvements | Identified stale task-load and session-state edge cases and applied minimal React state-handling fixes. | Independently ran `cd client && npm run build`; the Vite production build completed. | The build was verified; visual testing and browser interaction remain . |
| Code review / bug fixes | Reviewed the complete project for security, code quality, error handling, and edge cases; applied minimal fixes to the identified areas. | Independently ran the backend test command and frontend build command. | Automated verification passed; the final repository diff and deployment behavior should be reviewed with . |
