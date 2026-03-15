import React, { useState } from 'react';
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';

/**
 * Props:
 *  title       – section heading string
 *  level       – 'year' | 'month' | 'week' | 'day'
 *  tasks       – array of task objects
 *  taskData    – fixed fields for new tasks { level, year, month?, weekStart?, date? }
 *  onUpdate    – (updatedTask) => void
 *  onDelete    – (taskId) => void
 *  onCreated   – (newTask) => void
 *  formLabel   – optional override for "+ Add task" text
 */
export default function TaskList({
  title,
  level,
  tasks,
  taskData,
  onUpdate,
  onDelete,
  onCreated,
  formLabel,
}) {
  const [showCompleted, setShowCompleted] = useState(false);

  const pending   = tasks.filter((t) => t.status === 'pending');
  const completed = tasks.filter((t) => t.status === 'completed');
  const visible   = showCompleted ? tasks : pending;

  return (
    <div className="section">
      <div className="section-header">
        <span className="section-title">
          <span className={`level-tag ${level}`}>{level}</span>
          {title}
          <span className={`section-title-badge${pending.length > 0 ? ' section-badge-accent' : ''}`}>
            {pending.length}
          </span>
        </span>

        <div className="section-controls">
          {completed.length > 0 && (
            <button
              className={`toggle-completed-btn${showCompleted ? ' active' : ''}`}
              onClick={() => setShowCompleted((v) => !v)}
            >
              <span className="toggle-dot" />
              {showCompleted
                ? `Hide completed (${completed.length})`
                : `Show completed (${completed.length})`}
            </button>
          )}
        </div>
      </div>

      <TaskForm taskData={taskData} onCreated={onCreated} label={formLabel} />

      <div className="task-list">
        {visible.length === 0 ? (
          <div className="empty-state">
            {showCompleted && tasks.length === 0
              ? 'No tasks yet. Add one above.'
              : !showCompleted && pending.length === 0
              ? completed.length > 0
                ? 'All done! Show completed tasks above.'
                : 'No tasks yet. Add one above.'
              : null}
          </div>
        ) : (
          visible.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
