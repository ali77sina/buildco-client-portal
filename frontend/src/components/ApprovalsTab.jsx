import { useState, useEffect } from 'react';
import api from '../api';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

function formatDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ApprovalsTab({ projectId, isStaff }) {
  const [approvals, setApprovals] = useState([]);
  const [acting, setActing] = useState(null);

  const load = () => api.get(`/projects/${projectId}/approvals`).then(r => setApprovals(r.data));
  useEffect(() => { load(); }, [projectId]);

  const handleAction = async (id, status) => {
    setActing(id);
    await api.patch(`/approvals/${id}`, { status });
    setActing(null);
    load();
  };

  const statusIcon = (s) => {
    if (s === 'Approved') return <CheckCircle size={16} style={{ color: 'var(--success)' }} />;
    if (s === 'Rejected') return <XCircle size={16} style={{ color: 'var(--danger)' }} />;
    return <Clock size={16} style={{ color: 'var(--warning)' }} />;
  };

  return (
    <div>
      {approvals.map(a => (
        <div key={a.id} className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {statusIcon(a.status)}
              <h4 style={{ fontSize: 16 }}>{a.title}</h4>
            </div>
            <span className={`status status-${a.status.toLowerCase()}`}>
              <span className="status-dot" />
              {a.status}
            </span>
          </div>
          {a.description && (
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 14, lineHeight: 1.7 }}>
              {a.description}
            </p>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Submitted {formatDate(a.submitted_at)}
              {a.responded_at && ` · Responded ${formatDate(a.responded_at)}`}
            </div>
            {a.status === 'Pending' && !isStaff && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-success btn-sm" onClick={() => handleAction(a.id, 'Approved')} disabled={acting === a.id}>
                  <CheckCircle size={14} /> Approve
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleAction(a.id, 'Rejected')} disabled={acting === a.id}>
                  <XCircle size={14} /> Reject
                </button>
              </div>
            )}
            {a.status === 'Pending' && isStaff && (
              <span style={{ fontSize: 12, color: 'var(--warning)', fontStyle: 'italic' }}>Awaiting client response</span>
            )}
          </div>
        </div>
      ))}

      {approvals.length === 0 && (
        <div className="empty-state"><p>No approval requests.</p></div>
      )}
    </div>
  );
}
