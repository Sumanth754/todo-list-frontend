import React from 'react';

const InvitationPopup = ({ invitation, onAccept, onDecline, onClose }) => {
    if (!invitation) return null;

    return (
        <div className="modal-overlay">
            <div className="invitation-popup">
                <h2>You're Invited!</h2>
                <p>
                    <strong>{invitation.inviterUsername}</strong> has invited you to join the team: <strong>"{invitation.teamName}"</strong>.
                </p>
                {invitation.description && (
                    <div className="invitation-description">
                        <h4>Message from {invitation.inviterUsername}:</h4>
                        <p>{invitation.description}</p>
                    </div>
                )}
                <div className="button-group">
                    <button onClick={() => onAccept(invitation.invitationId)} className="btn btn-success">Accept</button>
                    <button onClick={() => onDecline(invitation.invitationId)} className="btn btn-secondary">Decline</button>
                </div>
                <button onClick={onClose} className="close-button">&times;</button>
            </div>
        </div>
    );
};

export default InvitationPopup;
