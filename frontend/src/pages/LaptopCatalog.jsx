import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import { sampleLaptops, withLaptopImage } from '../data/laptops';
import { formatPHP } from '../utils/currency';

const statusLabels = { available: 'Available', maintenance: 'Under maintenance', rented: 'Currently rented' };
const localDateTime = (date = new Date()) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export default function LaptopCatalog() {
  const [laptops, setLaptops] = useState(sampleLaptops.map(withLaptopImage));
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [user] = useState(() => JSON.parse(localStorage.getItem('user') || '{}'));
  const [rentingLaptop, setRentingLaptop] = useState(null);
  const [rentalMessage, setRentalMessage] = useState('');
  const [rentalError, setRentalError] = useState(false);
  const [startAt, setStartAt] = useState(() => localDateTime());
  const [durationValue, setDurationValue] = useState(1);
  const [durationUnit, setDurationUnit] = useState('days');
  const durationHours = Number(durationValue) * (durationUnit === 'days' ? 24 : 1);

  useEffect(() => {
    api.get('/laptops').then(({ data }) => {
      if (data.length) setLaptops(data.map(withLaptopImage));
    }).catch(() => { /* The catalogue remains useful while the API is unavailable. */ });
  }, []);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return laptops.filter((laptop) => {
      const matchesSearch = !search || [laptop.brand, laptop.model, laptop.serialNumber, laptop.category].some((value) => String(value || '').toLowerCase().includes(search));
      const status = String(laptop.status || '').toLowerCase();
      return matchesSearch && (statusFilter === 'all' || status === statusFilter);
    });
  }, [laptops, query, statusFilter]);

  const available = laptops.filter((laptop) => laptop.status.toLowerCase() === 'available').length;
  const maintenance = laptops.filter((laptop) => laptop.status.toLowerCase() === 'maintenance').length;

  async function submitRental(event, laptop) {
    event.preventDefault();
    setRentalMessage('');
    setRentalError(false);
    try {
      const { data } = await api.post('/rentals', { laptopId: laptop.id, startAt: new Date(startAt).toISOString(), durationHours });
      setRentalMessage(`${data.message} Total due: ${formatPHP(data.total)} for ${durationValue} ${durationUnit}. The laptop has been reserved for you.`);
      setRentingLaptop(null);
      setLaptops((current) => current.map((item) => item.id === laptop.id ? { ...item, status: 'rented' } : item));
    } catch (error) {
      setRentalError(true);
      setRentalMessage(error.response?.data?.message || 'Unable to book this laptop. Please try again.');
    }
  }

  return <section className="catalog-page">
    <section className="catalog-hero">
      <div><span className="eyebrow">THE ECOLAP COLLECTION</span><h1>Find a laptop that fits your day.</h1><p>Search by brand, model, category, or serial number. Devices in maintenance are clearly marked and cannot be rented.</p></div>
      <div className="catalog-summary" aria-label={`${available} laptops available to rent, ${maintenance} under maintenance, ${laptops.length} total devices`}>
        <span className="catalog-summary-label">READY TO RENT</span>
        <div className="catalog-summary-count"><strong>{available}</strong><span>available laptops</span></div>
        <div className="catalog-summary-details"><span><b>{maintenance}</b> under maintenance</span><span><b>{laptops.length}</b> total devices</span></div>
      </div>
    </section>
    <section className="catalog-tools">
      <label className="search-box"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search brand, model, category, or serial..." aria-label="Search laptops" /><span className="search-icon">⌕</span></label>
      <label className="catalog-filter"><span>Show</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter laptops by availability">{[['all', 'All laptops'], ['available', 'Available'], ['maintenance', 'Maintenance'], ['rented', 'Rented']].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    </section>
    {rentalMessage && <p className={`rental-notice ${rentalError ? 'error' : 'success'}`} role={rentalError ? 'alert' : 'status'}>{rentalMessage}</p>}
    <section className="catalog-results"><div className="catalog-results-heading"><div><span className="eyebrow">INVENTORY</span><h2>{filtered.length} laptops found</h2></div><span>Showing serial numbers for easy pickup</span></div>
      {filtered.length ? <div className="catalog-grid">{filtered.map((laptop) => <article className={`catalog-card ${laptop.status.toLowerCase()}`} key={laptop.id || laptop.serialNumber}>
        <div className="catalog-image"><img src={laptop.image} alt={`${laptop.brand} ${laptop.model}`} /><span className="status-pill">{statusLabels[laptop.status.toLowerCase()] || laptop.status}</span></div>
        <div className="catalog-card-body"><div className="catalog-brand">{laptop.brand} · {laptop.category}</div><h3>{laptop.model}</h3><p>{laptop.specs || 'Specifications available at pickup.'}</p><div className="catalog-meta"><span><small>Serial number</small><b>{laptop.serialNumber}</b></span><span><small>Daily rate</small><b>{formatPHP(laptop.dailyRate)} <em>/ day</em></b></span></div>
          {user.role === 'customer' && laptop.status.toLowerCase() === 'available' && Number.isInteger(Number(laptop.id)) && <button className="rent-laptop-button" onClick={() => { setRentalMessage(''); setRentingLaptop(rentingLaptop === laptop.id ? null : laptop.id); }}>{rentingLaptop === laptop.id ? 'Cancel' : 'Rent this laptop'}</button>}
          {rentingLaptop === laptop.id && <form className="rental-booking-form" onSubmit={(event) => submitRental(event, laptop)}>
            <label>Start date and time<input type="datetime-local" min={localDateTime()} value={startAt} onChange={(event) => setStartAt(event.target.value)} required /></label>
            <div className="duration-fields"><label>Rent for<input type="number" min="1" max={durationUnit === 'days' ? 30 : 720} step="1" value={durationValue} onChange={(event) => setDurationValue(event.target.value)} required /></label><label>Unit<select value={durationUnit} onChange={(event) => { const nextUnit = event.target.value; setDurationUnit(nextUnit); setDurationValue((current) => Math.min(Number(current), nextUnit === 'days' ? 30 : 720)); }}><option value="hours">Hours</option><option value="days">Days</option></select></label></div>
            <p className="rental-price-note">Estimated total: <strong>{formatPHP(Math.min(Number(laptop.dailyRate) * durationHours / 24, Number(laptop.monthlyCap || 3000)))}</strong>. 30-day maximum: {formatPHP(laptop.monthlyCap || 3000)}. Returning early does not reduce the booked rental charge.</p>
            <button type="submit">Confirm rental</button>
          </form>}
        </div>
      </article>)}</div> : <div className="empty-state"><h3>No laptops match your search</h3><p>Try another brand, model, serial number, or clear the filters.</p></div>}
    </section>
  </section>;
}
