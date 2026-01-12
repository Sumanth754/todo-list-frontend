import { useState, useEffect } from 'react';
import axios from 'axios'; // Revert to direct axios import

const initialFormData = {
    heading: '',
    subject: '',
    explanation: '',
    reminderType: 'none',
    reminderDate: '',
    reminderTime: '09:00',
    notificationScope: 'user_only',
    notificationTeamId: null,
};

const TaskModal = ({ task, onClose, onSave, day }) => {
    const [formData, setFormData] = useState(initialFormData);
    const [userTeams, setUserTeams] = useState([]);

    // Fetch user's teams to populate the dropdown
    useEffect(() => {
        const fetchTeams = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:3001/api/teams', {
                    headers: { 'x-access-token': token }
                });
                setUserTeams(response.data);
            } catch (err) {
                console.error("Failed to fetch user's teams:", err);
            }
        };
        fetchTeams();
    }, []);

    useEffect(() => {
        const resetDate = day || new Date().toISOString().slice(0, 10);
        if (task) {
            try {
                const parsedPref = JSON.parse(task.reminder_preference || '{}');
                let initialDate = task.day;
                let initialTime = '09:00';
                if (task.reminderAt) {
                    const reminderDate = new Date(task.reminderAt);
                    initialDate = reminderDate.toISOString().slice(0, 10);
                    initialTime = reminderDate.toISOString().slice(11, 16);
                }

                setFormData({
                    heading: task.heading || '',
                    subject: task.subject || '',
                    explanation: task.explanation || '',
                    reminderType: parsedPref.type || 'none',
                    reminderDate: initialDate,
                    reminderTime: parsedPref.time || initialTime,
                    notificationScope: task.notificationScope || 'user_only',
                    notificationTeamId: task.notificationTeamId || null,
                });
            } catch (e) {
                console.error("Failed to parse task data:", e);
                setFormData({...initialFormData, reminderDate: resetDate});
            }
        } else {
            setFormData({...initialFormData, reminderDate: resetDate});
        }
    }, [task, day]);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const { heading, subject, explanation, reminderType, reminderDate, reminderTime, notificationScope, notificationTeamId } = formData;
        let reminderAt = null;

        if (reminderType !== 'none') {
            const reminderDateTime = new Date(`${reminderDate}T${reminderTime}:00`);
            if (reminderDateTime < new Date()) {
                alert('Please schedule a valid time for the reminder. Past dates or times are not allowed.');
                return;
            }
            reminderAt = reminderDateTime.toISOString();
        }

        onSave({ 
            heading, 
            subject, 
            explanation, 
            reminderAt,
            notificationScope,
            notificationTeamId: notificationScope.startsWith('team') ? notificationTeamId : null,
            reminder_preference: { type: reminderType, time: reminderTime }
        });
    };

    return (
        <div className="modal-overlay">
            <div className="form-container" style={{marginTop: 0}}>
                <form onSubmit={handleSubmit}>
                    <h2>{task ? 'Edit Task' : 'Add Task'}</h2>
                    {/* Other form fields */}
                    <div className="form-group">
                        <label htmlFor="heading">Heading</label>
                        <input type="text" id="heading" value={formData.heading} onChange={handleChange} className="form-control" required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="subject">Subject</label>
                        <input type="text" id="subject" value={formData.subject} onChange={handleChange} className="form-control" required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="explanation">Explanation</label>
                        <textarea id="explanation" value={formData.explanation} onChange={handleChange} className="form-control" required rows="4" />
                    </div>

                    {/* Reminder Section */}
                    <div className="form-group">
                        <label>Reminder</label>
                        <select id="reminderType" value={formData.reminderType} onChange={handleChange} className="form-control">
                            <option value="none">No Reminder</option>
                            <option value="custom">Set Reminder</option>
                        </select>
                        {formData.reminderType === 'custom' && (
                            <div style={{display: 'flex', gap: '0.5rem', marginTop: '0.5rem'}}>
                                <input type="date" id="reminderDate" value={formData.reminderDate} onChange={handleChange} className="form-control" />
                                <input type="time" id="reminderTime" value={formData.reminderTime} onChange={handleChange} className="form-control" />
                            </div>
                        )}
                    </div>
                    
                    {/* Team Notification Section */}
                    {formData.reminderType !== 'none' && (
                        <div className="form-group">
                            <label>Notify</label>
                            <select id="notificationScope" value={formData.notificationScope} onChange={handleChange} className="form-control">
                                <option value="user_only">Just Me</option>
                                <option value="team_include_me">Team (Including Me)</option>
                                <option value="team_exclude_me">Team (Excluding Me)</option>
                            </select>
                            {formData.notificationScope.startsWith('team') && (
                                <select id="notificationTeamId" value={formData.notificationTeamId || ''} onChange={handleChange} className="form-control" style={{marginTop: '0.5rem'}} required>
                                    <option value="" disabled>Select a team...</option>
                                    {userTeams.map(team => (
                                        <option key={team.id} value={team.id}>{team.name}</option>
                                    ))}
                                </select>
                            )}
                        </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                        <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                        <button type="submit" className="btn btn-primary">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskModal;


