import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AuditLogs() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/audit-logs')
      .then(({ data }) => setRows(Array.isArray(data) ? data : []))
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load audit logs.'));
  }, []);

  return <section className="dashboard-section page-shell">
    <span className="eyebrow">ADMINISTRATION</span><h1>Audit logs</h1>
    <p>Recent sign-ins, registration attempts, and laptop rental bookings. Up to 500 newest events are shown.</p>
    {error && <p role="alert">{error}</p>}
    <div className="data-table-wrap"><table className="data-table"><thead><tr><th>Time</th><th>User</th><th>Role</th><th>Activity</th><th>Record</th><th>Details</th><th>IP address</th></tr></thead>
      <tbody>{rows.length ? rows.map((row) => <tr key={row.id}><td>{new Date(row.createdAt).toLocaleString()}</td><td>{row.userEmail || 'Unknown'}</td><td>{row.userRole || '—'}</td><td>{row.action}</td><td>{row.entityType}{row.entityId ? ` #${row.entityId}` : ''}</td><td><code>{row.details ? JSON.stringify(typeof row.details === 'string' ? JSON.parse(row.details) : row.details) : '—'}</code></td><td>{row.ipAddress || '—'}</td></tr>) : <tr><td colSpan="7">No activity has been recorded yet.</td></tr>}</tbody>
    </table></div>
  </section>;
}
