import { useState, useEffect } from 'react';
import api from '../api';
import { Plus, AlertTriangle } from 'lucide-react';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function IssuesTab({ projectId, isStaff, onUpdate }) {
  const [issues, setIssues] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium' });
  const [posting, setPosting] = useState(false);

  const load = () => api.get(`/projects/${projectId}/issues`).then(r => {
    setIssues(r.data);
    onUpdate?.(r.data);
  });

  useEffect(() => { load(); }, [projectId]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setPosting(true);
    await api.post(`/projects/${projectId}/issues`, form);
    setForm({ title: '', description: '', priority: 'Medium' });
    setShowForm(false);
    setPosting(false);
    load();
  };

  return (
    <div>
      {isStaff && !showForm && (
        <div style={{ marginBottom: 20 }}>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Raise Issue
          </button>
        </div>
      )}

      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 16, fontSize: 16 }}>New Issue</h3>
          <form onSubmit={handlePost}>
            <div className="form-group">
              <label>Title</label>
              <input className="form-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Issue title" required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea className="form-textarea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the issue…" />
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select className="form-select" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary btn-sm" type="submit" disabled={posting}>
                {posting ? 'Submitting…' : 'Submit'}
              </button>
              <button className="btn btn-secondary btn-sm" type="button" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {issues.map(i => (
        <div key={i.id} className="card" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <AlertTriangle size={16} style={{ color: i.priority === 'High' ? 'var(--danger)' : i.priority === 'Medium' ? 'var(--warning)' : 'var(--info)' }} />
              <h4 style={{ fontSize: 15 }}>{i.title}</h4>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className={`priority priority-${i.priority.toLowerCase()}`}>{i.priority}</span>
              <span className={`status status-${i.status.toLowerCase().replace(/\s/g, '-')}`}>
                <span className="status-dot" />
                {i.status}
              </span>
            </div>
          </div>
          {i.description && (
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8, lineHeight: 1.6 }}>{i.description}</p>
          )}
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Raised by {i.raised_by} · {formatDate(i.created_at)}
          </div>
        </div>
      ))}

      {issues.length === 0 && (
        <div className="empty-state"><p>No issues reported.</p></div>
      )}
    </div>
  );
}
