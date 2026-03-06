import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const EMPTY_FORM = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' };

const statusBadge = { todo: 'badge-todo', 'in-progress': 'badge-inprogress', done: 'badge-done' };
const statusLabel = { todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' };

function TaskModal({ task, onClose, onSave }) {
    const [form, setForm] = useState(task ? { ...task, dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '' } : EMPTY_FORM);
    const [loading, setLoading] = useState(false);
    const isEdit = !!task?._id;

    const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) { toast.error('Title is required'); return; }
        setLoading(true);
        try {
            await onSave(form);
            onClose();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to save task.');
        } finally { setLoading(false); }
    };

    return (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal glass-card">
                <h2>{isEdit ? '✏️ Edit Task' : '➕ New Task'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="title">Title *</label>
                        <input id="title" name="title" className="form-input" value={form.title} onChange={handleChange} placeholder="Design the landing page" />
                    </div>
                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea id="description" name="description" className="form-input" rows={3} value={form.description} onChange={handleChange} placeholder="Optional details..." style={{ resize: 'vertical' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label htmlFor="status">Status</label>
                            <select id="status" name="status" className="form-input" value={form.status} onChange={handleChange}>
                                <option value="todo">To Do</option>
                                <option value="in-progress">In Progress</option>
                                <option value="done">Done</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="priority">Priority</label>
                            <select id="priority" name="priority" className="form-input" value={form.priority} onChange={handleChange}>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-group">
                        <label htmlFor="dueDate">Due Date</label>
                        <input id="dueDate" name="dueDate" type="date" className="form-input" value={form.dueDate} onChange={handleChange} />
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? <><span className="spinner" /> Saving...</> : (isEdit ? 'Save Changes' : 'Create Task')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function Tasks() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null); // null | 'create' | task object
    const [deleteId, setDeleteId] = useState(null);
    const [filters, setFilters] = useState({ status: '', priority: '' });

    const fetchTasks = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (filters.status) params.status = filters.status;
            if (filters.priority) params.priority = filters.priority;
            const { data } = await api.get('/api/v1/tasks', { params });
            setTasks(data.tasks);
        } catch { toast.error('Failed to load tasks.'); }
        finally { setLoading(false); }
    }, [filters]);

    useEffect(() => { fetchTasks(); }, [fetchTasks]);

    const handleCreate = async (form) => {
        const { data } = await api.post('/api/v1/tasks', form);
        setTasks((t) => [data.task, ...t]);
        toast.success('Task created! ✅');
    };

    const handleUpdate = async (form) => {
        const { data } = await api.put(`/api/v1/tasks/${modal._id}`, form);
        setTasks((t) => t.map((task) => task._id === modal._id ? data.task : task));
        toast.success('Task updated!');
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/api/v1/tasks/${id}`);
            setTasks((t) => t.filter((task) => task._id !== id));
            toast.success('Task deleted.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Could not delete task.');
        } finally { setDeleteId(null); }
    };

    return (
        <div className="page">
            <div className="container">
                <div className="tasks-header">
                    <div>
                        <h1 className="page-title">Task Board</h1>
                        <p className="page-subtitle">
                            {user?.role === 'admin' ? 'Viewing all tasks (admin mode)' : 'Your personal task list'}
                        </p>
                    </div>
                    <button id="create-task-btn" className="btn btn-primary" onClick={() => setModal('create')}>
                        + New Task
                    </button>
                </div>

                {/* Filters */}
                <div className="filters" style={{ marginBottom: '1.5rem' }}>
                    <select className="form-input" value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
                        <option value="">All Statuses</option>
                        <option value="todo">To Do</option>
                        <option value="in-progress">In Progress</option>
                        <option value="done">Done</option>
                    </select>
                    <select className="form-input" value={filters.priority} onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}>
                        <option value="">All Priorities</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </div>

                {/* Tasks Grid */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem' }}><span className="spinner" style={{ width: 48, height: 48 }} /></div>
                ) : tasks.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">📋</div>
                        <h3>No tasks found</h3>
                        <p>Create your first task to get started!</p>
                        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setModal('create')}>+ Create Task</button>
                    </div>
                ) : (
                    <div className="tasks-grid">
                        {tasks.map((task) => (
                            <div key={task._id} className={`task-card glass-card priority-${task.priority}`}>
                                <div className="task-card-header">
                                    <div className="task-card-title">{task.title}</div>
                                </div>
                                {task.description && (
                                    <div className="task-card-desc">{task.description}</div>
                                )}
                                <div className="task-card-meta">
                                    <span className={`badge ${statusBadge[task.status]}`}>{statusLabel[task.status]}</span>
                                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                                </div>
                                {task.dueDate && (
                                    <div className="due-date">📅 Due: {new Date(task.dueDate).toLocaleDateString()}</div>
                                )}
                                {user?.role === 'admin' && task.createdBy && (
                                    <div className="due-date" style={{ color: 'var(--text-muted)' }}>
                                        👤 {task.createdBy.name}
                                    </div>
                                )}
                                <div className="task-card-footer">
                                    <div className="task-card-actions">
                                        <button id={`edit-task-${task._id}`} className="btn btn-secondary btn-sm" onClick={() => setModal(task)}>Edit</button>
                                        <button id={`delete-task-${task._id}`} className="btn btn-danger btn-sm" onClick={() => setDeleteId(task._id)}>Delete</button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {modal && (
                <TaskModal
                    task={modal === 'create' ? null : modal}
                    onClose={() => setModal(null)}
                    onSave={modal === 'create' ? handleCreate : handleUpdate}
                />
            )}

            {/* Delete Confirm Modal */}
            {deleteId && (
                <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setDeleteId(null)}>
                    <div className="modal glass-card" style={{ maxWidth: 380 }}>
                        <h2>🗑️ Delete Task</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Are you sure you want to delete this task? This action cannot be undone.</p>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
                            <button id="confirm-delete-btn" className="btn btn-danger" onClick={() => handleDelete(deleteId)}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
