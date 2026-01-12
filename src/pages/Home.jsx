import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="app-container" style={{ textAlign: 'center' }}>
            <h1>Welcome to Your To-Do List</h1>
            <p style={{ marginBottom: '2rem' }}>Organize your life, one task at a time.</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <Link to="/login" className="btn btn-primary">
                    Login
                </Link>
                <Link to="/register" className="btn btn-primary" style={{backgroundColor: '#48bb78'}}>
                    Register
                </Link>
            </div>
        </div>
    );
};

export default Home;
