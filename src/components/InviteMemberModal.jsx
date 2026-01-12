import React, { useState } from 'react';
import axios from 'axios';

const InviteMemberModal = ({ team, onClose, onInviteSuccess, onError }) => {
    const [invitedUserIdentifier, setInvitedUserIdentifier] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

    const handleInvite = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            const token = localStorage.getItem('token');
            await axios.post(
                `${API_BASE_URL}/api/teams/${team.id}/invite`,
                { invitedUserIdentifier, description },
                { headers: { 'x-access-token': token } }
            );
            setMessage('Invitation sent successfully!');
            setInvitedUserIdentifier('');
            setDescription('');
            onInviteSuccess();
            setTimeout(onClose, 1500);
        } catch (err) {
            const errorMsg = err.response?.data || 'Failed to send invitation.';
            setMessage(`Error: ${errorMsg}`);
            onError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="form-container" style={{ maxWidth: '500px', padding: '2rem', borderRadius: '0.5rem' }}>
                <h2>Invite to "{team.name}"</h2>
                <form onSubmit={handleInvite}>
                    <div className="form-group">
                        <label htmlFor="invitedUser">Username or Email</label>
                        <input
                            type="text"
                            id="invitedUser"
                            value={invitedUserIdentifier}
                            onChange={(e) => setInvitedUserIdentifier(e.target.value)}
                            className="form-control"
                            placeholder="Enter username or email"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="description">Invitation Message (Optional)</label>
                        <textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="form-control"
                            placeholder="Add a brief message about the team..."
                            rows="3"
                        ></textarea>
                    </div>
                    {message && (
                        <p style={{ color: message.startsWith('Error') ? '#e53e3e' : '#48bb78', textAlign: 'center', marginBottom: '1rem' }}>
                            {message}
                        </p>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Sending...' : 'Send Invitation'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InviteMemberModal;