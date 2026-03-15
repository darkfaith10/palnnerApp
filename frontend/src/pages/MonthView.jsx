import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { taskApi } from '../api/taskApi';
import TaskList from '../components/TaskList';
import {
  MONTH_NAMES,
  getWeeksInMonth,
  getDaysInWeek,
  getMondayOfWeek,
  getWeekLabel,
  formatDate,
  today,
  sameDay,
  dateInMonth,
  DAY_SHORT,
} from '../utils/dateUtils';

export default function MonthView() {
  const { year, month } = useParams();
  const navigate        = useNavigate();
  const yearNum         = parseInt(year, 10);
  const monthNum        = parseInt(month, 10);

  const todayDate   = today();
  const todayMon    = getMondayOfWeek(todayDate);
  const todayMonStr = formatDate(todayMon);

  // current week context — if this month contains today use that week, else first week
  const weeksInMonth = getWeeksInMonth(yearNum, monthNum);
  const currentWeekMon = weeksInMonth.find((mon) => {
    const days = getDaysInWeek(mon);
    return days.some((d) => sameDay(d, todayDate) && dateInMonth(d, yearNum, monthNum));
  }) || weeksInMonth[0];
  const currentWeekStr = currentWeekMon ? formatDate(currentWeekMon) : null;

  const [monthTasks, setMonthTasks] = useState([]);
  const [weekTasks,  setWeekTasks]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const promises = [taskApi.getMonthTasks(yearNum, monthNum)];
      if (currentWeekStr) promises.push(taskApi.getWeekTasks(currentWeekStr));
      const [mt, wt = []] = await Promise.all(promises);
      setMonthTasks(mt);
      setWeekTasks(wt);
    } catch {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [yearNum, monthNum, currentWeekStr]);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const prevMonth = () => {
    if (monthNum === 1) navigate(`/year/${yearNum - 1}/month/12`);
    else navigate(`/year/${yearNum}/month/${monthNum - 1}`);
  };
  const nextMonth = () => {
    if (monthNum === 12) navigate(`/year/${yearNum + 1}/month/1`);
    else navigate(`/year/${yearNum}/month/${monthNum + 1}`);
  };

  const isCurrentMonth =
    todayDate.getFullYear() === yearNum && todayDate.getMonth() + 1 === monthNum;

  const goToWeek = (monDate) =>
    navigate(`/year/${year}/month/${month}/week/${formatDate(monDate)}`);

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <div>
            <h1 className="page-title">{MONTH_NAMES[monthNum - 1]}</h1>
            <p className="page-subtitle">{yearNum}</p>
          </div>
        </div>
        <div className="nav-arrows">
          <button className="btn-arrow" onClick={prevMonth}>‹</button>
          <button
            className="btn-today"
            onClick={() =>
              navigate(`/year/${todayDate.getFullYear()}/month/${todayDate.getMonth() + 1}`)
            }
          >
            Today
          </button>
          <button className="btn-arrow" onClick={nextMonth}>›</button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="loading-spinner"><span className="spinner" /> Loading…</div>
      ) : (
        <>
          {/* Weeks navigation */}
          <div className="section">
            <div className="section-header">
              <span className="section-title">Weeks</span>
            </div>
            <div className="weeks-grid">
              {weeksInMonth.map((mon, i) => {
                const monStr     = formatDate(mon);
                const isCurrent  = monStr === todayMonStr && isCurrentMonth;
                const days       = getDaysInWeek(mon);

                return (
                  <div
                    key={monStr}
                    className={`week-row${isCurrent ? ' current-week' : ''}`}
                    onClick={() => goToWeek(mon)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && goToWeek(mon)}
                  >
                    <span className="week-row-label">Week {i + 1}</span>
                    <span className="week-row-range">{getWeekLabel(mon)}</span>
                    <div className="week-row-days">
                      {days.map((d, di) => {
                        const inM    = dateInMonth(d, yearNum, monthNum);
                        const isToday = sameDay(d, todayDate);
                        return (
                          <div
                            key={di}
                            className={`week-day-dot${isToday ? ' today' : inM ? ' in-month' : ''}`}
                            title={`${DAY_SHORT[di]} ${d.getDate()}`}
                          >
                            {d.getDate()}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="section-divider" />

          {/* Month tasks */}
          <TaskList
            title={`${MONTH_NAMES[monthNum - 1]} Tasks`}
            level="month"
            tasks={monthTasks}
            taskData={{ level: 'month', year: yearNum, month: monthNum }}
            onUpdate={(t) => setMonthTasks((ts) => ts.map((x) => (x._id === t._id ? t : x)))}
            onDelete={(id) => setMonthTasks((ts) => ts.filter((x) => x._id !== id))}
            onCreated={(t) => setMonthTasks((ts) => [t, ...ts])}
            formLabel="Add monthly task"
          />

          {currentWeekStr && (
            <>
              <div className="section-divider" />
              <TaskList
                title={`Current Week — ${getWeekLabel(currentWeekMon)}`}
                level="week"
                tasks={weekTasks}
                taskData={{ level: 'week', weekStart: currentWeekStr }}
                onUpdate={(t) => setWeekTasks((ts) => ts.map((x) => (x._id === t._id ? t : x)))}
                onDelete={(id) => setWeekTasks((ts) => ts.filter((x) => x._id !== id))}
                onCreated={(t) => setWeekTasks((ts) => [t, ...ts])}
                formLabel="Add week task"
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
