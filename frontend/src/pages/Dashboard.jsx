import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authFetch } from '../api';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [summary, setSummary] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [taskFilter, setTaskFilter] = useState('all');

  const loadData = async () => {
    try {
      const projectData = await authFetch('/api/projects');
      setProjects(projectData.projects);
      const dashboardData = await authFetch('/api/dashboard');
      setSummary(dashboardData.summary);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard');
    }
  };

  useEffect(() => { loadData(); }, []);

  const addProject = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await authFetch('/api/projects', { method: 'POST', body: JSON.stringify({ name, description }) });
      setName('');
      setDescription('');
      loadData();
    } catch (err) {
      setError(err.message || 'Unable to create project');
    }
  };

  const isOverdue = (dueDate, status) => {
    return status !== 'DONE' && dueDate && new Date(dueDate) < new Date();
  };

  const allTasks = projects.flatMap((p) =>
    p.tasks.map((task) => ({
      ...task,
      projectName: p.name,
      projectId: p.id,
      isOverdue: isOverdue(task.dueDate, task.status),
    }))
  );

  const filteredTasks = allTasks.filter((task) => {
    if (taskFilter === 'overdue') return task.isOverdue;
    if (taskFilter === 'done') return task.status === 'DONE';
    if (taskFilter === 'pending') return task.status !== 'DONE';
    return true;
  });

  return (
    <div className="page-card">
      <h2>Dashboard</h2>
      <section className="card-section">
        <h3>New Project</h3>
        <form onSubmit={addProject} className="inline-form">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" required />
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" />
          <button type="submit">Create</button>
        </form>
      </section>

      {error && <p className="error">{error}</p>}

      <section className="card-section">
        <h3>Active Projects</h3>
        {projects.length === 0 ? (
          <p>No projects yet. Create one above.</p>
        ) : (
          <div className="grid-list">
            {projects.map((project) => (
              <Link key={project.id} to={`/projects/${project.id}`} className="project-card">
                <h4>{project.name}</h4>
                <p>{project.description || 'No description'}</p>
                <div className="project-meta">
                  <span>Tasks: {project.tasks.length}</span>
                  <span>Members: {project.members.length}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="card-section">
        <h3>Project Summary</h3>
        {summary.length === 0 ? (
          <p>Summary appears after you create a project.</p>
        ) : (
          <div className="grid-list">
            {summary.map((item) => (
              <div key={item.id} className="summary-card">
                <h4>{item.name}</h4>
                <p>Total: {item.totalTasks}</p>
                <p>Completed: {item.completed}</p>
                <p className={item.overdue > 0 ? 'overdue-highlight' : ''}>Overdue: {item.overdue}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card-section">
        <h3>All Tasks</h3>
        <div className="filter-buttons">
          <button
            className={taskFilter === 'all' ? 'active' : ''}
            onClick={() => setTaskFilter('all')}
          >
            All ({allTasks.length})
          </button>
          <button
            className={taskFilter === 'pending' ? 'active' : ''}
            onClick={() => setTaskFilter('pending')}
          >
            Pending ({allTasks.filter(t => t.status !== 'DONE').length})
          </button>
          <button
            className={taskFilter === 'overdue' ? 'active' : ''}
            onClick={() => setTaskFilter('overdue')}
          >
            Overdue ({allTasks.filter(t => t.isOverdue).length})
          </button>
          <button
            className={taskFilter === 'done' ? 'active' : ''}
            onClick={() => setTaskFilter('done')}
          >
            Done ({allTasks.filter(t => t.status === 'DONE').length})
          </button>
        </div>

        {filteredTasks.length === 0 ? (
          <p>No tasks in this category.</p>
        ) : (
          <div className="task-table">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className={`task-row ${task.status === 'DONE' ? 'done' : ''} ${task.isOverdue ? 'overdue' : ''}`}
              >
                <div className="task-info">
                  <strong>{task.title}</strong>
                  <p className="task-project">Project: {task.projectName}</p>
                  {task.description && <p>{task.description}</p>}
                </div>
                <div className="task-details">
                  <span className={`status-badge status-${task.status.toLowerCase()}`}>{task.status}</span>
                  {task.assignee && <span className="assignee">{task.assignee.name}</span>}
                  {task.dueDate && (
                    <span className={`due-date ${task.isOverdue ? 'overdue' : ''}`}>
                      {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                  <Link to={`/projects/${task.projectId}`} className="view-link">View</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
