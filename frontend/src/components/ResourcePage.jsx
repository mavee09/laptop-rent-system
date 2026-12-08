import { useEffect, useState } from 'react';
import api from '../api/axios';
import { formatPHP } from '../utils/currency';

export default function ResourcePage({ eyebrow, title, description, endpoint, columns }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setError('');
    api.get(endpoint)
      .then(({ data }) => { if (active) setRows(Array.isArray(data) ? data : []); })
      .catch((requestError) => { if (active) setError(requestError.response?.data?.message || 'Unable to load this data.'); });
    return () => { active = false; };
  }, [endpoint]);
  return <section className="dashboard-section page-shell"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p>{error && <p role="alert">{error}</p>}
    <div className="data-table-wrap"><table className="data-table"><thead><tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row) => <tr key={row.id}>{columns.map((column) => <td key={column.key}>{['amount', 'dailyRate', 'total'].includes(column.key) && row[column.key] != null ? formatPHP(row[column.key]) : row[column.key] ?? '—'}</td>)}</tr>) : <tr><td colSpan={columns.length}>No records found.</td></tr>}</tbody></table></div>
  </section>;
}
