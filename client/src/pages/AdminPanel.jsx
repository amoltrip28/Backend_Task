import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const statusBadge = { todo: 'badge-todo', 'in-progress': 'badge-inprogress', done: 'badge-done' };
const statusLabel = { todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' };

export default function AdminPanel() {
    const [users, setUsers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [tab, setTab] = useState('users');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            try {
                const [usersRes, tasksRes] = await Promise.all([
                    api.get('/api/v1/auth/users'),
                    api.get('/api/v1/tasks'),
                ]);
                setUsers(usersRes.data.users);
                setTasks(tasksRes.data.tasks);
            } catch {
                toast.error('Failed to load admin data.');
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    const handleDeleteTask = async (id) => {
        if (!window.confirm('Delete this task?')) return;
        try {
            await api.delete(`/api/v1/tasks/${id}`);
            setTasks((t) => t.filter((task) => task._id !== id));
            toast.success('Task deleted.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete task.');
        }
    };

    return (
        <div className="page">
            <div className="container">
                <h1 className="page-title">Admin Panel</h1>
                <p className="page-subtitle">Manage all users and tasks across the platform</p>

                {/* Summary cards */}
                <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', marginBottom: '2rem' }}>
                    <div className="stat-card glass-card">
                        <div className="stat-number" style={{ color: 'var(--accent)' }}>{users.length}</div>
                        <div className="stat-label">Total Users</div>
                    </div>
                    <div className="stat-card glass-card">
                        <div className="stat-number" style={{ color: 'var(--success)' }}>{users.filter((u) => u.role === 'admin').length}</div>
                        <div className="stat-label">Admins</div>
                    </div>
                    <div className="stat-card glass-card">
                        <div className="stat-number" style={{ color: 'var(--warning)' }}>{tasks.length}</div>
                        <div className="stat-label">Total Tasks</div>
                    </div>
                    <div className="stat-card glass-card">
                        <div className="stat-number" style={{ color: 'var(--danger)' }}>{tasks.filter((t) => t.priority === 'high').length}</div>
                        <div className="stat-label">High Priority</div>
                    </div>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    <button
                        className={`btn ${tab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setTab('users')}
                    >
                        👥 Users ({users.length})
                    </button>
                    <button
                        className={`btn ${tab === 'tasks' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setTab('tasks')}
                    >
                        📋 Tasks ({tasks.length})
                    </button>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}><span className="spinner" style={{ width: 48, height: 48 }} /></div>
                ) : tab === 'users' ? (
                    <div className="table-wrap glass-card" style={{ background: 'var(--bg-card)' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user, i) => (
                                    <tr key={user._id}>
                                        <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div className="nav-avatar" style={{ width: 30, height: 30, fontSize: '0.75rem' }}>
                                                    {user.name.charAt(0)}
                                                </div>
                                                {user.name}
                                            </div>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
                                        <td><span className={`badge badge-${user.role}`}>{user.role}</span></td>
                                        <td style={{ color: 'var(--text-muted)' }}>{new Date(user.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="table-wrap glass-card" style={{ background: 'var(--bg-card)' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Title</th>
                                    <th>Owner</th>
                                    <th>Status</th>
                                    <th>Priority</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.map((task, i) => (
                                    <tr key={task._id}>
                                        <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                                        <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.title}</td>
                                        <td style={{ color: 'var(--text-secondary)' }}>{task.createdBy?.name || '—'}</td>
                                        <td><span className={`badge ${statusBadge[task.status]}`}>{statusLabel[task.status]}</span></td>
                                        <td><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                                        <td>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteTask(task._id)}>
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
