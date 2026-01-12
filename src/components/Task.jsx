const Task = ({ task, onEdit, onDelete }) => {
    return (
        <div className="task-item">
            <div className="task-item-content">
                <h3>{task.heading}</h3>
                <p>{task.subject}</p>
                <p style={{ color: 'white', marginTop: '0.5rem' }}>{task.explanation}</p>
            </div>
            <div className="task-actions">
                <button onClick={onEdit}>Edit</button>
                <button onClick={onDelete} style={{ color: '#e53e3e' }}>Delete</button>
            </div>
        </div>
    );
};

export default Task;
