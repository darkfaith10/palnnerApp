import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { taskApi } from '../api/taskApi';
import TaskList from '../components/TaskList';
import {
  parseDate,
  formatDate,
  formatLongDate,
  DAY_SHORT,
  today,
  sameDay,
} from '../utils/dateUtils';

export default function DayView() {
  const { year, month, weekStart, date } = useParams();
  const navigate                          = useNavigate();

  const todayDate = today();
  const current   = parseDate(date);
  const isToday   = sameDay(current, todayDate);

  const [dayTasks, setDayTasks] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const tasks = await taskApi.getDayTasks(date);
      setDayTasks(tasks);
    } catch {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const navigate2Day = (delta) => {
    const d = new Date(current);
    d.setDate(d.getDate() + delta);
    const dStr   = formatDate(d);
    const dMonth = d.getMonth() + 1;
    const dYear  = d.getFullYear();

    // Recompute weekStart for the new day
    const dow  = d.getDay();
    const diff = dow === 0 ? -6 : 1 - dow;
    const mon  = new Date(d);
    mon.setDate(mon.getDate() + diff);
    const monStr = formatDate(mon);

    navigate(`/year/${dYear}/month/${dMonth}/week/${monStr}/day/${dStr}`);
  };

  const goToToday = () => {
    const t      = todayDate;
    const tStr   = formatDate(t);
    const tMonth = t.getMonth() + 1;
    const tYear  = t.getFullYear();
    const dow    = t.getDay();
    const diff   = dow === 0 ? -6 : 1 - dow;
    const mon    = new Date(t);
    mon.setDate(mon.getDate() + diff);
    const monStr = formatDate(mon);
    navigate(`/year/${tYear}/month/${tMonth}/week/${monStr}/day/${tStr}`);
  };

  const dayName = DAY_SHORT[(current.getDay() + 6) % 7];

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <div className="day-date-display">
            <span className="day-date-weekday">
              {dayName}
              {isToday && (
                <span
                  style={{
                    marginLeft: 10,
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: 4,
                    background: 'var(--success-bg)',
                    color: 'var(--success)',
                    letterSpacing: '0.3px',
                    verticalAlign: 'middle',
                  }}
                >
                  Today
                </span>
              )}
            </span>
            <span className="day-date-full">
              {current.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>
        <div className="nav-arrows">
          <button className="btn-arrow" onClick={() => navigate2Day(-1)} title="Previous day">‹</button>
          <button className="btn-today" onClick={goToToday}>Today</button>
          <button className="btn-arrow" onClick={() => navigate2Day(1)} title="Next day">›</button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="loading-spinner"><span className="spinner" /> Loading…</div>
      ) : (
        <TaskList
          title={`Tasks for ${dayName}, ${current.getDate()}`}
          level="day"
          tasks={dayTasks}
          taskData={{ level: 'day', date }}
          onUpdate={(t) => setDayTasks((ts) => ts.map((x) => (x._id === t._id ? t : x)))}
          onDelete={(id) => setDayTasks((ts) => ts.filter((x) => x._id !== id))}
          onCreated={(t) => setDayTasks((ts) => [t, ...ts])}
          formLabel="Add task for today"
        />
      )}
    </div>
  );
}
