require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const supabase = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;
const SECRET = process.env.JWT_SECRET || 'buildco-demo-secret-2026';

app.use(cors());
app.use(express.json());

function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(header.replace('Bearer ', ''), SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// --- Auth ---
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const { data, error } = await supabase
    .from('demo_users')
    .select('*')
    .eq('email', email)
    .eq('password', password)
    .single();

  if (error || !data) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { id: data.id, email: data.email, name: data.name, role: data.role },
    SECRET,
    { expiresIn: '24h' }
  );
  res.json({
    token,
    user: { id: data.id, email: data.email, name: data.name, role: data.role, company: data.company }
  });
});

app.get('/api/auth/me', auth, async (req, res) => {
  const { data } = await supabase
    .from('demo_users')
    .select('id, email, name, role, company')
    .eq('id', req.user.id)
    .single();
  res.json(data);
});

// --- Projects ---
app.get('/api/projects', auth, async (req, res) => {
  let query = supabase.from('demo_projects').select('*').order('updated_at', { ascending: false });
  if (req.user.role === 'client') {
    query = query.eq('client_user_id', req.user.id);
  }
  const { data } = await query;
  res.json(data || []);
});

app.get('/api/projects/:id', auth, async (req, res) => {
  const { data, error } = await supabase
    .from('demo_projects')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (error || !data) return res.status(404).json({ error: 'Not found' });
  if (req.user.role === 'client' && data.client_user_id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  res.json(data);
});

// --- Milestones ---
app.get('/api/projects/:id/milestones', auth, async (req, res) => {
  const { data } = await supabase
    .from('demo_milestones')
    .select('*')
    .eq('project_id', req.params.id)
    .order('sort_order');
  res.json(data || []);
});

// --- Updates ---
app.get('/api/projects/:id/updates', auth, async (req, res) => {
  const { data } = await supabase
    .from('demo_updates')
    .select('*')
    .eq('project_id', req.params.id)
    .order('created_at', { ascending: false });
  res.json(data || []);
});

app.post('/api/projects/:id/updates', auth, async (req, res) => {
  if (req.user.role !== 'staff') return res.status(403).json({ error: 'Staff only' });
  const { title, body } = req.body;
  const { data, error } = await supabase
    .from('demo_updates')
    .insert({ project_id: parseInt(req.params.id), author: req.user.name, title, body })
    .select()
    .single();

  await supabase.from('demo_projects').update({ updated_at: new Date().toISOString() }).eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ id: data.id });
});

// --- Documents ---
app.get('/api/projects/:id/documents', auth, async (req, res) => {
  const { data } = await supabase
    .from('demo_documents')
    .select('*')
    .eq('project_id', req.params.id)
    .order('category')
    .order('uploaded_at', { ascending: false });
  res.json(data || []);
});

const storage = multer.diskStorage({
  destination: path.join(__dirname, 'uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

app.post('/api/projects/:id/documents', auth, upload.single('file'), async (req, res) => {
  if (req.user.role !== 'staff') return res.status(403).json({ error: 'Staff only' });
  const { category } = req.body;
  const file = req.file;
  const { data, error } = await supabase
    .from('demo_documents')
    .insert({
      project_id: parseInt(req.params.id),
      category: category || 'General',
      name: file.originalname,
      filename: file.filename,
      file_size: file.size,
      file_type: file.mimetype
    })
    .select()
    .single();

  await supabase.from('demo_projects').update({ updated_at: new Date().toISOString() }).eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ id: data.id, filename: file.filename });
});

app.get('/api/documents/:id/download', auth, async (req, res) => {
  const { data } = await supabase
    .from('demo_documents')
    .select('*')
    .eq('id', req.params.id)
    .single();
  if (!data) return res.status(404).json({ error: 'Not found' });
  const fs = require('fs');
  const filePath = path.join(__dirname, 'uploads', data.filename);
  if (fs.existsSync(filePath)) {
    res.download(filePath, data.name);
  } else {
    res.status(404).json({ error: 'File not found on disk (demo seed files are metadata only)' });
  }
});

// --- Approvals ---
app.get('/api/projects/:id/approvals', auth, async (req, res) => {
  const { data } = await supabase
    .from('demo_approvals')
    .select('*')
    .eq('project_id', req.params.id)
    .order('submitted_at', { ascending: false });
  res.json(data || []);
});

app.patch('/api/approvals/:id', auth, async (req, res) => {
  const { status } = req.body;
  if (!['Approved', 'Rejected'].includes(status)) return res.status(400).json({ error: 'Invalid status' });

  await supabase
    .from('demo_approvals')
    .update({ status, responded_at: new Date().toISOString() })
    .eq('id', req.params.id);

  const { data: approval } = await supabase.from('demo_approvals').select('project_id').eq('id', req.params.id).single();
  if (approval) {
    await supabase.from('demo_projects').update({ updated_at: new Date().toISOString() }).eq('id', approval.project_id);
  }
  res.json({ success: true });
});

// --- Issues ---
app.get('/api/projects/:id/issues', auth, async (req, res) => {
  const { data } = await supabase
    .from('demo_issues')
    .select('*')
    .eq('project_id', req.params.id)
    .order('created_at', { ascending: false });
  res.json(data || []);
});

app.post('/api/projects/:id/issues', auth, async (req, res) => {
  if (req.user.role !== 'staff') return res.status(403).json({ error: 'Staff only' });
  const { title, description, priority } = req.body;
  const { data, error } = await supabase
    .from('demo_issues')
    .insert({
      project_id: parseInt(req.params.id),
      title,
      description: description || '',
      priority: priority || 'Medium',
      raised_by: req.user.name
    })
    .select()
    .single();

  await supabase.from('demo_projects').update({ updated_at: new Date().toISOString() }).eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ id: data.id });
});

// --- Budget ---
app.get('/api/projects/:id/budget', auth, async (req, res) => {
  const { data } = await supabase
    .from('demo_budget_items')
    .select('*')
    .eq('project_id', req.params.id)
    .order('id');
  res.json(data || []);
});

// --- Health ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', db: 'supabase', time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`BuildCo Portal API running on port ${PORT}`);
});
