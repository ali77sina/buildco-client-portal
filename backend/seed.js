const db = require('./db');
const fs = require('fs');
const path = require('path');

// Clear existing data
const tables = ['budget_items', 'issues', 'approvals', 'documents', 'updates', 'milestones', 'projects', 'users'];
tables.forEach(t => db.exec(`DELETE FROM ${t}`));

// --- Users ---
const insertUser = db.prepare('INSERT INTO users (email, password, name, role, company) VALUES (?, ?, ?, ?, ?)');
insertUser.run('staff@buildco.com', 'demo2026', 'Richard Hartley', 'staff', 'BuildCo Construction');
insertUser.run('client@westbury.com', 'demo2026', 'James Thornton', 'client', 'Thornton Family');

const staffId = 1;
const clientId = 2;

// --- Projects ---
const insertProject = db.prepare(`INSERT INTO projects (name, address, client_name, client_user_id, value, status, start_date, target_completion, current_phase, progress, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

insertProject.run('Westbury Residence', '14 Pembroke Gardens, Kensington, London W8 6HS', 'James & Sarah Thornton', clientId, 2400000, 'In Progress', '2025-09-15', '2026-08-30', 'Interior Finishing', 68, '2026-03-21');
insertProject.run('Hartley Manor', '7 The Bishops Avenue, Hampstead, London N2 0BA', 'Edward & Claire Hartley', null, 3800000, 'In Progress', '2025-06-01', '2027-01-15', 'Structural Frame', 35, '2026-03-19');
insertProject.run('Chelsea Townhouse', '42 Cheyne Walk, Chelsea, London SW3 5LR', 'Olivia Ashworth', null, 1650000, 'On Hold', '2025-11-01', '2026-10-15', 'Planning Approval', 12, '2026-02-28');
insertProject.run('Belgravia Penthouse', '8 Eaton Square, Belgravia, London SW1W 9DD', 'Marcus & Priya Chen', null, 4200000, 'Completed', '2024-03-10', '2025-12-20', 'Completed', 100, '2025-12-20');

// --- Milestones for Westbury ---
const insertMilestone = db.prepare('INSERT INTO milestones (project_id, title, target_date, completed, completed_date, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
insertMilestone.run(1, 'Planning Permission Granted', '2025-10-01', 1, '2025-09-28', 1);
insertMilestone.run(1, 'Site Preparation Complete', '2025-11-15', 1, '2025-11-12', 2);
insertMilestone.run(1, 'Foundation Complete', '2025-12-20', 1, '2025-12-18', 3);
insertMilestone.run(1, 'Structural Frame Erected', '2026-01-30', 1, '2026-02-02', 4);
insertMilestone.run(1, 'Roof Installation', '2026-02-28', 1, '2026-03-01', 5);
insertMilestone.run(1, 'Mechanical & Electrical Rough-In', '2026-03-30', 0, null, 6);
insertMilestone.run(1, 'Interior Finishing', '2026-05-30', 0, null, 7);
insertMilestone.run(1, 'Landscaping & External Works', '2026-07-15', 0, null, 8);
insertMilestone.run(1, 'Final Inspection & Handover', '2026-08-30', 0, null, 9);

// Milestones for Hartley Manor
insertMilestone.run(2, 'Planning Permission Granted', '2025-07-15', 1, '2025-07-10', 1);
insertMilestone.run(2, 'Demolition Complete', '2025-09-01', 1, '2025-08-28', 2);
insertMilestone.run(2, 'Foundation Complete', '2025-11-30', 1, '2025-12-05', 3);
insertMilestone.run(2, 'Structural Frame Erected', '2026-04-15', 0, null, 4);
insertMilestone.run(2, 'Roof Installation', '2026-06-30', 0, null, 5);
insertMilestone.run(2, 'Final Handover', '2027-01-15', 0, null, 6);

// --- Updates for Westbury ---
const insertUpdate = db.prepare('INSERT INTO updates (project_id, author, title, body, created_at) VALUES (?, ?, ?, ?, ?)');
insertUpdate.run(1, 'Richard Hartley', 'Roof Installation Completed',
  'Pleased to report the roof installation was completed on schedule this week. The natural slate has been laid across all sections and lead flashing around dormers is finished. Ridge tiles will be pointed early next week. We can now proceed with internal works without weather delays.',
  '2026-03-03');
insertUpdate.run(1, 'Richard Hartley', 'M&E First Fix Underway',
  'Our mechanical and electrical teams are on-site this week beginning the first fix. Underfloor heating loops are being laid on the ground floor, and the electrician has started cabling for the smart home system. The Lutron lighting control panels have arrived on-site.',
  '2026-03-10');
insertUpdate.run(1, 'Richard Hartley', 'Plumbing Rough-In Progress',
  'Plumbing rough-in is approximately 70% complete. All bathroom locations have been piped, and the plant room is taking shape. We are awaiting final confirmation on the Dornbracht fittings selection before completing the en-suite feeds. Please see approval request for fixture finishes.',
  '2026-03-14');
insertUpdate.run(1, 'Richard Hartley', 'Window Installation Complete',
  'All Internorm triple-glazed windows and doors have been installed and sealed. The bi-fold doors to the rear garden are operational. Air tightness test is scheduled for next Tuesday — expecting excellent results given the build quality.',
  '2026-03-17');
insertUpdate.run(1, 'Richard Hartley', 'Weekly Summary — Interior Focus',
  'This week the plasterers have begun skim-coating the ground floor reception rooms. Kitchen cabinetry from Bulthaup is confirmed for delivery on 14th April. We need sign-off on the revised kitchen tile selection by end of this week to keep the schedule on track.',
  '2026-03-21');

// Updates for Hartley Manor
insertUpdate.run(2, 'Richard Hartley', 'Foundation Pour Complete',
  'The reinforced concrete foundation has been poured and is curing well. Structural engineer has inspected and approved. Steel delivery for the frame is scheduled for next week.',
  '2026-03-12');
insertUpdate.run(2, 'Richard Hartley', 'Steel Frame Delivery Confirmed',
  'The structural steel package has arrived on-site. Erection will commence Monday with an estimated 3-week programme for the main frame.',
  '2026-03-19');

// --- Documents for Westbury ---
const insertDoc = db.prepare('INSERT INTO documents (project_id, category, name, filename, file_size, file_type, uploaded_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
insertDoc.run(1, 'Contracts', 'Main Contract Agreement', 'westbury-contract-v3.pdf', 2450000, 'application/pdf', '2025-09-15');
insertDoc.run(1, 'Contracts', 'Variation Order #4 — Kitchen Upgrade', 'variation-004-kitchen.pdf', 385000, 'application/pdf', '2026-02-10');
insertDoc.run(1, 'Drawings', 'Ground Floor Plan — Rev D', 'GF-plan-revD.pdf', 4200000, 'application/pdf', '2026-01-20');
insertDoc.run(1, 'Drawings', 'Electrical Layout — First Floor', 'electrical-FF-v2.pdf', 3100000, 'application/pdf', '2026-03-05');
insertDoc.run(1, 'Drawings', 'Landscape Design Proposal', 'landscape-design-v1.pdf', 8500000, 'application/pdf', '2026-02-28');
insertDoc.run(1, 'Invoices', 'Invoice #INV-2026-031', 'INV-2026-031.pdf', 125000, 'application/pdf', '2026-03-01');
insertDoc.run(1, 'Invoices', 'Invoice #INV-2026-038', 'INV-2026-038.pdf', 132000, 'application/pdf', '2026-03-15');
insertDoc.run(1, 'Reports', 'Structural Engineer Report — Foundation', 'structural-report-foundation.pdf', 5600000, 'application/pdf', '2025-12-18');
insertDoc.run(1, 'Reports', 'Air Tightness Test Results', 'airtight-test-march.pdf', 890000, 'application/pdf', '2026-03-18');
insertDoc.run(1, 'Reports', 'Monthly Progress Report — March 2026', 'progress-report-mar26.pdf', 3400000, 'application/pdf', '2026-03-20');

// Documents for Hartley
insertDoc.run(2, 'Contracts', 'Main Contract Agreement', 'hartley-contract.pdf', 2800000, 'application/pdf', '2025-06-01');
insertDoc.run(2, 'Drawings', 'Site Plan — Approved', 'hartley-site-plan.pdf', 5100000, 'application/pdf', '2025-07-10');

// --- Approvals for Westbury ---
const insertApproval = db.prepare('INSERT INTO approvals (project_id, title, description, status, submitted_at, responded_at) VALUES (?, ?, ?, ?, ?, ?)');
insertApproval.run(1, 'Kitchen Tile Selection', 'Please review and approve the Calacatta marble tile for the kitchen splashback. Sample reference: Fiandre HQ Resin Ivory Matt. See attached drawing for layout.', 'Pending', '2026-03-19', null);
insertApproval.run(1, 'Revised First Floor Plan', 'Minor layout change to en-suite bathroom in master bedroom — door repositioned to improve flow. No cost impact.', 'Pending', '2026-03-15', null);
insertApproval.run(1, 'Bathroom Fixture Finish', 'Confirm brushed brass finish for all Dornbracht fittings across three bathrooms. Alternative: polished nickel at additional £4,200.', 'Pending', '2026-03-20', null);
insertApproval.run(1, 'External Stone Cladding', 'Portland stone cladding approved for front elevation. Matching the neighbouring properties per conservation area requirements.', 'Approved', '2026-02-10', '2026-02-12');
insertApproval.run(1, 'Roof Slate Specification', 'Welsh slate from Penrhyn quarry selected for durability and appearance. 40-year warranty included.', 'Approved', '2026-01-08', '2026-01-10');

// --- Issues for Westbury ---
const insertIssue = db.prepare('INSERT INTO issues (project_id, title, description, priority, status, raised_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
insertIssue.run(1, 'Bulthaup Kitchen Delivery Delay', 'Supplier has notified of a potential 2-week delay on the kitchen cabinetry delivery. Currently chasing for confirmed revised date. May impact interior finishing schedule.', 'High', 'Open', 'Richard Hartley', '2026-03-18');
insertIssue.run(1, 'Minor Crack in Garage Slab', 'Hairline crack noted in the garage floor slab during inspection. Structural engineer has reviewed — non-structural, cosmetic repair recommended before floor finish.', 'Medium', 'In Progress', 'David Chen', '2026-03-10');
insertIssue.run(1, 'Neighbour Access Dispute', 'Neighbouring property raising concerns about scaffolding encroachment. Party wall surveyor has been engaged to resolve.', 'Low', 'Open', 'Richard Hartley', '2026-03-05');

insertIssue.run(2, 'Steel Delivery Access Restriction', 'Council has imposed temporary road restriction on The Bishops Avenue for utilities work. Arranging alternative delivery route via rear access.', 'High', 'Open', 'Richard Hartley', '2026-03-17');

// --- Budget for Westbury ---
const insertBudget = db.prepare('INSERT INTO budget_items (project_id, category, budgeted, spent) VALUES (?, ?, ?, ?)');
insertBudget.run(1, 'Structural & Foundation', 380000, 365000);
insertBudget.run(1, 'Roofing', 185000, 178500);
insertBudget.run(1, 'Mechanical & Electrical', 320000, 142000);
insertBudget.run(1, 'Plumbing & Heating', 195000, 98000);
insertBudget.run(1, 'Windows & Doors', 210000, 205000);
insertBudget.run(1, 'Interior Finishing', 480000, 45000);
insertBudget.run(1, 'Kitchen & Bathrooms', 285000, 12000);
insertBudget.run(1, 'Landscaping & External', 145000, 0);
insertBudget.run(1, 'Professional Fees', 120000, 95000);
insertBudget.run(1, 'Contingency', 80000, 18500);

insertBudget.run(2, 'Demolition & Site Prep', 220000, 195000);
insertBudget.run(2, 'Structural & Foundation', 580000, 520000);
insertBudget.run(2, 'Roofing', 290000, 0);
insertBudget.run(2, 'Mechanical & Electrical', 450000, 0);
insertBudget.run(2, 'Interior Finishing', 720000, 0);
insertBudget.run(2, 'Professional Fees', 180000, 140000);
insertBudget.run(2, 'Contingency', 150000, 22000);

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

console.log('Database seeded successfully.');
process.exit(0);
