# Hierarchical Planner — MERN Stack

A full-stack time-based hierarchical task management system:
**Year → Month → Week → Day**, each level owning its own tasks with contextual visibility.

---

## Project Structure

```
hierarchical-planner/
├── backend/
│   ├── models/
│   │   └── Task.js          # Mongoose schema
│   ├── routes/
│   │   └── tasks.js         # Express CRUD routes
│   ├── server.js            # Entry point
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api/
    │   │   └── taskApi.js   # Axios wrappers
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── TaskCard.jsx
    │   │   ├── TaskForm.jsx
    │   │   └── TaskList.jsx
    │   ├── pages/
    │   │   ├── YearView.jsx
    │   │   ├── MonthView.jsx
    │   │   ├── WeekView.jsx
    │   │   └── DayView.jsx
    │   ├── utils/
    │   │   └── dateUtils.js
    │   ├── App.jsx
    │   ├── index.js
    │   └── index.css
    └── package.json
```

---

## Prerequisites

- **Node.js** v16+
- **MongoDB** running locally on port 27017  
  (or set `MONGO_URI` in `.env` to a remote/Atlas URI)

---

## Setup & Run

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # Edit if needed
npm run dev                 # Starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm start                   # Starts on http://localhost:3000
```

The frontend proxies `/api/*` to `http://localhost:5000` via the `"proxy"` field in `package.json`.

---

## How It Works

### Hierarchy & Routing

| View     | URL Pattern                                           |
|----------|-------------------------------------------------------|
| Year     | `/year/:year`                                         |
| Month    | `/year/:year/month/:month`                            |
| Week     | `/year/:year/month/:month/week/:weekStart`            |
| Day      | `/year/:year/month/:month/week/:weekStart/day/:date`  |

### Task Ownership

Each task belongs to exactly one level and is never propagated:

| Level | Stored Fields                          |
|-------|----------------------------------------|
| Year  | `level="year"`, `year`                 |
| Month | `level="month"`, `year`, `month`       |
| Week  | `level="week"`, `weekStart` (Mon date) |
| Day   | `level="day"`, `date` (YYYY-MM-DD)     |

### Contextual Visibility

Each view shows **current level + immediate next level** for the current period:

| Viewing | Shows                              |
|---------|------------------------------------|
| Year    | Year tasks + current month tasks   |
| Month   | Month tasks + current week tasks   |
| Week    | Week tasks + current day tasks     |
| Day     | Day tasks only                     |

### Task Status

- Tasks default to `pending`
- Completing a task marks it `completed` but never deletes it
- Each section has a **"Show completed"** toggle to reveal finished tasks

---

## API Endpoints

| Method | URL               | Description                     |
|--------|-------------------|---------------------------------|
| GET    | `/api/tasks`      | List tasks (query params filter) |
| POST   | `/api/tasks`      | Create a task                   |
| PUT    | `/api/tasks/:id`  | Update title/description/status |
| DELETE | `/api/tasks/:id`  | Delete a task                   |

### Query Parameters for GET

| Param      | Type   | Description                          |
|------------|--------|--------------------------------------|
| `level`    | string | `year` / `month` / `week` / `day`    |
| `year`     | number | e.g. `2024`                          |
| `month`    | number | 1–12                                 |
| `weekStart`| string | Monday date `YYYY-MM-DD`             |
| `date`     | string | `YYYY-MM-DD`                         |

---

## Tech Stack

| Layer    | Technology                |
|----------|---------------------------|
| Frontend | React 18, React Router v6 |
| Styling  | Pure CSS (no UI library)  |
| HTTP     | Axios                     |
| Backend  | Express 4                 |
| Database | MongoDB + Mongoose        |

---

## Production Build

```bash
cd frontend
npm run build
```

Then serve the `build/` folder from Express by adding:

```js
// server.js
const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend/build')));
app.get('*', (_, res) =>
  res.sendFile(path.join(__dirname, '../frontend/build/index.html'))
);
```
