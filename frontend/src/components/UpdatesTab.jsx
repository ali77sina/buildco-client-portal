import { useState, useEffect } from 'react';
import api from '../api';
import { Plus, Send } from 'lucide-react';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

export default function UpdatesTab({ projectId, isStaff }) {
  const [updates, setUpdates] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [posting, setPosting] = useState(false);

  const load = () => api.get(`/projects/${projectId}/updates`).then(r => setUpdates(r.data));
  useEffect(() => { load(); }, [projectId]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setPosting(true);
    await api.post(`/projects/${projectId}/updates`, { title, body });
    setTitle('');
    setBody('');
    setShowForm(false);
    setPosting(false);
    load();
  };

  return (
    <div>
      {isStaff && (
        <div style={{ marginBottom: 20 }}>
          {!showForm ? (
            <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
              <Plus size={16} /> Post Update
            </button>
          ) : (
            <div className="card">
              <h3 style={{ marginBottom: 16, fontSize: 16 }}>New Update</h3>
              <form onSubmit={handlePost}>
                <div className="form-group">
                  <label>Title</label>
                  <input className="form-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Update title" required />
                </div>
                <div className="form-group">
                  <label>Body</label>
                  <textarea className="form-textarea" value={body} onChange={e => setBody(e.target.value)} placeholder="Write your update…" required />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn btn-primary btn-sm" type="submit" disabled={posting}>
                    <Send size={14} /> {posting ? 'Posting…' : 'Post'}
                  </button>
                  <button className="btn btn-secondary btn-sm" type="button" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {updates.map(u => (
        <div key={u.id} className="update-card">
          <div className="update-header">
            <h4>{u.title}</h4>
            <div className="update-meta">
              <div>{u.author}</div>
              <div>{formatDate(u.created_at)}</div>
            </div>
          </div>
          <div className="update-body">{u.body}</div>
        </div>
      ))}

      {updates.length === 0 && (
        <div className="empty-state"><p>No updates yet.</p></div>
      )}
    </div>
  );
}
