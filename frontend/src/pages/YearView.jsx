import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { taskApi } from '../api/taskApi';
import TaskList from '../components/TaskList';
import { MONTH_NAMES, today, getMondayOfWeek, formatDate, getWeekLabel } from '../utils/dateUtils';

export default function YearView() {
  const { year }   = useParams();
  const navigate   = useNavigate();
  const yearNum    = parseInt(year, 10);

  const todayDate      = today();
  const currentMonth   = todayDate.getFullYear() === yearNum ? todayDate.getMonth() + 1 : 1;
  const currentMonday  = getMondayOfWeek(todayDate);
  const currentWeekStr = formatDate(currentMonday);
  const currentDateStr = formatDate(todayDate);

  const [yearTasks,  setYearTasks]  = useState([]);
  const [monthTasks, setMonthTasks] = useState([]);
  const [weekTasks,  setWeekTasks]  = useState([]);
  const [dayTasks,   setDayTasks]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [yt, mt, wt, dt] = await Promise.all([
        taskApi.getYearTasks(yearNum),
        taskApi.getMonthTasks(yearNum, currentMonth),
        taskApi.getWeekTasks(currentWeekStr),
        taskApi.getDayTasks(currentDateStr),
      ]);
      setYearTasks(yt);
      setMonthTasks(mt);
      setWeekTasks(wt);
      setDayTasks(dt);
    } catch (err) {
      setError('Failed to load tasks. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }, [yearNum, currentMonth, currentWeekStr, currentDateStr]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const weekNavPath = `/year/${yearNum}/month/${currentMonth}/week/${currentWeekStr}`;
  const dayNavPath  = `/year/${yearNum}/month/${currentMonth}/week/${currentWeekStr}/day/${currentDateStr}`;

  /* ── helpers ── */
  const handleYearUpdate  = (t) => setYearTasks((ts) => ts.map((x) => (x._id === t._id ? t : x)));
  const handleYearDelete  = (id) => setYearTasks((ts) => ts.filter((x) => x._id !== id));
  const handleYearCreate  = (t) => setYearTasks((ts) => [t, ...ts]);

  const handleMonthUpdate = (t) => setMonthTasks((ts) => ts.map((x) => (x._id === t._id ? t : x)));
  const handleMonthDelete = (id) => setMonthTasks((ts) => ts.filter((x) => x._id !== id));
  const handleMonthCreate = (t) => setMonthTasks((ts) => [t, ...ts]);

  const handleWeekUpdate  = (t) => setWeekTasks((ts) => ts.map((x) => (x._id === t._id ? t : x)));
  const handleWeekDelete  = (id) => setWeekTasks((ts) => ts.filter((x) => x._id !== id));
  const handleWeekCreate  = (t) => setWeekTasks((ts) => [t, ...ts]);

  const handleDayUpdate   = (t) => setDayTasks((ts) => ts.map((x) => (x._id === t._id ? t : x)));
  const handleDayDelete   = (id) => setDayTasks((ts) => ts.filter((x) => x._id !== id));
  const handleDayCreate   = (t) => setDayTasks((ts) => [t, ...ts]);

  const labelStyle = (color, bg) => ({
    fontSize: 11, fontWeight: 700, letterSpacing: '0.8px',
    textTransform: 'uppercase', color, background: bg,
    padding: '3px 10px', borderRadius: 4,
  });

  const navBtnStyle = {
    fontSize: 12, color: 'var(--text-tertiary)', background: 'none',
    border: '1px solid var(--border-subtle)', borderRadius: 4,
    padding: '3px 10px', cursor: 'pointer',
  };

  const sectionLabel = (text, color, bg, path) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 4 }}>
      <span style={labelStyle(color, bg)}>{text}</span>
      <button onClick={() => navigate(path)} style={navBtnStyle}>Open view →</button>
    </div>
  );

  /* ── render ── */
  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div className="page-title-group">
          <div>
            <h1 className="page-title">{yearNum}</h1>
            <p className="page-subtitle">Year overview</p>
          </div>
        </div>
        <div className="nav-arrows">
          <button className="btn-arrow" onClick={() => navigate(`/year/${yearNum - 1}`)}>‹</button>
          <button className="btn-today" onClick={() => navigate(`/year/${todayDate.getFullYear()}`)}>Today</button>
          <button className="btn-arrow" onClick={() => navigate(`/year/${yearNum + 1}`)}>›</button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="loading-spinner"><span className="spinner" /> Loading…</div>
      ) : (
        <>
          {/* Month grid */}
          <div className="year-grid">
            {MONTH_NAMES.map((name, i) => {
              const m         = i + 1;
              const isCurrent = m === currentMonth && todayDate.getFullYear() === yearNum;
              return (
                <div
                  key={m}
                  className={`month-card${isCurrent ? ' current-month' : ''}`}
                  onClick={() => navigate(`/year/${yearNum}/month/${m}`)}
                  role="button" tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/year/${yearNum}/month/${m}`)}
                >
                  <p className="month-card-name">{name}</p>
                  <p className="month-card-count">Click to view</p>
                </div>
              );
            })}
          </div>

          <div className="section-divider" />

          {/* TODAY */}
          {sectionLabel(
            `● Today — ${todayDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`,
            'var(--success)', 'var(--success-bg)', dayNavPath
          )}
          <TaskList
            title="Daily Tasks" level="day" tasks={dayTasks}
            taskData={{ level: 'day', date: currentDateStr }}
            onUpdate={handleDayUpdate} onDelete={handleDayDelete} onCreated={handleDayCreate}
            formLabel="Add task for today"
          />

          <div className="section-divider" />

          {/* THIS WEEK */}
          {sectionLabel(
            `● This Week — ${getWeekLabel(currentMonday)}`,
            'var(--warning)', 'var(--warning-bg)', weekNavPath
          )}
          <TaskList
            title="Week Tasks" level="week" tasks={weekTasks}
            taskData={{ level: 'week', weekStart: currentWeekStr }}
            onUpdate={handleWeekUpdate} onDelete={handleWeekDelete} onCreated={handleWeekCreate}
            formLabel="Add task for this week"
          />

          <div className="section-divider" />

          {/* THIS MONTH */}
          {sectionLabel(
            `● ${MONTH_NAMES[currentMonth - 1]} ${yearNum}`,
            'var(--accent-light)', 'var(--accent-bg)',
            `/year/${yearNum}/month/${currentMonth}`
          )}
          <TaskList
            title={`${MONTH_NAMES[currentMonth - 1]} Tasks`} level="month" tasks={monthTasks}
            taskData={{ level: 'month', year: yearNum, month: currentMonth }}
            onUpdate={handleMonthUpdate} onDelete={handleMonthDelete} onCreated={handleMonthCreate}
            formLabel={`Add task for ${MONTH_NAMES[currentMonth - 1]}`}
          />

          <div className="section-divider" />

          {/* YEAR GOALS */}
          <TaskList
            title={`${yearNum} Goals`} level="year" tasks={yearTasks}
            taskData={{ level: 'year', year: yearNum }}
            onUpdate={handleYearUpdate} onDelete={handleYearDelete} onCreated={handleYearCreate}
            formLabel="Add yearly goal"
          />
        </>
      )}
    </div>
  );
}