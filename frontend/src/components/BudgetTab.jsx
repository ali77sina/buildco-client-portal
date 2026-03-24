import { useState, useEffect } from 'react';
import api from '../api';

function formatCurrency(v) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 }).format(v);
}

export default function BudgetTab({ projectId }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api.get(`/projects/${projectId}/budget`).then(r => setItems(r.data));
  }, [projectId]);

  const total = items.reduce((acc, i) => ({
    budgeted: acc.budgeted + i.budgeted,
    spent: acc.spent + i.spent,
  }), { budgeted: 0, spent: 0 });

  return (
    <div className="card">
      <div className="card-header">
        <h3>Budget Overview</h3>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Total: <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{formatCurrency(total.budgeted)}</span>
        </div>
      </div>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th style={{ textAlign: 'right' }}>Budgeted</th>
              <th style={{ textAlign: 'right' }}>Spent</th>
              <th style={{ textAlign: 'right' }}>Remaining</th>
              <th style={{ width: 180 }}>Usage</th>
            </tr>
          </thead>
          <tbody>
            {items.map(i => {
              const remaining = i.budgeted - i.spent;
              const pct = i.budgeted > 0 ? Math.round((i.spent / i.budgeted) * 100) : 0;
              const overBudget = remaining < 0;
              return (
                <tr key={i.id}>
                  <td style={{ fontWeight: 500 }}>{i.category}</td>
                  <td style={{ textAlign: 'right' }}>{formatCurrency(i.budgeted)}</td>
                  <td style={{ textAlign: 'right' }}>{formatCurrency(i.spent)}</td>
                  <td style={{ textAlign: 'right', color: overBudget ? 'var(--danger)' : 'var(--success)' }}>
                    {formatCurrency(remaining)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{
                          width: `${Math.min(pct, 100)}%`,
                          background: pct > 90 ? 'var(--danger)' : pct > 70 ? 'var(--warning)' : 'var(--accent)',
                        }} />
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 36, textAlign: 'right' }}>{pct}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
            {items.length > 0 && (
              <tr className="total-row">
                <td>Total</td>
                <td style={{ textAlign: 'right' }}>{formatCurrency(total.budgeted)}</td>
                <td style={{ textAlign: 'right' }}>{formatCurrency(total.spent)}</td>
                <td style={{ textAlign: 'right', color: total.budgeted - total.spent >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                  {formatCurrency(total.budgeted - total.spent)}
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="progress-bar" style={{ flex: 1 }}>
                      <div className="progress-fill" style={{
                        width: `${Math.min(Math.round((total.spent / total.budgeted) * 100), 100)}%`,
                      }} />
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 36, textAlign: 'right' }}>
                      {Math.round((total.spent / total.budgeted) * 100)}%
                    </span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
