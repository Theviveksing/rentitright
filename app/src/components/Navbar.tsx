import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, profile, signOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/');
    };


    return (
        <nav className="navbar">
            <div className="container nav-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" className="nav-logo">
                    RentIt<span className="accent">Right</span>
                </Link>

                <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <Link to="/browse" className="nav-link">Browse</Link>
                    {user ? (
                        <>
                            {profile?.role === 'owner' && <Link to="/list-item" className="nav-link">List Item</Link>}
                            <Link to="/dashboard" className="nav-link highlight">My Hub</Link>
                            <button className="btn btn-secondary" style={{ borderRadius: 'var(--radius-full)', padding: '0.5rem 1.5rem' }} onClick={handleSignOut}>
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <Link to="/auth" className="btn btn-primary" style={{ borderRadius: 'var(--radius-full)', padding: '0.5rem 1.5rem' }}>
                            Sign In
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
