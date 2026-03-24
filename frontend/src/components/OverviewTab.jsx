import { useState, useEffect } from 'react';
import api from '../api';
import { CheckCircle2, Circle } from 'lucide-react';

function formatCurrency(v) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(v);
}

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function OverviewTab({ project }) {
  const [milestones, setMilestones] = useState([]);

  useEffect(() => {
    api.get(`/projects/${project.id}/milestones`).then(r => setMilestones(r.data));
  }, [project.id]);

  const stats = [
    { label: 'Client', value: project.client_name },
    { label: 'Project Value', value: formatCurrency(project.value), accent: true },
    { label: 'Start Date', value: formatDate(project.start_date) },
    { label: 'Target Completion', value: formatDate(project.target_completion) },
    { label: 'Current Phase', value: project.current_phase },
    { label: 'Progress', value: `${project.progress}%`, accent: true },
  ];

  return (
    <div>
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <h3>Project Summary</h3>
          <span className={`status status-${project.status.toLowerCase().replace(/\s/g, '-')}`}>
            <span className="status-dot" />
            {project.status}
          </span>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 20 }}>{project.address}</p>
        <div className="overview-grid">
          {stats.map(s => (
            <div key={s.label} className="stat-item">
              <div className="label">{s.label}</div>
              <div className={`value ${s.accent ? 'accent' : ''}`}>{s.value}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Overall Progress</span>
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{project.progress}%</span>
          </div>
          <div className="progress-bar large">
            <div className="progress-fill large" style={{ width: `${project.progress}%` }} />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Project Milestones</h3>
        </div>
        <div className="timeline">
          {milestones.map(m => (
            <div key={m.id} className={`timeline-item ${m.completed ? 'completed' : ''}`}>
              <div className="timeline-dot" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {m.completed
                  ? <CheckCircle2 size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                  : <Circle size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                }
                <span className="title">{m.title}</span>
              </div>
              <div className="date">
                {m.completed
                  ? `Completed ${formatDate(m.completed_date)}`
                  : `Target: ${formatDate(m.target_date)}`
                }
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
