# TaskFlow — MERN Task Manager

A beginner-friendly MERN assessment project. It includes user registration/login, JWT-protected task CRUD, priorities, due dates, status updates, search/filtering, and a responsive React interface.

## 1. Requirements

Install:
- Node.js LTS (includes npm)
- VS Code
- Git
- MongoDB Atlas account (or local MongoDB)

Install the Code0 VS Code extension requested by Frigga Cloud:
https://marketplace.visualstudio.com/items?itemName=frigga.code0

## 2. Project structure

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
│   ├── config/db.js
│   ├── controllers/authController.js
│   ├── controllers/taskController.js
│   ├── middleware/auth.js
│   ├── models/Task.js
│   ├── models/User.js
│   ├── routes/authRoutes.js
│   ├── routes/taskRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## 3. Part 1 — Extract and open

1. Extract `taskflow-mern-starter.zip`.
2. Open the extracted `taskflow` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run `git init` if you want to start version control locally.

## 4. Part 2 — Configure MongoDB

1. Sign in to MongoDB Atlas: https://www.mongodb.com/atlas/database
2. Create a free database deployment.
3. Create a database user and password.
4. In Network Access, allow your development IP address.
5. Open Connect → Drivers and copy the Node.js connection string.
6. Replace `<password>` with your database user's password and add the database name `taskflow` before the query string.

Example format:

`mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/taskflow?retryWrites=true&w=majority`

Do not share your connection string or commit it to GitHub.

## 5. Part 3 — Configure backend

Open a terminal in the project root and run:

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and fill in your own values:

```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/taskflow?retryWrites=true&w=majority
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Open `http://localhost:5000/api/health`. You should receive a JSON response showing the API is running and database status.

## 6. Part 4 — Configure frontend

Open a second VS Code terminal at the project root:

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start React:

```bash
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

Keep both terminals running.

## 7. Part 5 — Test the application manually

1. Register a new account.
2. Log out and log back in.
3. Create a task with a title, description, priority and due date.
4. Change its status.
5. Search for the task by title.
6. Filter by status and priority.
7. Edit the task.
8. Delete the task.
9. Register a second account and confirm it cannot see the first user's tasks.

If something fails, inspect the browser console and the backend terminal. Check that MongoDB is connected and both `.env` files are correct.

## 8. Part 6 — Use Code0 and document real work

Use Code0 during development. Do not claim it performed work unless you actually used it. Save the prompts and note what you verified yourself.

Suggested activities:
1. Ask Code0 to explain the folder structure and request flow. Verify that the explanation matches the files.
2. Ask Code0 to review the authentication flow for security issues. Independently inspect password hashing, JWT verification and protected routes.
3. Ask Code0 to review task validation and ownership checks. Test invalid inputs and cross-user access.
4. Ask Code0 to diagnose a real bug you encounter. Record the bug, root cause and retest.
5. Ask Code0 to suggest additional tests. Run the tests and report the actual results.

Example prompt:

> Review this TaskFlow MERN codebase. Explain the request flow for creating a task, from the React form through Axios, Express route, authentication middleware, controller and Mongoose model. Identify any validation or authorization gaps. Do not modify files until you explain the findings.

## 9. Part 7 — Add automated tests

This starter includes manual test steps but does not include a complete automated test suite. Add automated tests before submission.

Suggested approach:
- Backend: Vitest or Jest + Supertest.
- Use a separate test database, never production data.
- Cover registration, login, unauthorized requests, task CRUD, invalid input and user ownership.
- Run tests and include the real command and result in the README.

Ask Code0:

> Add automated API tests for the existing Express authentication and task routes using Vitest and Supertest. Use an isolated test database. Cover successful and failed registration/login, missing token, task creation, task update, task deletion, invalid task data and preventing one user from accessing another user's tasks. First inspect the existing code and propose the test setup. Do not claim tests pass until they have been run.

## 10. Part 8 — GitHub

1. Create a **public** repository named `taskflow-mern`.
2. In the project root, check `.gitignore` includes `.env`, `node_modules` and build output.
3. Run:

```bash
git add .
git commit -m "Initial TaskFlow MERN application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/taskflow-mern.git
git push -u origin main
```

Never commit `.env` files or secrets. Check the GitHub repository after pushing.

## 11. Part 9 — Deployment

### Backend on Render
1. Push the project to GitHub.
2. Create a new Render Web Service and select the repository.
3. Set Root Directory to `server`.
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Add `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` and `PORT` as environment variables. Use your deployed frontend URL for `CLIENT_URL`. Render may provide its own port; the server reads `process.env.PORT`.

### Frontend on Vercel
1. Import the same GitHub repository into Vercel.
2. Set Root Directory to `client`.
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Add `VITE_API_URL` with your deployed backend URL plus `/api`, for example `https://YOUR-SERVICE.onrender.com/api`.
6. Deploy and test registration, login and task CRUD on the live site.

After deployment, make sure MongoDB Atlas Network Access allows the backend host to connect. For a quick assessment deployment you may temporarily allow `0.0.0.0/0`, but use a strong database password and remove broad access when possible.

## 12. Part 10 — Final submission checklist

- [ ] App runs locally with separate frontend and backend terminals.
- [ ] Registration and login work.
- [ ] Tasks are saved in MongoDB.
- [ ] Users cannot access each other's tasks.
- [ ] Create, read, update and delete work.
- [ ] Search and filters work.
- [ ] Validation and error states work.
- [ ] Automated tests have been added and run.
- [ ] No secrets are committed.
- [ ] README contains screenshots and accurate setup instructions.
- [ ] Code0 activities describe real prompts, assistance and independent verification.
- [ ] Public GitHub repository link works.
- [ ] Deployed demo works, if deployment is included.

## API overview

Base URL: `/api`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Login |
| GET | `/auth/me` | Get current user |
| GET | `/tasks` | List current user's tasks |
| POST | `/tasks` | Create task |
| PUT | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |
| GET | `/health` | API and database health |

Authenticated task routes require `Authorization: Bearer YOUR_TOKEN`.

## Known limitations to address before submission

- This is an assessment starter, not a production-hardened service.
- JWT is stored in browser localStorage for simplicity; explain the trade-off and consider a secure httpOnly cookie design if you have time and understand it.
- Automated tests, pagination, password reset, email verification and role-based access are not included.
- Add screenshots after running the application.
- Do not describe simulated or unimplemented features as completed.
