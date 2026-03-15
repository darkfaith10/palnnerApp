import React, { useState } from 'react';
import { taskApi } from '../api/taskApi';

/**
 * taskData – fixed fields merged into every created task
 * (e.g. { level: 'month', year: 2024, month: 3 })
 */
export default function TaskForm({ taskData, onCreated, label = 'Add task' }) {
  const [open,        setOpen]        = useState(false);
  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');
  const [submitting,  setSubmitting]  = useState(false);
  const [error,       setError]       = useState('');

  const handleSubmit = async () => {
    const trimmed = title.trim();
    if (!trimmed) { setError('Title is required.'); return; }
    setSubmitting(true);
    setError('');
    try {
      const created = await taskApi.createTask({
        ...taskData,
        title:       trimmed,
        description: description.trim(),
      });
      onCreated(created);
      setTitle('');
      setDescription('');
      setOpen(false);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create task.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      setOpen(false);
      setTitle('');
      setDescription('');
      setError('');
    }
  };

  if (!open) {
    return (
      <div className="task-form-wrapper">
        <button className="task-form-toggle" onClick={() => setOpen(true)}>
          <span className="task-form-plus">+</span>
          {label}
        </button>
      </div>
    );
  }

  return (
    <div className="task-form-wrapper">
      <div className="task-form-box">
        <input
          className="task-form-input"
          value={title}
          onChange={(e) => { setTitle(e.target.value); setError(''); }}
          onKeyDown={handleKeyDown}
          placeholder="Task title…"
          autoFocus
        />
        <textarea
          className="task-form-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          placeholder="Description (optional)"
          rows={2}
        />
        {error && <p style={{ color: 'var(--danger)', fontSize: '12px', margin: 0 }}>{error}</p>}
        <div className="task-form-actions">
          <button
            className="btn-discard"
            onClick={() => { setOpen(false); setTitle(''); setDescription(''); setError(''); }}
          >
            Discard
          </button>
          <button className="btn-add" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Adding…' : 'Add task'}
          </button>
        </div>
      </div>
    </div>
  );
}
