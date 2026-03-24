import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import OverviewTab from '../components/OverviewTab';
import UpdatesTab from '../components/UpdatesTab';
import DocumentsTab from '../components/DocumentsTab';
import ApprovalsTab from '../components/ApprovalsTab';
import IssuesTab from '../components/IssuesTab';
import BudgetTab from '../components/BudgetTab';

const TABS = ['Overview', 'Updates', 'Documents', 'Approvals', 'Issues', 'Budget'];

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [activeTab, setActiveTab] = useState('Overview');
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    api.get(`/projects/${id}`).then(r => setProject(r.data));
    api.get(`/projects/${id}/issues`).then(r => setIssues(r.data));
  }, [id]);

  if (!project) return null;

  const openIssues = issues.filter(i => i.status !== 'Resolved').length;
  const isStaff = user?.role === 'staff';

  const tabContent = {
    Overview: <OverviewTab project={project} />,
    Updates: <UpdatesTab projectId={id} isStaff={isStaff} />,
    Documents: <DocumentsTab projectId={id} isStaff={isStaff} />,
    Approvals: <ApprovalsTab projectId={id} isStaff={isStaff} />,
    Issues: <IssuesTab projectId={id} isStaff={isStaff} onUpdate={setIssues} />,
    Budget: <BudgetTab projectId={id} />,
  };

  return (
    <div>
      <div className="page-header">
        <div className="breadcrumb">
          <Link to="/">Projects</Link> / {project.name}
        </div>
        <h1>{project.name}</h1>
        <p>{project.address}</p>
      </div>

      <div className="tabs">
        {TABS.map(tab => (
          <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
            {tab}
            {tab === 'Issues' && openIssues > 0 && <span className="badge">{openIssues}</span>}
          </button>
        ))}
      </div>

      {tabContent[activeTab]}
    </div>
  );
}
