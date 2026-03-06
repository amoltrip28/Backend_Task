import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState({ todo: 0, 'in-progress': 0, done: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/api/v1/tasks/stats')
            .then(({ data }) => setStats(data.stats))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const total = stats.todo + stats['in-progress'] + stats.done;

    return (
        <div className="page">
            <div className="container">
                {/* Hero greeting */}
                <div className="glass-card" style={{ padding: '2.5rem', marginBottom: '2rem', background: 'linear-gradient(135deg, rgba(137,180,250,0.08) 0%, rgba(116,199,236,0.05) 100%)' }}>
                    <div className="flex items-center gap-2" style={{ marginBottom: '0.5rem' }}>
                        <div className="nav-avatar" style={{ width: 52, height: 52, fontSize: '1.1rem' }}>
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
                                Hello, {user?.name?.split(' ')[0]}! 👋
                            </h1>
                            <p className="text-muted text-sm">
                                You are logged in as <span className={`badge badge-${user?.role}`}>{user?.role}</span>
                            </p>
                        </div>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', maxWidth: 480 }}>
                        Welcome to your TaskForge dashboard. Manage your tasks with role-based access control and real-time updates.
                    </p>
                    <div style={{ marginTop: '1.5rem' }}>
                        <Link to="/tasks" className="btn btn-primary">Open Task Board →</Link>
                        {user?.role === 'admin' && (
                            <Link to="/admin" className="btn btn-secondary" style={{ marginLeft: '0.75rem' }}>Admin Panel</Link>
                        )}
                    </div>
                </div>

                {/* Stats */}
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>
                    Your Task Overview
                </h2>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '2rem' }}><span className="spinner" style={{ width: 36, height: 36 }} /></div>
                ) : (
                    <div className="stats-grid">
                        <div className="stat-card glass-card" style={{ borderColor: 'rgba(137,180,250,0.3)' }}>
                            <div className="stat-number" style={{ color: 'var(--accent)' }}>{total}</div>
                            <div className="stat-label">Total Tasks</div>
                        </div>
                        <div className="stat-card glass-card" style={{ borderColor: 'rgba(166,173,200,0.3)' }}>
                            <div className="stat-number" style={{ color: 'var(--text-secondary)' }}>{stats.todo}</div>
                            <div className="stat-label">To Do</div>
                        </div>
                        <div className="stat-card glass-card" style={{ borderColor: 'rgba(249,226,175,0.3)' }}>
                            <div className="stat-number" style={{ color: 'var(--warning)' }}>{stats['in-progress']}</div>
                            <div className="stat-label">In Progress</div>
                        </div>
                        <div className="stat-card glass-card" style={{ borderColor: 'rgba(166,227,161,0.3)' }}>
                            <div className="stat-number" style={{ color: 'var(--success)' }}>{stats.done}</div>
                            <div className="stat-label">Completed</div>
                        </div>
                    </div>
                )}

                {/* Info card */}
                <div className="glass-card" style={{ padding: '1.5rem', marginTop: '2rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>🔐 Your Session</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        {[
                            { label: 'Name', value: user?.name },
                            { label: 'Email', value: user?.email },
                            { label: 'Role', value: user?.role?.toUpperCase() },
                        ].map(({ label, value }) => (
                            <div key={label}>
                                <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.25rem', fontWeight: 700 }}>{label}</div>
                                <div style={{ fontWeight: 600 }}>{value}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
