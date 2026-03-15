import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { taskApi } from '../api/taskApi';
import TaskList from '../components/TaskList';
import {
  parseDate,
  formatDate,
  getDaysInWeek,
  getWeekLabel,
  today,
  sameDay,
  DAY_SHORT,
} from '../utils/dateUtils';

export default function WeekView() {
  const { year, month, weekStart } = useParams();
  const navigate                   = useNavigate();

  const todayDate  = today();
  const monday     = parseDate(weekStart);
  const days       = getDaysInWeek(monday);
  const sunday     = days[6];

  // Current day context — today if it's in the week, else Monday
  const currentDay = days.find((d) => sameDay(d, todayDate)) || days[0];
  const currentDayStr = formatDate(currentDay);

  const [weekTasks, setWeekTasks] = useState([]);
  const [dayTasks,  setDayTasks]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [wt, dt] = await Promise.all([
        taskApi.getWeekTasks(weekStart),
        taskApi.getDayTasks(currentDayStr),
      ]);
      setWeekTasks(wt);
      setDayTasks(dt);
    } catch {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [weekStart, currentDayStr]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const prevWeek = () => {
    const prev = new Date(monday);
    prev.setDate(prev.getDate() - 7);
    const prevStr = formatDate(prev);
    const prevMonth = prev.getMonth() + 1;
    const prevYear  = prev.getFullYear();
    navigate(`/year/${prevYear}/month/${prevMonth}/week/${prevStr}`);
  };

  const nextWeek = () => {
    const next = new Date(monday);
    next.setDate(next.getDate() + 7);
    const nextStr   = formatDate(next);
    const nextMonth = next.getMonth() + 1;
    const nextYear  = next.getFullYear();
    navigate(`/year/${nextYear}/month/${nextMonth}/week/${nextStr}`);
  };

  const goToToday = () => {
    const todayMonday = new Date(todayDate);
    const diff = todayMonday.getDay() === 0 ? -6 : 1 - todayMonday.getDay();
    todayMonday.setDate(todayMonday.getDate() + diff);
    const monStr = formatDate(todayMonday);
    navigate(
      `/year/${todayDate.getFullYear()}/month/${todayDate.getMonth() + 1}/week/${monStr}`
    );
  };

  const goToDay = (d) => {
    const dStr   = formatDate(d);
    const dMonth = d.getMonth() + 1;
    const dYear  = d.getFullYear();
    navigate(`/year/${dYear}/month/${dMonth}/week/${weekStart}/day/${dStr}`);
  };

  const isInCurrentWeek = days.some((d) => sameDay(d, todayDate));

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <div>
            <h1 className="page-title">{getWeekLabel(monday)}</h1>
            <p className="page-subtitle">
              Week of {monday.getFullYear()}
              {isInCurrentWeek && (
                <span
                  style={{
                    marginLeft: 10,
                    fontSize: 11,
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: 4,
                    background: 'var(--warning-bg)',
                    color: 'var(--warning)',
                    letterSpacing: '0.3px',
                    textTransform: 'uppercase',
                  }}
                >
                  Current week
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="nav-arrows">
          <button className="btn-arrow" onClick={prevWeek}>‹</button>
          <button className="btn-today" onClick={goToToday}>Today</button>
          <button className="btn-arrow" onClick={nextWeek}>›</button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="loading-spinner"><span className="spinner" /> Loading…</div>
      ) : (
        <>
          {/* Day selector grid */}
          <div className="section">
            <div className="section-header">
              <span className="section-title">Days</span>
            </div>
            <div className="days-grid">
              {days.map((d, i) => {
                const isToday   = sameDay(d, todayDate);
                const isWeekend = i >= 5;
                return (
                  <div
                    key={i}
                    className={`day-card${isToday ? ' today' : ''}${isWeekend ? ' weekend' : ''}`}
                    onClick={() => goToDay(d)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && goToDay(d)}
                  >
                    <span className="day-card-name">{DAY_SHORT[i]}</span>
                    <span className="day-card-num">{d.getDate()}</span>
                    <span className="day-card-tasks">View tasks</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="section-divider" />

          {/* Week tasks */}
          <TaskList
            title={`Week Tasks — ${getWeekLabel(monday)}`}
            level="week"
            tasks={weekTasks}
            taskData={{ level: 'week', weekStart }}
            onUpdate={(t) => setWeekTasks((ts) => ts.map((x) => (x._id === t._id ? t : x)))}
            onDelete={(id) => setWeekTasks((ts) => ts.filter((x) => x._id !== id))}
            onCreated={(t) => setWeekTasks((ts) => [t, ...ts])}
            formLabel="Add week task"
          />

          <div className="section-divider" />

          {/* Current day tasks */}
          <TaskList
            title={`${DAY_SHORT[(currentDay.getDay() + 6) % 7]}, ${currentDay.getDate()} — Daily Tasks`}
            level="day"
            tasks={dayTasks}
            taskData={{ level: 'day', date: currentDayStr }}
            onUpdate={(t) => setDayTasks((ts) => ts.map((x) => (x._id === t._id ? t : x)))}
            onDelete={(id) => setDayTasks((ts) => ts.filter((x) => x._id !== id))}
            onCreated={(t) => setDayTasks((ts) => [t, ...ts])}
            formLabel="Add daily task"
          />
        </>
      )}
    </div>
  );
}
