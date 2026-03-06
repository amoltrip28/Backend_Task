import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
    const { user, logout } = useAuth();
    const location = useLocation();

    const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
    };

    return (
        <nav className="navbar">
            <div className="container navbar-inner">
                <Link to="/" className="navbar-brand">
                    ⚡ TaskForge
                </Link>

                {user ? (
                    <div className="flex items-center gap-2">
                        <div className="navbar-links">
                            <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
                            <Link to="/tasks" className={isActive('/tasks')}>Tasks</Link>
                            {user.role === 'admin' && (
                                <Link to="/admin" className={isActive('/admin')}>Admin</Link>
                            )}
                        </div>

                        <div className="nav-user" style={{ marginLeft: '1rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border)' }}>
                            <div className="nav-avatar" title={user.name}>
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div style={{ lineHeight: 1.2 }}>
                                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{user.name}</div>
                                <span className={`badge badge-${user.role}`} style={{ fontSize: '0.65rem', padding: '0.1rem 0.5rem' }}>
                                    {user.role}
                                </span>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="btn btn-secondary btn-sm"
                                style={{ marginLeft: '0.5rem' }}
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="navbar-links">
                        <Link to="/login" className={isActive('/login')}>Login</Link>
                        <Link to="/register" className="btn btn-primary btn-sm" style={{ marginLeft: '0.5rem' }}>
                            Get Started
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
