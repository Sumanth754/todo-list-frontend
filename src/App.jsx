import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import TodoList from './pages/TodoList';
import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';
import TeamManager from './pages/TeamManager'; // Import the new component
import InvitationStatusPage from './pages/InvitationStatusPage'; // Import the new component

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/todos" element={<TodoList />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/teams" element={<TeamManager />} /> {/* Add the new route */}
        <Route path="/invitation-status" element={<InvitationStatusPage />} /> {/* New: Invitation status page */}
      </Routes>
    </Router>
  );
}

export default App;