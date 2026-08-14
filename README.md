# Job Portal — React + Node/Express + MySQL (XAMPP)

A full-stack job portal with two separate experiences:

- **Admin Portal** — CRUD on job postings, view/manage applicants, update application status, delete users.
- **User Portal** — Register/login, build a profile, browse & apply to jobs, track application status.

Stack: **React + Bootstrap 5** (frontend) · **Node.js + Express** (backend/REST API) · **MySQL via XAMPP** (database) · **JWT** auth with **bcrypt** password hashing.

---

## 1. Project Structure

```
job-portal/
├── backend/                 # Node.js + Express REST API
│   ├── config/db.js         # MySQL connection pool (XAMPP)
│   ├── middleware/auth.js   # JWT verification + role guard
│   ├── routes/               # auth, jobs, applications, users
│   ├── database/schema.sql  # Import this into phpMyAdmin
│   ├── seedAdmin.js         # Creates the default admin login
│   ├── server.js            # App entry point
│   └── .env.example
└── frontend/                 # React + Bootstrap SPA
    └── src/
        ├── pages/            # Login, Register, JobList, JobDetail...
        ├── pages/user/       # Profile, MyApplications
        ├── pages/admin/      # Dashboard, ManageJobs, ManageApplicants
        ├── components/       # Navbar, AdminLayout, PrivateRoute, StatusBadge
        ├── context/AuthContext.js
        └── api/axios.js      # Points to http://localhost:5000/api
```

---

## 2. Prerequisites

- [XAMPP](https://www.apachefriends.org/) installed (we only need the **MySQL** module + phpMyAdmin — Apache/PHP are not required for this project).
- [Node.js](https://nodejs.org/) v18+ and npm installed.

---

## 3. Database Setup (XAMPP / MySQL)

1. Open the **XAMPP Control Panel** and click **Start** next to **MySQL**.
2. Open **phpMyAdmin** — usually `http://localhost/phpmyadmin`.
3. Click **Import**, choose `backend/database/schema.sql`, and click **Go**.
   This creates the `job_portal` database with three tables: `users`, `jobs`, `applications` — plus 3 sample job postings.

> The schema does **not** insert the admin account directly (bcrypt hashes aren't portable), so step 5 below creates it for you.

---

## 4. Backend Setup

```bash
cd backend
npm install
copy .env.example .env      # Windows
# cp .env.example .env      # macOS/Linux
```

Open `.env` and confirm the defaults match your XAMPP MySQL setup (XAMPP's defaults are usually already correct: `DB_USER=root`, `DB_PASSWORD=` empty, `DB_HOST=localhost`, `DB_PORT=3306`).

**Create the admin login** (run once):

```bash
node seedAdmin.js
```

This creates:
- Email: `admin@jobportal.com`
- Password: `Admin@123`

**Start the API server:**

```bash
npm start
# or for auto-reload during development:
npm run dev
```

You should see:
```
✅ MySQL connected (job_portal database)
🚀 Job Portal API running on http://localhost:5000
```

---

## 5. Frontend Setup

Open a **second terminal**:

```bash
cd frontend
npm install
npm start
```

This opens the app at `http://localhost:3000`.

---

## 6. Using the App

### As a Job Seeker (User Portal)
1. Go to `http://localhost:3000` → **Register** to create a profile.
2. Browse open jobs on the home page → click a job → **Apply**.
3. Go to **My Applications** to track status (Pending → Shortlisted → Interview → Selected/Rejected).
4. Go to **Profile** to update skills, resume link, experience, etc.

### As an Admin
1. Go to `http://localhost:3000/login` and sign in with:
   - `admin@jobportal.com` / `Admin@123`
2. You're redirected to `/admin` — the **Admin Dashboard**.
3. **Manage Jobs**: create, edit, close/reopen, or delete job postings.
4. **Applicants**: view every application, filter by job/status, change an applicant's
   status, view a full applicant profile, or delete an applicant account entirely.

---

## 7. API Reference (quick overview)

| Method | Endpoint                          | Access        | Description                     |
|--------|------------------------------------|---------------|----------------------------------|
| POST   | `/api/auth/register`               | Public        | Register as a job seeker         |
| POST   | `/api/auth/login`                  | Public        | Login (admin or user)            |
| GET    | `/api/jobs`                        | Public        | List jobs (supports filters)     |
| GET    | `/api/jobs/:id`                    | Public        | Job detail                       |
| POST   | `/api/jobs`                        | Admin         | Create job                       |
| PUT    | `/api/jobs/:id`                    | Admin         | Update job                       |
| DELETE | `/api/jobs/:id`                    | Admin         | Delete job                       |
| POST   | `/api/applications`                | User          | Apply for a job                  |
| GET    | `/api/applications/my`             | User          | My applications                  |
| DELETE | `/api/applications/:id`            | User/Admin    | Withdraw / remove application    |
| GET    | `/api/applications`                | Admin         | All applications (filterable)    |
| PUT    | `/api/applications/:id/status`     | Admin         | Update application status        |
| GET    | `/api/users/profile`               | User          | Get my profile                   |
| PUT    | `/api/users/profile`               | User          | Update my profile                |
| PUT    | `/api/users/change-password`       | User          | Change password                  |
| GET    | `/api/users`                       | Admin         | List all applicants              |
| GET    | `/api/users/:id`                   | Admin         | Applicant detail + applications  |
| PUT    | `/api/users/:id`                   | Admin         | Update an applicant               |
| DELETE | `/api/users/:id`                   | Admin         | Delete an applicant               |

All protected routes require header: `Authorization: Bearer <token>` (the token is issued at login/register and stored automatically by the frontend in `localStorage`).

---

## 8. Troubleshooting

- **"MySQL connection failed"** → make sure XAMPP's MySQL service is running and that `job_portal` was imported (step 3).
- **CORS errors in browser console** → confirm the backend is running on port 5000 and `CLIENT_URL` in `.env` matches your frontend URL (`http://localhost:3000`).
- **"Access denied" on admin routes** → make sure you ran `node seedAdmin.js` and are logging in with the admin account.
- **Port already in use** → change `PORT` in `backend/.env`, and update `API_BASE_URL` in `frontend/src/api/axios.js` to match.
