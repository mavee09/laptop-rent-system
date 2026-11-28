import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  useEffect(() => {
    const startButton = document.querySelector('.primary-action');
    if (!startButton) return undefined;
    const startRental = () => navigate('/laptops');
    startButton.addEventListener('click', startRental);
    return () => startButton.removeEventListener('click', startRental);
  }, [navigate]);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const laptops = [
    { name: 'AeroBook 14', type: 'Everyday essential', rate: '$18/day', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85' },
    { name: 'Creator Pro 16', type: 'Design & development', rate: '$28/day', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85' },
    { name: 'GreenBook Air', type: 'Lightweight travel', rate: '$22/day', image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=900&q=85' },
  ];
  return <section className="dashboard-section">
    <div className="welcome-row"><div><span className="badge">● {user.role || 'guest'} access</span><h1>Good day, {user.firstName || 'there'}.</h1><p>Find a dependable laptop for your next bright idea.</p></div><button className="primary-action">+ Start a rental</button></div>
    <div className="stats"><div><small>ACTIVE RENTALS</small><strong>02</strong><span>↗ 12% this month</span></div><div><small>AVAILABLE NOW</small><strong>24</strong><span>Across 6 categories</span></div><div><small>SAVED CO₂</small><strong>184 kg</strong><span>By choosing to share</span></div></div>
    <div className="section-heading"><div><span className="eyebrow">CURATED FOR YOU</span><h2>Find your next laptop</h2></div><a href="/laptops">View all laptops →</a></div>
    <div className="laptop-grid">{laptops.map((laptop) => <article className="laptop-card" key={laptop.name}><img src={laptop.image} alt={`${laptop.name} laptop`} /><div className="card-content"><span className="availability">Available today</span><h3>{laptop.name}</h3><p>{laptop.type}</p><div className="card-footer"><strong>{laptop.rate}</strong><button aria-label={`Rent ${laptop.name}`}>Rent now</button></div></div></article>)}</div>
  </section>;
}
