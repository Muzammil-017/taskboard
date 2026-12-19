import { useEffect, useState } from 'react';

async function api(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body.error) message = `${res.status}: ${body.error}`;
    } catch {
      // Not JSON (for example an Nginx error page). Keep the status text.
    }
    throw new Error(message);
  }
  return res.status === 204 ? null : res.json();
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState(null);

  async function load() {
    try {
      setTasks(await api('/tasks'));
      setError('');
    } catch (err) {
      setError(`Could not load tasks (${err.message})`);
    }
  }

  useEffect(() => {
    load();
    api('/health').then(setInfo).catch(() => setInfo(null));
  }, []);

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await api('/tasks', { method: 'POST', body: JSON.stringify({ title }) });
      setTitle('');
      load();
    } catch (err) {
      setError(`Could not add task (${err.message})`);
    }
  }

  async function toggle(task) {
    try {
      await api(`/tasks/${task._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ done: !task.done }),
      });
      load();
    } catch (err) {
      setError(`Could not update task (${err.message})`);
    }
  }

  async function remove(task) {
    try {
      await api(`/tasks/${task._id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(`Could not delete task (${err.message})`);
    }
  }

  return (
    <main>
      <h1>Taskboard</h1>

      <form onSubmit={addTask}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs doing?"
          maxLength={200}
        />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}

      <ul>
        {tasks.map((task) => (
          <li key={task._id} className={task.done ? 'done' : ''}>
            <label>
              <input type="checkbox" checked={task.done} onChange={() => toggle(task)} />
              {task.title}
            </label>
            <button className="delete" onClick={() => remove(task)} aria-label="Delete">
              ×
            </button>
          </li>
        ))}
      </ul>
      {!error && tasks.length === 0 && <p className="empty">No tasks yet.</p>}

      <footer>
        {info
          ? `API version ${info.version} · served by ${info.hostname}`
          : 'API not reachable'}
      </footer>
    </main>
  );
}
