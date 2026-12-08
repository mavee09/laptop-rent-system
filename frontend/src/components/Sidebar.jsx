import { NavLink, useNavigate } from 'react-router-dom';

export default function Sidebar() {
  return <aside className="sidebar">
    <div className="brand">
      <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 48 48" role="img"><path d="M9 31h30l-3 7H12l-3-7Z" /><path d="M14 29V12h20v17" /><path d="M22 8c5 0 10 3 11 8-6 1-11-1-11-8Z" /></svg></span>
      <span><strong>EcoLap</strong><small>rentals</small></span>
    </div>
    <p className="sidebar-caption">Smart devices. Lighter footprint.</p>
    <nav className="side-nav" aria-label="Main navigation">
      {getNavigation().map((item) => <NavLink key={item.label} to={item.path} end={item.path === '/dashboard'}>{item.label}</NavLink>)}
    </nav>
    <LogoutButton />
  </aside>;
}

function getNavigation() {
  const role = JSON.parse(localStorage.getItem('user') || '{}').role;
  if (role === 'admin' || role === 'staff') return [
    { label: 'Overview', path: '/dashboard' }, { label: 'Customers', path: '/customers' }, { label: 'Staff', path: '/staff' },
    { label: 'Laptops', path: '/laptops' }, { label: 'Categories', path: '/categories' }, { label: 'Rentals', path: '/rentals' },
    { label: 'Payments', path: '/payments' }, { label: 'Maintenance', path: '/maintenance' }, { label: 'Reports', path: '/reports' },
    ...(role === 'admin' ? [{ label: 'Audit logs', path: '/audit-logs' }] : []),
  ];
  return [{ label: 'Overview', path: '/dashboard' }, { label: 'My rentals', path: '/rentals' }, { label: 'Available laptops', path: '/laptops' }, { label: 'Support', path: '/maintenance' }];
}

function LogoutButton() {
  const navigate = useNavigate();
  function logout() { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login', { replace: true }); }
  return <button className="logout-button" onClick={logout}>↪ <span>Log out</span></button>;
}
