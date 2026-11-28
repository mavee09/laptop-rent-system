export default function Navbar() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return <nav className="navbar"><div><span className="eyebrow">ECO LAP RENTALS</span><strong>Workspace overview</strong></div><div className="profile"><span className="avatar">{(user.firstName || 'U').charAt(0)}</span><span><b>{user.firstName || 'Guest'}</b><small>{user.role || 'visitor'}</small></span></div></nav>;
}
