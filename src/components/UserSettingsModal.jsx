import { useState, useEffect } from 'react';
import axios from 'axios';

const UserSettingsModal = ({ onClose }) => {
    const [email, setEmail] = useState('');
    const [testEmailStatus, setTestEmailStatus] = useState('');
    const [formError, setFormError] = useState('');

    useEffect(() => {
        const fetchUserSettings = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:3001/api/user/settings', {
                    headers: { 'x-access-token': token }
                });
                setEmail(response.data.email);
            } catch (err) {
                console.error('Failed to fetch user settings', err);
                setFormError('Failed to load settings.');
            }
        };
        fetchUserSettings();
    }, []);

    const handleTestEmail = async () => {
        setTestEmailStatus('Sending...');
        try {
            const token = localStorage.getItem('token');
            // This endpoint now uses the global emailer, but sends TO the user's email
            const response = await axios.post('http://localhost:3001/api/user/test-email', {}, {
                headers: { 'x-access-token': token }
            });
            setTestEmailStatus('Test email sent successfully!');
        } catch (err) {
            console.error('Failed to send test email', err);
            setTestEmailStatus('Failed to send test email. Check console for details.');
        }
    };

    return (
        <div className="modal-overlay">
            <div className="form-container" style={{ marginTop: 0 }}>
                <form>
                    <h2>User Settings</h2>
                    {formError && <p style={{ color: '#e53e3e', textAlign: 'center' }}>{formError}</p>}
                    
                    <div className="form-group">
                        <label htmlFor="email">Your Registered Email</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            className="form-control"
                            readOnly
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                        <button type="button" onClick={handleTestEmail} className="btn btn-secondary">
                            Send Test Email
                        </button>
                        <span style={{ fontSize: '0.8rem', color: '#a0aec0' }}>{testEmailStatus}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                        <button type="button" onClick={onClose} className="btn btn-primary">
                            Close
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UserSettingsModal;