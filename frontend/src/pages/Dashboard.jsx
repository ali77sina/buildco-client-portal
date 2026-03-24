import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { ArrowRight } from 'lucide-react';

function statusClass(s) {
  return 'status status-' + s.toLowerCase().replace(/\s/g, '-');
}

export default function Dashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/projects').then(r => setProjects(r.data));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Projects</h1>
        <p>Welcome back, {user?.name}</p>
      </div>
      <div className="project-grid">
        {projects.map(p => (
          <div key={p.id} className="project-card" onClick={() => navigate(`/projects/${p.id}`)}>
            <div className="meta">
              <span className={statusClass(p.status)}>
                <span className="status-dot" />
                {p.status}
              </span>
              <span className="date">Updated {new Date(p.updated_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
            <h3>{p.name}</h3>
            <div className="client">{p.client_name}</div>
            <div className="progress-info">
              <span>{p.current_phase}</span>
              <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{p.progress}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${p.progress}%` }} />
            </div>
            <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: 13, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 4 }}>
                View Details <ArrowRight size={14} />
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
