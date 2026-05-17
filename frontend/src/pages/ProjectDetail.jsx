import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { authFetch } from '../api';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('MEMBER');
  const [taskAssigneeId, setTaskAssigneeId] = useState('');
  const [error, setError] = useState('');

  const loadProject = async () => {
    try {
      const data = await authFetch(`/api/projects/${id}`);
      setProject(data.project);
    } catch (err) {
      setError(err.message || 'Unable to load project');
    }
  };

  useEffect(() => { loadProject(); }, [id]);

  const addTask = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await authFetch(`/api/tasks/${id}`, {
        method: 'POST',
        body: JSON.stringify({
          title: taskTitle,
          description: taskDesc,
          dueDate: taskDueDate,
          assigneeId: taskAssigneeId || undefined,
        }),
      });
      setTaskTitle('');
      setTaskDesc('');
      setTaskDueDate('');
      setTaskAssigneeId('');
      loadProject();
    } catch (err) {
      setError(err.message || 'Unable to add task');
    }
  };

  const addMember = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await authFetch(`/api/projects/${id}/members`, {
        method: 'POST',
        body: JSON.stringify({ email: memberEmail, role: memberRole }),
      });
      setMemberEmail('');
      setMemberRole('MEMBER');
      loadProject();
    } catch (err) {
      setError(err.message || 'Unable to invite member');
    }
  };

  const updateTask = async (taskId, status, assigneeId) => {
    try {
      await authFetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, assigneeId }),
      });
      loadProject();
    } catch (err) {
      setError(err.message || 'Unable to update task');
    }
  };

  if (!project) {
    return <div className="page-card"><p>Loading project...</p></div>;
  }

  return (
    <div className="page-card">
      <h2>{project.name}</h2>
      <p>{project.description || 'No description'}</p>
      {error && <p className="error">{error}</p>}

      <section className="card-section">
        <h3>Members</h3>
        <ul className="simple-list">
          {project.members.map((member) => (
            <li key={member.id}>{member.user.name} ({member.role})</li>
          ))}
        </ul>
        <form onSubmit={addMember} className="inline-form">
          <input value={memberEmail} onChange={(e) => setMemberEmail(e.target.value)} placeholder="Member email" type="email" required />
          <select value={memberRole} onChange={(e) => setMemberRole(e.target.value)}>
            <option value="MEMBER">Member</option>
            <option value="ADMIN">Admin</option>
          </select>
          <button type="submit">Add</button>
        </form>
      </section>

      <section className="card-section">
        <h3>Tasks</h3>
        {project.tasks.length === 0 ? (
          <p>No tasks yet.</p>
        ) : (
          <div className="task-list">
            {project.tasks.map((task) => (
              <div key={task.id} className="task-card">
                <div>
                  <strong>{task.title}</strong>
                  <p>{task.description || 'No details'}</p>
                  <p>Status: {task.status}</p>
                  <p>Assignee: {task.assignee?.name || 'Unassigned'}</p>
                  <p>Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</p>
                </div>
                <div className="task-actions">
                  <button onClick={() => updateTask(task.id, 'TODO')}>TODO</button>
                  <button onClick={() => updateTask(task.id, 'IN_PROGRESS')}>In Progress</button>
                  <button onClick={() => updateTask(task.id, 'DONE')}>Done</button>
                </div>
                <div className="task-actions">
                  <label>
                    Assign to:
                    <select
                      value={task.assignee?.id ?? ''}
                      onChange={(e) => updateTask(task.id, undefined, e.target.value || null)}
                    >
                      <option value="">Unassigned</option>
                      {project.members.map((member) => (
                        <option key={member.id} value={member.user.id}>
                          {member.user.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={addTask} className="inline-form vertical-form">
          <input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Task title" required />
          <input value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} placeholder="Task description" />
          <input value={taskDueDate} onChange={(e) => setTaskDueDate(e.target.value)} type="date" />
          <select value={taskAssigneeId} onChange={(e) => setTaskAssigneeId(e.target.value)}>
            <option value="">Assign to</option>
            {project.members.map((member) => (
              <option key={member.id} value={member.user.id}>{member.user.name}</option>
            ))}
          </select>
          <button type="submit">Create Task</button>
        </form>
      </section>
    </div>
  );
}
