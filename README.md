# Mini CRM — MERN Interview Assignment

A full-stack CRM application built with the MERN stack. Manage leads, companies, and tasks with role-based task authorization.

---

## 🚀 Live Demo

- **Frontend:** *(Add your Netlify URL here)*
- **Backend API:** *(Add your backend deployed URL here)*

---

## 🔐 Demo Credentials

Use these credentials to log in and test the application:

| Name        | Email               | Password    |
|-------------|---------------------|-------------|
| John Mathew | john@minicrm.com    | password123 |
| Priya Nair  | priya@minicrm.com   | password123 |
| Arun Kumar  | arun@minicrm.com    | password123 |

> **Note:** Each user has different tasks assigned. Log in as different users to test the task authorization feature.

---

## 🛠 Tech Stack

### Frontend
- React
- React Router
- Axios
- Material UI (MUI)

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose

### Authentication
- JWT (Access Token)
- bcrypt

---

## 📁 Project Structure

```
crm/
├── backend/
│   ├── middleware/
│   │   └── auth.js          # JWT protect middleware
│   ├── models/
│   │   ├── User.js
│   │   ├── Lead.js
│   │   ├── Company.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── leads.js
│   │   ├── companies.js
│   │   ├── tasks.js
│   │   ├── users.js
│   │   └── dashboard.js
│   └── server.js
└── frontend/
    └── src/
        ├── api/             # Axios service files
        ├── components/      # Layout, Sidebar
        ├── context/         # AuthContext
        └── pages/           # All page components
```

---

## 🔑 Authorization Logic

### Step 1 — Login (Get the token)

```
User → POST /api/auth/login → { email, password }
```
- Backend finds the user by email
- Compares password using **bcrypt**
- If valid → signs a **JWT token** with `{ id, name, email }` inside it
- Returns the token to the frontend
- Frontend saves it in `localStorage`

---

### Step 2 — Every API Request (Prove who you are)

Every request to a protected route sends the token automatically via Axios interceptor:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

---

### Step 3 — `protect` Middleware (Verify identity)

```js
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded; // { id, name, email }
```
- Token missing → **401** Not authorized
- Token invalid/expired → **401** Not authorized
- Token valid → `req.user` is set, request continues

---

### Step 4 — Task Authorization (Check permission)

This is the only role-based rule in this project:

> **Only the assigned user can update a task's status**

```js
if (task.assignedTo.toString() !== req.user.id) {
  return res.status(403).json({ message: 'Not authorized. Only the assigned user can update this task.' });
}
```
- Logged in but wrong user → **403** Forbidden
- Logged in and is the assigned user → ✅ Allowed

---

### Summary Table

| Scenario | Result |
|---|---|
| No token sent | 401 — Not logged in |
| Invalid / expired token | 401 — Auth failed |
| Logged in, not assigned to task | 403 — No permission |
| Logged in, assigned to task | ✅ Can update status |

> **401** = Who are you?
> **403** = I know who you are, but you can't do this.

The frontend also **disables the Done button** for non-assigned users, but the real enforcement is always the backend — bypassing the UI still gets blocked with a 403.

---

## 📦 Features

### ✅ Authentication
- Login with email & password
- JWT-based session
- Required field validation + API error display

### ✅ Dashboard
- Total Leads, Qualified Leads, Tasks Due Today, Completed Tasks
- All stats powered by **MongoDB aggregation pipelines** (`$facet`)

### ✅ Leads Module
- Create, edit, list leads
- Status: New / Contacted / Qualified / Lost
- Search by name or email
- Filter by status
- Pagination (10 per page)
- Soft delete — deleted leads never appear in any listing

### ✅ Companies Module
- Create company (Name, Industry, Location)
- View company list
- View company detail with associated leads

### ✅ Tasks Module
- Create tasks linked to a lead
- Assign tasks to users
- Update task status (Pending → In Progress → Done)
- Only the **assigned user** can mark a task as Done

---

## ⚙️ Local Setup

### Backend

```bash
cd backend
npm install
# Create .env file with:
# PORT=5000
# MONGO_URI=your_mongodb_uri
# JWT_SECRET=your_secret_key
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`, backend on `http://localhost:5000`.

---

## 📬 Submission

- **GitHub Repository:** *(Add your GitHub repo URL here)*
- **Live URL:** *(Add your Netlify/live URL here)*
