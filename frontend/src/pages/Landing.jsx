import { Link } from 'react-router-dom';

const laptops = [
  { name: 'AeroBook 14', type: 'Everyday essential', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85' },
  { name: 'Creator Pro 16', type: 'Design & development', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85' },
  { name: 'GreenBook Air', type: 'Lightweight travel', image: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=900&q=85' },
];

export default function Landing() {
  return <div className="landing-page">
    <header className="landing-nav"><Link to="/" className="landing-brand"><span className="landing-mark">⌁</span><span><b>EcoLap</b><small>rentals</small></span></Link><nav><Link to="#how-it-works">How it works</Link><Link to="#laptops">Our laptops</Link><Link to="/login" className="nav-login">Log in</Link><Link to="/register" className="landing-button">Get started</Link></nav></header>
    <main>
      <section className="landing-hero"><div className="hero-copy"><span className="badge">● Better tech, lighter footprint</span><h1>Big ideas deserve the right <em>laptop.</em></h1><p>Rent reliable laptops for work, study, creativity, and everything in between. Flexible plans, fair prices, and a greener way to access great technology.</p><div className="hero-actions"><Link to="/laptops" className="landing-button large">Find your laptop <span>→</span></Link><Link to="#how-it-works" className="text-link">See how it works ↓</Link></div><div className="hero-proof"><span>✓ No long contracts</span><span>✓ Ready when you are</span><span>✓ Shared, not wasted</span></div></div><div className="hero-visual"><div className="hero-glow" /><img src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85" alt="Modern laptop ready for rental" /><div className="floating-card"><span className="floating-icon">✦</span><span><b>10+ laptops</b><small>available today</small></span></div></div></section>
      <section className="landing-trust"><span>BUILT FOR YOUR NEXT</span><b>Study</b><b>Work</b><b>Create</b><b>Explore</b></section>
      <section className="landing-section" id="how-it-works"><div className="landing-heading"><span className="eyebrow">SIMPLE BY DESIGN</span><h2>Tech rental without the friction.</h2><p>From choosing your device to returning it, every step is made to feel easy.</p></div><div className="steps"><div><span>01</span><h3>Choose your laptop</h3><p>Compare trusted devices by performance, purpose, and daily rate.</p></div><div><span>02</span><h3>Set your schedule</h3><p>Rent for the days you need, with flexible pickup and return.</p></div><div><span>03</span><h3>Get more done</h3><p>Focus on your work while we keep your device ready and supported.</p></div></div></section>
      <section className="landing-section laptop-showcase" id="laptops"><div className="landing-heading row-heading"><div><span className="eyebrow">READY TO GO</span><h2>Find your perfect fit.</h2></div><Link to="/laptops" className="text-link">Browse all laptops →</Link></div><div className="landing-laptop-grid">{laptops.map((laptop) => <article key={laptop.name}><img src={laptop.image} alt={laptop.name} /><div><span>Available today</span><h3>{laptop.name}</h3><p>{laptop.type}</p></div></article>)}</div></section>
    </main>
    <footer className="landing-footer"><span>© EcoLap Rentals</span><span>Smart devices. Lighter footprint.</span></footer>
  </div>;
}
