import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { formatPHP } from '../utils/currency';

export default function Dashboard() {
  const navigate = useNavigate();
  const [laptops, setLaptops] = useState([]);
  const [rentals, setRentals] = useState([]);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    api.get('/laptops')
      .then(({ data }) => setLaptops(data.filter((laptop) => laptop.status === 'available').slice(0, 3)))
      .catch(() => {});
    api.get('/rentals')
      .then(({ data }) => setRentals(data))
      .catch(() => {});
  }, []);

  const activeRentals = rentals.filter((rental) => ['reserved', 'active', 'overdue'].includes(rental.status)).length;
  return <section className="dashboard-section">
    <div className="welcome-row"><div><span className="badge">{user.role || 'guest'} access</span><h1>Good day, {user.firstName || 'there'}.</h1><p>Find a dependable laptop for your next bright idea.</p></div>{user.role === 'customer' && <button className="primary-action" onClick={() => navigate('/laptops')}>+ Start a rental</button>}</div>
    <div className="stats"><div><small>YOUR ACTIVE RENTALS</small><strong>{activeRentals}</strong><span>Reserved and checked-out devices</span></div><div><small>AVAILABLE LAPTOPS</small><strong>{laptops.length}</strong><span>Ready to browse now</span></div><div><small>RENTAL HISTORY</small><strong>{rentals.length}</strong><span>Records in your account</span></div></div>
    <div className="section-heading"><div><span className="eyebrow">AVAILABLE NOW</span><h2>Find your next laptop</h2></div><button className="dashboard-link" onClick={() => navigate('/laptops')}>View all laptops →</button></div>
    <div className="laptop-grid">{laptops.map((laptop) => <article className="laptop-card" key={laptop.id}><img src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85" alt={`${laptop.brand} ${laptop.model} laptop`} /><div className="card-content"><span className="availability">Available today</span><h3>{laptop.brand} {laptop.model}</h3><p>{laptop.category}</p><div className="card-footer"><strong>{formatPHP(laptop.dailyRate)}/day</strong><button onClick={() => navigate('/laptops')}>Rent now</button></div></div></article>)}</div>
    {!laptops.length && <p>Loading available laptops…</p>}
  </section>;
}
