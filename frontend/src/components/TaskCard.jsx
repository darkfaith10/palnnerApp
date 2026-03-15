import React, { useState } from 'react';
import { taskApi } from '../api/taskApi';

export default function TaskCard({ task, onUpdate, onDelete }) {
  const [editing,     setEditing]     = useState(false);
  const [title,       setTitle]       = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [saving,      setSaving]      = useState(false);

  const toggleStatus = async () => {
    try {
      const newStatus = task.status === 'pending' ? 'completed' : 'pending';
      const updated   = await taskApi.toggleStatus(task._id, newStatus);
      onUpdate(updated);
    } catch (err) {
      console.error('Toggle error:', err);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const updated = await taskApi.updateTask(task._id, {
        title:       title.trim(),
        description: description.trim(),
      });
      onUpdate(updated);
      setEditing(false);
    } catch (err) {
      console.error('Update error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskApi.deleteTask(task._id);
      onDelete(task._id);
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const cancelEdit = () => {
    setTitle(task.title);
    setDescription(task.description || '');
    setEditing(false);
  };

  return (
    <div className={`task-card${task.status === 'completed' ? ' completed' : ''}`}>
      <div>
        <button
          className={`task-checkbox${task.status === 'completed' ? ' checked' : ''}`}
          onClick={toggleStatus}
          title={task.status === 'pending' ? 'Mark complete' : 'Mark pending'}
          aria-label="Toggle task status"
        >
          {task.status === 'completed' && '✓'}
        </button>
      </div>

      <div className="task-card-content">
        {editing ? (
          <div className="task-edit">
            <input
              className="task-edit-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <textarea
              className="task-edit-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description (optional)"
              rows={2}
            />
            <div className="task-edit-actions">
              <button className="btn-save" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button className="btn-cancel" onClick={cancelEdit}>Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <p className="task-title">{task.title}</p>
            {task.description && <p className="task-desc">{task.description}</p>}
          </>
        )}
      </div>

      {!editing && (
        <div className="task-card-actions">
          <button
            className="btn-icon"
            onClick={() => setEditing(true)}
            title="Edit task"
            aria-label="Edit task"
          >
            ✎
          </button>
          <button
            className="btn-icon danger"
            onClick={handleDelete}
            title="Delete task"
            aria-label="Delete task"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
