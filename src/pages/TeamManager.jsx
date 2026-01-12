import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import InviteMemberModal from '../components/InviteMemberModal';

const TeamManager = () => {
    const [teams, setTeams] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [members, setMembers] = useState([]);
    const [newTeamName, setNewTeamName] = useState('');
    const [pendingInvitations, setPendingInvitations] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true); // Start with loading true
    const [showInviteModal, setShowInviteModal] = useState(false);

    const navigate = useNavigate();

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

    const getUserIdFromToken = () => {
        const token = localStorage.getItem('token');
        if (!token) return null;
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
            return JSON.parse(jsonPayload).id;
        } catch (e) {
            console.error("Error decoding token:", e);
            return null;
        }
    };
    const currentUserId = getUserIdFromToken();

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return { headers: { 'x-access-token': token } };
    };

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [teamsRes, invitesRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/api/teams`, getAuthHeaders()),
                axios.get(`${API_BASE_URL}/api/user/me/invitations`, getAuthHeaders())
            ]);
            setTeams(teamsRes.data);
            setPendingInvitations(invitesRes.data);
        } catch (err) {
            setError('Failed to fetch initial data. Please try again.');
            console.error(err);
            if (axios.isAxiosError(err) && err.response?.status === 401) {
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSelectTeam = async (team) => {
        setSelectedTeam(team);
        setMembers([]);
        setError('');
        if (!team) return;
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/api/teams/${team.id}/members`, getAuthHeaders());
            setMembers(response.data);
        } catch (err) {
            setError('Failed to fetch team members.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTeam = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post(`${API_BASE_URL}/api/teams`, { name: newTeamName }, getAuthHeaders());
            setNewTeamName('');
            await fetchData();
            alert('Team created successfully!');
        } catch (err) {
            setError(err.response?.data || 'Failed to create team.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTeam = async (teamId) => {
        if (window.confirm('Are you sure you want to delete this team? This action cannot be undone.')) {
            setLoading(true);
            try {
                await axios.delete(`${API_BASE_URL}/api/teams/${teamId}`, getAuthHeaders());
                setSelectedTeam(null);
                await fetchData();
                alert('Team deleted successfully!');
            } catch (err) {
                setError(err.response?.data || 'Failed to delete team.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
    };

    const handleRemoveMember = async (teamId, userIdToRemove, isSelfRemoval) => {
        if (window.confirm(`Are you sure you want to ${isSelfRemoval ? 'leave this team' : 'remove this member'}?`)) {
            setLoading(true);
            try {
                await axios.delete(`${API_BASE_URL}/api/teams/${teamId}/members/${userIdToRemove}`, getAuthHeaders());
                alert(isSelfRemoval ? 'Successfully left the team!' : 'Member removed successfully!');
                await fetchData();
                if (isSelfRemoval) {
                    setSelectedTeam(null);
                } else if (selectedTeam?.id === teamId) {
                    handleSelectTeam(selectedTeam);
                }
            } catch (err) {
                setError(err.response?.data || 'Failed to perform action.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
    };

    const handleInvitationResponse = async (invitationId, action) => {
        setLoading(true);
        try {
            await axios.put(`${API_BASE_URL}/api/teams/invitations/${invitationId}/${action}`, {}, getAuthHeaders());
            alert(`Invitation ${action}ed!`);
            await fetchData();
        } catch (err) {
            setError(err.response?.data || `Failed to ${action} invitation.`);
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container team-manager-page">
            <header className="dashboard-header">
                <h1>Team Management</h1>
                <p>Create, manage, and collaborate with your teams. Invite members and manage your team invitations.</p>
                <button onClick={() => navigate('/todos')} className="btn btn-secondary">Back to Todos</button>
            </header>

            {error && <p className="error-message">{error}</p>}
            {loading && <div className="loading-spinner"></div>}
            
            <div className="team-manager-layout">
                <div className="team-manager-panel left-panel">
                    <div className="panel-section">
                        <h2>My Teams</h2>
                        <form onSubmit={handleCreateTeam} className="create-team-form">
                            <input type="text" value={newTeamName} onChange={(e) => setNewTeamName(e.target.value)} placeholder="New team name" className="form-control" required disabled={loading} />
                            <button type="submit" className="btn btn-primary" disabled={loading}>Create</button>
                        </form>
                        <ul className="item-list">
                            {teams.map(team => (
                                <li key={team.id} className={`item ${selectedTeam?.id === team.id ? 'selected' : ''}`} onClick={() => handleSelectTeam(team)}>
                                    <span className="item-name">{team.name} {team.isOwner ? '(Owner)' : ''}</span>
                                    <div className="button-group">
                                        {team.isOwner ? (
                                            <button onClick={(e) => { e.stopPropagation(); handleDeleteTeam(team.id); }} className="btn btn-danger btn-sm" disabled={loading}>Delete</button>
                                        ) : (
                                            <button onClick={(e) => { e.stopPropagation(); handleRemoveMember(team.id, currentUserId, true); }} className="btn btn-secondary btn-sm" disabled={loading}>Leave</button>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="panel-section">
                        <h2>Pending Invitations</h2>
                        <ul className="item-list">
                            {pendingInvitations.map(inv => (
                                <li key={inv.invitationId} className="item">
                                    <span>Invitation for <strong>{inv.teamName}</strong> from {inv.inviterUsername}</span>
                                    <div className="button-group">
                                        <button onClick={() => handleInvitationResponse(inv.invitationId, 'accept')} className="btn btn-success btn-sm" disabled={loading}>Accept</button>
                                        <button onClick={() => handleInvitationResponse(inv.invitationId, 'decline')} className="btn btn-secondary btn-sm" disabled={loading}>Decline</button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="team-manager-panel right-panel">
                    {selectedTeam ? (
                        <div className="panel-section">
                            <h2>"{selectedTeam.name}" Members</h2>
                            <ul className="item-list">
                                {members.map(member => (
                                    <li key={member.id} className="item">
                                        <span>{member.username} {member.id === selectedTeam.ownerId ? '(Owner)' : ''} ({member.email})</span>
                                        {selectedTeam.isOwner && member.id !== currentUserId && (
                                            <button onClick={() => handleRemoveMember(selectedTeam.id, member.id, false)} className="btn btn-danger btn-sm" disabled={loading}>Remove</button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                            {selectedTeam.isOwner && (
                                <button onClick={() => setShowInviteModal(true)} className="btn btn-primary" disabled={loading}>Invite Member</button>
                            )}
                        </div>
                    ) : (
                        <div className="no-selection">Select a team to see details.</div>
                    )}
                </div>
            </div>

            {showInviteModal && selectedTeam && (
                <InviteMemberModal 
                    team={selectedTeam} 
                    onClose={() => setShowInviteModal(false)} 
                    onInviteSuccess={() => { setShowInviteModal(false); alert('Invitation sent successfully!'); }}
                    onError={(msg) => setError(msg)}
                />
            )}
        </div>
    );
};

export default TeamManager;