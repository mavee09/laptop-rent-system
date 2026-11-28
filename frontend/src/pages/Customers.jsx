import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('familyName');
  const [direction, setDirection] = useState('asc');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/customers').then(({ data }) => setCustomers(data)).catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load customers.'));
  }, []);

  const visibleCustomers = useMemo(() => {
    const search = query.trim().toLowerCase();
    return customers.filter((customer) => {
      const searchable = [customer.name, customer.firstName, customer.familyName, customer.email, customer.phone].join(' ').toLowerCase();
      return (!search || searchable.includes(search)) && (!date || customer.registeredDate === date);
    }).sort((a, b) => {
      const first = String(a[sortBy] || a.name || '').toLowerCase();
      const second = String(b[sortBy] || b.name || '').toLowerCase();
      return first.localeCompare(second) * (direction === 'asc' ? 1 : -1);
    });
  }, [customers, query, sortBy, direction, date]);

  return <section className="dashboard-section page-shell customer-page">
    <span className="eyebrow">ADMIN CONTROL</span><h1>Customers</h1><p>Search, sort, and review registered customers by name or registration date.</p>
    <div className="customer-tools">
      <label className="customer-search"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customer name, email, or phone..." aria-label="Search customers" /><span aria-hidden="true">⌕</span></label>
      <label className="customer-control">Sort by<select value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="familyName">Family name</option><option value="firstName">First name</option></select></label>
      <button className="sort-direction" onClick={() => setDirection(direction === 'asc' ? 'desc' : 'asc')} aria-label={`Sort ${direction === 'asc' ? 'descending' : 'ascending'}`}>{direction === 'asc' ? 'A → Z' : 'Z → A'}</button>
      <label className="customer-control">Registered on<input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
      {(query || date) && <button className="clear-filters" onClick={() => { setQuery(''); setDate(''); }}>Clear</button>}
    </div>
    {error && <p role="alert">{error}</p>}
    <div className="customer-result-line"><strong>{visibleCustomers.length}</strong> customer{visibleCustomers.length === 1 ? '' : 's'} shown</div>
    <div className="data-table-wrap"><table className="data-table customer-table"><thead><tr><th>First name</th><th>Family name</th><th>Email</th><th>Phone</th><th>Registered</th></tr></thead><tbody>{visibleCustomers.length ? visibleCustomers.map((customer) => <tr key={customer.id}><td>{customer.firstName || customer.name?.split(' ')[0] || '—'}</td><td>{customer.familyName || '—'}</td><td>{customer.email || '—'}</td><td>{customer.phone || '—'}</td><td>{customer.registeredDate || '—'}</td></tr>) : <tr><td colSpan="5">No customers match your filters.</td></tr>}</tbody></table></div>
  </section>;
}
