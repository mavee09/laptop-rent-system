import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { formatPHP } from '../utils/currency';

const dateTime = (value) => value ? new Date(value).toLocaleString() : '—';
const rentalLength = (hours) => {
  const days = Math.floor(Number(hours) / 24);
  const remainingHours = Number(hours) % 24;
  return [days ? `${days} ${days === 1 ? 'day' : 'days'}` : '', remainingHours ? `${remainingHours} ${remainingHours === 1 ? 'hour' : 'hours'}` : ''].filter(Boolean).join(' ');
};

export default function Rentals() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [returningId, setReturningId] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const loadRentals = useCallback(async () => {
    setError('');
    try {
      const { data } = await api.get('/rentals');
      setRows(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load rental records.');
    }
  }, []);

  useEffect(() => { loadRentals(); }, [loadRentals]);

  async function returnLaptop(rental) {
    setReturningId(rental.id);
    setMessage('');
    setError('');
    try {
      const { data } = await api.post(`/rentals/${rental.id}/return`);
      setMessage(`${data.message} Final charge: ${formatPHP(data.total)}.`);
      await loadRentals();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to return this laptop.');
    } finally {
      setReturningId(null);
    }
  }

  return <section className="dashboard-section page-shell">
    <span className="eyebrow">RENTAL ACTIVITY</span><h1>Rentals</h1>
    <p>Your reservations and rental history. Admins and staff can review all customer records. Returning a laptop early releases it for the next customer, while the original rental charge stays the same.</p>
    {message && <p className="rental-notice success" role="status">{message}</p>}
    {error && <p className="rental-notice error" role="alert">{error}</p>}
    <div className="data-table-wrap"><table className="data-table"><thead><tr>
      {user.role !== 'customer' && <th>Customer</th>}<th>Laptop</th><th>Start</th><th>Scheduled return</th><th>Duration</th><th>Total (PHP)</th><th>Status</th><th>Action</th>
    </tr></thead><tbody>{rows.length ? rows.map((rental) => <tr key={rental.id}>
      {user.role !== 'customer' && <td>{rental.customer}</td>}
      <td>{rental.brand} {rental.model}<br /><small>{rental.serialNumber}</small></td>
      <td>{dateTime(rental.startAt)}</td><td>{dateTime(rental.expectedReturnAt)}</td><td>{rentalLength(rental.durationHours)}</td>
      <td>{formatPHP(rental.total)}</td><td>{rental.status}</td>
      <td>{['reserved', 'active', 'overdue'].includes(rental.status) ? <button className="return-laptop-button" disabled={returningId === rental.id} onClick={() => returnLaptop(rental)}>{returningId === rental.id ? 'Returning…' : 'Return laptop'}</button> : '—'}</td>
    </tr>) : <tr><td colSpan={user.role === 'customer' ? 7 : 8}>No rental records yet. Browse available laptops to book one.</td></tr>}</tbody></table></div>
  </section>;
}
