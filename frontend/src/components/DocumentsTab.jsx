import { useState, useEffect, useRef } from 'react';
import api from '../api';
import { FileText, Download, Upload } from 'lucide-react';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}

export default function DocumentsTab({ projectId, isStaff }) {
  const [docs, setDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState('General');
  const fileRef = useRef(null);

  const load = () => api.get(`/projects/${projectId}/documents`).then(r => setDocs(r.data));
  useEffect(() => { load(); }, [projectId]);

  const grouped = docs.reduce((acc, d) => {
    (acc[d.category] = acc[d.category] || []).push(d);
    return acc;
  }, {});

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('category', category);
    await api.post(`/projects/${projectId}/documents`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    setUploading(false);
    fileRef.current.value = '';
    load();
  };

  const handleDownload = async (docId, name) => {
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
    const token = localStorage.getItem('token');
    const res = await fetch(`${baseUrl}/documents/${docId}/download`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {isStaff && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ marginBottom: 0, minWidth: 160 }}>
              <label>Category</label>
              <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                <option>General</option>
                <option>Contracts</option>
                <option>Drawings</option>
                <option>Invoices</option>
                <option>Reports</option>
              </select>
            </div>
            <div>
              <input type="file" ref={fileRef} onChange={handleUpload} style={{ display: 'none' }} />
              <button className="btn btn-primary btn-sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                <Upload size={14} /> {uploading ? 'Uploading…' : 'Upload File'}
              </button>
            </div>
          </div>
        </div>
      )}

      {Object.entries(grouped).map(([cat, items]) => (
        <div key={cat} className="doc-category">
          <h4>{cat}</h4>
          {items.map(d => (
            <div key={d.id} className="doc-item">
              <div className="doc-info">
                <div className="doc-icon"><FileText size={20} /></div>
                <div>
                  <div className="doc-name">{d.name}</div>
                  <div className="doc-meta">{formatSize(d.file_size)} · {formatDate(d.uploaded_at)}</div>
                </div>
              </div>
              <button className="btn btn-secondary btn-xs" onClick={() => handleDownload(d.id, d.name)}>
                <Download size={14} /> Download
              </button>
            </div>
          ))}
        </div>
      ))}

      {docs.length === 0 && (
        <div className="empty-state"><p>No documents uploaded yet.</p></div>
      )}
    </div>
  );
}
