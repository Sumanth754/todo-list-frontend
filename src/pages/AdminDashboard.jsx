import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [password, setPassword] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false); // Default to false
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false); // Add loading state

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

    const navigate = useNavigate();

    // Check for admin token on component mount
    useEffect(() => {
        if (localStorage.getItem('adminToken')) {
            setIsLoggedIn(true);
        }
    }, []);

    const fetchUsers = useCallback(async (token) => { // Accept token as argument
        setLoading(true);
        setError('');
        try {
            const response = await axios.get(`${API_BASE_URL}/api/admin/users`, {
                headers: { 'x-access-token': token } // Explicitly pass admin token
            });
            setUsers(response.data);
        } catch (err) {
            setError(err.response?.data || 'Failed to fetch users. Your session may have expired.');
            console.error('Failed to fetch users', err);
            // If fetching fails, especially 401, clear token and log out
            if (axios.isAxiosError(err) && err.response && err.response.status === 401) {
                localStorage.removeItem('adminToken');
                setIsLoggedIn(false);
            }
        } finally {
            setLoading(false);
        }
    }, [setUsers, setError, setIsLoggedIn]);

    // Call fetchUsers only when isLoggedIn changes to true and token is present
    useEffect(() => {
        if (isLoggedIn) {
            const token = localStorage.getItem('adminToken');
            if (token) {
                fetchUsers(token); // Pass the token
            } else {
                // Should not happen if isLoggedIn is true, but good safeguard
                setIsLoggedIn(false);
            }
        }
    }, [isLoggedIn, fetchUsers]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await axios.post(`${API_BASE_URL}/api/admin/login`, { password });
            localStorage.setItem('adminToken', response.data.token);
            setIsLoggedIn(true);
            setPassword(''); // Clear password from state after login for security
            fetchUsers(response.data.token); // Fetch users immediately after successful login
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid password');
            console.error("Admin Login Failed:", err);
        } finally {
            setLoading(false);
        }
    };

    const deleteUser = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            return;
        }
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('adminToken'); // Get token for deletion
            if (!token) {
                setError('Admin session expired. Please log in again.');
                setIsLoggedIn(false);
                return;
            }
            await axios.delete(`${API_BASE_URL}/api/admin/users/${userId}`, {
                headers: { 'x-access-token': token } // Explicitly pass admin token
            });
            alert('User deleted successfully!');
            fetchUsers(token); // Refetch users after deletion
        } catch (err) {
            setError(err.response?.data || 'Failed to delete user.');
            console.error('Failed to delete user', err);
            if (axios.isAxiosError(err) && err.response && err.response.status === 401) {
                localStorage.removeItem('adminToken');
                setIsLoggedIn(false);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        setIsLoggedIn(false);
        setUsers([]);
        setError('');
        setPassword('');
        alert('Logged out from Admin Dashboard.');
    };

    if (!isLoggedIn) {
        return (
            <div className="form-container">
                <form onSubmit={handleLogin}>
                    <h2>Admin Login</h2>
                    {error && <p style={{ color: '#e53e3e', textAlign: 'center' }}>{error}</p>}
                    <div className="form-group">
                        <label htmlFor="password">Admin Password</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="form-control"
                            required
                            disabled={loading}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div className="app-container">
            <header className="dashboard-header">
                <h1>Admin Dashboard</h1>
                <p>This page provides a centralized view of all registered users. As an administrator, you have the authority to view user details and manage user accounts, including the ability to delete users if necessary. Please exercise caution when performing administrative actions.</p>
                <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
            </header>

            {error && <p className="error-message">{error}</p>}
            {loading && <p className="loading-message">Loading...</p>}
            
            <div className="user-table-container">
                <h2>Registered Users</h2>
                {users.length === 0 && !loading ? (
                    <p>No users found or failed to load.</p>
                ) : (
                    <table className="user-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id}>
                                    <td>{user.id}</td>
                                    <td>{user.username}</td>
                                    <td>{user.email}</td>
                                    <td>
                                        <button
                                            onClick={() => deleteUser(user.id)}
                                            className="btn btn-danger"
                                            disabled={loading}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;