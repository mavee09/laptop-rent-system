import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  function togglePassword() {
    const nextValue = !showPassword;
    setShowPassword(nextValue);
    if (nextValue) window.setTimeout(() => setShowPassword(false), 5000);
  }
  async function submit(event) {
    event.preventDefault(); setMessage('');
    try {
      const { data } = await api.post('/auth/login', form);
      localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (error) { setMessage(error.response?.data?.message || 'Cannot connect to the backend. Start the server with: npm start'); }
  }
  function goBack() { if (window.history.length > 1 && location.key !== 'default') navigate(-1); else navigate('/'); }
  return <main className="auth-page"><form onSubmit={submit}>
    <button type="button" className="back-button" onClick={goBack} aria-label="Back to landing page">←</button><h1>Welcome back</h1><p>The system identifies whether your account is an admin, staff, or customer automatically.</p>
    {message && <p role="alert">{message}</p>}
    <label>Email address<input name="email" type="email" value={form.email} onChange={update} required /></label>
    <label>Password<div className="password-field"><input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update} required /><button type="button" className="password-toggle" onClick={togglePassword} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? '◉' : '◌'}</button></div></label>
    <button>Login</button><p>No account? <Link to="/register">Register here</Link></p>
  </form></main>;
}
