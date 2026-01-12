import { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import TaskModal from '../components/TaskModal';
import Task from '../components/Task';
import UserSettingsModal from '../components/UserSettingsModal';
import InvitationPopup from '../components/InvitationPopup'; // Import InvitationPopup
import { useNavigate } from 'react-router-dom';

// Helper function to format a Date object into 'YYYY-MM-DD' string (local time)
const formatDateToYYYYMMDD = (dateObj) => {
    const year = dateObj.getFullYear();
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const day = dateObj.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Helper function to parse 'YYYY-MM-DD' string into a local Date object
const parseYYYYMMDDToDate = (yyyyMmDdString) => {
    const [year, month, day] = yyyyMmDdString.split('-').map(Number);
    return new Date(year, month - 1, day);
};

const TodoList = () => {
    const [monthlyTasks, setMonthlyTasks] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState(formatDateToYYYYMMDD(new Date()));
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [error, setError] = useState('');
    const [pendingInvitations, setPendingInvitations] = useState([]); // New state for invitations
    const [showInvitationPopup, setShowInvitationPopup] = useState(false); // New state for popup visibility
    const [currentInvitation, setCurrentInvitation] = useState(null); // New state for current invitation in popup

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

    const navigate = useNavigate();

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return { headers: { 'x-access-token': token } };
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const fetchTasksForMonth = async (date) => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                setError('You are not logged in.');
                return;
            }
            const month = date.getMonth() + 1;
            const year = date.getFullYear();
            const response = await axios.get(`${API_BASE_URL}/api/tasks?month=${month}&year=${year}`, getAuthHeaders());
            setMonthlyTasks(response.data);
        } catch (error) {
            console.error('Failed to fetch tasks', error);
            setError('Failed to fetch tasks. Please try again later.');
        }
    };

    const fetchPendingInvitations = useCallback(async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                // If no token, user is not logged in, no invitations to fetch
                return;
            }
            const response = await axios.get(`${API_BASE_URL}/api/user/me/invitations`, getAuthHeaders());
            if (response.data.length > 0) {
                setPendingInvitations(response.data);
                setCurrentInvitation(response.data[0]); // Show the first pending invitation
                setShowInvitationPopup(true);
            }
        } catch (error) {
            console.error('Failed to fetch pending invitations', error);
            // setError('Failed to fetch pending invitations.'); // Don't show critical error for this
        }
    }, []);

    useEffect(() => {
        fetchTasksForMonth(currentDate);
        fetchPendingInvitations(); // Fetch invitations on component mount
    }, [currentDate, fetchPendingInvitations]);

    const openModal = (task = null, dayToSet = selectedDay) => {
        if (!task) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const chosenDate = parseYYYYMMDDToDate(dayToSet);

            if (chosenDate < today) {
                alert('You cannot add tasks to a past date.');
                return;
            }
            setSelectedDay(dayToSet);
        }
        
        setSelectedTask(task);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedTask(null);
    };

    const handleSaveTask = async (taskData) => {
        try {
            if (selectedTask) {
                await axios.put(`${API_BASE_URL}/api/tasks/${selectedTask.id}`, taskData, getAuthHeaders());
            } else {
                const payload = { ...taskData, day: selectedDay };
                await axios.post(`${API_BASE_URL}/api/tasks`, payload, getAuthHeaders());
            }
            closeModal();
            fetchTasksForMonth(currentDate);
        } catch (error) {
            console.error('Failed to save task', error);
            setError('Failed to save task.');
        }
    };

    const handleDelete = async (taskId) => {
        try {
            await axios.delete(`${API_BASE_URL}/api/tasks/${taskId}`, getAuthHeaders());
            fetchTasksForMonth(currentDate);
        } catch (error) {
            console.error('Failed to delete task', error);
            setError('Failed to delete task.');
        }
    };

    const handleInvitationResponse = async (invitationId, action) => {
        try {
            // No token needed here as action is from email link.
            // But if user is doing it from UI, they are logged in so we can use token
            await axios.put(`${API_BASE_URL}/api/teams/invitations/${invitationId}/${action}`, {}, getAuthHeaders());
            alert(`Invitation ${action}ed!`);
            setShowInvitationPopup(false);
            // Refetch invitations to update the list and potentially show next one
            fetchPendingInvitations(); 
        } catch (error) {
            console.error(`Failed to ${action} invitation`, error);
            setError(`Failed to ${action} invitation.`);
        }
    };

    const closeInvitationPopup = () => {
        setShowInvitationPopup(false);
        // Move to the next invitation if available
        const nextInvitation = pendingInvitations.find(inv => inv.invitationId !== currentInvitation.invitationId);
        if (nextInvitation) {
            setCurrentInvitation(nextInvitation);
            setShowInvitationPopup(true);
        } else {
            setCurrentInvitation(null);
        }
    };


    const generateCalendarGrid = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const grid = [];
        for (let i = 0; i < firstDayOfMonth; i++) {
            grid.push({ key: `empty-${i}`, isDummy: true });
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateString = formatDateToYYYYMMDD(date);
            const dayTasks = monthlyTasks.filter(task => task.day === dateString);
            const firstTaskHeading = dayTasks.length > 0 ? dayTasks[0].heading : null;
            grid.push({ key: dateString, day, date: dateString, dayTasks, firstTaskHeading, isDummy: false });
        }
        return grid;
    };

    const handleMonthChange = (e) => {
        const newMonth = parseInt(e.target.value, 10);
        setCurrentDate(new Date(currentDate.getFullYear(), newMonth, 1));
    };

    const handleYearChange = (e) => {
        const newYear = parseInt(e.target.value, 10);
        setCurrentDate(new Date(newYear, currentDate.getMonth(), 1));
    };
    
    const calendarGrid = generateCalendarGrid();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = Array.from({ length: 12 }, (_, i) => new Date(0, i).toLocaleString('default', { month: 'long' }));
    const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i);

    const groupedTasks = useMemo(() => {
        const groups = {};
        monthlyTasks.forEach(task => {
            if (!groups[task.day]) {
                groups[task.day] = [];
            }
            groups[task.day].push(task);
        });
        return Object.keys(groups).sort((a, b) => parseYYYYMMDDToDate(a) - parseYYYYMMDDToDate(b)).reduce((obj, key) => {
            obj[key] = groups[key];
            return obj;
        }, {});
    }, [monthlyTasks]);


    return (
        <div className="app-container">
            <button onClick={handleLogout} className="btn btn-secondary" style={{ position: 'absolute', top: '1rem', right: '1rem' }}>Logout</button>
            <button onClick={() => navigate('/teams')} className="btn btn-info" style={{ position: 'absolute', top: '1rem', right: '13rem' }}>Manage Teams</button>
            <button onClick={() => setIsSettingsModalOpen(true)} className="btn btn-secondary" style={{ position: 'absolute', top: '1rem', right: '7rem' }}>Settings</button>
            <div className="split-container">
                <div className="top-half">
                    <div className="calendar-header">
                        <select value={currentDate.getMonth()} onChange={handleMonthChange} className="form-control" style={{width: 'auto'}}>
                            {months.map((name, index) => <option key={name} value={index}>{name}</option>)}
                        </select>
                        <select value={currentDate.getFullYear()} onChange={handleYearChange} className="form-control" style={{width: 'auto'}}>
                            {years.map(year => <option key={year} value={year}>{year}</option>)}
                        </select>
                    </div>
                    
                    <div className="calendar-grid">
                        {dayNames.map(name => <div key={name} className="calendar-day-name">{name}</div>)}
                        {calendarGrid.map(cell => {
                            if (cell.isDummy) {
                                return <div key={cell.key} className="calendar-day not-current-month"></div>;
                            }
                            const isSelected = cell.date === selectedDay;
                            return (
                                <div 
                                    key={cell.key} 
                                    className={`calendar-day ${isSelected ? 'selected-day' : ''}`} 
                                >
                                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                                        <div className="day-number">{cell.day}</div>
                                        <button className="add-task-btn" onClick={() => openModal(null, cell.date)}>+</button>
                                    </div>
                                    {cell.firstTaskHeading && <div className="calendar-task-box">{cell.firstTaskHeading}</div>}
                                    {cell.dayTasks.length > 1 && <div className="calendar-task-more-indicator">...</div>}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="bottom-half">
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem'}}>
                        <h3>Tasks for {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                    </div>
                    
                    {error && <p style={{ color: '#e53e3e' }}>{error}</p>}

                    <div className="task-list-grouped-by-day">
                        {Object.keys(groupedTasks).length > 0 ? (
                            Object.keys(groupedTasks).map(dayString => (
                                <div key={dayString} className="task-group-day">
                                    <h4>{parseYYYYMMDDToDate(dayString).toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</h4>
                                    {groupedTasks[dayString].map(task => (
                                        <Task 
                                            key={task.id} 
                                            task={task} 
                                            onEdit={() => openModal(task, dayString)} 
                                            onDelete={() => handleDelete(task.id)} 
                                        />
                                    ))}
                                </div>
                            ))
                        ) : (
                            <p>No tasks for this month.</p>
                        )}
                    </div>
                </div>
            </div>

            {isModalOpen && (
                <TaskModal 
                    task={selectedTask} 
                    onClose={closeModal} 
                    onSave={handleSaveTask}
                    day={selectedDay} // Pass selectedDay to modal for new task creation
                />
            )}

            {isSettingsModalOpen && (
                <UserSettingsModal 
                    onClose={() => setIsSettingsModalOpen(false)} 
                    onSave={() => {
                        setIsSettingsModalOpen(false);
                        // Potentially refetch user info or just update local state if needed
                    }}
                />
            )}

            {showInvitationPopup && currentInvitation && (
                <InvitationPopup 
                    invitation={currentInvitation}
                    onAccept={(id) => handleInvitationResponse(id, 'accept')}
                    onDecline={(id) => handleInvitationResponse(id, 'decline')}
                    onClose={closeInvitationPopup}
                />
            )}
        </div>
    );
};

export default TodoList;
