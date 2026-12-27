import React, { useEffect, useMemo, useState } from "react";
import api from "./api";

const blankForm = { title: "", description: "", priority: "Medium", status: "Pending", dueDate: "" };

export default function App() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("login");
  const [auth, setAuth] = useState({ name: "", email: "", password: "" });
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesSearch = `${task.title} ${task.description}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch &&
      (statusFilter === "All" || task.status === statusFilter) &&
      (priorityFilter === "All" || task.priority === priorityFilter);
  }), [tasks, search, statusFilter, priorityFilter]);

  const counts = useMemo(() => ({
    total: tasks.length,
    pending: tasks.filter((task) => task.status === "Pending").length,
    progress: tasks.filter((task) => task.status === "In Progress").length,
    completed: tasks.filter((task) => task.status === "Completed").length
  }), [tasks]);

  async function loadTasks() {
    const response = await api.get("/tasks");
    setTasks(response.data.tasks);
  }

  useEffect(() => {
    const token = localStorage.getItem("taskflow_token");
    if (!token) return;
    api.get("/auth/me")
      .then(async (response) => {
        setUser(response.data.user);
        await loadTasks();
      })
      .catch(() => {
        localStorage.removeItem("taskflow_token");
        setUser(null);
      });
  }, []);

  async function submitAuth(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const response = await api.post(endpoint, auth);
      localStorage.setItem("taskflow_token", response.data.token);
      setUser(response.data.user);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not connect to the server");
    } finally {
      setBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem("taskflow_token");
    setUser(null);
    setTasks([]);
    setForm(blankForm);
  }

  async function submitTask(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (editingId) await api.put(`/tasks/${editingId}`, payload);
      else await api.post("/tasks", payload);
      setForm(blankForm);
      setEditingId(null);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save task");
    } finally {
      setBusy(false);
    }
  }

  function editTask(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete task");
    }
  }

  async function changeStatus(task, status) {
    try {
      await api.put(`/tasks/${task._id}`, { status });
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update status");
    }
  }

  if (!user) {
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <div className="brand-mark">T</div>
          <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
          <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="muted">Keep your work clear and moving forward.</p>
          {error && <div className="notice error">{error}</div>}
          <form onSubmit={submitAuth} className="form-stack">
            {mode === "register" && <label>Name<input required maxLength="60" value={auth.name} onChange={(e) => setAuth({ ...auth, name: e.target.value })} /></label>}
            <label>Email<input required type="email" value={auth.email} onChange={(e) => setAuth({ ...auth, email: e.target.value })} /></label>
            <label>Password<input required type="password" minLength="8" value={auth.password} onChange={(e) => setAuth({ ...auth, password: e.target.value })} /></label>
            <button className="primary full" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}</button>
          </form>
          <p className="switch-line">
            {mode === "login" ? "New to TaskFlow?" : "Already have an account?"}
            <button className="text-button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark small">T</span><span>taskflow</span></div>
        <div className="user-area"><span className="muted">Hi, {user.name}</span><button className="secondary" onClick={logout}>Log out</button></div>
      </header>

      <section className="page-heading">
        <div><p className="eyebrow">OVERVIEW</p><h1>Your tasks, in focus.</h1><p className="muted">Plan the work. Make progress. Get it done.</p></div>
      </section>

      <section className="stats-grid">
        <Stat label="All tasks" value={counts.total} />
        <Stat label="Pending" value={counts.pending} />
        <Stat label="In progress" value={counts.progress} />
        <Stat label="Completed" value={counts.completed} />
      </section>

      {error && <div className="notice error">{error}</div>}

      <section className="content-grid">
        <section className="panel">
          <div className="panel-heading"><div><p className="eyebrow">{editingId ? "UPDATE TASK" : "NEW TASK"}</p><h2>{editingId ? "Edit task" : "Add a task"}</h2></div></div>
          <form onSubmit={submitTask} className="form-stack">
            <label>Task title<input required maxLength="120" placeholder="What needs to get done?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
            <label>Description<textarea maxLength="1000" rows="3" placeholder="Add a few details..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <div className="two-fields">
              <label>Priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label>
              <label>Due date<input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></label>
            </div>
            {editingId && <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label>}
            <button className="primary" disabled={busy}>{busy ? "Saving..." : editingId ? "Save changes" : "Add task"}</button>
            {editingId && <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(blankForm); }}>Cancel edit</button>}
          </form>
        </section>

        <section className="task-section">
          <div className="task-toolbar">
            <div><p className="eyebrow">YOUR WORKSPACE</p><h2>Task list <span className="count">{visibleTasks.length}</span></h2></div>
            <input className="search" placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="filters">
            <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option>All</option><option>Pending</option><option>In Progress</option><option>Completed</option></select>
            <select aria-label="Filter by priority" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}><option>All</option><option>Low</option><option>Medium</option><option>High</option></select>
          </div>
          <div className="task-list">
            {visibleTasks.length === 0 ? <div className="empty"><div className="empty-icon">✓</div><h3>No tasks found</h3><p className="muted">Add a task or adjust your filters.</p></div> :
              visibleTasks.map((task) => <article className="task-card" key={task._id}>
                <div className="task-main">
                  <div className="task-title-row"><h3>{task.title}</h3><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span></div>
                  {task.description && <p className="task-description">{task.description}</p>}
                  <div className="task-meta"><span className={`status ${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span><span>{task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : "No due date"}</span></div>
                </div>
                <div className="task-actions">
                  <select aria-label="Change task status" value={task.status} onChange={(e) => changeStatus(task, e.target.value)}><option>Pending</option><option>In Progress</option><option>Completed</option></select>
                  <button className="text-button" onClick={() => editTask(task)}>Edit</button>
                  <button className="text-button danger-text" onClick={() => deleteTask(task._id)}>Delete</button>
                </div>
              </article>)}
          </div>
        </section>
      </section>
      <footer>TaskFlow <span>·</span> Simple work, clearly managed.</footer>
    </main>
  );
}

function Stat({ label, value }) {
  return <div className="stat-card"><p>{label}</p><strong>{value}</strong></div>;
}
