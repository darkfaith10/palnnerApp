import axios from 'axios';

// const BASE = 'http://localhost:3000/api/tasks';

const BASE = 'https://palnnerapp.onrender.com/api/tasks';


export const taskApi = {
  /** Fetch year-level tasks */
  getYearTasks: (year) =>
    axios.get(BASE, { params: { level: 'year', year } }).then((r) => r.data),

  /** Fetch month-level tasks */
  getMonthTasks: (year, month) =>
    axios.get(BASE, { params: { level: 'month', year, month } }).then((r) => r.data),

  /** Fetch week-level tasks by weekStart (YYYY-MM-DD of Monday) */
  getWeekTasks: (weekStart) =>
    axios.get(BASE, { params: { level: 'week', weekStart } }).then((r) => r.data),

  /** Fetch day-level tasks by date (YYYY-MM-DD) */
  getDayTasks: (date) =>
    axios.get(BASE, { params: { level: 'day', date } }).then((r) => r.data),

  /** Create a new task */
  createTask: (data) => axios.post(BASE, data).then((r) => r.data),

  /** Toggle pending ↔ completed */
  toggleStatus: (id, status) =>
    axios.put(`${BASE}/${id}`, { status }).then((r) => r.data),

  /** Full update (title, description) */
  updateTask: (id, data) =>
    axios.put(`${BASE}/${id}`, data).then((r) => r.data),

  /** Delete a task */
  deleteTask: (id) => axios.delete(`${BASE}/${id}`).then((r) => r.data),
};
