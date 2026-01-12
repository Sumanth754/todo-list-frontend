import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const InvitationStatusPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [statusMessage, setStatusMessage] = useState('Processing your invitation...');
    const [statusType, setStatusType] = useState('info'); // 'info', 'success', 'error'

    useEffect(() => {
        const status = searchParams.get('status');
        const message = searchParams.get('message');
        const action = searchParams.get('action');
        const teamId = searchParams.get('team');

        if (status) {
            setStatusType(status);
            if (message) {
                setStatusMessage(message);
            } else if (status === 'success') {
                setStatusMessage(`Invitation successfully ${action === 'accepted' ? 'accepted' : 'declined'}!`);
            } else if (status === 'error') {
                setStatusMessage('There was an error processing your invitation.');
            } else if (status === 'info') {
                setStatusMessage('Invitation status updated.');
            }
        } else {
            setStatusMessage('Invalid invitation status link.');
            setStatusType('error');
        }
    }, [searchParams]);

    const getMessageStyle = () => {
        switch (statusType) {
            case 'success': return { color: '#28a745', borderColor: '#28a745' };
            case 'error': return { color: '#dc3545', borderColor: '#dc3545' };
            case 'info': return { color: '#007bff', borderColor: '#007bff' };
            default: return {};
        }
    };

    return (
        <div className="app-container">
            <div className="status-container">
                <h1 style={getMessageStyle()}>Invitation {statusType.charAt(0).toUpperCase() + statusType.slice(1)}</h1>
                <p style={getMessageStyle()}>{statusMessage}</p>
                <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
                    Go to Login
                </button>
            </div>
        </div>
    );
};

export default InvitationStatusPage;
